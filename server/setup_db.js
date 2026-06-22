const sql = require('mssql'); 
const config = { 
    server: 'localhost', 
    user: 'sa', 
    password: 'Admin@123', 
    database: 'PRM_Tool', 
    options: { encrypt: false, trustServerCertificate: true } 
}; 

async function run() {
    try {
        await sql.connect(config);
        await sql.query(`
            CREATE TABLE system_settings (
                id INT IDENTITY(1,1) PRIMARY KEY, 
                setting_key NVARCHAR(100) UNIQUE NOT NULL, 
                setting_value NVARCHAR(MAX) NOT NULL
            ); 
            INSERT INTO system_settings (setting_key, setting_value) VALUES 
            ('LLM_PROVIDER', 'groq'), 
            ('LLM_API_KEY', 'YOUR_GROQ_API_KEY_HERE'), 
            ('SCHEDULER_INTERVAL_HOURS', '4'), 
            ('MAX_WEEKLY_HOURS', '40');
        `);
        console.log('DB Setup Done');
    } catch(err) {
        console.error(err);
    } finally {
        sql.close();
    }
}
run();
