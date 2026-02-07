const { pool } = require('./backend/config/database');
const { calculateIncentive } = require('./backend/services/incentiveCalculationEngine');

async function testNewMachineLifecycle() {
    console.log('--- Simulating New Machine Lifecycle ---\n');

    try {
        // 1. Create a New Machine (Mocking POST /api/master/machines)
        const newMachineName = `TestMachine_${Date.now()}`;
        console.log(`1. Creating Machine: ${newMachineName}`);

        // Ensure section exists (using ID 1 for simplicity)
        const [res] = await pool.query(
            'INSERT INTO machines (name, code, section_id, is_active, input_config_json) VALUES (?, ?, ?, ?, ?)',
            [newMachineName, `TM_${Date.now()}`, 1, true, JSON.stringify({ fields: ['cable_diameter'] })] // Default config
        );
        const machineId = res.insertId;
        console.log(`   -> Created Machine ID: ${machineId}`);

        // 2. Attempt Calculation WITHOUT Scheme (Simulating user error)
        console.log('\n2. Attempting Calculation WITHOUT Scheme...');
        const inputBefore = {
            machine_id: machineId,
            qty: 1500,
            hours_run: 8,
            workers_count: 2,
            cable_diameter: 12,
            dynamic_inputs: { cable_diameter: 12 }
        };

        try {
            await calculateIncentive(inputBefore);
            console.log('   -> [UNEXPECTED] Calculation succeeded without scheme?');
        } catch (e) {
            console.log(`   -> [EXPECTED] Calculation Failed: ${e.message}`); // Should be "No active incentive scheme found"
        }

        // 3. Add Scheme (Mocking Scheme Configuration)
        console.log('\n3. Configuring Incentive Scheme...');
        const [schemeRes] = await pool.query(
            'INSERT INTO incentive_schemes (machine_id, scheme_name, calculation_mode, incentive_type, standard_shift_hours, is_active) VALUES (?, ?, ?, ?, ?, ?)',
            [machineId, 'Default Scheme', 'FLAT_ON_TOTAL', 'METER_BASED', 8.0, true]
        );
        const schemeId = schemeRes.insertId;

        const [variantRes] = await pool.query(
            'INSERT INTO scheme_variants (scheme_id, variant_name, param_json, is_active) VALUES (?, ?, ?, ?)',
            [schemeId, 'Standard', JSON.stringify({ min_dia: 0, max_dia: 100 }), true]
        );
        const variantId = variantRes.insertId;

        await pool.query(
            'INSERT INTO scheme_slabs (variant_id, from_qty, to_qty, rate_value, rate_unit, slab_order) VALUES (?, ?, ?, ?, ?, ?)',
            [variantId, 0, 5000, 10, 'per_100_meter', 1]
        );
        console.log(`   -> Scheme configured (Scheme ID: ${schemeId}, Variant ID: ${variantId})`);

        // 4. Attempt Calculation WITH Scheme
        console.log('\n4. Attempting Calculation WITH Scheme...');
        try {
            const result = await calculateIncentive(inputBefore);
            console.log(`   -> Success! Incentive: ${result.calculated_incentive}`);
            console.log(`   -> Breakdown: Base=${result.breakdown.base_incentive}, Per Person=${result.breakdown.per_person_incentive}`);
        } catch (e) {
            console.log(`   -> [FAIL] Calculation Failed even with scheme: ${e.message}`);
        }

        // Cleanup
        // await pool.query('DELETE FROM machines WHERE id = ?', [machineId]);

    } catch (error) {
        console.error('Test Error:', error);
    } finally {
        await pool.end();
    }
}

testNewMachineLifecycle();
