const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');

// @route   GET /api/debug/params
// @desc    Check environment variables
router.get('/params', (req, res) => {
    res.json({
        success: true,
        env: process.env.NODE_ENV,
        port: process.env.PORT,
        db_host: process.env.DB_HOST,
        db_user: process.env.DB_USER,
        db_name: process.env.DB_NAME,
        cors_origin: process.env.CORS_ORIGIN
    });
});

// @route   GET /api/debug/db-check
// @desc    Check DB connection and Schema
router.get('/db-check', async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();

        // 1. Check if users table exists and get columns
        const [columns] = await connection.query('SHOW COLUMNS FROM users');

        // 2. Check simple select
        const [userCount] = await connection.query('SELECT count(*) as count FROM users');

        res.json({
            success: true,
            message: 'Database connected',
            user_table_columns: columns,
            user_count: userCount[0].count
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Database check failed',
            error: error.message,
            stack: error.stack
        });
    } finally {
        if (connection) connection.release();
    }
});

// @route   GET /api/debug/test-login
// @desc    Test login logic without POST (hardcoded check)
// @usage   /api/debug/test-login?username=admin
router.get('/test-login', async (req, res) => {
    try {
        const { username } = req.query;
        if (!username) return res.send('Provide ?username=...');

        const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);

        if (users.length === 0) {
            return res.json({ found: false, message: 'User not found in DB' });
        }

        const user = users[0];
        // Don't return full user object for security in real app, but this is debug
        res.json({
            found: true,
            id: user.id,
            username: user.username,
            has_password: !!user.password_hash,
            // Check roles
            roles_query: 'Pending check...'
        });

    } catch (error) {
        res.status(500).json({ error: error.message, stack: error.stack });
    }
});

module.exports = router;
