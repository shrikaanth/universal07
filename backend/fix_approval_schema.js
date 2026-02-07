const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixSchema() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'universal_cables_incentive',
            multipleStatements: true
        });

        console.log('Connected. Altering approvals table...');

        try {
            await connection.query('ALTER TABLE approvals ADD COLUMN original_incentive DECIMAL(10,2) DEFAULT NULL');
            console.log('Added original_incentive');
        } catch (e) {
            console.log('original_incentive might already exist or error:', e.message);
        }

        try {
            await connection.query('ALTER TABLE approvals ADD COLUMN recalculated_incentive DECIMAL(10,2) DEFAULT NULL');
            console.log('Added recalculated_incentive');
        } catch (e) {
            console.log('recalculated_incentive might already exist or error:', e.message);
        }

        console.log('Schema update complete.');
        await connection.end();
    } catch (e) {
        console.error('Fatal Error:', e);
    }
}
fixSchema();
