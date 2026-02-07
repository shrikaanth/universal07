const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorize } = require('../middleware/auth');
const { calculateIncentive } = require('../utils/incentiveCalculator');

// @route   GET /api/approvals/level1/pending
// @desc    Get pending Level 1 approvals (for shift incharge)
// @access  Private (shift_incharge role)
router.get('/level1/pending', authenticateToken, authorize('shift_incharge', 'admin'), async (req, res) => {
    try {
        const isAdmin = req.user.roles && req.user.roles.includes('admin');

        // Admin can see all pending entries, shift_incharge only sees assigned sections
        if (isAdmin) {
            // Admin sees all entries that need Level 1 approval
            const [entries] = await pool.query(
                `SELECT pe.*, m.name as machine_name, m.code as machine_code,
                        e.full_name as employee_name, e.employee_code,
                        s.name as section_name, d.name as department_name,
                        ic.calculated_amount as total_incentive
                 FROM production_entries pe
                 LEFT JOIN machines m ON pe.machine_id = m.id
                 LEFT JOIN employees e ON pe.employee_id = e.id
                 LEFT JOIN sections s ON m.section_id = s.id
                 LEFT JOIN departments d ON s.department_id = d.id
                 LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
                 WHERE pe.status IN ('pending', 'submitted')
                       AND (pe.current_approval_level IS NULL OR pe.current_approval_level = 1)
                 ORDER BY pe.date DESC, pe.id DESC`
            );

            return res.json({ success: true, data: entries });
        }

        // For shift_incharge, filter by assigned sections
        const [approverSections] = await pool.query(
            `SELECT DISTINCT section_id 
             FROM approval_matrix 
             WHERE approver_user_id = ? AND approval_level = 1`,
            [req.user.id]
        );

        if (approverSections.length === 0) {
            return res.json({ success: true, data: [] });
        }

        const sectionIds = approverSections.map(row => row.section_id);

        const [entries] = await pool.query(
            `SELECT pe.*, m.name as machine_name, m.code as machine_code,
                    e.full_name as employee_name, e.employee_code,
                    s.name as section_name, d.name as department_name,
                    ic.calculated_amount as total_incentive
             FROM production_entries pe
             LEFT JOIN machines m ON pe.machine_id = m.id
             LEFT JOIN employees e ON pe.employee_id = e.id
             LEFT JOIN sections s ON m.section_id = s.id
             LEFT JOIN departments d ON s.department_id = d.id
             LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
             WHERE pe.status IN ('pending', 'submitted')
                   AND (pe.current_approval_level IS NULL OR pe.current_approval_level = 1)
                   AND m.section_id IN (?)
             ORDER BY pe.date DESC, pe.id DESC`,
            [sectionIds]
        );

        res.json({
            success: true,
            data: entries
        });

    } catch (error) {
        console.error('Error fetching Level 1 approvals:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch approvals' });
    }
});

// @route   POST /api/approvals/level1/:id/approve
// @desc    Approve production entry at Level 1
// @access  Private (shift_incharge)
router.post('/level1/:id/approve', authenticateToken, authorize('shift_incharge', 'admin'), async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const { modifiedQuantity, comments } = req.body;
        const entryId = req.params.id;

        // Fetch production entry
        const [entries] = await connection.query(
            'SELECT * FROM production_entries WHERE id = ?',
            [entryId]
        );

        if (entries.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: 'Entry not found' });
        }

        const entry = entries[0];

        // Get current incentive from incentive_calculations table
        const [calcRows] = await connection.query(
            'SELECT calculated_amount FROM incentive_calculations WHERE production_entry_id = ?',
            [entryId]
        );
        const currentIncentive = calcRows.length > 0 ? calcRows[0].calculated_amount : 0;

        // If quantity was modified, update the entry (but don't recalculate - that's done on the form)
        if (modifiedQuantity && parseFloat(modifiedQuantity) !== parseFloat(entry.qty)) {
            await connection.query(
                `UPDATE production_entries SET qty = ? WHERE id = ?`,
                [modifiedQuantity, entryId]
            );
        }

        // Update status to level1_approved and move to level 2
        await connection.query(
            `UPDATE production_entries 
             SET status = 'level1_approved', current_approval_level = 2
             WHERE id = ?`,
            [entryId]
        );

        // Record approval in approvals table (if it exists, otherwise skip)
        try {
            await connection.query(
                `INSERT INTO approvals (
                    production_entry_id, approval_level, approver_user_id,
                    action, original_quantity, modified_quantity,
                    original_incentive, recalculated_incentive, comments
                ) VALUES (?, 1, ?, 'approved', ?, ?, ?, ?, ?)`,
                [
                    entryId,
                    req.user.id,
                    entry.qty,
                    modifiedQuantity || entry.qty,
                    currentIncentive,
                    currentIncentive,
                    comments || null
                ]
            );
        } catch (approvalRecordError) {
            // If approvals table doesn't exist or has different structure, just log it
            console.log('Note: Could not record approval - approvals table may not exist:', approvalRecordError.message);
        }

        await connection.commit();

        res.json({
            success: true,
            message: 'Entry approved successfully',
            data: {
                status: 'level1_approved',
                nextLevel: 2
            }
        });

    } catch (error) {
        await connection.rollback();
        console.error('Level 1 approval error:', error);
        res.status(500).json({ success: false, message: 'Failed to approve entry: ' + error.message });
    } finally {
        connection.release();
    }
});

