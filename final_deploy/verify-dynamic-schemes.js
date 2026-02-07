const { pool } = require('./config/database');
const { calculateIncentive } = require('./services/incentiveCalculationEngine');

async function verify() {
    console.log('Verifying Dynamic Incentive Calculation...');

    // Test Case 1: 120 EXT. -> Dia 16
    // Expected Variant: "15.1 to 25" (ID ?)
    // Rates: 10000-13000 @ 1.00

    // We need machine ID
    const [m1] = await pool.query('SELECT id FROM machines WHERE name = "120 EXT."');
    if (!m1.length) throw new Error('Machine 120 EXT. not found');
    const machineId1 = m1[0].id;

    console.log('\n--- Test 1: 120 EXT., Diameter 16mm (Should match 15.1-25) ---');
    // Qty 12000. Slab 10000-13000 @ 1.00.
    // 12000 is inside. Amount = 12000 * 1 = 12000.
    // Wait, is it incremental or flat? Code defaults to FLAT usually unless specified.
    // Seeder set "Dynamic Scheme 2026" to "FLAT_ON_TOTAL".

    try {
        const res = await calculateIncentive({
            machine_id: machineId1,
            qty: 12000,
            cable_diameter: 16,
            hours_run: 8,
            workers_count: 1
        });
        console.log(`Input: Dia 16, Qty 12000. Result: ${res.calculated_incentive}`);
        console.log('Breakdown:', JSON.stringify(res.breakdown.slabs_applied));

        if (res.calculated_incentive > 0) console.log('PASS');
        else console.error('FAIL: No incentive calculated');

    } catch (e) {
        console.error('FAIL: ', e.message);
    }

    // Test 2: 120 EXT. -> Dia 14
    // Expected Variant: "Up to 15"
    // Slabs: 11000-16000 @ 1.00.
    console.log('\n--- Test 2: 120 EXT., Diameter 14mm (Should match Up to 15) ---');
    // Qty 12000. Match. Amount 12000.
    try {
        const res = await calculateIncentive({
            machine_id: machineId1,
            qty: 12000,
            cable_diameter: 14,
            hours_run: 8
        });
        console.log(`Input: Dia 14, Qty 12000. Result: ${res.calculated_incentive}`);
        // Check if variant used is correct?
        // Engine logs it.
    } catch (e) {
        console.error('FAIL: ', e.message);
    }

    // Test 3: SIO-PAS -2 -> Cable 150 sq.mm
    // User Dump: "Cable 150 sq.mm" -> Min 150 Max 150?
    // Slabs: 9000 @ 40 (Fixed?? "9000@Rs.40.00") -> This looks like Base Production.
    // Wait, the dump says: "9000@Rs.40.00 9001-9500@ Rs 2 /100mtrs"
    // My parser logic:
    // "9000@Rs.40.00" -> Qty 9000? NO.
    // Usually "Base Production 9000".
    // "9000@Rs.40.00" -> Might mean "For 9000 qty, get Rs 40"? Or "Rate 40 for first 9000"?
    // Or "Up to 9000, rate 40"?
    // The parser treated it as Slab: Range ?-9000, Rate 40.

    // Let's verify what the parser did for SIO-PAS -2 in DB.

    console.log('\n--- Test 3: SIO-PAS -2, 150 sq.mm ---');
    const [m2] = await pool.query('SELECT id FROM machines WHERE name = "SIO-PAS -2"');
    if (m2.length) {
        const mid = m2[0].id;
        try {
            // Dia 150
            // Qty 9200.
            // Expected:
            // Slabs might be: 0-9000 @40. 9001-9500 @2/100m.
            // If Flat: defaults to highest slab? 9200 is in 9001-9500. Rate 2/100m = 0.02.
            // Incentive = 9200 * 0.02 = 184?
            // If "9000@Rs.40.00" meant "Fixed amount 40 if > something?

            // Let's see what happens.
            const res = await calculateIncentive({
                machine_id: mid,
                qty: 9200,
                cable_diameter: 150
            });
            console.log(`Input: Dia 150, Qty 9200. Result: ${res.calculated_incentive}`);
            console.log('Breakdown:', JSON.stringify(res.breakdown.slabs_applied));
        } catch (e) {
            console.error('FAIL SIO-PAS:', e.message);
        }
        // --- Test 4: PVC (R) DEPARTMENT (Bonus Check) ---
        console.log('\n--- Test 4: PVC (R) DEPARTMENT (Fault Bonus) ---');
        const [machinesPVC] = await pool.query('SELECT id FROM machines WHERE name = ?', ['PVC (R) DEPARTMENT']);
        if (machinesPVC.length > 0) {
            const machineIdPVC = machinesPVC[0].id;

            // Find variant for UP TO25
            // It likely has name "PVC (R) DEPARTMENT - UP TO25" or similar from parser
            const [variantsPVC] = await pool.query('SELECT id FROM scheme_variants WHERE scheme_id IN (SELECT id FROM incentive_schemes WHERE machine_id = ?) AND variant_name LIKE "%UP TO25%"', [machineIdPVC]);

            if (variantsPVC.length > 0) {
                const variantIdPVC = variantsPVC[0].id;

                const result = await calculateIncentive({
                    machine_id: machineIdPVC,
                    variant_id: variantIdPVC,
                    qty: 2500,
                    hours_run: 8,
                    workers_count: 1,
                    size_changeovers: 0,
                    faults_repaired: 2 // Should add 2 * 10 = 20
                });
                console.log(`Input: Machine ${machineIdPVC}, Variant ${variantIdPVC}, Qty 2500, Faults 2.`);
                console.log(`Result: ${result.calculated_incentive}`);
                console.log(`Bonus: ${JSON.stringify(result.breakdown.bonuses)}`);

            } else {
                console.log('Variant UP TO25 not found for PVC');
            }
        } else {
            console.log('PVC Machine not found for test');
        }

    }

    console.log('\nVerification Complete.');
    process.exit(0);
}

verify();
