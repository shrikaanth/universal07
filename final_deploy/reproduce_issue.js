const { pool } = require('./config/database');
const { calculateIncentive, findMatchingVariant } = require('./services/incentiveCalculationEngine');

async function runTest() {
    try {
        console.log('--- Starting Reproduction Test ---');

        // 1. Test 120 MM SHEATHING LINE
        const [machines] = await pool.query('SELECT * FROM machines WHERE name LIKE "%120 MM SHEATHING%" LIMIT 1');
        if (!machines.length) {
            console.error('Machine not found');
            return;
        }
        const machine = machines[0];
        console.log(`Testing Machine: ${machine.name} (ID: ${machine.id})`);

        // Test Cases
        const testCases = [
            { dia: 20, qty: 12000, desc: 'Dia 20 (Range 15.1-25), Qty 12000 (Should match Slab 2)' },
            { dia: 20, qty: 20, desc: 'Dia 20 (Range 15.1-25), Qty 20 (Should NOT match garbage Slab 1?)' },
            { dia: 42, qty: 5000, desc: 'Dia 42 (Range 40.1-45), Qty 5000 (Should match Slab 2)' }
        ];

        for (const test of testCases) {
            console.log(`\n--- Test Case: ${test.desc} ---`);

            // Find Variant
            const variant = await findMatchingVariant(machine.id, test.dia);
            if (!variant) {
                console.log('No variant found!');
                continue;
            }
            console.log(`Matched Variant: ${variant.id} - ${variant.variant_name} (Params: ${JSON.stringify(variant.param_json)})`);

            // Calculate
            const input = {
                machine_id: machine.id,
                variant_id: variant.id,
                qty: test.qty,
                hours_run: 8,
                workers_count: 1,
                size_changeovers: 0,
                cable_diameter: test.dia
            };

            const result = await calculateIncentive(input);
            console.log(`Calculated Incentive: ${result.calculated_incentive}`);
            console.log('Breakdown:', JSON.stringify(result.breakdown, null, 2));
        }

    } catch (error) {
        console.error('Test Error:', error);
    } finally {
        process.exit();
    }
}

runTest();
