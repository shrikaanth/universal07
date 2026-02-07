const { pool } = require('./config/database');

async function debug() {
    try {
        const [rows] = await pool.query(`
            SELECT m.name as machine, c.name as category 
            FROM machines m 
            LEFT JOIN categories c ON m.category_id = c.id
            LIMIT 20
        `);
        console.log('Machine Categories sample:');
        console.log(JSON.stringify(rows, null, 2));
    } catch (error) {
        console.error('Error:', error);
    } finally {
        pool.end();
    }
}
debug();
