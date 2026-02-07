/**
 * Comprehensive Test Suite for Incentive Calculation System
 * Tests: Machine creation, Scheme creation, Variant creation, Slab creation, and Calculation
 * 
 * Run: node test-complete-flow.js
 */

const { pool } = require('./config/database');
const { calculateIncentive, findMatchingVariant } = require('./services/incentiveCalculationEngine');

// Test counters
let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
    if (condition) {
        console.log(`  ✅ ${testName}`);
        passed++;
    } else {
        console.log(`  ❌ ${testName} ${details ? '- ' + details : ''}`);
        failed++;
    }
}

async function cleanup(testMachineId, testSchemeId) {
    try {
        // Clean up in reverse order of creation
        if (testSchemeId) {
            await pool.query('DELETE FROM scheme_slabs WHERE variant_id IN (SELECT id FROM scheme_variants WHERE scheme_id = ?)', [testSchemeId]);
            await pool.query('DELETE FROM scheme_addons WHERE scheme_id = ?', [testSchemeId]);
            await pool.query('DELETE FROM scheme_variants WHERE scheme_id = ?', [testSchemeId]);
            await pool.query('DELETE FROM incentive_schemes WHERE id = ?', [testSchemeId]);
        }
        if (testMachineId) {
            await pool.query('DELETE FROM machines WHERE id = ?', [testMachineId]);
        }
        console.log('  🧹 Cleanup completed');
    } catch (e) {
        console.log('  ⚠️ Cleanup warning:', e.message);
    }
}

