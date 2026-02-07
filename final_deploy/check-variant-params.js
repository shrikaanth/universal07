const { pool } = require('./config/database');

async function check() {
    try {
        const [rows] = await pool.query(
            `SELECT v.id, v.variant_name, v.param_json 
             FROM scheme_variants v
             JOIN incentive_schemes s ON v.scheme_id = s.id
             JOIN machines m ON s.machine_id = m.id
             WHERE m.name = 'PVC (R) DEPARTMENT'`
        );

        console.log('Variants for PVC (R) DEPARTMENT:');
        rows.forEach(r => {
            console.log(`ID: ${r.id}, Name: ${r.variant_name}, Params: ${JSON.stringify(r.param_json)}`);
        });
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
check();
