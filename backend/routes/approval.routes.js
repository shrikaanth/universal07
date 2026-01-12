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
        // Get sections where this user is an approver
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
                    s.name as section_name, d.name as department_name
             FROM production_entries pe
             JOIN machines m ON pe.machine_id = m.id
             JOIN employees e ON pe.employee_id = e.id
             JOIN sections s ON m.section_id = s.id
             JOIN departments d ON s.department_id = d.id
             WHERE pe.status = 'pending' AND pe.current_approval_level = 1
                   AND m.section_id IN (?)
             ORDER BY pe.submitted_at ASC`,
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
        let recalculatedIncentive = entry.total_incentive;

        // If quantity was modified, recalculate incentive
        if (modifiedQuantity && parseFloat(modifiedQuantity) !== parseFloat(entry.production_quantity)) {
            const calculation = await calculateIncentive(entry.machine_id, {
                quantity: parseFloat(modifiedQuantity),
                diameter: entry.cable_diameter,
                drumsCompleted: entry.drums_completed,
                sizeChangeDone: entry.size_change_done
            });

            recalculatedIncentive = calculation.totalIncentive;

            // Update production entry with new quantity and incentive
            await connection.query(
                `UPDATE production_entries 
                 SET production_quantity = ?, 
                     calculated_incentive = ?,
                     total_incentive = ?,
                     calculation_details = ?
                 WHERE id = ?`,
                [
                    modifiedQuantity,
                    calculation.baseIncentive,
                    calculation.totalIncentive,
                    JSON.stringify(calculation.calculationDetails),
                    entryId
                ]
            );
        }

        // Update status to level1_approved and move to level 2
        await connection.query(
            `UPDATE production_entries 
             SET status = 'level1_approved', current_approval_level = 2
             WHERE id = ?`,
            [entryId]
        );

        // Record approval
        await connection.query(
            `INSERT INTO approvals (
                production_entry_id, approval_level, approver_user_id,
                action, original_quantity, modified_quantity,
                original_incentive, recalculated_incentive, comments
            ) VALUES (?, 1, ?, 'approved', ?, ?, ?, ?, ?)`,
            [
                entryId,
                req.user.id,
                entry.production_quantity,
                modifiedQuantity || entry.production_quantity,
                entry.total_incentive,
                recalculatedIncentive,
                comments || null
            ]
        );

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
        res.status(500).json({ success: false, message: 'Failed to approve entry' });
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

        // Record rejection
        await connection.query(
            `INSERT INTO approvals (
                production_entry_id, approval_level, approver_user_id,
                action, comments
            ) VALUES (?, 1, ?, 'rejected', ?)`,
            [entryId, req.user.id, comments]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Entry rejected successfully'
        });

    } catch (error) {
        await connection.rollback();
        console.error('Level 1 rejection error:', error);
        res.status(500).json({ success: false, message: 'Failed to reject entry' });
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
