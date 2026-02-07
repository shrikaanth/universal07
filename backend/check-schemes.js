const mysql = require('mysql2/promise');

async function checkSchemeData() {
    const pool = await mysql.createPool({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: '',
        database: 'universal_cables_incentive',
        waitForConnections: true,
        connectionLimit: 5
    });

    try {
        console.log('=== MACHINES ===');
        const [machines] = await pool.query('SELECT id, name, code, section_id, is_active FROM machines LIMIT 10');
        console.log(machines);

        console.log('\n=== INCENTIVE SCHEMES ===');
        const [schemes] = await pool.query('SELECT id, machine_id, scheme_type, calculation_mode, incentive_type, is_active FROM incentive_schemes LIMIT 10');
        console.log(schemes);

        console.log('\n=== SCHEME VARIANTS ===');
        const [variants] = await pool.query('SELECT id, scheme_id, variant_name, is_active FROM scheme_variants LIMIT 20');
        console.log(variants);

        console.log('\n=== SCHEME SLABS ===');
        const [slabs] = await pool.query('SELECT id, variant_id, slab_order, from_qty, to_qty, rate_value, rate_unit FROM scheme_slabs LIMIT 30');
        console.log(slabs);

        // Check if specific machine has a scheme
        console.log('\n=== MACHINE 1 SCHEME CHAIN ===');
        const [machineScheme] = await pool.query(`
            SELECT m.id as machine_id, m.name as machine_name, 
                   s.id as scheme_id, s.scheme_type, s.calculation_mode,
                   v.id as variant_id, v.variant_name,
                   sl.id as slab_id, sl.from_qty, sl.to_qty, sl.rate_value, sl.rate_unit
            FROM machines m
            LEFT JOIN incentive_schemes s ON s.machine_id = m.id
            LEFT JOIN scheme_variants v ON v.scheme_id = s.id
            LEFT JOIN scheme_slabs sl ON sl.variant_id = v.id
            WHERE m.id = 1
            ORDER BY v.id, sl.slab_order
        `);
        console.log(machineScheme);

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await pool.end();
    }
}

checkSchemeData();
