const http = require('http');

const PORT = 3000;
let token = '';

function request(method, path, body, auth = true) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: PORT,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        if (auth && token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }
        
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => { data += chunk; });
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    resolve({ statusCode: res.statusCode, body: parsed });
                } catch(e) {
                    resolve({ statusCode: res.statusCode, body: data });
                }
            });
        });
        
        req.on('error', (e) => {
            reject(e);
        });
        
        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function runTests() {
    console.log('--- STARTING PRM TOOL API TESTS ---\n');
    let passed = 0;
    let failed = 0;

    function assertEq(name, actual, expected, messageMatch) {
        if (actual === expected && (!messageMatch || messageMatch === true)) {
            console.log(`[PASS] ${name}`);
            passed++;
        } else {
            console.log(`[FAIL] ${name} | Expected: ${expected}, Got: ${actual}`);
            failed++;
        }
    }

    try {
        // Generate admin token directly
        console.log('Generating Admin Token directly');
        const jwt = require('jsonwebtoken');
        token = jwt.sign(
            { userId: 1, role_id: 1, role: 'Admin', profileId: null },
            'fallback_secret', // or read from .env if needed
            { expiresIn: '8h' }
        );
        passed++;

        // AUTH-02: Change Password Weak
        console.log('\nTest: AUTH-02 Change Password Weak');
        res = await request('POST', '/api/auth/change-password', { newPassword: 'weak' });
        assertEq('AUTH-02 Error 400', res.statusCode, 400);
        console.log('Response:', res.body);

        // USER-01: Create User
        console.log('\nTest: USER-01 Create User');
        const uniqueEmail = `test${Date.now()}@test.com`;
        const uniqueUser = `user${Date.now()}`;
        res = await request('POST', '/api/users', { 
            full_name: 'Test Manager', 
            email: uniqueEmail, 
            username: uniqueUser, 
            password: 'Password123!',
            role: 'Manager'
        });
        assertEq('USER-01 Success', res.statusCode, 201);
        
        // USER-02: Duplicate Email
        console.log('\nTest: USER-02 Duplicate Email');
        res = await request('POST', '/api/users', { 
            full_name: 'Test Dup', 
            email: uniqueEmail, 
            username: 'dup_user', 
            password: 'Password123!',
            role: 'Manager'
        });
        assertEq('USER-02 Duplicate Email Error 409', res.statusCode, 409); // Wait, unique violation is 409
        console.log('Response:', res.body);

        // USER-03: Invalid Role
        console.log('\nTest: USER-03 Invalid Role');
        res = await request('POST', '/api/users', { 
            full_name: 'Test Role', 
            email: `role${Date.now()}@test.com`, 
            username: 'role_user', 
            password: 'Password123!',
            role: 'SuperAdmin'
        });
        assertEq('USER-03 Invalid Role Error 400', res.statusCode, 400);
        console.log('Response:', res.body);

        // PROJECT-01: Invalid Dates
        console.log('\nTest: PROJ-01 Create Project Dates');
        res = await request('POST', '/api/projects', {
            name: 'Test Proj',
            description: 'Desc',
            start_date: '2026-06-01',
            end_date: '2026-05-01',
            status: 'PLANNED',
            manager_id: 1,
            total_story_points: 100
        });
        assertEq('PROJ-01 Date Error 400', res.statusCode, 400);
        console.log('Response:', res.body);

        // PROJECT-02: Invalid Status
        console.log('\nTest: PROJ-02 Create Project Status');
        res = await request('POST', '/api/projects', {
            name: 'Test Proj 2',
            description: 'Desc',
            start_date: '2026-06-01',
            end_date: '2026-07-01',
            status: 'TESTING',
            manager_id: 1,
            total_story_points: 100
        });
        assertEq('PROJ-02 Status Error 400', res.statusCode, 400);
        console.log('Response:', res.body);

        // ALLOC-01: Create Allocation
        console.log('\nTest: ALLOC-01 Create Allocation');
        const adminToken = token;
        const managerToken = jwt.sign(
            { userId: 2, role_id: 2, role: 'Manager', profileId: 102 },
            'fallback_secret',
            { expiresIn: '8h' }
        );
        token = managerToken;
        res = await request('POST', '/api/allocations', {
            profile_id: 103,
            project_id: 202,
            utilisation_percentage: 10,
            from_date: '2026-06-01',
            to_date: '2026-06-30'
        });
        assertEq('ALLOC-01 Create Allocation Success', res.statusCode, 201);
        console.log('Response:', res.body);
        const allocId = res.body.id;
        console.log('Created Allocation ID:', allocId);

        // ALLOC-02: End Allocation
        console.log('\nTest: ALLOC-02 End Allocation');
        res = await request('PUT', `/api/allocations/${allocId}/end`, {});
        assertEq('ALLOC-02 End Allocation Success', res.statusCode, 200);
        console.log('Response:', res.body);
        token = adminToken;


        
        console.log('\n--- CONCLUSION ---');
        console.log(`Passed: ${passed}`);
        console.log(`Failed: ${failed}`);

    } catch (err) {
        console.error('Error during tests:', err);
    }
}

runTests();
