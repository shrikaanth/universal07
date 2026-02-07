const fs = require('fs');
const path = require('path');
const { pool } = require('./config/database');

async function runMigration() {
    try {
        const sqlPath = path.join(__dirname, '../migrations/005_seed_addons.sql');
        console.log(`Reading migration file: ${sqlPath}`);

        const sql = fs.readFileSync(sqlPath, 'utf8');

        // Split by semicolon but ignore semicolons inside comments/strings if possible.
        // For simple migrations, simple split works, but let's be careful.
        // Or just execute the whole thing if the driver supports multiple statements.
        // MySQL2 supports multiple statements if configured, or we loop.

        const statements = sql
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        console.log(`Found ${statements.length} statements.`);

        const connection = await pool.getConnection();

        try {
            for (let i = 0; i < statements.length; i++) {
                const stmt = statements[i];
                console.log(`Executing statement ${i + 1}...`);
                // console.log(stmt); 
                await connection.query(stmt);
            }
            console.log('✅ Migration applied successfully.');
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error('❌ Migration Failed:', error);
    } finally {
        pool.end();
    }
}

runMigration();
