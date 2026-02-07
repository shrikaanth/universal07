const mysql = require('mysql2/promise');
require('dotenv').config();

// Determine if running in production (no socket path for remote DB)
const isProduction = process.env.NODE_ENV === 'production';

// CRITICAL FIX: Force IPv4 connection to prevent IPv6 (::1) resolution
// On Hostinger, MySQL users are created for IPv4 (127.0.0.1 or localhost IPv4)
// If DB_HOST is 'localhost', it may resolve to IPv6 (::1), causing access denied errors
// Solution: Always use 127.0.0.1 explicitly for production, or force IPv4 family

let dbHost = process.env.DB_HOST || '127.0.0.1';

// If localhost is specified, convert to 127.0.0.1 to force IPv4
if (dbHost === 'localhost') {
    dbHost = '127.0.0.1';
    console.log('⚠ Converted localhost to 127.0.0.1 to force IPv4 connection');
}

// Create connection pool with robust settings for long-running deployments
const poolConfig = {
    host: dbHost,
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER !== undefined ? process.env.DB_USER : 'root',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
    database: process.env.DB_NAME || 'universal_cables_incentive',

    // CRITICAL: Force IPv4 family to prevent IPv6 resolution
    // This ensures connections use 127.0.0.1 instead of ::1
    family: 4,                      // Force IPv4 (4 = IPv4, 6 = IPv6)

    // Connection Pool Settings
    waitForConnections: true,
    connectionLimit: 20,           // Increased from 10 for better concurrency
    queueLimit: 0,                 // Unlimited queue

    // Keep-Alive Settings (Critical for preventing "Connection lost" errors)
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,  // 10 seconds

    // Timeout Settings
    connectTimeout: 20000,         // 20 seconds to establish connection

    // Proactive Idle Management (Critical for Hostinger/Shared Hosting)
    // Close idle connections before the server closes them (Hostinger wait_timeout is often short)
    maxIdle: 10,                   // Max idle connections
    idleTimeout: 60000,            // Close connections idle for 60s

    // Character Set
    charset: 'utf8mb4',

    // Timezone
    timezone: '+05:30'             // IST for India
};

// Only use socket path for local XAMPP development on Mac
if (!isProduction && process.env.DB_SOCKET) {
    poolConfig.socketPath = process.env.DB_SOCKET;
}

const pool = mysql.createPool(poolConfig);

// Connection health check and auto-reconnect
let connectionHealthy = true;

// Periodic health check every 30 seconds
setInterval(async () => {
    try {
        const connection = await pool.getConnection();
        await connection.query('SELECT 1');
        connection.release();
        if (!connectionHealthy) {
            console.log('✓ Database connection restored');
            connectionHealthy = true;
        }
    } catch (error) {
        connectionHealthy = false;
        console.error('⚠ Database health check failed:', error.message);
    }
}, 30000);

// Test connection
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        await connection.query('SELECT 1');
        console.log('✓ Database connected successfully');
        console.log(`  Host: ${poolConfig.host}:${poolConfig.port}`);
        console.log(`  Database: ${poolConfig.database}`);
        console.log(`  Connection Limit: ${poolConfig.connectionLimit}`);
        connection.release();
        return true;
    } catch (error) {
        console.error('✗ Database connection failed:', error.message);
        console.error('  Please ensure MySQL is running and credentials are correct');
        return false;
    }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('Closing database pool...');
    await pool.end();
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('Closing database pool...');
    await pool.end();
    process.exit(0);
});

module.exports = {
    pool,
    testConnection,
    isConnectionHealthy: () => connectionHealthy
};
