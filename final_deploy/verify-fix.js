const { pool } = require('./config/database');
const { calculateIncentive, findMatchingVariant } = require('./services/incentiveCalculationEngine');

async function runTest() {
    try {
        console.log('--- Verification Test ---');

        // Test 1: 120 MM SHEATHING LINE
        const [machines] = await pool.query('SELECT * FROM machines WHERE name LIKE "%120 EXT%" LIMIT 1');
        if (!machines.length) {
            console.error('Machine not found');
            return;
        }
        const machine = machines[0];
        console.log(`Machine: ${machine.name}`);

        // Test Case: Dia 20, Qty 12000
        // Expected: Should match "15.1 to 25" variant.
        // Slabs: 10000-13000 @ 1.
        // Calculation Mode: FLAT_ON_TOTAL (default) -> If 12000 is in [10000, 13000], Rate is 1. Total = 12000.

        const testDia = 20;
        const testQty = 12000;

        const variant = await findMatchingVariant(machine.id, testDia);
        console.log(`Matched Variant: ${variant.variant_name}`);

        const input = {
            machine_id: machine.id,
            variant_id: variant.id,
            qty: testQty,
            hours_run: 8,
            workers_count: 1,
            size_changeovers: 0,
            cable_diameter: testDia
        };

        const result = await calculateIncentive(input);
        console.log(`Qty: ${testQty}, Incentive: ${result.calculated_incentive}`);
        console.log('Breakdown Slabs:', JSON.stringify(result.breakdown.slabs_applied, null, 2));

        // Test Case 2: Dia 42, Qty 6000
        // Variant "40.1 to 45"
        // Slab: 5000-7000 @ 2
        // Expected: 12000
        const testDia2 = 42;
        const testQty2 = 6000;
        const variant2 = await findMatchingVariant(machine.id, testDia2);
        console.log(`\nMatched Variant 2: ${variant2.variant_name}`);

        const result2 = await calculateIncentive({ ...input, variant_id: variant2.id, qty: testQty2, cable_diameter: testDia2 });
        console.log(`Qty: ${testQty2}, Incentive: ${result2.calculated_incentive}`);

        // Test Case 3: Dia 20, Qty 20 (The Danger Case)
        // Should NOT match the removed slab. Should be 0.
        const testQty3 = 20;
        console.log(`\n--- Test Case 3: Dia 20, Qty 20 ---`);
        const result3 = await calculateIncentive({ ...input, qty: testQty3 });
        console.log(`Qty: ${testQty3}, Incentive: ${result3.calculated_incentive}`);
        console.log('Breakdown Slabs:', JSON.stringify(result3.breakdown.slabs_applied, null, 2));

    } catch (error) {
        console.error('Test Error:', error);
    } finally {
        process.exit();
    }
}

runTest();
