const mysql = require('mysql2/promise');
const fs = require('fs');
require('dotenv').config();

async function exportDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'universal_cables_incentive',
            multipleStatements: true
        });

        console.log('Connected to database. Starting export...');

        const [tables] = await connection.query('SHOW TABLES');
        let sqlDump = `-- Database Export for Universal Cables\n-- Date: ${new Date().toISOString()}\n\n`;

        for (const row of tables) {
            const tableName = Object.values(row)[0];
            console.log(`Exporting table: ${tableName}`);

            // 1. Drop and Create Table
            sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
            const [createRes] = await connection.query(`SHOW CREATE TABLE \`${tableName}\``);
            sqlDump += `${createRes[0]['Create Table']};\n\n`;

            // 2. Insert Data
            const [rows] = await connection.query(`SELECT * FROM \`${tableName}\``);
            if (rows.length > 0) {
                sqlDump += `INSERT INTO \`${tableName}\` VALUES `;
                const values = rows.map(r => {
                    const cleanValues = Object.values(r).map(v => {
                        if (v === null) return 'NULL';
                        if (typeof v === 'number') return v;
                        // Escape single quotes and backslashes
                        return `'${new Date(v).toString() !== 'Invalid Date' && typeof v !== 'string' ? v.toISOString().slice(0, 19).replace('T', ' ') : String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
                    });
                    return `(${cleanValues.join(', ')})`;
                }).join(',\n');
                sqlDump += `${values};\n\n`;
            }
        }

        fs.writeFileSync('../full_database_export.sql', sqlDump);
        console.log('✅ Database export successful: universal/full_database_export.sql');
        await connection.end();

    } catch (e) {
        console.error('Export Error:', e);
    }
}

exportDatabase();
