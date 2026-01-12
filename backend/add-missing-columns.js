const { pool } = require('./config/database');

async function migrate() {
    try {
        console.log('Adding missing columns to production_entries...');

        // Check if columns exist first (optional but good practice, or just use IGNORE if MySQL supported nice idempotent ADD COLUMN)
        // We will just try running ALTER TABLE.

        try {
            await pool.query(`ALTER TABLE production_entries ADD COLUMN cable_diameter DECIMAL(10,2) AFTER size_changeovers`);
            console.log('Added cable_diameter column.');
        } catch (e) {
            console.log('cable_diameter column might already exist or error:', e.message);
        }

        try {
            await pool.query(`ALTER TABLE production_entries ADD COLUMN faults_repaired INT DEFAULT 0 AFTER cable_diameter`);
            console.log('Added faults_repaired column.');
        } catch (e) {
            console.log('faults_repaired column might already exist or error:', e.message);
        }

        console.log('Migration complete.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
