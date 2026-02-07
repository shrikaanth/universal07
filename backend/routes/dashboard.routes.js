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
        const userId = req.user.id;
        const roles = req.user.roles || [];

        // --- ROLE SPECIFIC LOGIC ---

        // 1. OPERATOR: Sees only their own data
        if (roles.includes('operator')) {
            // My Total entries
            const [myTotal] = await pool.query(
                'SELECT COUNT(*) as count FROM production_entries WHERE created_by = ?',
                [userId]
            );
            stats.totalEntries = myTotal[0].count;

            // My Approved Incentive
            const [myIncentive] = await pool.query(
                `SELECT SUM(ic.calculated_amount) as total 
                 FROM incentive_calculations ic
                 JOIN production_entries pe ON ic.production_entry_id = pe.id
                 WHERE pe.created_by = ? AND pe.status IN ('hr_approved', 'approved')`,
                [userId]
            );
            stats.totalIncentiveApproved = myIncentive[0].total || 0;

            // My Pending Entries
            const [myPending] = await pool.query(
                "SELECT COUNT(*) as count FROM production_entries WHERE created_by = ? AND status NOT IN ('hr_approved', 'approved', 'rejected')",
                [userId]
            );
            stats.pendingCount = myPending[0].count;

            // My Recent Entries
            const [entries] = await pool.query(
                `SELECT pe.id, 
                        CONCAT('PE-', pe.id) as entry_number,
                        pe.date as production_date, 
                        COALESCE(ic.calculated_amount, 0) as total_incentive, 
                        pe.status,
                        m.name as machine_name, 
                        'Me' as employee_name
                 FROM production_entries pe
                 LEFT JOIN machines m ON pe.machine_id = m.id
                 LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
                 WHERE pe.created_by = ?
                 ORDER BY pe.id DESC
                 LIMIT 10`,
                [userId]
            );
            stats.recentEntries = entries;

        }

        // 2. SUPERVISOR (Shift Incharge): Sees pending level 1 approvals
        else if (roles.includes('shift_incharge')) {
            // Get sections assigned to this supervisor for Level 1
            const [approverSections] = await pool.query(
                `SELECT DISTINCT section_id FROM approval_matrix WHERE approver_user_id = ? AND approval_level = 1`,
                [userId]
            );

            const sectionIds = approverSections.map(row => row.section_id);

            // Pending Level 1 Approvals (Count)
            let pendingQuery = `SELECT COUNT(*) as count FROM production_entries pe JOIN machines m ON pe.machine_id = m.id WHERE pe.status IN ('pending', 'submitted') AND (pe.current_approval_level IS NULL OR pe.current_approval_level = 1)`;
            let pendingParams = [];

            if (sectionIds.length > 0) {
                pendingQuery += ` AND m.section_id IN (?)`;
                pendingParams.push(sectionIds);
            } else {
                // If no sections assigned, they see 0 pending
                pendingQuery += ` AND 1=0`; // Force empty
            }

            const [pending] = await pool.query(pendingQuery, pendingParams);
            stats.pendingApprovals = pending[0].count;

            // Approved by me (History) - Count
            const [approvedByMe] = await pool.query(
                `SELECT COUNT(*) as count FROM approvals WHERE approver_user_id = ? AND action = 'approved'`,
                [userId]
            );
            stats.approvedByMe = approvedByMe[0].count;

            // Recent Pending Entries (Level 1)
            let recentQuery = `SELECT pe.id, CONCAT('PE-', pe.id) as entry_number, pe.date as production_date, COALESCE(ic.calculated_amount, 0) as total_incentive, pe.status, m.name as machine_name, e.full_name as employee_name 
                                FROM production_entries pe
                                LEFT JOIN machines m ON pe.machine_id = m.id
                                LEFT JOIN employees e ON pe.employee_id = e.id
                                LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
                                WHERE pe.status IN ('pending', 'submitted') AND (pe.current_approval_level IS NULL OR pe.current_approval_level = 1)`;

            if (sectionIds.length > 0) {
                recentQuery += ` AND m.section_id IN (?)`;
            } else {
                recentQuery += ` AND 1=0`;
            }
            recentQuery += ` ORDER BY pe.date DESC LIMIT 5`;

            const [recent] = await pool.query(recentQuery, pendingParams); // reuse params
            stats.recentEntries = recent;
        }

        // 3. HOD (Site Approver): Sees pending level 2 approvals
        else if (roles.includes('site_approver')) {
            // Pending Level 2
            const [pending] = await pool.query(
                `SELECT COUNT(*) as count FROM production_entries WHERE status = 'level1_approved' AND current_approval_level = 2`
            );
            stats.pendingApprovals = pending[0].count;

            // Processed by me
            const [processed] = await pool.query(
                `SELECT COUNT(*) as count FROM approvals WHERE approver_user_id = ?`,
                [userId]
            );
            stats.processedCount = processed[0].count;

            // Recent Pending (Level 2)
            const [recent] = await pool.query(
                `SELECT pe.id, CONCAT('PE-', pe.id) as entry_number, pe.date as production_date, COALESCE(ic.calculated_amount, 0) as total_incentive, pe.status, m.name as machine_name, e.full_name as employee_name 
                 FROM production_entries pe
                 LEFT JOIN machines m ON pe.machine_id = m.id
                 LEFT JOIN employees e ON pe.employee_id = e.id
                 LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
                 WHERE pe.status = 'level1_approved' AND pe.current_approval_level = 2
                 ORDER BY pe.date DESC LIMIT 5`
            );
            stats.recentEntries = recent;
        }

        // 4. HR / ADMIN: Sees Everything (Default logic)
        else {
            // Total entries count
            const [totalEntries] = await pool.query('SELECT COUNT(*) as count FROM production_entries');
            stats.totalEntries = totalEntries[0].count;

            // Approved entries
            const [approved] = await pool.query("SELECT COUNT(*) as count FROM production_entries WHERE status IN ('hr_approved', 'approved')");
            stats.approved = approved[0].count;

            // Rejected
            const [rejected] = await pool.query("SELECT COUNT(*) as count FROM production_entries WHERE status = 'rejected'");
            stats.rejected = rejected[0].count;

            // Pending HR Approval (Level 3)
            const [pendingHr] = await pool.query("SELECT COUNT(*) as count FROM production_entries WHERE status = 'level2_approved' AND current_approval_level = 3");
            stats.pendingHrApproval = pendingHr[0].count;

            // Total incentive amount
            const [totalIncentive] = await pool.query(
                `SELECT SUM(ic.calculated_amount) as total 
                 FROM incentive_calculations ic
                 JOIN production_entries pe ON ic.production_entry_id = pe.id
                 WHERE pe.status IN ('hr_approved', 'approved')`
            );
            stats.totalIncentiveApproved = totalIncentive[0].total || 0;

            // Recent entries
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
            stats.recentEntries = entries;
        }

        res.json({
            success: true,
            data: stats,
            userRole: roles[0] || 'viewer' // Send back detected role for frontend switching
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ success: false, message: error.message || 'Failed to fetch stats' });
    }
});

module.exports = router;

module.exports = router;
