const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    console.log('============================================================');
    console.log('AUTOMATED DATABASE SETUP');
    console.log('============================================================\n');

    try {
        // Connect without selecting database
        const connection = await mysql.createConnection({
            host: 'localhost',
            port: 3306,
            user: 'root',
            password: '',
            multipleStatements: true
        });

        console.log('✓ Connected to MySQL');

        // Read SQL file
        const sqlFile = path.join(__dirname, 'database-schema.sql');
        const sql = fs.readFileSync(sqlFile, 'utf8');

        console.log('✓ Reading database schema...');

        // Execute SQL
        await connection.query(sql);

        console.log('✓ Database created successfully!');
        console.log('\n============================================================');
        console.log('DATABASE IMPORT COMPLETE!');
        console.log('============================================================\n');

        await connection.end();
        console.log('Next step: Run "npm run seed" to create demo users\n');

    } catch (error) {
        console.error('✗ Error:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.log('\n⚠️  Cannot connect to MySQL!');
            console.log('Please ensure XAMPP MySQL is running.');
        }
        process.exit(1);
    }
}

setupDatabase();
