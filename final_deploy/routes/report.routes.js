const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorize } = require('../middleware/auth');

// @route   GET /api/reports/incentive-summary
// @desc    Get incentive summary report with filters
// @access  Private (HR, Admin)
router.get('/incentive-summary', authenticateToken, authorize('hr', 'admin'), async (req, res) => {
    try {
        const { startDate, endDate, divisionId, departmentId, sectionId, status = 'hr_approved' } = req.query;

        let query = `
            SELECT pe.*, 
                   m.name as machine_name,
                   e.full_name as employee_name, e.employee_code,
                   s.name as section_name,
                   d.name as department_name,
                   div.name as division_name
            FROM production_entries pe
            JOIN machines m ON pe.machine_id = m.id
            JOIN employees e ON pe.employee_id = e.id
            JOIN sections s ON m.section_id = s.id
            JOIN departments d ON s.department_id = d.id
            JOIN divisions div ON d.division_id = div.id
            WHERE 1=1
        `;

        const params = [];

        if (startDate) {
            query += ' AND pe.production_date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND pe.production_date <= ?';
            params.push(endDate);
        }

        if (divisionId) {
            query += ' AND div.id = ?';
            params.push(divisionId);
        }

        if (departmentId) {
            query += ' AND d.id = ?';
            params.push(departmentId);
        }

        if (sectionId) {
            query += ' AND s.id = ?';
            params.push(sectionId);
        }

        if (status) {
            query += ' AND pe.status = ?';
            params.push(status);
        }

        query += ' ORDER BY pe.production_date DESC, pe.submitted_at DESC';

        const [entries] = await pool.query(query, params);

        // Calculate totals
        const totalIncentive = entries.reduce((sum, entry) => sum + parseFloat(entry.total_incentive), 0);
        const totalEntries = entries.length;

        res.json({
            success: true,
            data: {
                entries,
                summary: {
                    totalEntries,
                    totalIncentive: totalIncentive.toFixed(2)
                }
            }
        });

    } catch (error) {
        console.error('Error fetching incentive summary:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch report' });
    }
});

// @route   GET /api/reports/employee/:employeeId
// @desc    Get employee-wise incentive report
// @access  Private
router.get('/employee/:employeeId', authenticateToken, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let query = `
            SELECT pe.*, m.name as machine_name
            FROM production_entries pe
            JOIN machines m ON pe.machine_id = m.id
            WHERE pe.employee_id = ?
        `;

        const params = [req.params.employeeId];

        if (startDate) {
            query += ' AND pe.production_date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND pe.production_date <= ?';
            params.push(endDate);
        }

        query += ' ORDER BY pe.production_date DESC';

        const [entries] = await pool.query(query, params);

        const totalIncentive = entries.reduce((sum, entry) => sum + parseFloat(entry.total_incentive), 0);

        res.json({
            success: true,
            data: {
                entries,
                summary: {
                    totalEntries: entries.length,
                    totalIncentive: totalIncentive.toFixed(2),
                    approved: entries.filter(e => e.status === 'hr_approved').length,
                    pending: entries.filter(e => e.status.includes('pending') || e.status.includes('level')).length,
                    rejected: entries.filter(e => e.status === 'rejected').length
                }
            }
        });

    } catch (error) {
        console.error('Error fetching employee report:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch employee report' });
    }
});

module.exports = router;
