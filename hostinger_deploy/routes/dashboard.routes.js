const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics based on user role
// @access  Private
router.get('/stats', authenticateToken, async (req, res) => {
    try {
        const stats = {};

        // Total entries count
        const [totalEntries] = await pool.query(
            'SELECT COUNT(*) as count FROM production_entries'
        );
        stats.totalEntries = totalEntries[0].count;

        // Approved entries (hr_approved or approved)
        const [approved] = await pool.query(
            "SELECT COUNT(*) as count FROM production_entries WHERE status IN ('hr_approved', 'approved')"
        );
        stats.approved = approved[0].count;

        // Rejected entries
        const [rejected] = await pool.query(
            "SELECT COUNT(*) as count FROM production_entries WHERE status = 'rejected'"
        );
        stats.rejected = rejected[0].count;

        // Total incentive amount from incentive_calculations table
        const [totalIncentive] = await pool.query(
            `SELECT SUM(ic.calculated_amount) as total 
             FROM incentive_calculations ic
             JOIN production_entries pe ON ic.production_entry_id = pe.id
             WHERE pe.status IN ('hr_approved', 'approved')`
        );
        stats.totalIncentiveApproved = totalIncentive[0].total || 0;

        // Recent entries with flexible JOINs - simplified query
        let recentEntries = [];
        try {
            const [entries] = await pool.query(
                `SELECT pe.id, 
                        CONCAT('PE-', pe.id) as entry_number,
                        pe.date as production_date, 
                        COALESCE(ic.calculated_amount, 0) as total_incentive, 
                        pe.status,
                        m.name as machine_name, 
                        COALESCE(e.full_name, u.full_name, 'System') as employee_name
                 FROM production_entries pe
                 LEFT JOIN machines m ON pe.machine_id = m.id
                 LEFT JOIN employees e ON pe.employee_id = e.id
                 LEFT JOIN users u ON pe.created_by = u.id
                 LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
                 ORDER BY pe.id DESC
                 LIMIT 10`
            );
            recentEntries = entries;
        } catch (queryErr) {
            console.error('Error fetching recent entries:', queryErr.message);
            // Return empty array if query fails
        }
        stats.recentEntries = recentEntries;

        res.json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to fetch stats' });
    }
});

module.exports = router;

module.exports = router;
