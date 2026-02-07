const { calculateIncentive } = require('./services/incentiveCalculationEngine');
const { pool } = require('./config/database');

async function runTests() {
    console.log('Running Diagnostic Calculation Tests...\n');

    try {
        // Test Case 1: Basic Machine with Standard Variant
        // Assumptions: Machine exists, Variant exists. 
        // We will query a known machine first to get real IDs.
        const [machines] = await pool.query("SELECT * FROM machines LIMIT 1");
        if (machines.length === 0) {
            console.log("No machines found to test.");
            return;
        }
        const machine = machines[0];
        console.log(`Testing with Machine: ${machine.name} (ID: ${machine.id})`);

        // Fetch Scheme/Variant info to debug ranges
        const [schemes] = await pool.query('SELECT * FROM incentive_schemes WHERE machine_id = ? AND is_active = true', [machine.id]);
        if (schemes.length > 0) {
            const scheme = schemes[0];
            const [variants] = await pool.query('SELECT * FROM scheme_variants WHERE scheme_id = ?', [scheme.id]);
            const variant = variants[0]; // Assuming first variant picked
            console.log(`\n--- Debug Data for Scheme ${scheme.id} / Variant ${variant?.id} ---`);

            const [slabs] = await pool.query('SELECT * FROM scheme_slabs WHERE variant_id = ? ORDER BY slab_order', [variant?.id]);
            console.log('Slabs Config:', slabs.map(s => ({ id: s.id, order: s.slab_order, from: s.from_qty, to: s.to_qty, rate: s.rate_value })));

            const [addons] = await pool.query('SELECT * FROM scheme_addons WHERE scheme_id = ?', [scheme.id]);
            console.log('Addons Config:', addons.map(a => ({ name: a.addon_name, type: a.addon_type, rate: a.rate_value })));
        }

        // Mock Input
        const input1 = {
            machine_id: machine.id,
            qty: 10000,          // High quantity to trigger slabs
            hours_run: 8,
            workers_count: 2,    // Test multiplier
            addons: [
                { name: "Cleaning", count: 2 } // Valid addon
            ],
            // Dynamic inputs to force variant match if needed
            cable_diameter: 10
        };

        console.log('\n--- Test Case 1: Standard Input ---');
        console.log('Input:', JSON.stringify(input1, null, 2));

        try {
            const result1 = await calculateIncentive(input1);
            console.log('Result:', JSON.stringify(result1, null, 2));

            // Validation Logic
            const base = result1.breakdown.base_incentive;
            const addons = result1.breakdown.addons_total;
            const perPerson = base + addons;
            const expectedTotal = perPerson * input1.workers_count;

            console.log(`\nValidation:`);
            console.log(`Base (${base}) + Addons (${addons}) = PerPerson (${perPerson})`);
            console.log(`PerPerson (${perPerson}) * Workers (${input1.workers_count}) = Total (${result1.calculated_incentive})`);

            if (Math.abs(result1.calculated_incentive - expectedTotal) < 0.1) {
                console.log('✅ Math Check PASSED');
            } else {
                console.log('❌ Math Check FAILED');
            }

        } catch (err) {
            console.error('Test 1 Failed:', err.message);
        }

    } catch (error) {
        console.error('Test Runner Error:', error);
    } finally {
        await pool.end();
    }
}

runTests();
