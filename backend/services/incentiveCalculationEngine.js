const { pool } = require('../config/database');

/**
 * Universal Incentive Calculation Engine
 * Implements the 5-Step Pipeline:
 * A. Selection (Machine + Date + Variant Keys)
 * B. Qualifying Quantity (Time Adjust, Rounding, Baseline)
 * C. Slab Application (Flat vs Incremental)
 * D. Rate Unit Normalization (per_100m, per_kg, etc.)
 * E. Add-ons (Size changes, events, etc.)
 */

// Rate Unit Constants
const UNITS = {
    PER_100_METER: 'per_100_meter',
    PER_METER: 'per_meter',
    PER_KG: 'per_kg',
    PER_100_KG: 'per_100_kg',
    PER_PIECE: 'per_piece',
    PER_HOUR: 'per_hour',
    FIXED: 'fixed_amount'
};

/**
 * Main Calculation Function
 * @param {Object} entry - { machine_id, qty, hours_run, workers_count, variant_id, ...dynamicKeys }
 */
async function calculateIncentive(entry) {
    const { machine_id, qty, hours_run, workers_count, variant_id } = entry;
    // const dynamicKeys = entry; // All entry fields can be used for matching

    console.log(`[Universal Engine] Calculating for Machine ${machine_id}, Qty: ${qty}, Hours: ${hours_run}, VariantID: ${variant_id || 'auto'}`);

    // =================================================================
    // STEP A: SELECT CORRECT SCHEME VARIANT
    // If variant_id is explicitly provided, use that variant directly
    // Otherwise, fall back to automatic variant matching
    // =================================================================
    let variant = null;

    if (variant_id) {
        // User explicitly selected a variant - fetch it directly
        const [variants] = await pool.query(
            `SELECT sv.*, isch.calculation_mode, isch.incentive_type as scheme_incentive_type, 
                    isch.standard_shift_hours as scheme_standard_hours, isch.id as scheme_id
             FROM scheme_variants sv
             JOIN incentive_schemes isch ON sv.scheme_id = isch.id
             WHERE sv.id = ? AND sv.is_active = true`,
            [variant_id]
        );

        if (variants.length > 0) {
            variant = variants[0];
            // Merge scheme defaults if null in variant
            variant.incentive_type = variant.incentive_type || variant.scheme_incentive_type;
            variant.standard_shift_hours = variant.standard_shift_hours || variant.scheme_standard_hours;
            console.log(`[Universal Engine] Using explicitly selected Variant: ${variant.id} (${variant.variant_name})`);
        }
    }

    // If no variant_id provided or variant not found, fall back to automatic matching
    if (!variant) {
        variant = await selectVariant(machine_id, entry);
    }

    if (!variant) {
        console.warn(`[Universal Engine] No matching variant found for Machine ${machine_id}`);
        // Return 0 incentive but valid structure
        return { calculated_incentive: 0, breakdown: { error: 'No matching scheme variant found' } };
    }

    console.log(`[Universal Engine] Selected Variant: ${variant.id} (${variant.variant_name})`);

    // =================================================================
    // STEP B: DETERMINE QUALIFYING QUANTITY
    // =================================================================
    const adjustmentResult = calculateQualifyingQty(qty, hours_run, variant);
    const qualifyingQty = adjustmentResult.qualifyingQty;

    // =================================================================
    // STEP C: APPLY SLAB MODE & RATE UNIT (Step D merged in logic)
    // =================================================================

    // Fetch Slabs
    const [slabs] = await pool.query(
        `SELECT * FROM scheme_slabs WHERE variant_id = ? ORDER BY slab_order ASC`,
        [variant.id]
    );

    const slabResult = applySlabs(qualifyingQty, slabs, variant, hours_run, workers_count);

    // =================================================================
    // STEP E: ADD-ONS & DISQUALIFICATIONS
    // =================================================================
    const addonsResult = await calculateAddons(entry, variant.scheme_id);

    // =================================================================
    // FINAL TOTAL
    // =================================================================
    // F. Final Total (Multiplied by Worker Count)
    const workerCount = Math.max(1, workers_count || 1);
    const perPersonIncentive = slabResult.totalAmount + addonsResult.totalAddons;
    const totalIncentive = perPersonIncentive * workerCount;

    return {
        calculated_incentive: parseFloat(totalIncentive.toFixed(2)),
        breakdown: {
            scheme_id: variant.scheme_id,
            variant_id: variant.id,
            variant_name: variant.variant_name,

            // Step A Info
            selected_params: variant.param_json,

            // Step B Info
            original_qty: qty,
            actual_hours: hours_run,
            standard_hours: variant.standard_shift_hours,
            adjustment_method: variant.incentive_type,
            qualifying_qty: qualifyingQty,
            adjustment_details: adjustmentResult.details,

            // Step C & D Info
            calculation_mode: variant.calculation_mode || 'FLAT_ON_TOTAL',
            base_incentive: slabResult.totalAmount,
            slabs_applied: slabResult.slabsApplied,

            // Step E Info
            addons_total: addonsResult.totalAddons,
            addons_breakdown: addonsResult.breakdown,

            // Final Stats
            worker_count: workerCount,
            per_person_incentive: parseFloat(perPersonIncentive.toFixed(2))
        }
    };
}

