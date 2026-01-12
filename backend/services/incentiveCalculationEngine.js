const { pool } = require('../config/database');

/**
 * Calculate incentive for a production entry
 * @param {Object} entry - Production entry details
 * @returns {Object} JSON result { calculation_details, incentive_amount }
 */
async function calculateIncentive(entry) {
    const { machine_id, variant_id, qty, hours_run, workers_count, size_changeovers } = entry;

    // 1. Fetch Scheme & Variant Details
    console.log(`Calculating for Machine: ${machine_id}, Variant: ${variant_id}, Qty: ${qty}`);

    let variant = null;

    if (variant_id) {
        const [variants] = await pool.query(
            `SELECT v.*, s.calculation_mode 
             FROM scheme_variants v
             JOIN incentive_schemes s ON v.scheme_id = s.id
             WHERE v.id = ? AND v.is_active = true`,
            [variant_id]
        );
        if (variants.length > 0) variant = variants[0];
    }

    // 1.1 Dynamic Selection if Variant ID not explicit but Diameter is present
    if (!variant && entry.cable_diameter) {
        variant = await findMatchingVariant(machine_id, entry.cable_diameter);
        if (variant) {
            console.log(`Dynamically selected variant: ${variant.variant_name} (ID: ${variant.id}) for Diameter: ${entry.cable_diameter}`);
            // Update entry object for consistency
            entry.variant_id = variant.id;
        }
    }

    if (!variant) {
        console.error('Variant not found or inactive');
        throw new Error('Invalid or inactive variant (Could not determine based on Diameter)');
    }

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
        slabs_applied: []
    };

    // 3. Calculation Logic
    if (variant.calculation_mode === 'FLAT_ON_TOTAL') {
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

    } else if (variant.calculation_mode === 'INCREMENTAL_TIERS') {
        let remainingQty = qty;
        for (const slab of slabs) {
            if (remainingQty <= 0) break;
            const from = parseFloat(slab.from_qty);
            const to = slab.to_qty ? parseFloat(slab.to_qty) : Infinity;
            const slabStart = from;
            const slabEnd = to;
            const overlapStart = Math.max(slabStart, 0);
            const overlapEnd = Math.min(qty, slabEnd);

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

    // 4. Bonus Calculation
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

function applyRate(qty, rate, unit, hours, workers) {
    const r = parseFloat(rate);
    switch (unit) {
        case 'Rs_per_100mtr': return (qty / 100) * r;
        case 'Rs_per_mtr': return qty * r;
        case 'Rs_per_hour': return (hours || 0) * r;
        case 'Rs_per_worker': return (workers || 0) * r;
        case 'fixed_amount': return r;
        default: return 0;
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
