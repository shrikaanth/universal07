const { pool } = require('./config/database');
const { calculateIncentive } = require('./services/incentiveCalculationEngine');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function runVerification() {
    console.log('Starting Comprehensive Verification...');
    const reportFile = path.join(__dirname, 'verification_report.md');
    const logStream = fs.createWriteStream(reportFile);

    log("## Comprehensive Incentive Verification Report");
    log(`Date: ${new Date().toISOString()}`);
    log("| Machine | Scheme | Variant | Test Case | Qty | Rate | Expected | Actual | Status |");
    log("|---|---|---|---|---|---|---|---|---|");

    try {
        // 1. Fetch All Machines with Schemes
        const [machines] = await pool.query(`
            SELECT m.id, m.name, m.code, m.section_id, 
                   s.id as scheme_id, s.scheme_name, s.calculation_mode
            FROM machines m
            JOIN incentive_schemes s ON m.id = s.machine_id
            WHERE s.is_active = true
        `);

        console.log(`Found ${machines.length} machines with active schemes.`);
        let passCount = 0;
        let failCount = 0;
        let skipCount = 0;

        for (const machine of machines) {
            // Fetch Variants
            const [variants] = await pool.query(`
                SELECT * FROM scheme_variants WHERE scheme_id = ? AND is_active = true
            `, [machine.scheme_id]);

            if (variants.length === 0) {
                // log(`| ${machine.name} | ${machine.scheme_name} | - | No Variants | - | - | - | - | SKIP |`);
                skipCount++;
                continue;
            }

            for (const variant of variants) {
                // Fetch Slabs
                const [slabs] = await pool.query(`
                    SELECT * FROM scheme_slabs WHERE variant_id = ? ORDER BY slab_order
                `, [variant.id]);

                if (slabs.length === 0) {
                    // log(`| ${machine.name} | ${machine.scheme_name} | ${variant.variant_name} | No Slabs | - | - | - | - | SKIP |`);
                    skipCount++;
                    continue;
                }

                // Generate Test Cases per Slab
                for (const slab of slabs) {
                    const from = parseFloat(slab.from_qty);
                    const to = slab.to_qty ? parseFloat(slab.to_qty) : (from + 1000); // Test range if open ended
                    const rate = parseFloat(slab.rate_value);
                    const unit = slab.rate_unit;

                    // Test Points: Mid-point
                    const testQty = Math.floor((from + to) / 2);

                    // Simple Expectation Logic (Base on FLAT_ON_TOTAL which is default)
                    let expectedIncentive = 0;
                    if (unit === 'Rs_per_100mtr') {
                        expectedIncentive = (testQty / 100) * rate;
                    } else if (unit === 'Rs_per_mtr') {
                        expectedIncentive = testQty * rate;
                    }

                    // Run Calculation
                    try {
                        const result = await calculateIncentive({
                            machine_id: machine.id,
                            variant_id: variant.id,
                            qty: testQty,
                            hours_run: 8,     // Default
                            workers_count: 1, // Default
                            size_changeovers: 0 // Default
                        });

                        const actual = result.calculated_incentive;
                        const tolerance = 0.01;
                        const passed = Math.abs(actual - expectedIncentive) < tolerance;
                        const status = passed ? '✅ PASS' : '❌ FAIL';

                        if (passed) passCount++;
                        else failCount++;

                        log(`| ${machine.name} | ${machine.scheme_name} | ${variant.variant_name} | Slab ${slab.slab_order} (${from}-${slab.to_qty || 'Inf'}) | ${testQty} | ${rate}/${unit} | ${expectedIncentive.toFixed(2)} | ${actual.toFixed(2)} | ${status} |`);

                    } catch (e) {
                        log(`| ${machine.name} | ${machine.scheme_name} | ${variant.variant_name} | Error | ${testQty} | - | - | ${e.message} | ❌ ERROR |`);
                        failCount++;
                    }
                }
            }
        }

        console.log(`Verification Complete. Pass: ${passCount}, Fail: ${failCount}, Skip: ${skipCount}`);
        console.log(`Report written to ${reportFile}`);

    } catch (e) {
        console.error('Fatal Error:', e);
    } finally {
        logStream.end();
        await pool.end();
    }

    function log(msg) {
        logStream.write(msg + '\n');
    }
}

runVerification();
