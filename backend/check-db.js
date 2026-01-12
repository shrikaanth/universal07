const { pool } = require('./config/database');

async function check() {
    try {
        const [divs] = await pool.query('SELECT COUNT(*) as count FROM divisions');
        console.log('Divisions:', divs[0].count);

        const [depts] = await pool.query('SELECT COUNT(*) as count FROM departments');
        console.log('Departments:', depts[0].count);

        const [machines] = await pool.query('SELECT COUNT(*) as count FROM machines');
        console.log('Machines:', machines[0].count);

        const [schemes] = await pool.query('SELECT COUNT(*) as count FROM incentive_schemes');
        console.log('Schemes:', schemes[0].count);

        const [sections] = await pool.query('SELECT * FROM sections');
        console.log('Total Sections:', sections.length);
        if (sections.length > 0) {
            console.log('Sections:', sections.map(s => ({ id: s.id, name: s.name })));
        } else {
            console.log('Sections table is EMPTY');
        }

        // Check first machine hierarchy
        const [machine] = await pool.query('SELECT * FROM machines WHERE id = 1');
        if (machine.length > 0) {
            console.log('Machine 1:', machine[0]);

            const [section] = await pool.query('SELECT * FROM sections WHERE id = ?', [machine[0].section_id]);
            console.log('Section 1:', section[0]);

            if (section.length > 0) {
                const [dept] = await pool.query('SELECT * FROM departments WHERE id = ?', [section[0].department_id]);
                console.log('Department:', dept[0]);

                if (dept.length > 0) {
                    const [div] = await pool.query('SELECT * FROM divisions WHERE id = ?', [dept[0].division_id]);
                    console.log('Division:', div[0]);
                }
            }
        }

    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}

check();
