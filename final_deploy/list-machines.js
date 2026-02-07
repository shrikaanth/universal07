const { pool } = require('./config/database');

async function listMachines() {
    try {
        const [machines] = await pool.query('SELECT id, name FROM machines ORDER BY name');
        console.log('Machines List:');
        machines.forEach(m => console.log(`${m.id}: ${m.name}`));
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
listMachines();
