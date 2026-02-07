const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorize } = require('../middleware/auth');

// @route   POST /api/schemes
// @desc    Create a new incentive scheme for a machine
router.post('/', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const {
            machine_id,
            scheme_name,
            calculation_mode = 'FLAT_ON_TOTAL',
            incentive_type = 'METER_BASED',
            standard_shift_hours = 8,
            is_active = true
        } = req.body;

        if (!machine_id || !scheme_name) {
            return res.status(400).json({ success: false, message: 'machine_id and scheme_name are required' });
        }

        const [result] = await pool.query(
            `INSERT INTO incentive_schemes 
             (machine_id, scheme_name, calculation_mode, incentive_type, standard_shift_hours, is_active) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [machine_id, scheme_name, calculation_mode, incentive_type, standard_shift_hours, is_active]
        );

        res.json({
            success: true,
            schemeId: result.insertId,
            message: 'Scheme created successfully'
        });
    } catch (error) {
        console.error('Error creating scheme:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/schemes/machine/:machineId
// @desc    Get all active schemes for a machine with variants, slabs, AND ADDONS
router.get('/machine/:machineId', authenticateToken, async (req, res) => {
    try {
        const { machineId } = req.params;

        // Get schemes
        const [schemes] = await pool.query(
            `SELECT * FROM incentive_schemes WHERE machine_id = ? AND is_active = true ORDER BY id DESC`,
            [machineId]
        );

        for (const scheme of schemes) {
            // Variants
            const [variants] = await pool.query(
                `SELECT * FROM scheme_variants WHERE scheme_id = ? ORDER BY id`,
                [scheme.id]
            );

            for (const variant of variants) {
                const [slabs] = await pool.query(
                    `SELECT * FROM scheme_slabs WHERE variant_id = ? ORDER BY slab_order, from_qty`,
                    [variant.id]
                );
                variant.slabs = slabs;
            }
            scheme.variants = variants;

            // Add-ons
            const [addons] = await pool.query(
                `SELECT * FROM scheme_addons WHERE scheme_id = ? AND is_active = true ORDER BY id`,
                [scheme.id]
            );
            scheme.addons = addons;
        }

        res.json({ success: true, data: schemes });
    } catch (error) {
        console.error('Error fetching schemes:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @route   GET /api/schemes/:schemeId/details
router.get('/:schemeId/details', authenticateToken, async (req, res) => {
    try {
        const { schemeId } = req.params;

        const [schemes] = await pool.query('SELECT * FROM incentive_schemes WHERE id = ?', [schemeId]);
        if (schemes.length === 0) return res.status(404).json({ message: 'Scheme not found' });
        const scheme = schemes[0];

        // Variants
        const [variants] = await pool.query('SELECT * FROM scheme_variants WHERE scheme_id = ? AND is_active = true', [schemeId]);

        // Slabs
        const variantIds = variants.map(v => v.id);
        let slabs = [];
        if (variantIds.length > 0) {
            const placeholders = variantIds.map(() => '?').join(',');
            const [rows] = await pool.query(
                `SELECT * FROM scheme_slabs WHERE variant_id IN (${placeholders}) ORDER BY slab_order ASC`,
                variantIds
            );
            slabs = rows;
        }

        const variantsWithSlabs = variants.map(v => ({
            ...v,
            slabs: slabs.filter(s => s.variant_id === v.id)
        }));

        // Add-ons
        const [addons] = await pool.query('SELECT * FROM scheme_addons WHERE scheme_id = ?', [schemeId]);

        res.json({
            success: true,
            data: {
                ...scheme,
                variants: variantsWithSlabs,
                addons: addons
            }
        });

    } catch (error) {
        console.error('Error fetching scheme details:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @route   POST /api/schemes/variant
// @desc    Add a new variant (Enhanced)
router.post('/variant', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const {
            scheme_id, variant_name, param_json,
            rate_unit, baseline_qty, rounding_step, rounding_method
        } = req.body;

        const [result] = await pool.query(
            `INSERT INTO scheme_variants 
             (scheme_id, variant_name, param_json, rate_unit, baseline_qty, rounding_step, rounding_method, is_active) 
             VALUES (?, ?, ?, ?, ?, ?, ?, true)`,
            [
                scheme_id, variant_name, JSON.stringify(param_json),
                rate_unit || 'per_100_meter',
                baseline_qty || 0,
                rounding_step || 0,
                rounding_method || 'FLOOR'
            ]
        );
        res.json({ success: true, variantId: result.insertId, message: 'Variant created' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/schemes/variant/:id
// @desc    Update a variant (Enhanced)
router.put('/variant/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const {
            variant_name, param_json,
            rate_unit, baseline_qty, rounding_step, rounding_method,
            is_active
        } = req.body;

        await pool.query(
            `UPDATE scheme_variants SET 
             variant_name = ?, param_json = ?, 
             rate_unit = ?, baseline_qty = ?, rounding_step = ?, rounding_method = ?,
             is_active = ?
             WHERE id = ?`,
            [
                variant_name, JSON.stringify(param_json),
                rate_unit, baseline_qty, rounding_step, rounding_method,
                is_active !== false, req.params.id
            ]
        );
        res.json({ success: true, message: 'Variant updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/schemes/variant/:id
router.delete('/variant/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const variantId = req.params.id;
        await connection.query('DELETE FROM scheme_slabs WHERE variant_id = ?', [variantId]);
        await connection.query('DELETE FROM scheme_variants WHERE id = ?', [variantId]);
        await connection.commit();
        res.json({ success: true, message: 'Variant deleted' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
});

// =================================================================
// SLAB ENDPOINTS (Unchanged mostly, but keeping for completeness)
// =================================================================

router.post('/slab', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const { variant_id, production_min, production_max, rate_value, rate_unit } = req.body;
        const [max] = await pool.query('SELECT MAX(slab_order) as maxOrder FROM scheme_slabs WHERE variant_id = ?', [variant_id]);
        const order = (max[0].maxOrder || 0) + 1;
        await pool.query(
            `INSERT INTO scheme_slabs (variant_id, slab_order, from_qty, to_qty, rate_value, rate_unit) VALUES (?, ?, ?, ?, ?, ?)`,
            [variant_id, order, production_min, production_max || null, rate_value, rate_unit]
        );
        res.json({ success: true, message: 'Slab added' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.put('/slab/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const { slab_number, production_min, production_max, rate_value, rate_unit } = req.body;
        const fromQty = production_min !== null ? parseFloat(production_min) : 0;
        const toQty = production_max !== null ? parseFloat(production_max) : null;
        await pool.query(
            `UPDATE scheme_slabs SET slab_order=?, from_qty=?, to_qty=?, rate_value=?, rate_unit=? WHERE id=?`,
            [slab_number || 1, fromQty, toQty, rate_value, rate_unit, req.params.id]
        );
        res.json({ success: true, message: 'Slab updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.delete('/slab/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        await pool.query('DELETE FROM scheme_slabs WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Slab deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// =================================================================
// ADD-ON ENDPOINTS (NEW)
// =================================================================

router.post('/addon', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const {
            scheme_id, addon_name, addon_type,
            rate_value, rate_unit, applicable_to_role, conditions_json
        } = req.body;

        const [result] = await pool.query(
            `INSERT INTO scheme_addons 
             (scheme_id, addon_name, addon_type, rate_value, rate_unit, applicable_to_role, conditions_json, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, true)`,
            [
                scheme_id, addon_name, addon_type,
                rate_value, rate_unit, applicable_to_role || 'ALL',
                JSON.stringify(conditions_json)
            ]
        );
        res.json({ success: true, addonId: result.insertId, message: 'Add-on created' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.put('/addon/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const {
            addon_name, addon_type, rate_value, rate_unit,
            applicable_to_role, conditions_json, is_active
        } = req.body;

        await pool.query(
            `UPDATE scheme_addons SET 
             addon_name = ?, addon_type = ?, rate_value = ?, rate_unit = ?, 
             applicable_to_role = ?, conditions_json = ?, is_active = ?
             WHERE id = ?`,
            [
                addon_name, addon_type, rate_value, rate_unit,
                applicable_to_role, JSON.stringify(conditions_json), is_active !== false,
                req.params.id
            ]
        );
        res.json({ success: true, message: 'Add-on updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.delete('/addon/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        await pool.query('DELETE FROM scheme_addons WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Add-on deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/schemes/:id (Scheme Update)
router.put('/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const { scheme_name, calculation_mode, is_active } = req.body;
        await pool.query(
            `UPDATE incentive_schemes SET scheme_name = ?, calculation_mode = ?, is_active = ? WHERE id = ?`,
            [scheme_name, calculation_mode, is_active !== false, req.params.id]
        );
        res.json({ success: true, message: 'Scheme updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/schemes/:id (Scheme Delete)
router.delete('/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const schemeId = req.params.id;

        // Delete Addons
        await connection.query('DELETE FROM scheme_addons WHERE scheme_id = ?', [schemeId]);

        // Variants & Slabs
        const [variants] = await connection.query('SELECT id FROM scheme_variants WHERE scheme_id = ?', [schemeId]);
        for (const variant of variants) {
            await connection.query('DELETE FROM scheme_slabs WHERE variant_id = ?', [variant.id]);
        }
        await connection.query('DELETE FROM scheme_variants WHERE scheme_id = ?', [schemeId]);
        await connection.query('DELETE FROM incentive_schemes WHERE id = ?', [schemeId]);

        await connection.commit();
        res.json({ success: true, message: 'Scheme deleted successfully' });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: error.message });
    } finally {
        connection.release();
    }
});

module.exports = router;
