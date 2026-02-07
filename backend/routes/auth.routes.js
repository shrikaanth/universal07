const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @route   POST /api/auth/login
// @desc    User login
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }

        // Fetch user with roles
        const [users] = await pool.query(
            `SELECT u.*, GROUP_CONCAT(DISTINCT r.name) as roles, 
                    GROUP_CONCAT(DISTINCT r.display_name) as role_names
             FROM users u
             LEFT JOIN user_roles ur ON u.id = ur.user_id
             LEFT JOIN roles r ON ur.role_id = r.id
             WHERE u.username = ? AND u.is_active = true
             GROUP BY u.id`,
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const user = users[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, username: user.username },
            process.env.JWT_SECRET || 'super_secret_jwt_key_For_Universal_Cables_2025',
            { expiresIn: process.env.JWT_EXPIRY || '24h' }
        );

        // Update last login
        await pool.query(
            'UPDATE users SET last_login = NOW() WHERE id = ?',
            [user.id]
        );

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                fullName: user.full_name,
                email: user.email,
                employeeCode: user.employee_code,
                roles: user.roles ? user.roles.split(',') : [],
                roleNames: user.role_names ? user.role_names.split(',') : []
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        console.error('Error stack:', error.stack);
        console.error('Error code:', error.code);
        console.error('Error sqlMessage:', error.sqlMessage);
        
        // Return detailed error for debugging (only in development)
        const errorResponse = {
            success: false,
            message: 'Login failed',
            error: error.message
        };
        
        // Add SQL error details if it's a database error
        if (error.code && error.code.startsWith('ER_')) {
            errorResponse.databaseError = {
                code: error.code,
                sqlMessage: error.sqlMessage,
                sql: error.sql
            };
        }
        
        // Add stack trace only in development
        if (process.env.NODE_ENV === 'development') {
            errorResponse.stack = error.stack;
        }
        
        res.status(500).json(errorResponse);
    }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const [users] = await pool.query(
            `SELECT u.id, u.username, u.full_name, u.email, u.employee_code, u.mobile,
                    GROUP_CONCAT(DISTINCT r.name) as roles,
                    GROUP_CONCAT(DISTINCT r.display_name) as role_names
             FROM users u
             LEFT JOIN user_roles ur ON u.id = ur.user_id
             LEFT JOIN roles r ON ur.role_id = r.id
             WHERE u.id = ?
             GROUP BY u.id`,
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const user = users[0];

        res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                fullName: user.full_name,
                email: user.email,
                employeeCode: user.employee_code,
                mobile: user.mobile,
                roles: user.roles ? user.roles.split(',') : [],
                roleNames: user.role_names ? user.role_names.split(',') : []
            }
        });

    } catch (error) {
        console.error('Get user profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user profile'
        });
    }
});

// @route   POST /api/auth/logout
// @desc    User logout (client-side token removal mainly)
// @access  Private
router.post('/logout', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'Logged out successfully'
    });
});

module.exports = router;
