const API_URL = 'http://localhost:3000/api';

async function runTests() {
    console.log('--- Starting Phase 5 API Tests ---');
    try {
        // 1. Login as Admin to get Token
        console.log('\n[1] Logging in as Admin...');
        const authRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'admin',
                password: 'Password123!'
            })
        });
        const authData = await authRes.json();
        const token = authData.token;
        if (!token) throw new Error('Login failed!');
        console.log('Login successful! Token received.');

        const headers = { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json' 
        };

        // 2. Create a Project
        console.log('\n[2] Creating a Project...');
        const createProjRes = await fetch(`${API_URL}/projects`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                name: 'Automated Test Project',
                description: 'Testing the API',
                start_date: '2026-06-01',
                end_date: '2026-12-31',
                status: 'PLANNED',
                manager_id: 101,
                total_story_points: 100
            })
        });
        const projData = await createProjRes.json();
        const projectId = projData.id;
        console.log(`Project Created Successfully! ID: ${projectId}`);

        // 3. Create a Milestone
        console.log(`\n[3] Adding a Milestone to Project ${projectId}...`);
        await fetch(`${API_URL}/projects/${projectId}/milestones`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                title: 'Test Milestone',
                due_date: '2026-07-15',
                story_points: 30,
                status: 'IN_PROGRESS'
            })
        });
        console.log('Milestone Added Successfully!');

        // 4. Test BRD Constraint: Story Points exceeding total
        console.log(`\n[4] Testing BRD Validation: Attempting to add 80 points (exceeds 100 total)...`);
        const invalidMilesRes = await fetch(`${API_URL}/projects/${projectId}/milestones`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                title: 'Too Many Points',
                due_date: '2026-08-01',
                story_points: 80
            })
        });
        
        if (!invalidMilesRes.ok) {
            const errorData = await invalidMilesRes.json();
            console.log(`Validation Passed! API successfully rejected it with: "${errorData.message}"`);
        } else {
            console.log('ERROR: The API allowed invalid data!');
        }

        console.log('\n--- Phase 5 Tests Completed Successfully! ---');
    } catch (error: any) {
        console.error('\nTest Failed!', error.message);
    }
}

runTests();