async function runTests() {
    console.log('\n========================================');
    console.log('INCENTIVE CALCULATION SYSTEM - TEST SUITE');
    console.log('========================================\n');

    let testMachineId = null;
    let testSchemeId = null;
    let testVariantId = null;
    let testVariantId2 = null;
    let testSlabIds = [];

    try {
        // ========================================
        // TEST 1: Database Connection
        // ========================================
        console.log('📋 TEST 1: Database Connection');
        const [dbCheck] = await pool.query('SELECT 1 as result');
        assert(dbCheck[0].result === 1, 'Database connection verified');

        // ========================================
        // TEST 2: Get a valid section for machine creation
        // ========================================
        console.log('\n📋 TEST 2: Prerequisites Check');
        const [sections] = await pool.query('SELECT id, name FROM sections LIMIT 1');
        assert(sections.length > 0, 'Section exists for machine placement', `Found: ${sections[0]?.name}`);
        const sectionId = sections[0]?.id;

        // ========================================
        // TEST 3: Create a Test Machine
        // ========================================
        console.log('\n📋 TEST 3: Machine Creation');
        const machineCode = `TEST_MCN_${Date.now()}`;
        const [machineResult] = await pool.query(
            `INSERT INTO machines (section_id, name, code, machine_type, is_active) VALUES (?, ?, ?, ?, ?)`,
            [sectionId, 'Test Machine for Calculation', machineCode, 'Testing', true]
        );
        testMachineId = machineResult.insertId;
        assert(testMachineId > 0, 'Machine created successfully', `ID: ${testMachineId}`);

        // Verify machine exists
        const [machines] = await pool.query('SELECT * FROM machines WHERE id = ?', [testMachineId]);
        assert(machines.length === 1, 'Machine can be retrieved');
        assert(machines[0].code === machineCode, 'Machine code matches');

        // ========================================
        // TEST 4: Create Incentive Scheme
        // ========================================
        console.log('\n📋 TEST 4: Incentive Scheme Creation');
        const [schemeResult] = await pool.query(
            `INSERT INTO incentive_schemes (machine_id, scheme_name, calculation_mode, is_active, incentive_type, standard_shift_hours) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [testMachineId, 'Test Scheme', 'INCREMENTAL_TIERS', true, 'METER_BASED', 8.00]
        );
        testSchemeId = schemeResult.insertId;
        assert(testSchemeId > 0, 'Scheme created successfully', `ID: ${testSchemeId}`);

        // Verify scheme exists
        const [schemes] = await pool.query('SELECT * FROM incentive_schemes WHERE id = ?', [testSchemeId]);
        assert(schemes.length === 1, 'Scheme can be retrieved');
        assert(schemes[0].calculation_mode === 'INCREMENTAL_TIERS', 'Scheme calculation_mode is correct');

        // ========================================
        // TEST 5: Create Scheme Variants
        // ========================================
        console.log('\n📋 TEST 5: Scheme Variant Creation');

        // Variant 1: Diameter 0-50mm
        const [variant1Result] = await pool.query(
            `INSERT INTO scheme_variants (scheme_id, variant_name, param_json, rate_unit, is_active) VALUES (?, ?, ?, ?, ?)`,
            [testSchemeId, 'Small Diameter (0-50mm)', JSON.stringify({ cable_diameter: { min: 0, max: 50 } }), 'per_100_meter', true]
        );
        testVariantId = variant1Result.insertId;
        assert(testVariantId > 0, 'Variant 1 (Small) created', `ID: ${testVariantId}`);

        // Variant 2: Diameter 51-100mm
        const [variant2Result] = await pool.query(
            `INSERT INTO scheme_variants (scheme_id, variant_name, param_json, rate_unit, is_active) VALUES (?, ?, ?, ?, ?)`,
            [testSchemeId, 'Large Diameter (51-100mm)', JSON.stringify({ cable_diameter: { min: 51, max: 100 } }), 'per_100_meter', true]
        );
        testVariantId2 = variant2Result.insertId;
        assert(testVariantId2 > 0, 'Variant 2 (Large) created', `ID: ${testVariantId2}`);

        // Verify variants exist
        const [variants] = await pool.query('SELECT * FROM scheme_variants WHERE scheme_id = ?', [testSchemeId]);
        assert(variants.length === 2, 'Both variants can be retrieved');

        // ========================================
        // TEST 6: Create Scheme Slabs
        // ========================================
        console.log('\n📋 TEST 6: Scheme Slab Creation');

        // Slabs for Variant 1 (Small Diameter)
        const slabData1 = [
            { order: 1, from: 0, to: 5000, rate: 1.00 },
            { order: 2, from: 5001, to: 10000, rate: 2.00 },
            { order: 3, from: 10001, to: null, rate: 3.00 }  // Above 10000
        ];

        for (const slab of slabData1) {
            const [slabResult] = await pool.query(
                `INSERT INTO scheme_slabs (variant_id, slab_order, from_qty, to_qty, rate_value, rate_unit) VALUES (?, ?, ?, ?, ?, ?)`,
                [testVariantId, slab.order, slab.from, slab.to, slab.rate, 'per_100_meter']
            );
            testSlabIds.push(slabResult.insertId);
        }
        assert(testSlabIds.length === 3, 'Slabs for Variant 1 created', `Count: ${testSlabIds.length}`);

        // Slabs for Variant 2 (Large Diameter) - Higher rates
        const slabData2 = [
            { order: 1, from: 0, to: 3000, rate: 2.00 },
            { order: 2, from: 3001, to: 6000, rate: 4.00 },
            { order: 3, from: 6001, to: null, rate: 6.00 }
        ];

        for (const slab of slabData2) {
            const [slabResult] = await pool.query(
                `INSERT INTO scheme_slabs (variant_id, slab_order, from_qty, to_qty, rate_value, rate_unit) VALUES (?, ?, ?, ?, ?, ?)`,
                [testVariantId2, slab.order, slab.from, slab.to, slab.rate, 'per_100_meter']
            );
            testSlabIds.push(slabResult.insertId);
        }
        assert(testSlabIds.length === 6, 'Slabs for Variant 2 created', `Total: ${testSlabIds.length}`);

        // Verify slabs exist
        const [allSlabs] = await pool.query(
            'SELECT * FROM scheme_slabs WHERE variant_id IN (?, ?) ORDER BY variant_id, slab_order',
            [testVariantId, testVariantId2]
        );
        assert(allSlabs.length === 6, 'All slabs can be retrieved');

        // ========================================
        // TEST 7: Calculation with Explicit Variant Selection
        // ========================================
        console.log('\n📋 TEST 7: Calculation with Explicit Variant');

        const result1 = await calculateIncentive({
            machine_id: testMachineId,
            variant_id: testVariantId,  // Explicitly select Small Diameter variant
            qty: 8000,
            hours_run: 8,
            workers_count: 1
        });

        assert(result1.calculated_incentive > 0, 'Calculation returns positive incentive');
        assert(result1.breakdown.variant_id === testVariantId, 'Correct variant used');
        assert(result1.breakdown.variant_name === 'Small Diameter (0-50mm)', 'Variant name matches');

        // Expected: 5000 * (1.00/100) + 3000 * (2.00/100) = 50 + 60 = 110
        const expected1 = 110;
        assert(Math.abs(result1.calculated_incentive - expected1) < 0.5,
            `Calculation result correct`, `Expected: ~${expected1}, Got: ${result1.calculated_incentive}`);

        // ========================================
        // TEST 8: Calculation with Auto Variant Matching
        // ========================================
        console.log('\n📋 TEST 8: Calculation with Auto Variant Matching');

        // Test: cable_diameter=25 should match "Small Diameter (0-50mm)"
        const result2 = await calculateIncentive({
            machine_id: testMachineId,
            qty: 6000,
            hours_run: 8,
            workers_count: 1,
            cable_diameter: 25  // Should auto-match Small Diameter variant
        });

        assert(result2.calculated_incentive > 0, 'Auto-match calculation returns positive');
        assert(result2.breakdown.variant_id === testVariantId, 'Auto-matched to Small Diameter variant');

        // Expected: 5000 * (1.00/100) + 1000 * (2.00/100) = 50 + 20 = 70
        const expected2 = 70;
        assert(Math.abs(result2.calculated_incentive - expected2) < 0.5,
            `Auto-match calculation correct`, `Expected: ~${expected2}, Got: ${result2.calculated_incentive}`);

        // Test: cable_diameter=75 should match "Large Diameter (51-100mm)"
        const result3 = await calculateIncentive({
            machine_id: testMachineId,
            qty: 6000,
            hours_run: 8,
            workers_count: 1,
            cable_diameter: 75  // Should auto-match Large Diameter variant
        });

        assert(result3.breakdown.variant_id === testVariantId2, 'Auto-matched to Large Diameter variant');

        // Expected: 3000 * (2.00/100) + 3000 * (4.00/100) = 60 + 120 = 180
        const expected3 = 180;
        assert(Math.abs(result3.calculated_incentive - expected3) < 0.5,
            `Large diameter calculation correct`, `Expected: ~${expected3}, Got: ${result3.calculated_incentive}`);

        // ========================================
        // TEST 9: Worker Count Multiplier
        // ========================================
        console.log('\n📋 TEST 9: Worker Count Multiplier');

        const result4 = await calculateIncentive({
            machine_id: testMachineId,
            variant_id: testVariantId,
            qty: 5000,  // Exactly matches first slab
            hours_run: 8,
            workers_count: 3  // 3 workers
        });

        // Expected per person: 5000 * (1.00/100) = 50
        // Total: 50 * 3 = 150
        const expected4 = 150;
        assert(result4.breakdown.worker_count === 3, 'Worker count recorded correctly');
        assert(result4.breakdown.per_person_incentive === 50, 'Per-person incentive correct');
        assert(Math.abs(result4.calculated_incentive - expected4) < 0.01,
            `Total incentive with workers correct`, `Expected: ${expected4}, Got: ${result4.calculated_incentive}`);

        // ========================================
        // TEST 10: High Production (All Slabs)
        // ========================================
        console.log('\n📋 TEST 10: High Production Calculation');

        const result5 = await calculateIncentive({
            machine_id: testMachineId,
            variant_id: testVariantId,
            qty: 15000,
            hours_run: 8,
            workers_count: 1
        });

        // Expected: 5000*(1/100) + 5000*(2/100) + 5000*(3/100) = 50 + 100 + 150 = 300
        const expected5 = 300;
        assert(result5.breakdown.slabs_applied.length === 3, 'All 3 slabs applied');
        assert(Math.abs(result5.calculated_incentive - expected5) < 0.5,
            `High production calculation correct`, `Expected: ~${expected5}, Got: ${result5.calculated_incentive}`);

        // ========================================
        // TEST 11: Zero/Low Production
        // ========================================
        console.log('\n📋 TEST 11: Edge Cases');

        const result6 = await calculateIncentive({
            machine_id: testMachineId,
            variant_id: testVariantId,
            qty: 100,  // Very low production
            hours_run: 8,
            workers_count: 1
        });

        // Expected: 100 * (1.00/100) = 1
        assert(result6.calculated_incentive === 1, 'Low production calculation correct');

        // Test zero production
        const result7 = await calculateIncentive({
            machine_id: testMachineId,
            variant_id: testVariantId,
            qty: 0,
            hours_run: 8,
            workers_count: 1
        });
        assert(result7.calculated_incentive === 0, 'Zero production returns zero incentive');

        // ========================================
        // TEST 12: No Matching Variant (No cable_diameter provided)
        // ========================================
        console.log('\n📋 TEST 12: No Variant Match Scenario');

        const result8 = await calculateIncentive({
            machine_id: testMachineId,
            qty: 5000,
            hours_run: 8,
            workers_count: 1
            // No variant_id and no cable_diameter
        });

        // Should still work - will match first variant with empty conditions or first available
        assert(result8.calculated_incentive >= 0, 'Handles missing variant gracefully');

        // ========================================
        // CLEANUP
        // ========================================
        console.log('\n📋 CLEANUP');
        await cleanup(testMachineId, testSchemeId);

    } catch (error) {
        console.error('\n❌ TEST SUITE ERROR:', error.message);
        console.error(error.stack);
        failed++;

        // Attempt cleanup even on error
        await cleanup(testMachineId, testSchemeId);
    } finally {
        await pool.end();
    }

    // ========================================
    // SUMMARY
    // ========================================
    console.log('\n========================================');
    console.log('TEST SUMMARY');
    console.log('========================================');
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`📊 Total:  ${passed + failed}`);
    console.log('========================================\n');

    if (failed > 0) {
        process.exit(1);
    }
}

runTests();
