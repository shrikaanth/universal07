const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const outputFile = path.join(__dirname, '../full_database_export.sql');

const config = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'universal_cables_incentive',
    multipleStatements: true
};

async function generateDump() {
    console.log('Starting database dump...');
    console.log(`Target database: ${config.database}`);
    console.log(`Output file: ${outputFile}`);

    let connection;
    try {
        connection = await mysql.createConnection(config);

        let dumpContent = `-- Full Database Export for ${config.database}\n`;
        dumpContent += `-- Generated at: ${new Date().toISOString()}\n\n`;
        dumpContent += `SET FOREIGN_KEY_CHECKS=0;\nSET SQL_MODE="NO_AUTO_VALUE_ON_ZERO";\n\n`;

        // Get all tables
        const [tables] = await connection.query('SHOW TABLES');
        const tableKey = `Tables_in_${config.database}`;

        for (const row of tables) {
            const tableName = row[tableKey];
            console.log(`Processing table: ${tableName}`);

            // Get Create Table statement
            const [createRows] = await connection.query(`SHOW CREATE TABLE \`${tableName}\``);
            dumpContent += `-- Table structure for table \`${tableName}\`\n`;
            dumpContent += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
            dumpContent += `${createRows[0]['Create Table']};\n\n`;

            // Get Data
            const [dataRows] = await connection.query(`SELECT * FROM \`${tableName}\``);

            if (dataRows.length > 0) {
                dumpContent += `-- Dumping data for table \`${tableName}\`\n`;
                dumpContent += `INSERT INTO \`${tableName}\` VALUES \n`;

                const values = dataRows.map(row => {
                    const rowValues = Object.values(row).map(val => {
                        if (val === null) return 'NULL';
                        if (typeof val === 'number') return val;
                        // Use connection.escape to handle strings and dates safely
                        return connection.escape(val);
                    });
                    return `(${rowValues.join(', ')})`;
                });

                dumpContent += values.join(',\n') + ';\n\n';
            } else {
                dumpContent += `-- No data for table \`${tableName}\`\n\n`;
            }
        }

        dumpContent += `SET FOREIGN_KEY_CHECKS=1;\n`;

        fs.writeFileSync(outputFile, dumpContent);
        console.log(`\nSuccessfully exported database to ${outputFile}`);
        process.exit(0);

    } catch (error) {
        console.error('Export failed:', error);
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

generateDump();
