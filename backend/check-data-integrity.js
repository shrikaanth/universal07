const { pool } = require('./config/database');

async function check() {
    try {
        console.log('Checking ID 1 Chain...');

        const [m] = await pool.query('SELECT * FROM machines WHERE id=1');
        if (m.length === 0) { console.log('Machine 1 missing'); return; }
        console.log('Machine 1 Section ID:', m[0].section_id);

        const [s] = await pool.query('SELECT * FROM sections WHERE id=?', [m[0].section_id]);
        if (s.length === 0) { console.log('Section missing for ID:', m[0].section_id); return; }
        console.log('Section 1 Dept ID:', s[0].department_id);

        const [d] = await pool.query('SELECT * FROM departments WHERE id=?', [s[0].department_id]);
        if (d.length === 0) { console.log('Department missing for ID:', s[0].department_id); return; }
        console.log('Dept Division ID:', d[0].division_id);

        const [div] = await pool.query('SELECT * FROM divisions WHERE id=?', [d[0].division_id]);
        if (div.length === 0) { console.log('Division missing for ID:', d[0].division_id); return; }
        console.log('Division Found:', div[0].name);

        console.log('CHAIN IS VALID.');

    } catch (e) {
        console.error(e);
    } finally {
        pool.end();
    }
}
check();
