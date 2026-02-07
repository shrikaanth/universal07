const mysql = require('mysql2/promise');
require('dotenv').config();

// Create connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER !== undefined ? process.env.DB_USER : 'u109567155_ulcdb',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : 'Shri9424518471@#$',
    database: process.env.DB_NAME || 'u109567155_uclu',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Test connection
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✓ Database connected successfully');
        connection.release();
        return true;
    } catch (error) {
        console.error('✗ Database connection failed:', error.message);
        return false;
    }
};

module.exports = {
    pool,
    testConnection
};
