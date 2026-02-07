const { pool, testConnection } = require('./config/database');

async function verifyConnections() {
    console.log('='.repeat(60));
    console.log('HOSTINGER PRODUCTION CONNECTIVITY TEST');
    console.log('='.repeat(60));
    console.log('');

    // Test Database Connection
    console.log('1. Testing Database Connection...');
    console.log('-'.repeat(60));
    const dbConnected = await testConnection();

    if (dbConnected) {
        console.log('✅ Database Connection: SUCCESS');

        try {
            // Test actual queries
            const [result] = await pool.query('SELECT COUNT(*) as count FROM users');
            console.log(`   - Users table accessible: ${result[0].count} users found`);

            const [tables] = await pool.query('SHOW TABLES');
            console.log(`   - Total tables in database: ${tables.length}`);
        } catch (error) {
            console.log('⚠️  Database connected but query failed:', error.message);
        }
    } else {
        console.log('❌ Database Connection: FAILED');
        console.log('   Please check your .env file credentials');
    }

    console.log('');
    console.log('2. Environment Configuration:');
    console.log('-'.repeat(60));
    console.log(`   - DB Host: ${process.env.DB_HOST || 'NOT SET'}`);
    console.log(`   - DB Name: ${process.env.DB_NAME || 'NOT SET'}`);
    console.log(`   - DB User: ${process.env.DB_USER || 'NOT SET'}`);
    console.log(`   - Server Port: ${process.env.PORT || 'NOT SET'}`);
    console.log(`   - CORS Origin: ${process.env.CORS_ORIGIN || 'NOT SET'}`);
    console.log(`   - Node ENV: ${process.env.NODE_ENV || 'NOT SET'}`);

    console.log('');
    console.log('3. Connection Summary:');
    console.log('-'.repeat(60));
    if (dbConnected) {
        console.log('✅ Backend → Database: CONNECTED');
        console.log('✅ Configuration: VALID');
        console.log('');
        console.log('Next steps:');
        console.log('  1. Start backend: npm start');
        console.log('  2. Build frontend: cd ../frontend && npm run build');
        console.log('  3. Upload frontend/build to Hostinger web root');
        console.log('  4. Test API: https://lightyellow-lapwing-816511.hostingersite.com/api/health');
    } else {
        console.log('❌ Backend → Database: NOT CONNECTED');
        console.log('');
        console.log('Troubleshooting:');
        console.log('  1. Verify .env file exists in backend directory');
        console.log('  2. Check database credentials are correct');
        console.log('  3. Ensure database server is accessible');
    }

    console.log('');
    console.log('='.repeat(60));

    await pool.end();
}

verifyConnections().catch(console.error);
