const { pool } = require('../config/database');

/**
 * Incentive Calculation Engine
 * Supports THREE incentive calculation methods:
 * 
 * 1. METER_BASED - Standard: FLOOR(qty, 100) / 100 * rate
 *    Used for: Continuous extrusion/sheathing machines
 * 
 * 2. TIME_ADJUSTED - (qty * std_hours / actual_hours) / 100 * rate
 *    Used for: Lapping Machine, setup-heavy machines
 * 
 * 3. HOURLY_ONLY - actual_hours * hourly_rate
 *    Used for: Pure hourly incentive machines
 */

/**
 * Calculate incentive for a production entry
 * @param {Object} entry - Production entry details
 * @returns {Object} JSON result { calculation_details, incentive_amount }
 */
async function calculateIncentive(entry) {
    const { machine_id, variant_id, qty, hours_run, workers_count, size_changeovers } = entry;

    // 1. Fetch Scheme & Variant Details with incentive_type
    console.log(`Calculating for Machine: ${machine_id}, Variant: ${variant_id}, Qty: ${qty}, Hours: ${hours_run}`);

    let variant = null;
    let incentiveType = 'METER_BASED'; // Default
    let standardShiftHours = 8; // Default

    if (variant_id) {
        const [variants] = await pool.query(
            `SELECT v.*, s.calculation_mode, s.incentive_type, s.standard_shift_hours
             FROM scheme_variants v
             JOIN incentive_schemes s ON v.scheme_id = s.id
             WHERE v.id = ? AND v.is_active = true`,
            [variant_id]
        );
        if (variants.length > 0) {
            variant = variants[0];
            incentiveType = variant.incentive_type || 'METER_BASED';
            standardShiftHours = parseFloat(variant.standard_shift_hours) || 8;
        }
    }

    // 1.1 Dynamic Selection if Variant ID not explicit but Diameter is present
    if (!variant && entry.cable_diameter) {
        variant = await findMatchingVariant(machine_id, entry.cable_diameter);
        if (variant) {
            console.log(`Dynamically selected variant: ${variant.variant_name} (ID: ${variant.id}) for Diameter: ${entry.cable_diameter}`);
            entry.variant_id = variant.id;
            incentiveType = variant.incentive_type || 'METER_BASED';
            standardShiftHours = parseFloat(variant.standard_shift_hours) || 8;
        }
    }

    if (!variant) {
        console.error('Variant not found or inactive');
        throw new Error('Invalid or inactive variant (Could not determine based on Diameter)');
    }

    console.log(`Incentive Type: ${incentiveType}, Standard Shift Hours: ${standardShiftHours}`);

    // 2. Fetch Slabs
    const [slabs] = await pool.query(
        `SELECT * FROM scheme_slabs 
         WHERE variant_id = ? 
         ORDER BY slab_order ASC`,
        [variant.id]
    );
    console.log(`Fetched ${slabs.length} slabs for variant ${variant.id}`);

    let totalIncentive = 0;
    const breakdown = {
        scheme_id: variant.scheme_id,
        variant_id: variant.id,
        mode: variant.calculation_mode,
        incentive_type: incentiveType,
        standard_shift_hours: standardShiftHours,
        actual_hours: hours_run,
        original_qty: qty,
        slabs_applied: []
    };

    // =====================================================
    // 3. CALCULATION LOGIC BASED ON INCENTIVE TYPE
    // =====================================================

    if (incentiveType === 'HOURLY_ONLY') {
        // HOURLY_ONLY: Incentive = Actual Hours × Hourly Rate
        // Rate is fetched from first slab with Rs_per_hour unit
        const hourlySlab = slabs.find(s => s.rate_unit === 'Rs_per_hour');
        if (hourlySlab) {
            const actualHours = parseFloat(hours_run) || 0;
            const hourlyRate = parseFloat(hourlySlab.rate_value);
            totalIncentive = actualHours * hourlyRate;

            breakdown.calculation_method = 'HOURLY_ONLY';
            breakdown.formula = `${actualHours} hours × Rs ${hourlyRate}/hour`;
            breakdown.slabs_applied.push({
                slab_id: hourlySlab.id,
                hours_used: actualHours,
                rate: hourlyRate,
                unit: 'Rs_per_hour',
                amount: totalIncentive
            });
        } else {
            console.warn('No hourly rate slab found, falling back to first slab');
            if (slabs.length > 0) {
                const actualHours = parseFloat(hours_run) || 0;
                const hourlyRate = parseFloat(slabs[0].rate_value);
                totalIncentive = actualHours * hourlyRate;
                breakdown.slabs_applied.push({
                    slab_id: slabs[0].id,
                    hours_used: actualHours,
                    rate: hourlyRate,
                    unit: 'Rs_per_hour',
                    amount: totalIncentive
                });
            }
        }

    } else if (incentiveType === 'TIME_ADJUSTED') {
        // TIME_ADJUSTED: Adjusted Meters = (Qty × Std Hours) / Actual Hours
        // Then: Incentive = (Adjusted Meters / 100) × Rate
        const actualHours = parseFloat(hours_run) || standardShiftHours;
        const adjustedQty = (qty * standardShiftHours) / actualHours;

        breakdown.calculation_method = 'TIME_ADJUSTED';
        breakdown.adjusted_qty = adjustedQty;
        breakdown.formula = `(${qty} × ${standardShiftHours}) / ${actualHours} = ${adjustedQty.toFixed(2)} adjusted meters`;

        // Apply slab matching on adjusted quantity
        totalIncentive = calculateWithSlabs(adjustedQty, slabs, variant.calculation_mode, breakdown, hours_run, workers_count);

    } else {
        // METER_BASED (Default): FLOOR(qty / 100) * 100, then (counted / 100) × rate
        const countedMeters = Math.floor(qty / 100) * 100;

        breakdown.calculation_method = 'METER_BASED';
        breakdown.counted_meters = countedMeters;
        breakdown.formula = `FLOOR(${qty} / 100) × 100 = ${countedMeters} counted meters`;

        // Apply slab matching on counted quantity
        totalIncentive = calculateWithSlabs(qty, slabs, variant.calculation_mode, breakdown, hours_run, workers_count);
    }

    // 4. Bonus Calculation (same for all types)
    const [bonuses] = await pool.query(
        `SELECT * FROM machine_bonus_rules WHERE machine_id = ? AND is_active = true`,
        [machine_id]
    );

    const bonusBreakdown = [];
    let totalBonus = 0;

    for (const rule of bonuses) {
        let bonusAmount = 0;
        if (rule.bonus_type === 'size_changeover') {
            bonusAmount = (size_changeovers || 0) * parseFloat(rule.amount);
        } else if (rule.bonus_type === 'fault_repair') {
            bonusAmount = (entry.faults_repaired || 0) * parseFloat(rule.amount);
        }

        if (bonusAmount > 0) {
            totalBonus += bonusAmount;
            bonusBreakdown.push({
                rule_id: rule.id,
                type: rule.bonus_type,
                count: rule.bonus_type === 'size_changeover' ? size_changeovers : (entry.faults_repaired || 0),
                rate: rule.amount,
                amount: bonusAmount
            });
        }
    }

    totalIncentive += totalBonus;

    return {
        calculated_incentive: totalIncentive,
        breakdown: {
            ...breakdown,
            bonuses: bonusBreakdown,
            total_bonus: totalBonus
        }
    };
}

