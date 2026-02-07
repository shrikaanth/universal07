const mysql = require('mysql2/promise');
require('dotenv').config();

async function alterTable() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'password123',
        database: process.env.DB_NAME || 'universal_cables_incentive',
    });

    try {
        console.log('Adding columns to employees table...');

        try {
            await connection.query("ALTER TABLE employees ADD COLUMN raw_department VARCHAR(100)");
            console.log('Added raw_department');
        } catch (e) {
            console.log('raw_department might already exist or error:', e.message);
        }

        try {
            await connection.query("ALTER TABLE employees ADD COLUMN status VARCHAR(20) DEFAULT 'ACTIVE'");
            console.log('Added status');
        } catch (e) {
            console.log('status might already exist or error:', e.message);
        }

        try {
            await connection.query("ALTER TABLE employees MODIFY id INT AUTO_INCREMENT");
            console.log('Modified id to AUTO_INCREMENT');
        } catch (e) {
            console.log('Error modifying id:', e.message);
        }

        console.log('Schema update attempted.');

    } catch (e) {
        console.error('Fatal:', e);
    } finally {
        await connection.end();
    }
}

alterTable();
