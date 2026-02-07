const mysql = require('mysql2/promise');

async function test() {
    try {
        const connection = await mysql.createConnection({
            host: '127.0.0.1',
            port: 3306,
            user: 'root',
            password: ''
        });
        console.log('Connected successfully!');

        const [rows] = await connection.query('SHOW DATABASES;');
        console.log('Databases:', rows.map(r => r.Database));

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Connection failed:', error);
        process.exit(1);
    }
}

test();
