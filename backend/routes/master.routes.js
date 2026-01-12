const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// @route   GET /api/master/divisions
// @desc    Get all divisions
// @access  Private
router.get('/divisions', authenticateToken, async (req, res) => {
    try {
        const [divisions] = await pool.query(
            'SELECT id, name, code FROM divisions ORDER BY name'
        );

        res.json({
            success: true,
            data: divisions
        });
    } catch (error) {
        console.error('Error fetching divisions:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch divisions' });
    }
});

// @route   GET /api/master/departments/:divisionId
// @desc    Get departments by division
// @access  Private
router.get('/departments/:divisionId', authenticateToken, async (req, res) => {
    try {
        const [departments] = await pool.query(
            'SELECT id, name, code FROM departments WHERE division_id = ? ORDER BY name',
            [req.params.divisionId]
        );

        res.json({
            success: true,
            data: departments
        });
    } catch (error) {
        console.error('Error fetching departments:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch departments' });
    }
});

// @route   GET /api/master/sections/:departmentId
// @desc    Get sections by department
// @access  Private
router.get('/sections/:departmentId', authenticateToken, async (req, res) => {
    try {
        const [sections] = await pool.query(
            'SELECT id, name, code FROM sections WHERE department_id = ? ORDER BY name',
            [req.params.departmentId]
        );

        res.json({
            success: true,
            data: sections
        });
    } catch (error) {
        console.error('Error fetching sections:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch sections' });
    }
});

// @route   GET /api/master/machines/all
// @desc    Get all machines with full hierarchy details
// @access  Private
router.get('/machines/all', authenticateToken, async (req, res) => {
    try {
        const [machines] = await pool.query(
            `SELECT 
                m.id, m.name, m.code, m.machine_type,
                m.size_changeover_applicable, m.size_changeover_incentive,
                m.size_changeover_time_hours, m.notes,
                s.id as section_id, s.name as section_name,
                d.id as department_id, d.name as department_name,
                dv.id as division_id, dv.name as division_name,
                c.id as category_id, c.name as category_name,
                sc.id as subcategory_id, sc.name as subcategory_name,
                COUNT(DISTINCT isch.id) as scheme_count
             FROM machines m
             JOIN sections s ON m.section_id = s.id
             JOIN departments d ON s.department_id = d.id
             JOIN divisions dv ON d.division_id = dv.id
             LEFT JOIN categories c ON m.category_id = c.id
             LEFT JOIN subcategories sc ON m.subcategory_id = sc.id
             LEFT JOIN incentive_schemes isch ON m.id = isch.machine_id AND isch.is_active = true
             GROUP BY m.id
             ORDER BY dv.name, d.name, s.name, m.name`
        );

        res.json({
            success: true,
            data: machines
        });
    } catch (error) {
        console.error('Error fetching machines:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch machines' });
    }
});

// @access  Private
router.get('/scheme/:machineId', authenticateToken, async (req, res) => {
    try {
        const [schemes] = await pool.query(
            `SELECT s.*, m.name as machine_name, 
                    m.size_changeover_applicable, m.size_changeover_incentive
             FROM incentive_schemes s
             JOIN machines m ON s.machine_id = m.id
             WHERE s.machine_id = ? AND s.is_active = true`,
            [req.params.machineId]
        );

        if (schemes.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No active incentive scheme found'
            });
        }

        const scheme = schemes[0];

        // Fetch slabs
        const [slabs] = await pool.query(
            `SELECT * FROM scheme_slabs 
             WHERE scheme_id = ? 
             ORDER BY slab_number, diameter_min, production_min`,
            [scheme.id]
        );

        res.json({
            success: true,
            data: {
                ...scheme,
                slabs
            }
        });
    } catch (error) {
        console.error('Error fetching scheme:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch scheme' });
    }
});

// @route   GET /api/master/employees
// @desc    Get all active employees
// @access  Private
router.get('/employees', authenticateToken, async (req, res) => {
    try {
        const { status } = req.query;
        let query = `SELECT e.id, e.employee_code, e.full_name, e.designation,
                            d.name as department, s.name as section, e.is_active,
                            e.email, e.mobile, e.employee_type
                     FROM employees e
                     LEFT JOIN departments d ON e.department_id = d.id
                     LEFT JOIN sections s ON e.section_id = s.id`;

        const params = [];
        if (status === 'active') {
            query += ' WHERE e.is_active = true';
        } else if (status === 'inactive') {
            query += ' WHERE e.is_active = false';
        }

        query += ' ORDER BY e.full_name';

        const [employees] = await pool.query(query, params);

        res.json({
            success: true,
            data: employees
        });
    } catch (error) {
        console.error('Error fetching employees:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch employees' });
    }
});

