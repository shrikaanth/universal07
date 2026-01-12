const { pool } = require('./config/database');

async function checkSchema() {
    try {
        const [prodCols] = await pool.query(`SHOW COLUMNS FROM production_entries`);
        console.log('--- production_entries Columns ---');
        prodCols.forEach(c => console.log(c.Field, c.Type));

        const [variantCols] = await pool.query(`SHOW COLUMNS FROM scheme_variants`);
        console.log('\n--- scheme_variants Columns ---');
        variantCols.forEach(c => console.log(c.Field, c.Type));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkSchema();
