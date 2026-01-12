const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorize } = require('../middleware/auth');

// @route   GET /api/schemes/:machineId
// @desc    Get all active schemes for a machine
router.get('/machine/:machineId', authenticateToken, async (req, res) => {
    try {
        const { machineId } = req.params;
        const [schemes] = await pool.query(
            `SELECT * FROM incentive_schemes WHERE machine_id = ? AND is_active = true ORDER BY id DESC`,
            [machineId]
        );
        res.json({ success: true, data: schemes });
    } catch (error) {
        console.error('Error fetching schemes:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @route   GET /api/schemes/:schemeId/details
// @desc    Get full scheme details (Variants + Slabs)
router.get('/:schemeId/details', authenticateToken, async (req, res) => {
    try {
        const { schemeId } = req.params;

        // 1. Get Scheme
        const [schemes] = await pool.query('SELECT * FROM incentive_schemes WHERE id = ?', [schemeId]);
        if (schemes.length === 0) return res.status(404).json({ message: 'Scheme not found' });
        const scheme = schemes[0];

        // 2. Get Variants
        const [variants] = await pool.query('SELECT * FROM scheme_variants WHERE scheme_id = ? AND is_active = true', [schemeId]);

        // 3. Get Slabs for all variants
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

        // Attach slabs to variants
        const variantsWithSlabs = variants.map(v => ({
            ...v,
            slabs: slabs.filter(s => s.variant_id === v.id)
        }));

        res.json({
            success: true,
            data: {
                ...scheme,
                variants: variantsWithSlabs
            }
        });

    } catch (error) {
        console.error('Error fetching scheme details:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @route   POST /api/schemes/variant
// @desc    Add a new variant
router.post('/variant', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const { scheme_id, variant_name, param_json } = req.body;
        const [result] = await pool.query(
            `INSERT INTO scheme_variants (scheme_id, variant_name, param_json, is_active) VALUES (?, ?, ?, true)`,
            [scheme_id, variant_name, JSON.stringify(param_json)]
        );
        res.json({ success: true, variantId: result.insertId, message: 'Variant created' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/schemes/slab
// @desc    Add a new slab
router.post('/slab', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const { variant_id, production_min, production_max, rate_value, rate_unit } = req.body;

        // Determine slab order (max + 1)
        const [max] = await pool.query('SELECT MAX(slab_order) as maxOrder FROM scheme_slabs WHERE variant_id = ?', [variant_id]);
        const order = (max[0].maxOrder || 0) + 1;

        await pool.query(
            `INSERT INTO scheme_slabs (variant_id, slab_order, from_qty, to_qty, rate_value, rate_unit) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [variant_id, order, production_min, production_max || null, rate_value, rate_unit]
        );
        res.json({ success: true, message: 'Slab added' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PUT /api/schemes/slab/:id
// @desc    Update a slab
router.put('/slab/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const { slab_number, production_min, production_max, rate_value, rate_unit } = req.body;

        await pool.query(
            `UPDATE scheme_slabs SET 
             slab_number = ?, from_qty = ?, to_qty = ?, rate_value = ?, rate_unit = ?
             WHERE id = ?`,
            [slab_number, production_min, production_max || null, rate_value, rate_unit, req.params.id]
        );
        res.json({ success: true, message: 'Slab updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/schemes/slab/:id
router.delete('/slab/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        await pool.query('DELETE FROM scheme_slabs WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Slab deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
