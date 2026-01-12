const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function applySchema() {
    console.log('Applying database schema...');

    // Create connection without selecting database first (to allow DROP/CREATE)
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true // Enable multiple statements query
    });

    try {
        const schemaPath = path.join(__dirname, 'database-schema.sql');
        const schemaSvg = fs.readFileSync(schemaPath, 'utf8');

        console.log('Executing schema SQL...');
        await connection.query(schemaSvg);

        console.log('✓ Schema applied successfully!');
    } catch (error) {
        console.error('Error applying schema:', error);
        process.exit(1);
    } finally {
        await connection.end();
    }
}

applySchema();
