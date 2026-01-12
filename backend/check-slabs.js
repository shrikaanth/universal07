const { pool } = require('./config/database');

async function checkSlabs() {
    try {
        console.log('--- Checking Slabs Table ---');
        const [count] = await pool.query('SELECT COUNT(*) as cnt FROM scheme_slabs'); // Wait, is it scheme_slabs or incentive_slabs?
        // Database schema says 'scheme_slabs' for variants? 
        // Or is it 'incentive_slabs' linked to 'incentive_schemes'?
        // Let's check schema.

        // checking both
        try {
            const [c1] = await pool.query('SELECT COUNT(*) as cnt FROM scheme_slabs');
            console.log(`scheme_slabs count: ${c1[0].cnt}`);
        } catch (e) { console.log('scheme_slabs table error:', e.message); }

        try {
            const [c2] = await pool.query('SELECT COUNT(*) as cnt FROM incentive_slabs');
            console.log(`incentive_slabs count: ${c2[0].cnt}`);
        } catch (e) { console.log('incentive_slabs table error:', e.message); }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

checkSlabs();
