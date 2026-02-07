const mysql = require('mysql2/promise');

async function test() {
    try {
        const connection = await mysql.createConnection({
            host: '127.0.0.1',
            port: 3306,
            user: 'root',
            password: '',
            database: 'universal_cables_incentive_v2'
        });
        console.log('Connected successfully to universal_cables_incentive_v2!');

        const [rows] = await connection.query('SHOW TABLES;');
        console.log('Tables in new DB:', rows.length);

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Connection failed:', error);
        process.exit(1);
    }
}

test();
