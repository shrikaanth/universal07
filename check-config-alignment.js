const { pool } = require('./backend/config/database');

async function checkAlignment() {
    console.log('Checking Config Alignment...\n');
    const [machines] = await pool.query("SELECT * FROM machines WHERE is_active = true");

    for (const machine of machines) {
        let frontendFields = [];
        try {
            const parsed = typeof machine.input_config_json === 'string' ? JSON.parse(machine.input_config_json) : machine.input_config_json;
            frontendFields = Array.isArray(parsed) ? parsed : (parsed?.fields || []);
        } catch (e) { }

        const [schemes] = await pool.query('SELECT * FROM incentive_schemes WHERE machine_id = ? AND is_active = true', [machine.id]);
        if (schemes.length === 0) continue;

        const [variants] = await pool.query('SELECT * FROM scheme_variants WHERE scheme_id = ?', [schemes[0].id]);

        for (const v of variants) {
            let params = {};
            try { params = typeof v.param_json === 'string' ? JSON.parse(v.param_json) : v.param_json; } catch (e) { }

            // Check if params imply a required field
            const requiredByBackend = [];
            if (params.min_dia || params.max_dia) requiredByBackend.push('cable_diameter');
            // Add other logical mappings here

            const missing = requiredByBackend.filter(f => !frontendFields.includes(f));

            if (missing.length > 0) {
                console.log(`[MISMATCH] Machine: ${machine.name} (${machine.id})`);
                console.log(`  - Frontend Fields: ${JSON.stringify(frontendFields)}`);
                console.log(`  - Backend Requires: ${JSON.stringify(requiredByBackend)} (from params: ${JSON.stringify(params)})`);
                console.log(`  - MISSING: ${missing.join(', ')}`);
                console.log('---');
            }
        }
    }
    process.exit();
}

checkAlignment();