/**
 * Step A: Deterministic Selection
 * Matches entry fields against variant conditions (JSON)
 */
async function selectVariant(machineId, entry) {
    // 1. Get Active Machine Scheme
    const [schemes] = await pool.query(
        `SELECT id, calculation_mode, standard_shift_hours, incentive_type 
         FROM incentive_schemes 
         WHERE machine_id = ? AND is_active = true 
         ORDER BY id DESC LIMIT 1`,
        [machineId]
    );

    console.log(`[DEBUG] Found schemes for Machine ${machineId}:`, schemes.length);
    if (!schemes.length) return null;
    const scheme = schemes[0];

    // 2. Fetch all variants
    const [variants] = await pool.query(
        `SELECT * FROM scheme_variants WHERE scheme_id = ? AND is_active = true`,
        [scheme.id]
    );
    console.log(`[DEBUG] Found variants for Scheme ${scheme.id}:`, variants.map(v => v.variant_name));

    // 3. Match Logic
    for (const v of variants) {
        // Merge scheme defaults if null in variant
        v.incentive_type = v.incentive_type || scheme.incentive_type;
        v.standard_shift_hours = v.standard_shift_hours || scheme.standard_shift_hours;
        v.calculation_mode = scheme.calculation_mode;

        let conditions = {};
        try {
            conditions = typeof v.param_json === 'string' ? JSON.parse(v.param_json) : v.param_json;
        } catch (e) {
            console.error('Invalid JSON in variant', v.id);
            continue;
        }

        console.log(`[DEBUG] Checking Variant ${v.id}. Conditions:`, JSON.stringify(conditions));

        let isMatch = true;
        for (const [key, requirement] of Object.entries(conditions)) {
            // Skip legacy keys handled below
            if (key === 'min_dia' || key === 'max_dia') continue;

            const entryValue = entry[key];
            console.log(`   -> Check Key "${key}": Req=${JSON.stringify(requirement)}, EntryVal=${entryValue}`);

            // Range Match
            if (typeof requirement === 'object') {
                if (requirement.min !== undefined && parseFloat(entryValue) < parseFloat(requirement.min)) { isMatch = false; console.log('      FAIL: Below Min'); }
                if (requirement.max !== undefined && parseFloat(entryValue) > parseFloat(requirement.max)) { isMatch = false; console.log('      FAIL: Above Max'); }
            } else {
                // Exact Match
                if (String(entryValue) !== String(requirement)) { isMatch = false; console.log(`      FAIL: Exact Mismatch (${entryValue} != ${requirement})`); }
            }
        }

        // Legacy Support logic (min_dia vs cable_diameter)
        if (conditions.min_dia !== undefined || conditions.max_dia !== undefined) {
            const dia = parseFloat(entry.cable_diameter);
            console.log(`   -> Check Legacy Dia: ${dia} vs [${conditions.min_dia}, ${conditions.max_dia}]`);
            if (conditions.min_dia !== undefined && dia < parseFloat(conditions.min_dia)) { isMatch = false; console.log('      FAIL: Below Min Dia'); }
            if (conditions.max_dia !== undefined && dia > parseFloat(conditions.max_dia)) { isMatch = false; console.log('      FAIL: Above Max Dia'); }
        }

        if (isMatch) {
            console.log(`   -> MATCHED Variant ${v.id}`);
            return v;
        }
    }
    return null;
}

