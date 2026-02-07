const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorize } = require('../middleware/auth');

// @route   GET /api/analytics/overview
// @desc    Get overview statistics for dashboard
// @access  Private (admin, hr)
router.get('/overview', authenticateToken, async (req, res) => {
    try {
        // Total entries
        const [totalEntries] = await pool.query(
            'SELECT COUNT(*) as count FROM production_entries'
        );

        // Total machines with entries
        const [machinesUsed] = await pool.query(
            'SELECT COUNT(DISTINCT machine_id) as count FROM production_entries'
        );

        // Total employees with entries
        const [employeesWorked] = await pool.query(
            'SELECT COUNT(DISTINCT employee_id) as count FROM production_entries WHERE employee_id IS NOT NULL'
        );

        // Total incentive calculated
        const [totalIncentive] = await pool.query(
            'SELECT COALESCE(SUM(calculated_amount), 0) as total FROM incentive_calculations'
        );

        // Entries by status
        const [statusBreakdown] = await pool.query(
            `SELECT status, COUNT(*) as count 
             FROM production_entries 
             GROUP BY status`
        );

        // Today's entries
        const [todayEntries] = await pool.query(
            `SELECT COUNT(*) as count FROM production_entries 
             WHERE DATE(date) = CURDATE()`
        );

        // This month's incentive
        const [monthIncentive] = await pool.query(
            `SELECT COALESCE(SUM(ic.calculated_amount), 0) as total 
             FROM incentive_calculations ic
             JOIN production_entries pe ON ic.production_entry_id = pe.id
             WHERE MONTH(pe.date) = MONTH(CURDATE()) AND YEAR(pe.date) = YEAR(CURDATE())`
        );

        res.json({
            success: true,
            data: {
                totalEntries: totalEntries[0].count,
                machinesUsed: machinesUsed[0].count,
                employeesWorked: employeesWorked[0].count,
                totalIncentive: totalIncentive[0].total,
                todayEntries: todayEntries[0].count,
                monthIncentive: monthIncentive[0].total,
                statusBreakdown: statusBreakdown
            }
        });

    } catch (error) {
        console.error('Analytics overview error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
    }
});

// @route   GET /api/analytics/machines
// @desc    Get incentive data by machine
// @access  Private
router.get('/machines', authenticateToken, async (req, res) => {
    try {
        const [machines] = await pool.query(
            `SELECT 
                m.id, m.name as machine_name, m.code as machine_code,
                COUNT(pe.id) as entry_count,
                COALESCE(SUM(ic.calculated_amount), 0) as total_incentive,
                COALESCE(SUM(pe.qty), 0) as total_production
             FROM machines m
             LEFT JOIN production_entries pe ON m.id = pe.machine_id
             LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
             GROUP BY m.id, m.name, m.code
             HAVING entry_count > 0
             ORDER BY total_incentive DESC
             LIMIT 10`
        );

        res.json({ success: true, data: machines });

    } catch (error) {
        console.error('Analytics machines error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch machine analytics' });
    }
});

// @route   GET /api/analytics/employees
// @desc    Get entries and incentive by employee
// @access  Private
router.get('/employees', authenticateToken, async (req, res) => {
    try {
        const [employees] = await pool.query(
            `SELECT 
                e.id, e.full_name as employee_name, e.employee_code,
                COUNT(pe.id) as entry_count,
                COALESCE(SUM(ic.calculated_amount), 0) as total_incentive
             FROM employees e
             LEFT JOIN production_entries pe ON e.id = pe.employee_id
             LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
             WHERE pe.id IS NOT NULL
             GROUP BY e.id, e.full_name, e.employee_code
             ORDER BY total_incentive DESC
             LIMIT 10`
        );

        res.json({ success: true, data: employees });

    } catch (error) {
        console.error('Analytics employees error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch employee analytics' });
    }
});

// @route   GET /api/analytics/trends
// @desc    Get daily production trends
// @access  Private
router.get('/trends', authenticateToken, async (req, res) => {
    try {
        // Last 30 days trend
        const [dailyTrend] = await pool.query(
            `SELECT 
                DATE(pe.date) as date,
                COUNT(pe.id) as entries,
                COALESCE(SUM(ic.calculated_amount), 0) as incentive,
                COALESCE(SUM(pe.qty), 0) as production
             FROM production_entries pe
             LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
             WHERE pe.date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
             GROUP BY DATE(pe.date)
             ORDER BY date ASC`
        );

        // Monthly trend (last 6 months)
        const [monthlyTrend] = await pool.query(
            `SELECT 
                DATE_FORMAT(pe.date, '%Y-%m') as month,
                DATE_FORMAT(pe.date, '%b %Y') as month_label,
                COUNT(pe.id) as entries,
                COALESCE(SUM(ic.calculated_amount), 0) as incentive
             FROM production_entries pe
             LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
             WHERE pe.date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
             GROUP BY DATE_FORMAT(pe.date, '%Y-%m'), DATE_FORMAT(pe.date, '%b %Y')
             ORDER BY month ASC`
        );

        res.json({
            success: true,
            data: {
                daily: dailyTrend,
                monthly: monthlyTrend
            }
        });

    } catch (error) {
        console.error('Analytics trends error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch trend analytics' });
    }

});

// @route   GET /api/analytics/oc-tracking/:ocNumber
// @desc    Get detailed production tracking for a specific OC Number
// @access  Private
router.get('/oc-tracking/:ocNumber', authenticateToken, async (req, res) => {
    try {
        const { ocNumber } = req.params;

        const [rows] = await pool.query(
            `SELECT 
                pe.id,
                pe.date,
                m.name as stage_name,
                pe.qty as produced_qty,
                pe.cable_diameter,
                COALESCE(ic.calculated_amount, 0) as incentive_amount,
                GROUP_CONCAT(e.full_name SEPARATOR ', ') as employees
             FROM production_entries pe
             JOIN machines m ON pe.machine_id = m.id
             LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
             LEFT JOIN production_entry_employees pee ON pe.id = pee.production_entry_id
             LEFT JOIN employees e ON pee.employee_id = e.id
             WHERE pe.oc_number = ?
             GROUP BY pe.id
             ORDER BY pe.date ASC, pe.created_at ASC`,
            [ocNumber]
        );

        res.json({ success: true, data: rows });

    } catch (error) {
        console.error('OC Tracking error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch OC tracking data' });
    }
});

module.exports = router;
