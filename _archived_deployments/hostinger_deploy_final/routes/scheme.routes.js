const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorize } = require('../middleware/auth');

// @route   POST /api/schemes
// @desc    Create a new incentive scheme for a machine or category
router.post('/', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const {
            machine_id,
            category_id,
            scheme_name,
            calculation_mode = 'FLAT_ON_TOTAL',
            incentive_type = 'METER_BASED',
            standard_shift_hours = 8,
            is_active = true
        } = req.body;

        if ((!machine_id && !category_id) || !scheme_name) {
            return res.status(400).json({ success: false, message: 'Either machine_id or category_id is required, along with scheme_name' });
        }

        const [result] = await pool.query(
            `INSERT INTO incentive_schemes 
             (machine_id, category_id, scheme_name, calculation_mode, incentive_type, standard_shift_hours, is_active) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [machine_id || null, category_id || null, scheme_name, calculation_mode, incentive_type, standard_shift_hours, is_active]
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
// @desc    Get all active schemes for a machine (including category-inherited ones)
router.get('/machine/:machineId', authenticateToken, async (req, res) => {
    try {
        const { machineId } = req.params;

        // Fetch machine's category first
        const [machineRows] = await pool.query('SELECT category_id FROM machines WHERE id = ?', [machineId]);
        const categoryId = machineRows.length > 0 ? machineRows[0].category_id : null;

        let query = `SELECT * FROM incentive_schemes WHERE (machine_id = ?`;
        const params = [machineId];

        if (categoryId) {
            query += ` OR category_id = ?`;
            params.push(categoryId);
        }

        query += `) AND is_active = true ORDER BY id DESC`;

        const [schemes] = await pool.query(query, params);
        res.json({ success: true, data: schemes });
    } catch (error) {
        console.error('Error fetching schemes:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @route   GET /api/schemes/category/:categoryId
// @desc    Get all active schemes for a category
router.get('/category/:categoryId', authenticateToken, async (req, res) => {
    try {
        const { categoryId } = req.params;
        const [schemes] = await pool.query(
            `SELECT * FROM incentive_schemes WHERE category_id = ? AND is_active = true ORDER BY id DESC`,
            [categoryId]
        );
        res.json({ success: true, data: schemes });
    } catch (error) {
        console.error('Error fetching category schemes:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// @route   GET /api/schemes/machine/:machineId/by-category
// @desc    Get all schemes for a machine grouped by its assigned categories
router.get('/machine/:machineId/by-category', authenticateToken, async (req, res) => {
    try {
        const { machineId } = req.params;

        // 1. Get all categories assigned to this machine
        const [categories] = await pool.query(
            `SELECT mc.id as junction_id, mc.is_primary, c.id, c.name, c.description
             FROM machine_categories mc
             JOIN categories c ON mc.category_id = c.id
             WHERE mc.machine_id = ?
             ORDER BY mc.is_primary DESC, c.name`,
            [machineId]
        );

        // 2. For each category, get schemes with their variants and slabs
        const result = [];
        for (const category of categories) {
            const [schemes] = await pool.query(
                `SELECT * FROM incentive_schemes 
                 WHERE category_id = ? AND is_active = true 
                 ORDER BY scheme_name`,
                [category.id]
            );

            // Get variants and slabs for each scheme
            for (const scheme of schemes) {
                const [variants] = await pool.query(
                    `SELECT * FROM scheme_variants WHERE scheme_id = ? AND is_active = true`,
                    [scheme.id]
                );

                for (const variant of variants) {
                    const [slabs] = await pool.query(
                        `SELECT * FROM scheme_slabs WHERE variant_id = ? ORDER BY slab_order`,
                        [variant.id]
                    );
                    variant.slabs = slabs;
                }
                scheme.variants = variants;
            }

            result.push({
                category: category,
                schemes: schemes
            });
        }

        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Error fetching machine schemes by category:', error);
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
        const slabId = req.params.id;

        console.log(`Updating slab ${slabId}:`, { slab_number, production_min, production_max, rate_value, rate_unit });

        // from_qty is NOT NULL in DB, so default to 0 if not provided
        const fromQty = production_min !== null && production_min !== undefined && production_min !== ''
            ? parseFloat(production_min)
            : 0;
        const toQty = production_max !== null && production_max !== undefined && production_max !== ''
            ? parseFloat(production_max)
            : null;

        await pool.query(
            `UPDATE scheme_slabs SET 
             slab_order = ?, from_qty = ?, to_qty = ?, rate_value = ?, rate_unit = ?
             WHERE id = ?`,
            [slab_number || 1, fromQty, toQty, rate_value, rate_unit, slabId]
        );
        res.json({ success: true, message: 'Slab updated' });
    } catch (error) {
        console.error('Error updating slab:', error);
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

// @route   DELETE /api/schemes/variant/:id
// @desc    Delete a variant and its slabs
router.delete('/variant/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const variantId = req.params.id;
        // First delete all slabs for this variant
        await pool.query('DELETE FROM scheme_slabs WHERE variant_id = ?', [variantId]);
        // Then delete the variant
        await pool.query('DELETE FROM scheme_variants WHERE id = ?', [variantId]);
        res.json({ success: true, message: 'Variant and its slabs deleted' });
    } catch (error) {
        console.error('Error deleting variant:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   DELETE /api/schemes/:id
// @desc    Delete a scheme and its variants/slabs
router.delete('/:id', authenticateToken, authorize('admin', 'hr'), async (req, res) => {
    try {
        const schemeId = req.params.id;
        // Get all variants for this scheme
        const [variants] = await pool.query('SELECT id FROM scheme_variants WHERE scheme_id = ?', [schemeId]);
        // Delete all slabs for all variants
        for (const variant of variants) {
            await pool.query('DELETE FROM scheme_slabs WHERE variant_id = ?', [variant.id]);
        }
        // Delete all variants
        await pool.query('DELETE FROM scheme_variants WHERE scheme_id = ?', [schemeId]);
        // Delete the scheme
        await pool.query('DELETE FROM incentive_schemes WHERE id = ?', [schemeId]);
        res.json({ success: true, message: 'Scheme and all its variants/slabs deleted' });
    } catch (error) {
        console.error('Error deleting scheme:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;