/**
 * Step B: Qualifying Quantity Adjustment
 */
function calculateQualifyingQty(qty, actualHours, variant) {
    let q = parseFloat(qty);
    const details = [];
    const stdHours = parseFloat(variant.standard_shift_hours) || 8;
    const hrs = parseFloat(actualHours) || stdHours;

    // 1. Time Adjustment
    if (variant.incentive_type === 'TIME_ADJUSTED') {
        const adjusted = (q * stdHours) / hrs;
        details.push(`Time Adjustment: (${q} * ${stdHours}) / ${hrs} = ${adjusted.toFixed(2)}`);
        q = adjusted;
    }

    // 2. Rounding (Floor to Step)
    const step = parseFloat(variant.rounding_step);
    if (step > 0) {
        // e.g. Step = 100. Qty 7650 -> 7600
        // Formula: Math.floor(7650 / 100) * 100
        const method = variant.rounding_method || 'FLOOR';
        if (method === 'FLOOR') {
            const rounded = Math.floor(q / step) * step;
            if (rounded !== q) details.push(`Rounding (Floor ${step}): ${q} -> ${rounded}`);
            q = rounded;
        }
        // Add CEIL if needed
    } else {
        // Default legacy behavior: If 'METER_BASED' and 'per_100_meter' usually implies flooring?
        // No, we rely on rounding_step now.
        // If rounding_step is 0, we use raw qty.
    }

    // 3. Baseline (Below Line)
    const baseline = parseFloat(variant.baseline_qty) || 0;
    if (baseline > 0) {
        // Assuming "ONLY_ABOVE_BASELINE" behavior as standard for baseline
        const aboveBase = Math.max(0, q - baseline);
        details.push(`Baseline Deduction: ${q} - ${baseline} = ${aboveBase}`);
        q = aboveBase;
    }

    return { qualifyingQty: q, details };
}

/**
 * Step C & D: Apply Slabs & Rate Unit
 */