// @route   PUT /api/master/employees/:id
// @desc    Update employee details
// @access  Private (Admin)
router.put('/employees/:id', authenticateToken, async (req, res) => {
    try {
        const { full_name, designation, is_active } = req.body;

        await pool.query(
            'UPDATE employees SET full_name = ?, designation = ?, is_active = ? WHERE id = ?',
            [full_name, designation, is_active, req.params.id]
        );

        res.json({
            success: true,
            message: 'Employee updated successfully'
        });
    } catch (error) {
        console.error('Error updating employee:', error);
        res.status(500).json({ success: false, message: 'Failed to update employee' });
    }
});

// @route   DELETE /api/master/employees/:id
// @desc    Delete employee (Soft delete)
// @access  Private (Admin)
router.delete('/employees/:id', authenticateToken, async (req, res) => {
    try {
        // Soft delete
        await pool.query('UPDATE employees SET is_active = false WHERE id = ?', [req.params.id]);

        res.json({
            success: true,
            message: 'Employee deactivated successfully'
        });
    } catch (error) {
        console.error('Error deleting employee:', error);
        res.status(500).json({ success: false, message: 'Failed to delete employee' });
    }
});

// ================================================================
// ENHANCED MACHINE MASTER ENDPOINTS
// ================================================================

// Existing route was moved up
// @route   GET /api/master/machines/all -> Moved to prevent conflict with :sectionId

