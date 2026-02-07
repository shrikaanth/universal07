const { pool } = require('./config/database');

async function checkDatabase() {
    console.log('Checking database connection and setup...\n');

    try {
        // Test connection
        const connection = await pool.getConnection();
        console.log('✓ MySQL Connection: SUCCESS');

        // Check if database exists
        const [databases] = await connection.query(
            "SHOW DATABASES LIKE 'universal_cables_incentive'"
        );

        if (databases.length === 0) {
            console.log('✗ Database: NOT FOUND');
            console.log('\n⚠️  Database "universal_cables_incentive" does not exist!');
            console.log('\nActions needed:');
            console.log('1. Open http://localhost/phpmyadmin');
            console.log('2. Click Import → Choose backend/database-schema.sql');
            console.log('3. Click Go');
            connection.release();
            process.exit(1);
        }

        console.log('✓ Database: EXISTS');

        // Check tables
        const [tables] = await connection.query('SHOW TABLES');
        console.log(`✓ Tables: ${tables.length} found`);

        // Check if users table has data
        const [userCount] = await connection.query('SELECT COUNT(*) as count FROM users');
        console.log(`✓ Users: ${userCount[0].count} found`);

        if (userCount[0].count === 0) {
            console.log('\n⚠️  No users in database!');
            console.log('\nAction needed:');
            console.log('Run: npm run seed');
        }

        // Check machines
        const [machineCount] = await connection.query('SELECT COUNT(*) as count FROM machines');
        console.log(`✓ Machines: ${machineCount[0].count} found`);
        if (machineCount[0].count === 0) {
            console.log('\n⚠️  No machines in database!');
        } else {
            // Try to find admin user
            const [adminUsers] = await connection.query(
                "SELECT username FROM users WHERE username = 'admin'"
            );

            if (adminUsers.length > 0) {
                console.log('✓ Admin user: EXISTS');
                console.log('\n✅ Database is properly set up!');
                console.log('\nYou can login with:');
                console.log('  Username: admin');
                console.log('  Password: password123');
            } else {
                console.log('✗ Admin user: NOT FOUND');
                console.log('\nAction needed:');
                console.log('Run: npm run seed');
            }
        }

        connection.release();
        process.exit(0);

    } catch (error) {
        if (error.code === 'ER_BAD_DB_ERROR') {
            console.log('✗ Database: NOT FOUND');
            console.log('\n⚠️  Database "universal_cables_incentive" does not exist!');
            console.log('\nActions needed:');
            console.log('1. Ensure XAMPP MySQL is running');
            console.log('2. Open http://localhost/phpmyadmin');
            console.log('3. Click Import → Choose backend/database-schema.sql');
            console.log('4. Click Go');
            console.log('5. Then run: npm run seed');
        } else if (error.code === 'ECONNREFUSED') {
            console.log('✗ MySQL Connection: FAILED');
            console.log('\n⚠️  Cannot connect to MySQL!');
            console.log('\nActions needed:');
            console.log('1. Open XAMPP Control Panel');
            console.log('2. Start MySQL service');
            console.log('3. Ensure MySQL is running on port 3306');
        } else {
            console.log('✗ Error:', error.message);
            console.log('\nCode:', error.code);
        }
        process.exit(1);
    }
}

checkDatabase();
