const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Verify JWT token
const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access token required'
            });
        }

        jwt.verify(token, process.env.JWT_SECRET || 'super_secret_jwt_key_For_Universal_Cables_2025', async (err, decoded) => {
            if (err) {
                return res.status(403).json({
                    success: false,
                    message: 'Invalid or expired token'
                });
            }

            // Fetch user data from database
            const [users] = await pool.query(
                `SELECT u.*, GROUP_CONCAT(r.name) as roles
                 FROM users u
                 LEFT JOIN user_roles ur ON u.id = ur.user_id
                 LEFT JOIN roles r ON ur.role_id = r.id
                 WHERE u.id = ? AND u.is_active = true
                 GROUP BY u.id`,
                [decoded.userId]
            );

            if (users.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'User not found or inactive'
                });
            }

            req.user = {
                id: users[0].id,
                username: users[0].username,
                full_name: users[0].full_name,
                email: users[0].email,
                roles: users[0].roles ? users[0].roles.split(',') : []
            };

            next();
        });
    } catch (error) {
        console.error('Authentication error:', error);
        res.status(500).json({
            success: false,
            message: 'Authentication failed'
        });
    }
};

// Check if user has specific role
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.roles) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        const hasRole = allowedRoles.some(role => req.user.roles.includes(role));

        if (!hasRole) {
            return res.status(403).json({
                success: false,
                message: 'Insufficient permissions'
            });
        }

        next();
    };
};

module.exports = {
    authenticateToken,
    authorize
};