// @route   GET /api/master/machines/details/:machineId
// @desc    Get complete machine details with schemes and slabs
// @access  Private
// @route   GET /api/master/machines/details/:machineId
// @desc    Get complete machine details with schemes, variants, and slabs
// @access  Private
router.get('/machines/details/:machineId', authenticateToken, async (req, res) => {
    try {
        // Get machine with hierarchy
        const [machines] = await pool.query(
            `SELECT 
                m.*,
                s.id as section_id, s.name as section_name, s.code as section_code,
                d.id as department_id, d.name as department_name, d.code as department_code,
                dv.id as division_id, dv.name as division_name, dv.code as division_code,
                c.id as category_id, c.name as category_name,
                sc.id as subcategory_id, sc.name as subcategory_name
             FROM machines m
             JOIN sections s ON m.section_id = s.id
             JOIN departments d ON s.department_id = d.id
             JOIN divisions dv ON d.division_id = dv.id
             LEFT JOIN categories c ON m.category_id = c.id
             LEFT JOIN subcategories sc ON m.subcategory_id = sc.id
             WHERE m.id = ?`,
            [req.params.machineId]
        );

        if (machines.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Machine not found'
            });
        }

        const machine = machines[0];

        // Get all schemes for this machine
        const [schemes] = await pool.query(
            `SELECT * FROM incentive_schemes WHERE machine_id = ? ORDER BY is_active DESC, id`,
            [machine.id]
        );

        // Populate Variants and Slabs for each scheme
        for (let scheme of schemes) {
            const [variants] = await pool.query(
                `SELECT * FROM scheme_variants WHERE scheme_id = ? AND is_active = true`,
                [scheme.id]
            );

            for (let variant of variants) {
                const [slabs] = await pool.query(
                    `SELECT * FROM scheme_slabs WHERE variant_id = ? ORDER BY slab_order`,
                    [variant.id]
                );
                variant.slabs = slabs;
            }
            scheme.variants = variants;
        }

        machine.schemes = schemes;

        res.json({
            success: true,
            data: machine
        });
    } catch (error) {
        console.error('Error fetching machine details:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});



// @route   POST /api/master/machines
// @desc    Create new machine
// @access  Private (Admin)
router.post('/machines', authenticateToken, async (req, res) => {
    try {
        const {
            section_id, category_id, subcategory_id, name, code,
            machine_type, size_changeover_applicable, size_changeover_incentive,
            size_changeover_time_hours, notes
        } = req.body;

        if (!section_id || !name || !code) {
            return res.status(400).json({
                success: false,
                message: 'Section, name, and code are required'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO machines (
                section_id, category_id, subcategory_id, name, code,
                machine_type, size_changeover_applicable, size_changeover_incentive,
                size_changeover_time_hours, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                section_id, category_id || null, subcategory_id || null, name, code,
                machine_type || null, size_changeover_applicable || false,
                size_changeover_incentive || 0, size_changeover_time_hours || 0, notes || null
            ]
        );

        res.json({
            success: true,
            message: 'Machine created successfully',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error creating machine:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: 'Machine code already exists' });
        }
        res.status(500).json({ success: false, message: 'Failed to create machine' });
    }
});

// @route   PUT /api/master/machines/:machineId
// @desc    Update machine details
// @access  Private (Admin)
router.put('/machines/:machineId', authenticateToken, async (req, res) => {
    try {
        const {
            section_id, category_id, subcategory_id, name, code,
            machine_type, size_changeover_applicable, size_changeover_incentive,
            size_changeover_time_hours, notes
        } = req.body;

        await pool.query(
            `UPDATE machines SET
                section_id = ?, category_id = ?, subcategory_id = ?, name = ?, code = ?,
                machine_type = ?, size_changeover_applicable = ?, size_changeover_incentive = ?,
                size_changeover_time_hours = ?, notes = ?
             WHERE id = ?`,
            [
                section_id, category_id || null, subcategory_id || null, name, code,
                machine_type || null, size_changeover_applicable || false,
                size_changeover_incentive || 0, size_changeover_time_hours || 0,
                notes || null, req.params.machineId
            ]
        );

        res.json({
            success: true,
            message: 'Machine updated successfully'
        });
    } catch (error) {
        console.error('Error updating machine:', error);
        res.status(500).json({ success: false, message: 'Failed to update machine' });
    }
});

// @route   DELETE /api/master/machines/:machineId
// @desc    Delete machine
// @access  Private (Admin)
router.delete('/machines/:machineId', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM machines WHERE id = ?', [req.params.machineId]);

        res.json({
            success: true,
            message: 'Machine deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting machine:', error);
        res.status(500).json({ success: false, message: 'Failed to delete machine' });
    }
});

// ================================================================
// SLAB MANAGEMENT ENDPOINTS
// ================================================================

// @route   POST /api/master/slabs
// @desc    Add new slab to a scheme
// @access  Private (Admin)
router.post('/slabs', authenticateToken, async (req, res) => {
    try {
        const {
            scheme_id, slab_number, diameter_min, diameter_max,
            production_min, production_max, incentive_rate,
            rate_unit, target_production, description
        } = req.body;

        if (!scheme_id || !slab_number || !incentive_rate) {
            return res.status(400).json({
                success: false,
                message: 'Scheme ID, slab number, and incentive rate are required'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO scheme_slabs (
                scheme_id, slab_number, diameter_min, diameter_max,
                production_min, production_max, incentive_rate,
                rate_unit, target_production, description
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                scheme_id, slab_number, diameter_min || null, diameter_max || null,
                production_min || null, production_max || null, incentive_rate,
                rate_unit || 'per_100_meter', target_production || null, description || null
            ]
        );

        res.json({
            success: true,
            message: 'Slab added successfully',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error adding slab:', error);
        res.status(500).json({ success: false, message: 'Failed to add slab' });
    }
});

// @route   PUT /api/master/slabs/:slabId
// @desc    Update existing slab
// @access  Private (Admin)
router.put('/slabs/:slabId', authenticateToken, async (req, res) => {
    try {
        const {
            slab_number, diameter_min, diameter_max,
            production_min, production_max, incentive_rate,
            rate_unit, target_production, description
        } = req.body;

        await pool.query(
            `UPDATE scheme_slabs SET
                slab_number = ?, diameter_min = ?, diameter_max = ?,
                production_min = ?, production_max = ?, incentive_rate = ?,
                rate_unit = ?, target_production = ?, description = ?
             WHERE id = ?`,
            [
                slab_number, diameter_min || null, diameter_max || null,
                production_min || null, production_max || null, incentive_rate,
                rate_unit, target_production || null, description || null,
                req.params.slabId
            ]
        );

        res.json({
            success: true,
            message: 'Slab updated successfully'
        });
    } catch (error) {
        console.error('Error updating slab:', error);
        res.status(500).json({ success: false, message: 'Failed to update slab' });
    }
});

// @route   DELETE /api/master/slabs/:slabId
// @desc    Delete slab
// @access  Private (Admin)
router.delete('/slabs/:slabId', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM scheme_slabs WHERE id = ?', [req.params.slabId]);

        res.json({
            success: true,
            message: 'Slab deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting slab:', error);
        res.status(500).json({ success: false, message: 'Failed to delete slab' });
    }
});

// @route   POST /api/master/schemes
// @desc    Create new incentive scheme
// @access  Private (Admin)
router.post('/schemes', authenticateToken, async (req, res) => {
    try {
        const {
            machine_id, scheme_name, scheme_type,
            base_production_target, calculation_method, is_active
        } = req.body;

        if (!machine_id || !scheme_name || !scheme_type) {
            return res.status(400).json({
                success: false,
                message: 'Machine ID, scheme name, and scheme type are required'
            });
        }

        const [result] = await pool.query(
            `INSERT INTO incentive_schemes (
                machine_id, scheme_name, scheme_type,
                base_production_target, calculation_method, is_active
            ) VALUES (?, ?, ?, ?, ?, ?)`,
            [
                machine_id, scheme_name, scheme_type,
                base_production_target || null, calculation_method || null,
                is_active !== undefined ? is_active : true
            ]
        );

        res.json({
            success: true,
            message: 'Scheme created successfully',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error creating scheme:', error);
        res.status(500).json({ success: false, message: 'Failed to create scheme' });
    }
});

// @route   PUT /api/master/schemes/:schemeId
// @desc    Update scheme details
// @access  Private (Admin)
router.put('/schemes/:schemeId', authenticateToken, async (req, res) => {
    try {
        const {
            scheme_name, scheme_type, base_production_target,
            calculation_method, is_active
        } = req.body;

        await pool.query(
            `UPDATE incentive_schemes SET
                scheme_name = ?, scheme_type = ?, base_production_target = ?,
                calculation_method = ?, is_active = ?
             WHERE id = ?`,
            [
                scheme_name, scheme_type, base_production_target || null,
                calculation_method || null, is_active !== undefined ? is_active : true,
                req.params.schemeId
            ]
        );

        res.json({
            success: true,
            message: 'Scheme updated successfully'
        });
    } catch (error) {
        console.error('Error updating scheme:', error);
        res.status(500).json({ success: false, message: 'Failed to update scheme' });
    }
});

// ================================================================
// CATEGORY ENDPOINTS
// ================================================================

// @route   GET /api/master/categories
// @desc    Get all categories
// @access  Private
router.get('/categories', authenticateToken, async (req, res) => {
    try {
        const [categories] = await pool.query(
            'SELECT * FROM categories ORDER BY name'
        );

        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch categories' });
    }
});

// @route   GET /api/master/categories/:categoryId/subcategories
// @desc    Get subcategories for a category
// @access  Private
router.get('/categories/:categoryId/subcategories', authenticateToken, async (req, res) => {
    try {
        const [subcategories] = await pool.query(
            'SELECT * FROM subcategories WHERE category_id = ? ORDER BY name',
            [req.params.categoryId]
        );

        res.json({
            success: true,
            data: subcategories
        });
    } catch (error) {
        console.error('Error fetching subcategories:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch subcategories' });
    }
});

// @route   GET /api/master/machines/:sectionId
// @desc    Get machines by section
// @access  Private
router.get('/machines/:sectionId', authenticateToken, async (req, res) => {
    try {
        const [machines] = await pool.query(
            `SELECT m.id, m.name, m.code, m.machine_type,
                    c.name as category, sc.name as subcategory
             FROM machines m
             LEFT JOIN categories c ON m.category_id = c.id
             LEFT JOIN subcategories sc ON m.subcategory_id = sc.id
             WHERE m.section_id = ?
             ORDER BY m.name`,
            [req.params.sectionId]
        );

        res.json({
            success: true,
            data: machines
        });
    } catch (error) {
        console.error('Error fetching machines:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch machines' });
    }
});

module.exports = router;