// @route   POST /api/approvals/level1/:id/reject
// @desc    Reject production entry at Level 1
// @access  Private (shift_incharge)
router.post('/level1/:id/reject', authenticateToken, authorize('shift_incharge', 'admin'), async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const { comments } = req.body;
        const entryId = req.params.id;

        if (!comments) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Rejection reason is required' });
        }

        // Update status to rejected
        await connection.query(
            `UPDATE production_entries SET status = 'rejected' WHERE id = ?`,
            [entryId]
        );

        // Try to record rejection
        try {
            await connection.query(
                `INSERT INTO approvals (
                    production_entry_id, approval_level, approver_user_id,
                    action, comments
                ) VALUES (?, 1, ?, 'rejected', ?)`,
                [entryId, req.user.id, comments]
            );
        } catch (recordError) {
            console.log('Note: Could not record rejection - approvals table issue:', recordError.message);
        }

        await connection.commit();

        res.json({
            success: true,
            message: 'Entry rejected successfully'
        });

    } catch (error) {
        await connection.rollback();
        console.error('Level 1 rejection error:', error);
        res.status(500).json({ success: false, message: 'Failed to reject entry: ' + error.message });
    } finally {
        connection.release();
    }
});

// Similar routes for Level 2 and HR approvals
// @route   GET /api/approvals/level2/pending
router.get('/level2/pending', authenticateToken, authorize('site_approver', 'admin'), async (req, res) => {
    try {
        const [entries] = await pool.query(
            `SELECT pe.*, m.name as machine_name, e.full_name as employee_name,
                    s.name as section_name, d.name as department_name
             FROM production_entries pe
             JOIN machines m ON pe.machine_id = m.id
             JOIN employees e ON pe.employee_id = e.id
             JOIN sections s ON m.section_id = s.id
             JOIN departments d ON s.department_id = d.id
             WHERE pe.status = 'level1_approved' AND pe.current_approval_level = 2
             ORDER BY pe.submitted_at ASC`
        );

        res.json({ success: true, data: entries });
    } catch (error) {
        console.error('Error fetching Level 2 approvals:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch approvals' });
    }
});

// @route   POST /api/approvals/level2/:id/approve
router.post('/level2/:id/approve', authenticateToken, authorize('site_approver', 'admin'), async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const { comments } = req.body;
        const entryId = req.params.id;

        await connection.query(
            `UPDATE production_entries 
             SET status = 'level2_approved', current_approval_level = 3
             WHERE id = ?`,
            [entryId]
        );

        await connection.query(
            `INSERT INTO approvals (
                production_entry_id, approval_level, approver_user_id,
                action, comments
            ) VALUES (?, 2, ?, 'approved', ?)`,
            [entryId, req.user.id, comments || null]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Entry approved and forwarded to HR'
        });

    } catch (error) {
        await connection.rollback();
        console.error('Level 2 approval error:', error);
        res.status(500).json({ success: false, message: 'Failed to approve entry' });
    } finally {
        connection.release();
    }
});

// @route   GET /api/approvals/hr/pending
router.get('/hr/pending', authenticateToken, authorize('hr', 'admin'), async (req, res) => {
    try {
        const [entries] = await pool.query(
            `SELECT pe.*, m.name as machine_name, e.full_name as employee_name,
                    s.name as section_name, d.name as department_name
             FROM production_entries pe
             JOIN machines m ON pe.machine_id = m.id
             JOIN employees e ON pe.employee_id = e.id
             JOIN sections s ON m.section_id = s.id
             JOIN departments d ON s.department_id = d.id
             WHERE pe.status = 'level2_approved' AND pe.current_approval_level = 3
             ORDER BY pe.submitted_at ASC`
        );

        res.json({ success: true, data: entries });
    } catch (error) {
        console.error('Error fetching HR approvals:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch approvals' });
    }
});

// @route   POST /api/approvals/hr/:id/approve
router.post('/hr/:id/approve', authenticateToken, authorize('hr', 'admin'), async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const { comments } = req.body;
        const entryId = req.params.id;

        await connection.query(
            `UPDATE production_entries 
             SET status = 'hr_approved'
             WHERE id = ?`,
            [entryId]
        );

        await connection.query(
            `INSERT INTO approvals (
                production_entry_id, approval_level, approver_user_id,
                action, comments
            ) VALUES (?, 3, ?, 'approved', ?)`,
            [entryId, req.user.id, comments || null]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Entry approved by HR - Ready for payment'
        });

    } catch (error) {
        await connection.rollback();
        console.error('HR approval error:', error);
        res.status(500).json({ success: false, message: 'Failed to approve entry' });
    } finally {
        connection.release();
    }
});

// @route   GET /api/approvals/:id/history
// @desc    Get approval history for an entry
// @access  Private
router.get('/:id/history', authenticateToken, async (req, res) => {
    try {
        const [history] = await pool.query(
            `SELECT a.*, u.full_name as approver_name
             FROM approvals a
             JOIN users u ON a.approver_user_id = u.id
             WHERE a.production_entry_id = ?
             ORDER BY a.approved_at ASC`,
            [req.params.id]
        );

        res.json({
            success: true,
            data: history
        });

    } catch (error) {
        console.error('Error fetching approval history:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch history' });
    }
});

module.exports = router;
