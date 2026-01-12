const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const SQL_FILE = path.join(__dirname, 'employee_import.sql');

async function runImport() {
    console.log('Connecting to database...');
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'password123',
        database: process.env.DB_NAME || 'universal_cables_incentive',
        multipleStatements: true
    });

    try {
        console.log(`Reading SQL file: ${SQL_FILE}`);
        if (!fs.existsSync(SQL_FILE)) {
            throw new Error('SQL file not found!');
        }

        const sql = fs.readFileSync(SQL_FILE, 'utf8');

        // Remove lines that might cause issues if parsed poorly, but execute properly if passed as whole
        // splitting by semicolon is rudimentary but often sufficient for simple inserts
        const statements = sql.split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        console.log(`Found ${statements.length} statements.`);

        for (let i = 0; i < statements.length; i++) {
            const stmt = statements[i];
            if (stmt.startsWith('--')) continue; // Skip pure formatting comments if split didn't catch

            try {
                await connection.query(stmt);
                // process.stdout.write('.');
            } catch (e) {
                console.error(`\nError in statement ${i}:`, e.message);
                // console.error(stmt);
            }
        }
        console.log('\nImport Complete.');

    } catch (e) {
        console.error('Fatal Error:', e);
    } finally {
        await connection.end();
    }
}

runImport();
