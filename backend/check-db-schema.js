const { pool } = require('./config/database');

async function checkSchema() {
    try {
        const [rows] = await pool.query('DESCRIBE production_entries');
        console.log(rows.map(r => r.Field).join(', '));
    } catch (e) {
        console.error(e);
    }
    process.exit(0);
}

checkSchema();
