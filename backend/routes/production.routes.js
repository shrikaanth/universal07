const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { calculateIncentive, findMatchingVariant } = require('../services/incentiveCalculationEngine');

// @route   POST /api/production/calculate-preview
// @desc    Calculate incentive without saving
router.post('/calculate-preview', authenticateToken, async (req, res) => {
    try {
        const {
            machine_id,
            variant_id,
            produced_qty,
            hours_run,
            workers_count,
            size_changeovers,
            faults_repaired,
            cable_diameter
        } = req.body;

        let finalVariantId = variant_id;

        // Dynamic Variant Selection
        if (!finalVariantId && cable_diameter) {
            const variant = await findMatchingVariant(machine_id, cable_diameter);
            if (variant) {
                finalVariantId = variant.id;
            }
        }

        const calcInput = {
            machine_id,
            variant_id: finalVariantId,
            qty: parseFloat(produced_qty),
            hours_run: parseFloat(hours_run || 8),
            workers_count: parseInt(workers_count || 1),
            size_changeovers: parseInt(size_changeovers || 0),
            faults_repaired: parseInt(faults_repaired || 0),
            cable_diameter: cable_diameter ? parseFloat(cable_diameter) : null
        };

        const result = await calculateIncentive(calcInput);

        res.json({
            success: true,
            baseIncentive: result.calculated_incentive - (result.breakdown.total_bonus || 0),
            sizeChangeIncentive: (result.breakdown.bonuses.find(b => b.type === 'size_changeover') || {}).amount || 0,
            faultsRepairedIncentive: (result.breakdown.bonuses.find(b => b.type === 'fault_repair') || {}).amount || 0,
            totalIncentive: result.calculated_incentive,
            slabBreakdown: (result.breakdown.slabs_applied || []).map(s => ({
                slabNumber: s.slab_rank || 0,
                description: s.unit,
                productionRange: `${s.qty_used} applied`,
                rate: s.rate,
                appliedQuantity: s.qty_used,
                incentiveAmount: s.amount
            }))
        });

    } catch (error) {
        console.error('Preview Calculation Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/production/calculate
// @desc    Submit Production Entry -> Triggers Calculation -> Saves both.
router.post('/entry', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const {
            machine_id,
            date,
            shift,
            operator_ids,
            variant_id,
            produced_qty,
            hours_run,
            workers_count,
            size_changeovers,
            faults_repaired,
            cable_diameter
        } = req.body;

        const userId = req.user.id;

        // 1. Dynamic Variant Selection
        let finalVariantId = variant_id;
        if (!finalVariantId && cable_diameter) {
            const variant = await findMatchingVariant(machine_id, cable_diameter);
            if (variant) {
                finalVariantId = variant.id;
            }
        }

        // 2. Create Production Entry
        const [entryRes] = await connection.query(
            `INSERT INTO production_entries 
            (machine_id, created_by, date, shift, variant_id, qty, hours_run, workers_count, size_changeovers, faults_repaired, cable_diameter, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')`,
            [machine_id, userId, date, shift, finalVariantId, produced_qty, hours_run, workers_count || 1, size_changeovers || 0, faults_repaired || 0, cable_diameter || null]
        );
        const entryId = entryRes.insertId;

        // 3. Perform Calculation
        const calcInput = {
            machine_id,
            variant_id: finalVariantId,
            qty: parseFloat(produced_qty),
            hours_run: parseFloat(hours_run || 8),
            workers_count: parseInt(workers_count || 1),
            size_changeovers: parseInt(size_changeovers || 0),
            faults_repaired: parseInt(faults_repaired || 0),
            cable_diameter: cable_diameter ? parseFloat(cable_diameter) : null
        };

        const result = await calculateIncentive(calcInput);

        // 4. Save Calculation
        await connection.query(
            `INSERT INTO incentive_calculations
            (production_entry_id, calculated_amount, calculation_details, status)
            VALUES (?, ?, ?, 'PENDING')`,
            [entryId, result.calculated_incentive, JSON.stringify(result.breakdown)]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Production entry submitted and incentive calculated',
            entryId: entryId,
            incentive: result.calculated_incentive,
            details: result.breakdown
        });

    } catch (error) {
        await connection.rollback();
        console.error('Error submitting production:', error);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }

});

// @route   GET /api/production/entry/:id
// @desc    Get a single production entry details
router.get('/entry/:id', authenticateToken, async (req, res) => {
    try {
        const [entries] = await pool.query(
            `SELECT p.*, p.qty as produced_qty, m.name as machine_name, v.variant_name 
             FROM production_entries p
             JOIN machines m ON p.machine_id = m.id
             LEFT JOIN scheme_variants v ON p.variant_id = v.id
             WHERE p.id = ?`,
            [req.params.id]
        );

        if (entries.length === 0) return res.status(404).json({ success: false, message: 'Entry not found' });

        res.json({ success: true, data: entries[0] });
    } catch (error) {
        console.error('Error fetching entry:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/production/entry/:id
// @desc    Update Production Entry -> Triggers Recalculation
router.put('/entry/:id', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const {
            machine_id,
            date,
            shift,
            variant_id,
            produced_qty,
            hours_run,
            workers_count,
            size_changeovers,
            faults_repaired,
            cable_diameter
        } = req.body;

        const entryId = req.params.id;

        // 1. Dynamic Variant Selection (Recalculate variant if needed)
        let finalVariantId = variant_id;
        if (!finalVariantId && cable_diameter) {
            const variant = await findMatchingVariant(machine_id, cable_diameter);
            if (variant) {
                finalVariantId = variant.id;
            }
        }

        // 2. Update Production Entry
        await connection.query(
            `UPDATE production_entries 
            SET machine_id = ?, date = ?, shift = ?, variant_id = ?, qty = ?, 
                hours_run = ?, workers_count = ?, size_changeovers = ?, faults_repaired = ?, cable_diameter = ?
            WHERE id = ?`,
            [machine_id, date, shift, finalVariantId, produced_qty, hours_run, workers_count || 1, size_changeovers || 0, faults_repaired || 0, cable_diameter || null, entryId]
        );

        // 3. Perform New Calculation
        const calcInput = {
            machine_id,
            variant_id: finalVariantId,
            qty: parseFloat(produced_qty),
            hours_run: parseFloat(hours_run || 8),
            workers_count: parseInt(workers_count || 1),
            size_changeovers: parseInt(size_changeovers || 0),
            faults_repaired: parseInt(faults_repaired || 0),
            cable_diameter: cable_diameter ? parseFloat(cable_diameter) : null
        };

        const result = await calculateIncentive(calcInput);

        // 4. Update Calculation Record (Assuming one-to-one mapping mostly, or find by entry_id)
        // Check if calculation exists
        const [calcs] = await connection.query('SELECT id FROM incentive_calculations WHERE production_entry_id = ?', [entryId]);

        if (calcs.length > 0) {
            await connection.query(
                `UPDATE incentive_calculations
                SET calculated_amount = ?, calculation_details = ?, calculated_at = CURRENT_TIMESTAMP
                WHERE production_entry_id = ?`,
                [result.calculated_incentive, JSON.stringify(result.breakdown), entryId]
            );
        } else {
            // If missing, insert new
            await connection.query(
                `INSERT INTO incentive_calculations
                (production_entry_id, calculated_amount, calculation_details, status)
                VALUES (?, ?, ?, 'PENDING')`,
                [entryId, result.calculated_incentive, JSON.stringify(result.breakdown)]
            );
        }

        await connection.commit();

        res.json({
            success: true,
            message: 'Entry updated and recalculated',
            incentive: result.calculated_incentive
        });

    } catch (error) {
        await connection.rollback();
        console.error('Error updating production:', error);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
});

module.exports = router;
