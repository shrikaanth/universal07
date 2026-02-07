const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkSchema() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'universal_cables_incentive'
        });

        console.log('Connected. Checking approvals schema...');
        const [rows] = await connection.query('DESCRIBE approvals');
        console.table(rows);
        await connection.end();
    } catch (e) {
        console.error('Error:', e);
    }
}
checkSchema();
