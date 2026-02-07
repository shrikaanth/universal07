
const mysql = require('mysql2/promise');
require('dotenv').config();

// MOCKING THE ENGINE TO TEST LOGIC INDEPENDENTLY IF NEEDED, 
// BUT BETTER TO IMPORT THE ACTUAL ONE.
// Assuming the path is correct based on previous context.
const { calculateIncentive } = require('./services/incentiveCalculationEngine');

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '', // Empty password for localhost
    database: process.env.DB_NAME || 'universal_cables_incentive'
};

async function getUsers() {
    const connection = await mysql.createConnection(dbConfig);
    try {
        const [rows] = await connection.query('SELECT * FROM oc_stages');
        console.table(rows);
    } catch (e) { console.error(e); }
    finally { connection.end(); }
}
getUsers();