/**
 * Helper function to apply slab-based calculation
 */
function calculateWithSlabs(qty, slabs, calcMode, breakdown, hours_run, workers_count) {
    let totalIncentive = 0;

    if (calcMode === 'FLAT_ON_TOTAL') {
        let matchedSlab = null;
        for (const slab of slabs) {
            const from = parseFloat(slab.from_qty);
            const to = slab.to_qty ? parseFloat(slab.to_qty) : Infinity;

            if (qty >= from && qty <= to) {
                console.log(`  MATCH! Qty ${qty} is between ${from} and ${to}`);
                matchedSlab = slab;
            } else {
                console.log(`  No Match: Qty ${qty} not in [${from}, ${to}]`);
            }
        }

        if (matchedSlab) {
            const amount = applyRate(qty, matchedSlab.rate_value, matchedSlab.rate_unit, hours_run, workers_count);
            totalIncentive = amount;
            breakdown.slabs_applied.push({
                slab_id: matchedSlab.id,
                qty_used: qty,
                rate: matchedSlab.rate_value,
                unit: matchedSlab.rate_unit,
                amount: amount
            });
        }

    } else if (calcMode === 'INCREMENTAL_TIERS') {
        for (const slab of slabs) {
            const from = parseFloat(slab.from_qty);
            const to = slab.to_qty ? parseFloat(slab.to_qty) : Infinity;
            const overlapStart = Math.max(from, 0);
            const overlapEnd = Math.min(qty, to);

            if (overlapEnd > overlapStart) {
                const slabQty = overlapEnd - overlapStart;
                if (slabQty > 0) {
                    const amount = applyRate(slabQty, slab.rate_value, slab.rate_unit, hours_run, workers_count);
                    totalIncentive += amount;
                    breakdown.slabs_applied.push({
                        slab_id: slab.id,
                        qty_used: slabQty,
                        rate: slab.rate_value,
                        unit: slab.rate_unit,
                        amount: amount
                    });
                }
            }
        }
    }

    return totalIncentive;
}

