const { pool } = require('./config/database');

async function seedBonus() {
    try {
        console.log('Seeding Fault Repair Bonus...');

        // Find Machine "PVC (R) DEPARTMENT"
        // In the dump it is "PVC (R) DEPARTMENT"
        // In the name mapping it might be plain "PVC (R) DEPARTMENT" or mapped.
        // Let's search by likely name.

        const [machines] = await pool.query(`SELECT id, name FROM machines WHERE name = 'PVC (R) DEPARTMENT'`);
        let machineId;

        if (machines.length === 0) {
            console.log('Machine PVC (R) DEPARTMENT not found! Creating it...');
            // Get a default section
            const [sections] = await pool.query(`SELECT id FROM sections LIMIT 1`);
            const sectionId = sections[0].id; // Fallback to first section

            const [res] = await pool.query(`INSERT INTO machines (name, section_id, is_active) VALUES ('PVC (R) DEPARTMENT', ?, true)`, [sectionId]);
            machineId = res.insertId;
            console.log(`Created Machine: PVC (R) DEPARTMENT (ID: ${machineId})`);
        } else {
            machineId = machines[0].id;
            console.log(`Found Machine: ${machines[0].name} (ID: ${machineId})`);
        }

        // Check if rule exists
        const [rules] = await pool.query(`SELECT * FROM machine_bonus_rules WHERE machine_id = ? AND bonus_type = 'fault_repair'`, [machineId]);

        if (rules.length > 0) {
            console.log('Bonus rule already exists. Updating...');
            await pool.query(`UPDATE machine_bonus_rules SET amount = 10, is_active = true WHERE id = ?`, [rules[0].id]);
        } else {
            console.log('Creating new bonus rule...');
            await pool.query(`INSERT INTO machine_bonus_rules (machine_id, bonus_type, amount, unit, is_active) VALUES (?, 'fault_repair', 10, 'per_fault', true)`, [machineId]);
        }

        console.log('Bonus seeding complete.');
        process.exit(0);

    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
}

seedBonus();
