const { pool } = require('./config/database');

async function checkBonusRules() {
    try {
        console.log('--- Checking Bonus Rules ---');
        const [rules] = await pool.query('SELECT * FROM machine_bonus_rules');
        console.log(`Found ${rules.length} bonus rules.`);
        if (rules.length > 0) {
            console.log('Sample Rule:', JSON.stringify(rules[0], null, 2));
        } else {
            console.log('No bonus rules found! Faults Repaired input will do nothing.');
            // Add a dummy rule for 120 EXT (id 6)
            console.log('Adding dummy fault_repair rule for machine 6...');
            await pool.query("INSERT INTO machine_bonus_rules (machine_id, bonus_type, amount, is_active) VALUES (6, 'fault_repair', 50, true)");
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

checkBonusRules();
