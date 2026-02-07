const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: '127.0.0.1',
            port: 3306,
            user: 'root',
            password: '',
            multipleStatements: true
        });

        console.log('Connected to MySQL server.');

        // Create Database
        await connection.query('CREATE DATABASE IF NOT EXISTS universal_cables_incentive_v2');
        console.log('Database universal_cables_incentive_v2 created (or already exists).');

        // Use the new database
        await connection.query('USE universal_cables_incentive_v2');

        // Read SQL file
        const sqlPath = path.join(__dirname, '../universal_cables_incentive.sql');
        const sqlContent = fs.readFileSync(sqlPath, 'utf8');

        console.log('Importing schema and data...');
        // Execute SQL - splitting might be needed for very large files, but for ~86kb, direct execution usually works 
        // provided max_allowed_packet is sufficient. However, 'multipleStatements: true' handles the ; delimited queries.
        await connection.query(sqlContent);

        console.log('Schema and data imported successfully!');

        await connection.end();
        process.exit(0);

    } catch (error) {
        console.error('Database setup failed:', error);
        process.exit(1);
    }
}

setupDatabase();
