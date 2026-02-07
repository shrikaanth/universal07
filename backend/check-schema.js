const mysql = require('mysql2/promise');

async function checkTableSchema() {
    const pool = await mysql.createPool({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: '',
        database: 'universal_cables_incentive',
        waitForConnections: true,
        connectionLimit: 5
    });

    try {
        console.log('=== INCENTIVE_SCHEMES TABLE STRUCTURE ===');
        const [schemeColumns] = await pool.query('DESCRIBE incentive_schemes');
        console.log(schemeColumns);

        console.log('\n=== SCHEME_VARIANTS TABLE STRUCTURE ===');
        const [variantColumns] = await pool.query('DESCRIBE scheme_variants');
        console.log(variantColumns);

        console.log('\n=== SCHEME_SLABS TABLE STRUCTURE ===');
        const [slabColumns] = await pool.query('DESCRIBE scheme_slabs');
        console.log(slabColumns);

        console.log('\n=== ALL INCENTIVE SCHEMES ===');
        const [schemes] = await pool.query('SELECT * FROM incentive_schemes LIMIT 10');
        console.log(schemes);

        console.log('\n=== ALL SCHEME VARIANTS ===');
        const [variants] = await pool.query('SELECT * FROM scheme_variants LIMIT 20');
        console.log(variants);

        console.log('\n=== ALL SCHEME SLABS ===');
        const [slabs] = await pool.query('SELECT * FROM scheme_slabs LIMIT 30');
        console.log(slabs);

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await pool.end();
    }
}

checkTableSchema();