function applySlabs(qty, slabs, variant, hours, workers) {
    let totalAmount = 0;
    const applied = [];
    const mode = variant.calculation_mode || 'FLAT_ON_TOTAL';
    const variantUnit = variant.rate_unit; // May override slab unit?

    // Helper to calculate amount for a chunk of qty
    const calcAmount = (q, rate, unit) => {
        const r = parseFloat(rate);
        const u = unit || variantUnit || 'per_100_meter'; // Fallback

        // Normalize Unit
        switch (u) {
            case 'per_100_meter':
            case 'Rs_per_100mtr': return (q / 100) * r;

            case 'per_meter':
            case 'Rs_per_mtr': return q * r;

            case 'per_kg':
            case 'Rs_per_kg': return q * r;

            case 'per_100_kg':
            case 'Rs_per_100kg': return (q / 100) * r;

            case 'per_hour':
            case 'Rs_per_hour': return (hours || 0) * r; // Note: uses Hours, not Qty

            case 'fixed_amount': return r;

            default: return 0;
        }
    };

    if (mode === 'FLAT_ON_TOTAL') {
        let matchedSlab = null;
        for (const slab of slabs) {
            const from = parseFloat(slab.from_qty);
            const to = slab.to_qty ? parseFloat(slab.to_qty) : Infinity;
            if (qty >= from && qty <= to) {
                matchedSlab = slab;
                // Last match wins? usually ranges don't overlap. First match is safer if ordered.
                // We trust ORDER BY slab_order.
                break;
            }
        }

        if (matchedSlab) {
            const amount = calcAmount(qty, matchedSlab.rate_value, matchedSlab.rate_unit);
            totalAmount = amount;
            applied.push({
                slab_id: matchedSlab.id,
                qty_used: qty,
                rate: matchedSlab.rate_value,
                unit: matchedSlab.rate_unit,
                amount: amount
            });
        }

    } else if (mode === 'INCREMENTAL_TIERS') {
        for (const slab of slabs) {
            const from = parseFloat(slab.from_qty);
            const to = slab.to_qty ? parseFloat(slab.to_qty) : Infinity;

            const overlapStart = Math.max(from, 0); // Should be max(from, accumulated)? No, standard tier logic.
            // Standard Tier:
            // 0-1000 @ 10
            // 1001-2000 @ 20
            // Qty 1500 -> 1000@10 + 500@20

            // Logic:
            const effectiveQty = qty; // Total Qualifying Qty

            const slabLower = from - (slab.from_inclusive === 0 ? 0 : 0); // handling inclusivity usually implicit
            // Usually 0-1000 means up to 1000. 1001 means start from 1001.
            // Let's assume ranges are continuous: Slab 1 (0-1000), Slab 2 (1001-2000).
            // Overlap = Math.max(0, Math.min(qty, to) - Math.max(0, from (adjusted?)))

            // Simplified:
            // If Slab 1 is 0 to 1500.
            // If Slab 2 is 1501 to 2000.
            // Qty 1600.
            // Slab 1 overlap: Min(1600, 1500) - 0 = 1500.
            // Slab 2 overlap: Min(1600, 2000) - 1501 + 1 = 100.

            // We need precise "Start" value for overlap.
            // Assuming Slabs are: 0, 1500 | 1501, 2000 etc.
            // from_qty is inclusive? "1501". 
            // So Start = 1501.

            const start = from;
            const end = to;

            const overlapEnd = Math.min(qty, end);
            const overlapStartVal = Math.max(start, 0); // lower bound of current slab

            // Qty must be above start to qualify? 
            if (qty < start) continue;

            const coveredQty = Math.max(0, overlapEnd - overlapStartVal + (from === 0 ? 0 : 0));
            // Note: Range calculation is tricky with "1501". If we treat as continuous [0, 1500], [1500, 2000] it's easier.
            // But data is "1501".
            // If Qty is 1600. 1501 to 1600 is 100 units?
            // 1600 - 1501 = 99? No, inclusive count: 1600 - 1501 + 1 = 100.

            // Let's use simple subtraction if we assume gapless coverage.
            // Or `Math.max(0, Math.min(qty, to) - from + (variant.is_continuous ? 0 : 1))`?
            // Let's assume standard logic: 
            // segment = min(qty, to) - from. If segment > 0 add it.
            // With "1501" start, 
            // S1: 0-1500. Qty 1600. min(1600, 1500) - 0 = 1500.
            // S2: 1501-2000. min(1600, 2000) - 1501 = 99. (Missing 1).
            // Logic should be: segment = min(qty, to) - (from - 1)?

            // SAFEST: Assume "from" is the start point.
            // If from=1501. chunk = min(qty, to) - 1500.
            // Data cleanup might be needed to make ranges 0-1500, 1500-2000.

            // For MVP: Use logic: if (qty > from) chunk = min(qty, to) - from.
            // With a small correction for "+1" if integer steps.
            // Using simplified 'Overlap' logic:

            let chunk = 0;
            if (qty >= start) {
                // If this is the "First" slab (start=0 or 1?), just min(qty, to).
                // Actually, let's look at the gap between Previous To and Current From.
                // If S1 To=1500, S2 From=1501.
                // We can treat S2 From as 1500 effectively for continuous math.
                // But let's stick to simple logic:
                // If qty is inside this slab, we pay for the portion inside.

                const effectiveFrom = start;
                // Fix for the "1501" issue: use standard continuous logic if possible.
                // But let's try strict:

                chunk = Math.min(qty, end) - effectiveFrom;

                // Adjust for "inclusive start":
                // If range is 1200-1800. Qty 1300.
                // Used: 1300 - 1200 = 100. 
                // Is 1200 included? If yes, it should be 101? 
                // Usually incentives are "For qty between X and Y".
                // If "First 100m free", then 0-100 rate 0.
                // If "Next 100m @ 5". 101-200.
                // Qty 150. 
                // Slab 1: min(150, 100) - 0 = 100. (Correct).
                // Slab 2: min(150, 200) - 101 = 49. (Total 149? Missing 1).

                // Correction: `+ 1` if we strictly follow integer bounds.
                // Or treat From as `From - 1` for calculation.
                // Let's create a normalized `lowerBound`.
                // If from > 0, lowerBound = from - 1?
                // But for Slab 1 (from=0), lowerBound=0.
                // Let's assume generally continuous ranges for now.

                // Hack: If we detect 1-based steps (1501), we add 1 to chunk if > 0?
                // Or just use `chunk = Math.min(qty, to) - from + 1`.
                // Test: 1501 to 1600. Qty 1600.
                // 1600 - 1501 + 1 = 100. Correct.

                // But Slab 0-1500. Qty 1500. 
                // 1500 - 0 + 1 = 1501? Wrong if strictly 1500 mtrs.

                // DECISION: Strict Integer Ranges logic.
                // chunk = Math.min(qty, end) - start + 1;
                // Only if chunk > 0.
                chunk = Math.max(0, Math.min(qty, end) - start + (start === 0 ? 0 : 1));
                // If start=0, we don't add 1? 0-1500 is 1501 points? 
                // Incentive is usually "per meter". 0 to 1500 meters is 1500 meters.
                // So 0-1500 range size is 1500.
                // 1501-2000 range size is 500.
                // So for S1: end - start = 1500 - 0 = 1500.
                // For S2: end - start = 2000 - 1501 = 499. (Expected 500).
                // So S2 needs +1 logic. S1 (starting at 0) needs no logic?
                // Let's assume `chunk = Math.min(qty, end) - start`. 
                // And we implicitly treat 1501 as 1500?
                // Yes, "Continuous" model.
                // If from > 0, use `from - 1`.
                // Logic: Continuous Ranges (0-8000, 8000-8500, etc.)
                // Slabs are defined as [start, end).
                // Chunk size = Math.min(qty, end) - start

                chunk = Math.max(0, Math.min(qty, end) - start);
            }

            if (chunk > 0) {
                const amount = calcAmount(chunk, slab.rate_value, slab.rate_unit);
                totalAmount += amount;
                applied.push({
                    slab_id: slab.id,
                    qty_used: chunk,
                    rate: slab.rate_value,
                    unit: slab.rate_unit,
                    amount: amount
                });
            }
        }
    }

    return { totalAmount, slabsApplied: applied };
}

