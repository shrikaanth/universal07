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

        // Pending approvals by level
        const [pendingByLevel] = await pool.query(
            `SELECT current_approval_level, COUNT(*) as count
             FROM production_entries
             WHERE status LIKE '%pending' OR status LIKE 'level%_approved'
             GROUP BY current_approval_level`
        );
        stats.pendingByLevel = pendingByLevel;

        // Approved entries
        const [approved] = await pool.query(
            "SELECT COUNT(*) as count FROM production_entries WHERE status = 'hr_approved'"
        );
        stats.approved = approved[0].count;

        // Rejected entries
        const [rejected] = await pool.query(
            "SELECT COUNT(*) as count FROM production_entries WHERE status = 'rejected'"
        );
        stats.rejected = rejected[0].count;

        // Total incentive amount (approved)
        const [totalIncentive] = await pool.query(
            "SELECT SUM(total_incentive) as total FROM production_entries WHERE status = 'hr_approved'"
        );
        stats.totalIncentiveApproved = totalIncentive[0].total || 0;

        // Recent entries
        const [recentEntries] = await pool.query(
            `SELECT pe.id, pe.entry_number, pe.production_date, pe.total_incentive, pe.status,
                    m.name as machine_name, e.full_name as employee_name
             FROM production_entries pe
             JOIN machines m ON pe.machine_id = m.id
             JOIN employees e ON pe.employee_id = e.id
             ORDER BY pe.submitted_at DESC
             LIMIT 10`
        );
        stats.recentEntries = recentEntries;

        res.json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch stats' });
    }
});

module.exports = router;
