const { pool } = require('./config/database');

async function checkMachineDetails() {
    try {
        console.log('--- Finding a Machine with Schemes ---');
        const [machines] = await pool.query(`SELECT * FROM machines WHERE id = 6`);

        if (machines.length === 0) {
            console.log('No machines with active schemes found.');
            return;
        }

        const machine = machines[0];
        console.log(`Testing logic for Machine: ${machine.name} (ID: ${machine.id})`);

        // Mimic Route Logic
        const [schemes] = await pool.query(
            `SELECT * FROM incentive_schemes WHERE machine_id = ? ORDER BY is_active DESC, id`,
            [machine.id]
        );
        console.log(`Found ${schemes.length} schemes.`);

        for (let scheme of schemes) {
            console.log(`  Scheme: ${scheme.scheme_name} (Active: ${scheme.is_active})`);

            const [variants] = await pool.query(
                `SELECT * FROM scheme_variants WHERE scheme_id = ? AND is_active = true`,
                [scheme.id]
            );
            console.log(`    Variants: ${variants.length}`);

            for (let variant of variants) {
                const [slabs] = await pool.query(
                    `SELECT * FROM scheme_slabs WHERE variant_id = ? ORDER BY slab_order`,
                    [variant.id]
                );
                console.log(`      Variant: ${variant.variant_name} -> Slabs: ${slabs.length}`);
                if (slabs.length > 0) {
                    console.log(`        Sample Slab 1: ${slabs[0].from_qty} - ${slabs[0].to_qty} @ ${slabs[0].rate_value}`);
                }
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

checkMachineDetails();