function applyRate(qty, rate, unit, hours, workers) {
    const r = parseFloat(rate);
    // Handle both old format (Rs_per_100mtr) and new format (per_100_meter)
    switch (unit) {
        case 'Rs_per_100mtr':
        case 'per_100_meter':
        case 'per_100m':
            return (qty / 100) * r;
        case 'Rs_per_mtr':
        case 'per_meter':
            return qty * r;
        case 'Rs_per_hour':
        case 'per_hour':
            return (hours || 0) * r;
        case 'Rs_per_worker':
        case 'per_worker':
            return (workers || 0) * r;
        case 'fixed_amount':
        case 'flat':
            return r;
        case 'per_kg':
        case 'Rs_per_kg':
            return qty * r; // Assuming qty is in kg for kg-based
        case 'per_km':
        case 'Rs_per_km':
            return (qty / 1000) * r; // Convert meters to km
        default:
            console.warn(`Unknown rate unit: ${unit}, defaulting to per_100_meter calculation`);
            return (qty / 100) * r; // Default to per 100m instead of 0
    }
}

const findMatchingVariant = async (machine_id, diameter) => {
    try {
        console.log(`Finding variant for Machine ${machine_id}, Dia ${diameter}`);
        // 1. Get Active Scheme
        const [schemes] = await pool.query(
            `SELECT id, calculation_mode FROM incentive_schemes WHERE machine_id = ? AND is_active = true`,
            [machine_id]
        );
        if (!schemes.length) {
            console.log('No active schemes found for machine');
            return null;
        }

        // Needed to pass calculation_mode if we return v directly?
        // Wait, calculateIncentive query joins valid mode.
        // But here we return v which comes from scheme_variants.
        // We should attach calculation_mode.
        const schemeId = schemes[0].id; // Assign first scheme
        const calcMode = schemes[0].calculation_mode;

        // 2. Get Variants
        const [variants] = await pool.query(
            `SELECT * FROM scheme_variants WHERE scheme_id IN (?) AND is_active = true`,
            [schemes.map(s => s.id)]
        );

        for (const v of variants) {
            let params = {};
            try {
                params = typeof v.param_json === 'string' ? JSON.parse(v.param_json) : v.param_json;
            } catch (e) {
                console.error('JSON Parse error for variant', v.id, v.param_json);
            }

            console.log(`Checking Variant ${v.id}:`, JSON.stringify(params));
            if (Object.keys(params).length === 0) continue;

            const dia = parseFloat(diameter);
            let match = true;

            if (params.min_dia !== undefined && dia < parseFloat(params.min_dia)) match = false;
            if (params.max_dia !== undefined && dia > parseFloat(params.max_dia)) match = false;

            if (match) {
                console.log('Match found:', v.id);
                v.calculation_mode = calcMode; // Attach mode!
                return v;
            }
        }

        const debugInfo = variants.map(v => ({ id: v.id, params: v.param_json })).slice(0, 5);
        throw new Error(`No matching variant found for Machine ${machine_id}, Dia ${diameter}. Checked ${variants.length} active variants. Top 5: ${JSON.stringify(debugInfo)}`);

    } catch (error) {
        console.error('findMatchingVariant Error:', error);
        throw error;
    }
};

module.exports = { calculateIncentive, findMatchingVariant };