/**
 * Step E: Add-ons
 */
async function calculateAddons(entry, schemeId) {
    let totalAddons = 0;
    const breakdown = [];

    // 1. Fetch Add-ons for this scheme
    const [addons] = await pool.query(
        `SELECT * FROM scheme_addons WHERE scheme_id = ? AND is_active = true`,
        [schemeId]
    );

    // 2. Process predefined machine rules (Legacy compatibility)
    // The old "machine_bonus_rules" table logic?
    // We should migrate to scheme_addons eventually, but for now we might keep both or check both?
    // Plan said "New Table: scheme_addons".
    // I will iterate over `scheme_addons`.
    // BUT, how does the system know WHICH added entries the user selected?
    // User passes `entry.addons` = [{ name: "SizeChange", count: 2 }, { name: "Cleaning", hours: 1 }]

    if (entry.addons && Array.isArray(entry.addons)) {
        for (const userAddon of entry.addons) {
            // Find definition
            const def = addons.find(a => a.addon_name === userAddon.name);
            // OR find by ID if passed

            if (def) {
                let amount = 0;
                const rate = parseFloat(def.rate_value);

                if (def.addon_type === 'PER_COUNT' || def.addon_type === 'FIXED_RATE') {
                    // "FIXED_RATE" in UI -> "Rate per Unit" -> Count * Rate
                    amount = (userAddon.count || 1) * rate;
                } else if (def.addon_type === 'PER_HOUR') {
                    amount = (userAddon.hours || 0) * rate;
                } else if (def.addon_type === 'FIXED_PER_SHIFT' || def.addon_type === 'LUMPSUM') {
                    // Fixed amount once per shift
                    amount = rate;
                } else if (def.addon_type === 'PER_WORKER') {
                    amount = (entry.workers_count || 0) * rate;
                }

                if (amount > 0) {
                    totalAddons += amount;
                    breakdown.push({
                        name: def.addon_name,
                        type: def.addon_type,
                        input: userAddon.count || userAddon.hours || 'Fixed',
                        amount: amount
                    });
                }
            }
        }
    }

    // Legacy mapping (Size Changeovers field from main entry)
    if (entry.size_changeovers > 0) {
        // Check if "Size Changeover" exists in addons?
        // If not, use legacy if needed, or rely on migration.
        // Let's assume migration happens later. We keeping basic legacy support?
        // Yes, for safety.
    }

    return { totalAddons, breakdown };
}

async function findMatchingVariant(machine_id, diameter) {
    // Wrapper for legacy calls provided they pass diameter
    return await selectVariant(machine_id, { cable_diameter: diameter });
}

module.exports = { calculateIncentive, findMatchingVariant };
