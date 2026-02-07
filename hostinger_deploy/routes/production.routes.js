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
            size_changeovers, // Legacy
            faults_repaired, // Legacy
            cable_diameter,
            addons, // NEW: Array of { name: 'Cleaning', count: 1 } or similar
            dynamic_inputs // NEW: Object with other dynamic fields e.g. { "no_of_cores": 3 }
        } = req.body;

        let finalVariantId = variant_id;

        // Dynamic Variant Selection
        // We merge body with dynamic_inputs for matching
        const entryForMatching = { ...req.body, ...dynamic_inputs };

        if (!finalVariantId) {
            // Prioritize direct variant selection, else find match
            const variant = await findMatchingVariant(machine_id, entryForMatching);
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
            cable_diameter: cable_diameter ? parseFloat(cable_diameter) : null,
            addons: addons || [], // Pass addons to engine
            ...dynamic_inputs
        };

        const result = await calculateIncentive(calcInput);

        res.json({
            success: true,
            baseIncentive: result.breakdown.base_incentive || 0,
            addonsIncentive: result.breakdown.addons_total || 0,
            totalIncentive: result.calculated_incentive,

            // Legacy/Compat fields for frontend
            sizeChangeIncentive: (result.breakdown.bonuses && result.breakdown.bonuses.find(b => b.type === 'size_changeover') || {}).amount || 0,
            faultsRepairedIncentive: (result.breakdown.bonuses && result.breakdown.bonuses.find(b => b.type === 'fault_repair') || {}).amount || 0,

            // Details
            incentiveType: result.breakdown.adjustment_method || 'METER_BASED',
            calculationMethod: result.breakdown.calculation_mode || 'FLAT_ON_TOTAL',
            formula: result.breakdown.formula || '', // May be missing in new engine, check engine output
            adjustedQty: result.breakdown.qualifying_qty || null,

            // Breakdowns
            slabBreakdown: (result.breakdown.slabs_applied || []).map(s => ({
                slabNumber: s.slab_id,
                description: s.unit,
                productionRange: `${s.qty_used} units`,
                rate: s.rate,
                appliedQuantity: s.qty_used,
                incentiveAmount: s.amount
            })),
            addonBreakdown: result.breakdown.addons_breakdown || [],
            breakdown: result.breakdown // Pass full breakdown for detailed UI
        });

    } catch (error) {
        console.error('Preview Calculation Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/production/entry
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
            cable_diameter,
            oc_number,
            oc_stage_id,
            addons,         // NEW
            dynamic_inputs  // NEW
        } = req.body;

        // Validate required fields
        if (!machine_id) return res.status(400).json({ success: false, message: 'Machine ID is required' });
        if (!produced_qty || parseFloat(produced_qty) <= 0) return res.status(400).json({ success: false, message: 'Production quantity is required' });
        if (!oc_number || oc_number.trim() === '') return res.status(400).json({ success: false, message: 'OC Number is required.' });
        if (!oc_stage_id) return res.status(400).json({ success: false, message: 'OC Stage is required.' });

        const userId = req.user.id;

        // 1. Dynamic Variant Selection
        let finalVariantId = variant_id;
        // Merge inputs for finding variant
        const matchingInput = { ...req.body, ...dynamic_inputs };
        if (!finalVariantId) {
            const variant = await findMatchingVariant(machine_id, matchingInput);
            if (variant) finalVariantId = variant.id;
        }

        // 1.1 Process Operators
        let primaryEmployeeId = null;
        let operatorIds = operator_ids || [];

        if (operatorIds.length === 0) {
            // Link to current user or fallback
            const [userEmployee] = await connection.query(
                `SELECT e.id FROM employees e JOIN users u ON e.employee_code = u.employee_code WHERE u.id = ?`,
                [userId]
            );
            if (userEmployee.length > 0) {
                primaryEmployeeId = userEmployee[0].id;
                operatorIds = [primaryEmployeeId];
            } else {
                const [firstEmp] = await connection.query('SELECT id FROM employees LIMIT 1');
                if (firstEmp.length > 0) {
                    primaryEmployeeId = firstEmp[0].id;
                    operatorIds = [primaryEmployeeId];
                }
            }
        } else {
            primaryEmployeeId = operatorIds[0];
        }

        const uniqueOperators = [...new Set(operatorIds)];
        const finalWorkersCount = workers_count || uniqueOperators.length || 1;

        // 2. Create Production Entry
        const [entryRes] = await connection.query(
            `INSERT INTO production_entries 
            (machine_id, employee_id, created_by, date, shift, variant_id, qty, hours_run, workers_count, 
             size_changeovers, faults_repaired, cable_diameter, oc_number, oc_stage_id, status, addons_data, input_data_snapshot)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?)`,
            [
                machine_id, primaryEmployeeId, userId, date, shift, finalVariantId, produced_qty, hours_run,
                finalWorkersCount, size_changeovers || 0, faults_repaired || 0, cable_diameter || null,
                oc_number, oc_stage_id,
                JSON.stringify(addons || []),
                JSON.stringify(dynamic_inputs || {})
            ]
        );
        const entryId = entryRes.insertId;

        // 2.1 Insert into production_entry_employees
        if (uniqueOperators.length > 0) {
            const empValues = uniqueOperators.map((empId, idx) => [entryId, empId, idx === 0]);
            await connection.query(
                'INSERT INTO production_entry_employees (production_entry_id, employee_id, is_primary) VALUES ?',
                [empValues]
            );
        }

        // 3. Perform Calculation
        const calcInput = {
            machine_id,
            variant_id: finalVariantId,
            qty: parseFloat(produced_qty),
            hours_run: parseFloat(hours_run || 8),
            workers_count: parseInt(finalWorkersCount),
            size_changeovers: parseInt(size_changeovers || 0),
            faults_repaired: parseInt(faults_repaired || 0),
            cable_diameter: cable_diameter ? parseFloat(cable_diameter) : null,
            addons: addons || [],
            ...dynamic_inputs
        };

        const result = await calculateIncentive(calcInput);

        // Allow Manual Override
        let finalAmount = result.calculated_incentive;
        if (req.body.manual_incentive !== undefined && req.body.manual_incentive !== null) {
            const manualVal = parseFloat(req.body.manual_incentive);
            if (!isNaN(manualVal)) {
                finalAmount = manualVal;
                result.breakdown.manual_override = true;
                result.breakdown.original_calculated = result.calculated_incentive;
            }
        }

        // 4. Save Calculation
        await connection.query(
            `INSERT INTO incentive_calculations
            (production_entry_id, calculated_amount, calculation_details, status)
            VALUES (?, ?, ?, 'PENDING')`,
            [entryId, finalAmount, JSON.stringify(result.breakdown)]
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
        const entry = entries[0];

        const [operators] = await pool.query(
            `SELECT e.id, e.full_name, e.employee_code 
             FROM production_entry_employees pee
             JOIN employees e ON pee.employee_id = e.id
             WHERE pee.production_entry_id = ?`,
            [req.params.id]
        );
        entry.operators = operators;

        res.json({ success: true, data: entry });
    } catch (error) {
        console.error('Error fetching entry:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/production/entry/:id
router.delete('/entry/:id', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Delete dependent employees
        await connection.query('DELETE FROM production_entry_employees WHERE production_entry_id = ?', [req.params.id]);

        // 2. Delete incentive calculations
        await connection.query('DELETE FROM incentive_calculations WHERE production_entry_id = ?', [req.params.id]);

        // 3. Delete entry
        const [result] = await connection.query('DELETE FROM production_entries WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: 'Entry not found' });
        }

        await connection.commit();
        res.json({ success: true, message: 'Entry deleted successfully' });

    } catch (error) {
        await connection.rollback();
        console.error('Delete Error:', error);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
});

// @route   PUT /api/production/entry/:id
router.put('/entry/:id', authenticateToken, async (req, res) => {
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
            cable_diameter,
            oc_number,
            oc_stage_id,
            addons,
            dynamic_inputs,
            manual_incentive
        } = req.body;

        // 1. Dynamic Variant Selection
        let finalVariantId = variant_id;
        const matchingInput = { ...req.body, ...dynamic_inputs };
        if (!finalVariantId) {
            const variant = await findMatchingVariant(machine_id, matchingInput);
            if (variant) finalVariantId = variant.id;
        }

        // 1.1 Process Operators
        let operatorIds = operator_ids || [];
        const uniqueOperators = [...new Set(operatorIds)];
        const finalWorkersCount = workers_count || uniqueOperators.length || 1;

        // 2. Update Entry
        await connection.query(
            `UPDATE production_entries SET 
             machine_id=?, date=?, shift=?, variant_id=?, qty=?, hours_run=?, workers_count=?, 
             size_changeovers=?, faults_repaired=?, cable_diameter=?, oc_number=?, oc_stage_id=?, 
             addons_data=?, input_data_snapshot=?, updated_at=NOW()
             WHERE id=?`,
            [
                machine_id, date, shift, finalVariantId, produced_qty, hours_run,
                finalWorkersCount, size_changeovers || 0, faults_repaired || 0, cable_diameter || null,
                oc_number, oc_stage_id,
                JSON.stringify(addons || []),
                JSON.stringify(dynamic_inputs || {}),
                req.params.id
            ]
        );

        // 2.1 Update Operators
        await connection.query('DELETE FROM production_entry_employees WHERE production_entry_id = ?', [req.params.id]);
        if (uniqueOperators.length > 0) {
            const empValues = uniqueOperators.map((empId, idx) => [req.params.id, empId, idx === 0]);
            await connection.query(
                'INSERT INTO production_entry_employees (production_entry_id, employee_id, is_primary) VALUES ?',
                [empValues]
            );
        }

        // 3. Recalculate
        const calcInput = {
            machine_id,
            variant_id: finalVariantId,
            qty: parseFloat(produced_qty),
            hours_run: parseFloat(hours_run || 8),
            workers_count: parseInt(finalWorkersCount),
            size_changeovers: parseInt(size_changeovers || 0),
            faults_repaired: parseInt(faults_repaired || 0),
            cable_diameter: cable_diameter ? parseFloat(cable_diameter) : null,
            addons: addons || [],
            ...dynamic_inputs
        };

        const result = await calculateIncentive(calcInput);

        // Allow Manual Override
        let finalAmount = result.calculated_incentive;
        if (manual_incentive !== undefined && manual_incentive !== null) {
            const manualVal = parseFloat(manual_incentive);
            if (!isNaN(manualVal)) {
                finalAmount = manualVal;
                result.breakdown.manual_override = true;
                result.breakdown.original_calculated = result.calculated_incentive;
            }
        }

        // 4. Update/Insert Calculation
        const [existingCalc] = await connection.query('SELECT id FROM incentive_calculations WHERE production_entry_id = ?', [req.params.id]);
        if (existingCalc.length > 0) {
            await connection.query(
                `UPDATE incentive_calculations SET calculated_amount=?, calculation_details=?, status='PENDING', calculated_at=NOW() WHERE id=?`,
                [finalAmount, JSON.stringify(result.breakdown), existingCalc[0].id]
            );
        } else {
            await connection.query(
                `INSERT INTO incentive_calculations
                (production_entry_id, calculated_amount, calculation_details, status)
                VALUES (?, ?, ?, 'PENDING')`,
                [req.params.id, finalAmount, JSON.stringify(result.breakdown)]
            );
        }

        await connection.commit();
        res.json({ success: true, message: 'Entry updated successfully' });

    } catch (error) {
        await connection.rollback();
        console.error('Update Error:', error);
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
});

module.exports = router;
