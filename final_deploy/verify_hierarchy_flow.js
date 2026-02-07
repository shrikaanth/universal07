const axios = require('axios');
const { pool } = require('./config/database');

async function verifyFlow() {
    try {
        console.log('--- STARTING VERIFICATION ---');

        // 1. Create Hierarchy
        console.log('\n1. Creating Hierarchy...');
        console.log('   - Creating Division "Test Div"...');
        const [divRes] = await pool.query('INSERT INTO divisions (name, code) VALUES (?, ?)', ['Test Div', 'TD01']);
        const divId = divRes.insertId;
        console.log('     > ID:', divId);

        console.log('   - Creating Department "Test Dept"...');
        const [deptRes] = await pool.query('INSERT INTO departments (division_id, name, code) VALUES (?, ?, ?)', [divId, 'Test Dept', 'TDE01']);
        const deptId = deptRes.insertId;
        console.log('     > ID:', deptId);

        console.log('   - Creating Section "Test Sec"...');
        const [secRes] = await pool.query('INSERT INTO sections (department_id, name, code) VALUES (?, ?, ?)', [deptId, 'Test Sec', 'TS01']);
        const secId = secRes.insertId;
        console.log('     > ID:', secId);

        // 2. Create Machine
        console.log('\n2. Creating Machine...');
        const [macRes] = await pool.query(`
            INSERT INTO machines (section_id, name, code, machine_type) 
            VALUES (?, ?, ?, ?)`,
            [secId, 'Test Machine 01', 'TM01', 'Extrusion']
        );
        const machineId = macRes.insertId;
        console.log('     > ID:', machineId);

        // 3. Create Incentive Scheme
        console.log('\n3. Creating Incentive Scheme...');
        const [schemeRes] = await pool.query(`
            INSERT INTO incentive_schemes (machine_id, scheme_name, calculation_mode, is_active)
            VALUES (?, ?, ?, ?)`,
            [machineId, 'Test Scheme', 'FLAT_ON_TOTAL', true]
        );
        const schemeId = schemeRes.insertId;

        const [variantRes] = await pool.query(`
            INSERT INTO scheme_variants (scheme_id, variant_name, is_active)
            VALUES (?, ?, ?)`,
            [schemeId, 'Standard', true]
        );
        const variantId = variantRes.insertId;
        console.log('     > Variant ID:', variantId);

        // 4. Add Slabs
        console.log('\n4. Adding Slabs...');
        await pool.query(`
            INSERT INTO scheme_slabs (variant_id, from_qty, to_qty, rate_value, rate_unit)
            VALUES (?, ?, ?, ?, ?)`,
            [variantId, 0, 1000, 1.5, 'Rs_per_mtr']
        );
        await pool.query(`
            INSERT INTO scheme_slabs (variant_id, from_qty, to_qty, rate_value, rate_unit)
            VALUES (?, ?, ?, ?, ?)`,
            [variantId, 1001, null, 2.0, 'Rs_per_mtr']
        );
        console.log('     > Slabs added.');

        // 5. Test Calculation Logic directly (via Engine)
        console.log('\n5. Testing Calculation Engine...');
        const { calculateIncentive } = require('./services/incentiveCalculationEngine');

        const entry = {
            machine_id: machineId,
            variant_id: variantId,
            qty: 1500,
            hours_run: 8,
            workers_count: 1,
            size_changeovers: 0
        };

        const result = await calculateIncentive(entry);
        console.log('\n--- CALCULATION RESULT ---');
        console.log('Produced Qty:', 1500);
        console.log('Expected Incentive: (1.500 * 2.0) = 3000 (if rate is per mtr) OR (15 * 2.0) = 30 (if per 100mtr)');
        console.log('Actual Result:', JSON.stringify(result, null, 2));

        if (result.calculated_incentive > 0) {
            console.log('\nSUCCESS: Calculation returned a value.');
        } else {
            console.error('\nFAILURE: Calculation returned 0.');
        }

        // Cleanup
        console.log('\n6. Cleaning up...');
        await pool.query('DELETE FROM divisions WHERE id = ?', [divId]); // Cascade should handle the rest
        console.log('   - Cleanup complete.');

    } catch (error) {
        console.error('VERIFICATION FAILED:', error);
    } finally {
        process.exit();
    }
}

verifyFlow();
