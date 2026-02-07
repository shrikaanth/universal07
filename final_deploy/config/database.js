
const mysql = require('mysql2/promise');

// HARDCODED CREDENTIALS FOR HOSTINGER
const poolConfig = {
    // Hostinger specific details
    host: 'localhost',
    user: 'u109567155_uclu',
    password: 'Shri9424518471@#$',
    database: 'u109567155_ulcdb',
    port: 3306,

    // Connection Pool Settings
    waitForConnections: true,
    connectionLimit: 20,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    connectTimeout: 20000,
    acquireTimeout: 20000,
    maxIdle: 10,
    idleTimeout: 60000,
    charset: 'utf8mb4',
    timezone: '+05:30'
};

const pool = mysql.createPool(poolConfig);

// Connection health check
let connectionHealthy = true;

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

const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        await connection.query('SELECT 1');
        console.log('✓ Database connected (Hardcoded)');
        connection.release();
        return true;
    } catch (error) {
        console.error('✗ Database connection failed:', error.message);
        return false;
    }
};

module.exports = {
    pool,
    testConnection,
    isConnectionHealthy: () => connectionHealthy
};
