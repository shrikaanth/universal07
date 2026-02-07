const { pool } = require('./config/database');

async function checkMachines() {
    try {
        console.log('--- Checking Machines Table ---');
        const [count] = await pool.query('SELECT COUNT(*) as cnt FROM machines');
        console.log(`Total Machines in DB: ${count[0].cnt}`);

        console.log('--- Testing API Query ---');
        // Mimic the query likely used in master.routes.js
        const query = `
            SELECT m.*, 
                   d.name as department_name, 
                   s.name as section_name,
                   c.name as category_name,
                   (SELECT COUNT(*) FROM incentive_schemes WHERE machine_id = m.id AND is_active = true) as scheme_count
            FROM machines m
            LEFT JOIN sections s ON m.section_id = s.id
            LEFT JOIN departments d ON s.department_id = d.id
            LEFT JOIN categories c ON m.category_id = c.id
            ORDER BY m.name ASC
        `;
        const [machines] = await pool.query(query);
        console.log(`Query returned ${machines.length} rows.`);
        if (machines.length > 0) {
            console.log('First Machine:', JSON.stringify(machines[0], null, 2));
        } else {
            console.log('Query returned empty set!');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

checkMachines();
