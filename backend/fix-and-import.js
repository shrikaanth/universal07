const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const SQL_FILE = path.join(__dirname, 'employee_import.sql');

async function fixAndImport() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'password123',
        database: process.env.DB_NAME || 'universal_cables_incentive',
        multipleStatements: true
    });

    try {
        console.log('1. Truncating employees table...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('TRUNCATE TABLE employees');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('   Truncated.');

        console.log('2. Modifying id to AUTO_INCREMENT...');
        await connection.query('ALTER TABLE employees MODIFY id INT AUTO_INCREMENT');
        console.log('   Modified.');

        console.log('3. Running Import...');
        const sql = fs.readFileSync(SQL_FILE, 'utf8');
        const statements = sql.split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        let successCount = 0;
        let errorCount = 0;

        for (const stmt of statements) {
            if (stmt.startsWith('--')) continue;
            try {
                await connection.query(stmt);
                successCount++;
            } catch (e) {
                console.error('   Import Error:', e.message);
                errorCount++;
            }
        }
        console.log(`4. Import Complete. Success: ${successCount}, Errors: ${errorCount}`);

    } catch (e) {
        console.error('Fatal Error:', e);
    } finally {
        await connection.end();
    }
}

fixAndImport();
