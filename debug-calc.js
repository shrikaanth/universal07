const { calculateIncentive } = require('./backend/services/incentiveCalculationEngine');
const { pool } = require('./backend/config/database');

async function runTests() {
    console.log('Running Diagnostic Calculation Scan...\n');

    try {
        const [machines] = await pool.query("SELECT * FROM machines WHERE is_active = true");
        console.log(`Found ${machines.length} active machines.`);

        let successCount = 0;
        let failCount = 0;
        let noSchemeCount = 0;

        for (const machine of machines) {
            // Mock Input based on config
            const input = {
                machine_id: machine.id,
                qty: 1000,
                hours_run: 8,
                workers_count: 1,
                // Add common dynamic fields
                cable_diameter: 10,
                no_of_cores: 3,
                conductor_type: 'Aluminum',
                sheath_thickness: 1.0,
                wire_gauge: 10,
                strip_length: 50,
                compound_grade: 'A'
            };

            // Inject into dynamic_inputs too
            input.dynamic_inputs = { ...input };

            // Check Schemes
            const [schemes] = await pool.query('SELECT * FROM incentive_schemes WHERE machine_id = ? AND is_active = true', [machine.id]);

            if (schemes.length === 0) {
                // console.log(`[FAIL] Machine ${machine.name} (${machine.id}) - No Active Scheme`);
                noSchemeCount++;
                continue;
            }

            // Try Calculation
            try {
                const result = await calculateIncentive(input);
                if (result.calculated_incentive > 0 || result.breakdown.base_incentive >= 0) {
                    // console.log(`[PASS] Machine ${machine.name} (${machine.id}) - OK`);
                    successCount++;
                } else if (result.breakdown.error) {
                    console.log(`[FAIL] Machine ${machine.name} (${machine.id}) - Error: ${result.breakdown.error}`);
                    // Fetch variants to see why
                    const [variants] = await pool.query('SELECT * FROM scheme_variants WHERE scheme_id = ?', [schemes[0].id]);
                    console.log(`       Available Variants (${variants.length}):`, variants.map(v => v.param_json));
                    failCount++;
                }
            } catch (e) {
                console.log(`[CRASH] Machine ${machine.name} (${machine.id}) - Exception: ${e.message}`);
                failCount++;
            }
        }

        console.log('\n--- Summary ---');
        console.log(`Total Machines: ${machines.length}`);
        console.log(`Successful Matches: ${successCount}`);
        console.log(`Failed Matches: ${failCount}`);
        console.log(`No Scheme Configured: ${noSchemeCount}`);

    } catch (error) {
        console.error('Scan Error:', error);
    } finally {
        await pool.end();
    }
}

runTests();
