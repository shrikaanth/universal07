
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'universal_cables_incentive',
    multipleStatements: true,
    dateStrings: true // Return dates as strings to avoid locale issues
};

async function dumpDatabase() {
    console.log('Starting DB Dump...');
    const connection = await mysql.createConnection(dbConfig);
    const dumpFile = '/Users/innovizantlabs/universaaal/universal_deployment_v2/database_dump.sql';
    let sqlDump = `-- Hostinger Deployment Dump \n-- Date: ${new Date().toISOString()}\n\n`;

    // Disable FK checks
    sqlDump += 'SET FOREIGN_KEY_CHECKS = 0;\n\n';

    try {
        const [tables] = await connection.query('SHOW TABLES');

        for (const row of tables) {
            const tableName = Object.values(row)[0];
            console.log(`Processing table: ${tableName}`);

            const [createTable] = await connection.query(`SHOW CREATE TABLE \`${tableName}\``);
            sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
            sqlDump += `${createTable[0]['Create Table']};\n\n`;

            const [rows] = await connection.query(`SELECT * FROM \`${tableName}\``);
            if (rows.length > 0) {
                sqlDump += `INSERT INTO \`${tableName}\` VALUES `;
                const valuesList = rows.map(r => {
                    return '(' + Object.values(r).map(v => {
                        if (v === null) return 'NULL';
                        return connection.escape(v);
                    }).join(',') + ')';
                });
                sqlDump += valuesList.join(',\n') + ';\n\n';
            }
        }

        sqlDump += 'SET FOREIGN_KEY_CHECKS = 1;\n';

        fs.writeFileSync(dumpFile, sqlDump);
        console.log(`Dump saved to ${dumpFile}`);

    } catch (e) {
        console.error(e);
    } finally {
        await connection.end();
    }
}

dumpDatabase();
