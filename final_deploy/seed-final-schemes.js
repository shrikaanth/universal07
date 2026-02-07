const fs = require('fs');
const path = require('path');
const { pool } = require('./config/database');

const DATA_FILE = path.join(__dirname, 'final_scheme_data_fixed.json');

async function seedFinalSchemes() {
    console.log('Seeding Final Schemes from JSON...');
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const machinesData = JSON.parse(raw);

    const nameMapping = {
        "120 MM SHEATHING LINE": "120 EXT.",
        "150mm/175mm sheathing machine extruder": "150mm/175mm sheathing machine extruder",
        "3 (1/2) '' Extruder": "3 (1/2) '' Extruder",
        "SIO-PAS -2": "SIO-PAS -2",
        "SIO-PLAS 1": "SIO-PLAS 1"
    };

    for (const mData of machinesData) {
        // Find Machine
        const dbName = nameMapping[mData.name] || mData.name;
        const [machines] = await pool.query('SELECT id FROM machines WHERE name = ?', [dbName]);
        if (machines.length === 0) {
            console.warn(`Machine not found: ${mData.name} (Mapped to: ${dbName})`);
            continue;
        }
        const machineId = machines[0].id;
        console.log(`Processing Machine: ${mData.name} (ID: ${machineId})`);

        // Deactivate old schemes? Or just clear variants/slabs used by them?
        // Let's create a NEW scheme naming convention or reuse "Scheme - MachineName"
        // But the input has Categories. Category -> Scheme? Or variants under one scheme?
        // The structure is Machine -> Category -> Variants.
        // Let's Map Category to "Scheme Name" suffix? 
        // Or keep 1 Scheme per Machine, and map Category+Variant to `variant_name`?

        // Example: Category "Inner Sheath", Variant "15.1 to 25"
        // Variant Name: "Inner Sheath - 15.1 to 25"

        // Let's wipe existing active schemes for this machine to be clean?
        // Wait, user said "Rectify".
        // Let's DEACTIVATE old schemes.
        await pool.query('UPDATE incentive_schemes SET is_active = false WHERE machine_id = ?', [machineId]);

        // Create New Scheme
        // We can have ONE scheme per Machine for simplicity? Or one per Category?
        // Let's do ONE Scheme "Dynamic Scheme 2026"

        const [res] = await pool.query('INSERT INTO incentive_schemes (machine_id, scheme_name, calculation_mode, is_active) VALUES (?, ?, "FLAT_ON_TOTAL", true)', [machineId, `Dynamic Scheme 2026`]);
        const schemeId = res.insertId;

        for (const cat of mData.schemes) {
            for (const v of cat.variants) {
                const variantName = `${cat.name} - ${v.name}`;
                const params = v.params || {};

                // Insert Variant
                const [vRes] = await pool.query('INSERT INTO scheme_variants (scheme_id, variant_name, param_json, is_active) VALUES (?, ?, ?, true)',
                    [schemeId, variantName, JSON.stringify(params)]);
                const variantId = vRes.insertId;

                // Insert Slabs
                let slabOrder = 1;
                for (const s of v.slabs) {
                    await pool.query(
                        `INSERT INTO scheme_slabs (variant_id, slab_order, from_qty, to_qty, rate_value, rate_unit, source_ref)
                         VALUES (?, ?, ?, ?, ?, ?, 'UserRequest_Jan11')`,
                        [variantId, slabOrder++, s.from, s.to, s.rate, s.unit]
                    );
                }
                console.log(`  -> Added Variant: ${variantName} (${v.slabs.length} slabs)`);
            }
        }
    }

    console.log('Seeding Complete.');
    process.exit(0);
}

seedFinalSchemes();
