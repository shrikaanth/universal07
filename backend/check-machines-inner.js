const { pool } = require('./config/database');

async function checkMachinesInner() {
    try {
        console.log('--- Testing API Query (INNER JOIN) ---');
        const query = `
            SELECT 
                m.id, m.name, 
                s.name as section_name,
                d.name as department_name,
                dv.name as division_name
             FROM machines m
             JOIN sections s ON m.section_id = s.id
             JOIN departments d ON s.department_id = d.id
             JOIN divisions dv ON d.division_id = dv.id
             ORDER BY m.name ASC
        `;
        const [machines] = await pool.query(query);
        console.log(`INNER JOIN Query returned ${machines.length} rows.`);

        if (machines.length === 0) {
            console.log('FAILURE: The strict hierarchy check returned no results.');
            console.log('Investigating where the link breaks...');

            // Debug: Check Links
            const [m_s] = await pool.query('SELECT COUNT(*) as c FROM machines m JOIN sections s ON m.section_id = s.id');
            console.log(`Machines -> Sections matches: ${m_s[0].c} rows`);

            const [s_d] = await pool.query('SELECT COUNT(*) as c FROM sections s JOIN departments d ON s.department_id = d.id');
            console.log(`Sections -> Departments matches: ${s_d[0].c} rows`);

            const [d_dv] = await pool.query('SELECT COUNT(*) as c FROM departments d JOIN divisions dv ON d.division_id = dv.id');
            console.log(`Departments -> Divisions matches: ${d_dv[0].c} rows`);
        } else {
            console.log('Success: API query should return data.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

checkMachinesInner();
