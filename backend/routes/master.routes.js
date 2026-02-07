const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer for Employee Photos
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = 'uploads/employees';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        // clean filename
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'emp-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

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

// @route   POST /api/master/divisions
// @desc    Create new division
// @access  Private (Admin)
router.post('/divisions', authenticateToken, async (req, res) => {
    try {
        const { name, code } = req.body;
        if (!name || !code) return res.status(400).json({ success: false, message: 'Name and Code are required' });

        const [result] = await pool.query(
            'INSERT INTO divisions (name, code) VALUES (?, ?)',
            [name, code]
        );

        res.json({ success: true, message: 'Division created', data: { id: result.insertId } });
    } catch (error) {
        console.error('Error creating division:', error);
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Division already exists' });
        res.status(500).json({ success: false, message: 'Failed to create division' });
    }
});

// @route   DELETE /api/master/divisions/:id
// @desc    Delete division
// @access  Private (Admin)
router.delete('/divisions/:id', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM divisions WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Division deleted' });
    } catch (error) {
        console.error('Error deleting division:', error);
        res.status(500).json({ success: false, message: 'Failed to delete division (Check dependencies)' });
    }
});

// @route   PUT /api/master/divisions/:id
// @desc    Update division
// @access  Private (Admin)
router.put('/divisions/:id', authenticateToken, async (req, res) => {
    try {
        const { name, code } = req.body;
        if (!name || !code) return res.status(400).json({ success: false, message: 'Name and Code are required' });

        await pool.query(
            'UPDATE divisions SET name = ?, code = ? WHERE id = ?',
            [name, code, req.params.id]
        );

        res.json({ success: true, message: 'Division updated' });
    } catch (error) {
        console.error('Error updating division:', error);
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Division already exists' });
        res.status(500).json({ success: false, message: 'Failed to update division' });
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

// @route   POST /api/master/departments
// @desc    Create new department
// @access  Private (Admin)
router.post('/departments', authenticateToken, async (req, res) => {
    try {
        const { division_id, name, code } = req.body;
        if (!division_id || !name || !code) return res.status(400).json({ success: false, message: 'Division, Name and Code are required' });

        const [result] = await pool.query(
            'INSERT INTO departments (division_id, name, code) VALUES (?, ?, ?)',
            [division_id, name, code]
        );

        res.json({ success: true, message: 'Department created', data: { id: result.insertId } });
    } catch (error) {
        console.error('Error creating department:', error);
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Department already exists' });
        res.status(500).json({ success: false, message: 'Failed to create department' });
    }
});

// @route   DELETE /api/master/departments/:id
// @desc    Delete department
// @access  Private (Admin)
router.delete('/departments/:id', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM departments WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Department deleted' });
    } catch (error) {
        console.error('Error deleting department:', error);
        res.status(500).json({ success: false, message: 'Failed to delete department' });
    }
});

// @route   PUT /api/master/departments/:id
// @desc    Update department
// @access  Private (Admin)
router.put('/departments/:id', authenticateToken, async (req, res) => {
    try {
        const { name, code } = req.body;
        if (!name || !code) return res.status(400).json({ success: false, message: 'Name and Code are required' });

        await pool.query(
            'UPDATE departments SET name = ?, code = ? WHERE id = ?',
            [name, code, req.params.id]
        );

        res.json({ success: true, message: 'Department updated' });
    } catch (error) {
        console.error('Error updating department:', error);
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Department already exists' });
        res.status(500).json({ success: false, message: 'Failed to update department' });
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

// @route   POST /api/master/sections
// @desc    Create new section
// @access  Private (Admin)
router.post('/sections', authenticateToken, async (req, res) => {
    try {
        const { department_id, name, code } = req.body;
        if (!department_id || !name || !code) return res.status(400).json({ success: false, message: 'Department, Name and Code are required' });

        const [result] = await pool.query(
            'INSERT INTO sections (department_id, name, code) VALUES (?, ?, ?)',
            [department_id, name, code]
        );

        res.json({ success: true, message: 'Section created', data: { id: result.insertId } });
    } catch (error) {
        console.error('Error creating section:', error);
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Section already exists' });
        res.status(500).json({ success: false, message: 'Failed to create section' });
    }
});

// @route   DELETE /api/master/sections/:id
// @desc    Delete section
// @access  Private (Admin)
router.delete('/sections/:id', authenticateToken, async (req, res) => {
    try {
        await pool.query('DELETE FROM sections WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Section deleted' });
    } catch (error) {
        console.error('Error deleting section:', error);
        res.status(500).json({ success: false, message: 'Failed to delete section' });
    }
});

// @route   PUT /api/master/sections/:id
// @desc    Update section
// @access  Private (Admin)
router.put('/sections/:id', authenticateToken, async (req, res) => {
    try {
        const { name, code } = req.body;
        if (!name || !code) return res.status(400).json({ success: false, message: 'Name and Code are required' });

        await pool.query(
            'UPDATE sections SET name = ?, code = ? WHERE id = ?',
            [name, code, req.params.id]
        );

        res.json({ success: true, message: 'Section updated' });
    } catch (error) {
        console.error('Error updating section:', error);
        if (error.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Section already exists' });
        res.status(500).json({ success: false, message: 'Failed to update section' });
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

        // Fetch categories from junction table for each machine
        for (let machine of machines) {
            try {
                const [cats] = await pool.query(
                    `SELECT c.id, c.name, mc.is_primary
                     FROM machine_categories mc
                     JOIN categories c ON mc.category_id = c.id
                     WHERE mc.machine_id = ?
                     ORDER BY mc.is_primary DESC, c.name`,
                    [machine.id]
                );
                machine.categories = cats;
                machine.category_names = cats.map(c => c.name).join(', ');
            } catch (e) {
                // Table might not exist yet, fall back to legacy
                machine.categories = machine.category_name ? [{ id: machine.category_id, name: machine.category_name }] : [];
                machine.category_names = machine.category_name || '';
            }
        }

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

// @route   POST /api/master/employees
// @desc    Create new employee
// @access  Private (Admin)
router.post('/employees', authenticateToken, upload.single('photo'), async (req, res) => {
    try {
        const {
            employee_code,
            first_name,
            last_name,
            email,
            mobile,
            designation,
            department_id,
            section_id,
            employee_type, // 'staff', 'operator', 'supervisor', 'admin'
            is_active
        } = req.body;

        if (!employee_code || !first_name || !last_name) {
            return res.status(400).json({ success: false, message: 'Employee Code and Name are required' });
        }

        const full_name = `${first_name} ${last_name}`;
        const photo_url = req.file ? `/uploads/employees/${req.file.filename}` : null;

        const sanitizeInt = (val) => {
            if (val === 'null' || val === '' || val === undefined || val === null) return null;
            const parsed = parseInt(val, 10);
            return isNaN(parsed) ? null : parsed;
        };

        const deptId = sanitizeInt(department_id);
        const sectId = sanitizeInt(section_id);

        const [result] = await pool.query(
            `INSERT INTO employees (
                employee_code, first_name, last_name, full_name, 
                email, mobile, designation, department_id, section_id, 
                employee_type, photo_url, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                employee_code, first_name, last_name, full_name,
                email || null, mobile || null, designation || null,
                deptId, sectId,
                employee_type || 'operator', photo_url, is_active === 'true' || is_active === true
            ]
        );

        res.json({
            success: true,
            message: 'Employee created successfully',
            data: { id: result.insertId, photo_url }
        });

    } catch (error) {
        console.error('Error creating employee:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: 'Employee code or email already exists' });
        }
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, message: 'Invalid Department or Section selected' });
        }
        res.status(500).json({ success: false, message: 'Failed to create employee: ' + error.message });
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
            size_changeover_time_hours, notes, input_config_json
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
                size_changeover_time_hours, notes, input_config_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                section_id, category_id || null, subcategory_id || null, name, code,
                machine_type || null, size_changeover_applicable || false,
                size_changeover_incentive || 0, size_changeover_time_hours || 0,
                notes || null,
                input_config_json ? JSON.stringify(input_config_json) : null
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
            size_changeover_time_hours, notes, input_config_json
        } = req.body;

        await pool.query(
            `UPDATE machines SET
                section_id = ?, category_id = ?, subcategory_id = ?, name = ?, code = ?,
                machine_type = ?, size_changeover_applicable = ?, size_changeover_incentive = ?,
                size_changeover_time_hours = ?, notes = ?, input_config_json = ?
             WHERE id = ?`,
            [
                section_id, category_id || null, subcategory_id || null, name, code,
                machine_type || null, size_changeover_applicable || false,
                size_changeover_incentive || 0, size_changeover_time_hours || 0,
                notes || null, input_config_json ? JSON.stringify(input_config_json) : null,
                req.params.machineId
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
// @desc    Delete machine with cascade (schemes, variants, slabs, categories)
// @access  Private (Admin)
router.delete('/machines/:machineId', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const machineId = req.params.machineId;

        // 1. Get all schemes for this machine
        const [schemes] = await connection.query(
            'SELECT id FROM incentive_schemes WHERE machine_id = ?',
            [machineId]
        );

        // 2. For each scheme, delete slabs via variants
        for (const scheme of schemes) {
            const [variants] = await connection.query(
                'SELECT id FROM scheme_variants WHERE scheme_id = ?',
                [scheme.id]
            );

            for (const variant of variants) {
                await connection.query(
                    'DELETE FROM scheme_slabs WHERE variant_id = ?',
                    [variant.id]
                );
            }

            // Delete variants
            await connection.query(
                'DELETE FROM scheme_variants WHERE scheme_id = ?',
                [scheme.id]
            );
        }

        // 3. Delete schemes
        await connection.query(
            'DELETE FROM incentive_schemes WHERE machine_id = ?',
            [machineId]
        );

        // 4. Delete machine_categories junction records
        await connection.query(
            'DELETE FROM machine_categories WHERE machine_id = ?',
            [machineId]
        );

        // 5. Finally delete the machine
        await connection.query('DELETE FROM machines WHERE id = ?', [machineId]);

        await connection.commit();

        res.json({
            success: true,
            message: 'Machine and all associated data deleted successfully'
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error deleting machine:', error);
        res.status(500).json({ success: false, message: 'Failed to delete machine: ' + error.message });
    } finally {
        connection.release();
    }
});

// @route   POST /api/master/machines/:machineId/duplicate
// @desc    Duplicate a machine with all schemes, variants, slabs, and categories
// @access  Private (Admin)
router.post('/machines/:machineId/duplicate', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const sourceMachineId = req.params.machineId;
        const { newName } = req.body; // Optional custom name

        // 1. Get the source machine
        const [machines] = await connection.query(
            'SELECT * FROM machines WHERE id = ?',
            [sourceMachineId]
        );

        if (machines.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: 'Source machine not found' });
        }

        const sourceMachine = machines[0];
        const duplicateName = newName || `${sourceMachine.name} (Copy)`;
        const duplicateCode = `${sourceMachine.code}_COPY_${Date.now()}`;

        // 2. Create the new machine
        const [machineResult] = await connection.query(
            `INSERT INTO machines (section_id, category_id, subcategory_id, name, code, 
             machine_type, size_changeover_applicable, size_changeover_incentive, 
             size_changeover_time_hours, notes, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                sourceMachine.section_id,
                sourceMachine.category_id,
                sourceMachine.subcategory_id,
                duplicateName,
                duplicateCode,
                sourceMachine.machine_type,
                sourceMachine.size_changeover_applicable,
                sourceMachine.size_changeover_incentive,
                sourceMachine.size_changeover_time_hours,
                sourceMachine.notes,
                true
            ]
        );
        const newMachineId = machineResult.insertId;

        // 3. Copy machine_categories
        const [categories] = await connection.query(
            'SELECT category_id, is_primary, notes FROM machine_categories WHERE machine_id = ?',
            [sourceMachineId]
        );
        for (const cat of categories) {
            await connection.query(
                'INSERT INTO machine_categories (machine_id, category_id, is_primary, notes) VALUES (?, ?, ?, ?)',
                [newMachineId, cat.category_id, cat.is_primary, cat.notes]
            );
        }

        // 4. Copy incentive_schemes
        const [schemes] = await connection.query(
            'SELECT * FROM incentive_schemes WHERE machine_id = ?',
            [sourceMachineId]
        );

        for (const scheme of schemes) {
            const [schemeResult] = await connection.query(
                `INSERT INTO incentive_schemes (machine_id, scheme_name, calculation_mode, 
                 effective_from, effective_to, source_ref, is_active)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [
                    newMachineId,
                    scheme.scheme_name,
                    scheme.calculation_mode,
                    scheme.effective_from,
                    scheme.effective_to,
                    scheme.source_ref,
                    scheme.is_active
                ]
            );
            const newSchemeId = schemeResult.insertId;

            // 5. Copy scheme_variants for this scheme
            const [variants] = await connection.query(
                'SELECT * FROM scheme_variants WHERE scheme_id = ?',
                [scheme.id]
            );

            for (const variant of variants) {
                const [variantResult] = await connection.query(
                    `INSERT INTO scheme_variants (scheme_id, variant_name, param_json, 
                     target_qty, target_unit, is_active, source_ref)
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        newSchemeId,
                        variant.variant_name,
                        variant.param_json,
                        variant.target_qty,
                        variant.target_unit,
                        variant.is_active,
                        variant.source_ref
                    ]
                );
                const newVariantId = variantResult.insertId;

                // 6. Copy scheme_slabs for this variant
                const [slabs] = await connection.query(
                    'SELECT * FROM scheme_slabs WHERE variant_id = ?',
                    [variant.id]
                );

                for (const slab of slabs) {
                    await connection.query(
                        `INSERT INTO scheme_slabs (variant_id, slab_order, from_qty, to_qty, 
                         rate_value, rate_unit, calc_method, min_qualifier_json, source_ref)
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            newVariantId,
                            slab.slab_order,
                            slab.from_qty,
                            slab.to_qty,
                            slab.rate_value,
                            slab.rate_unit,
                            slab.calc_method,
                            slab.min_qualifier_json,
                            slab.source_ref
                        ]
                    );
                }
            }
        }

        await connection.commit();

        res.json({
            success: true,
            message: 'Machine duplicated successfully',
            data: {
                id: newMachineId,
                name: duplicateName,
                code: duplicateCode,
                schemesCount: schemes.length,
                categoriesCount: categories.length
            }
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error duplicating machine:', error);
        res.status(500).json({ success: false, message: 'Failed to duplicate machine: ' + error.message });
    } finally {
        connection.release();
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

// ================================================================
// MACHINE-CATEGORY JUNCTION ENDPOINTS (Multi-Category Support)
// ================================================================

// @route   GET /api/master/machines/:machineId/categories
// @desc    Get all categories for a machine
// @access  Private
router.get('/machines/:machineId/categories', authenticateToken, async (req, res) => {
    try {
        const [categories] = await pool.query(
            `SELECT mc.id as junction_id, mc.is_primary, mc.notes,
                    c.id, c.name, c.description
             FROM machine_categories mc
             JOIN categories c ON mc.category_id = c.id
             WHERE mc.machine_id = ?
             ORDER BY mc.is_primary DESC, c.name`,
            [req.params.machineId]
        );

        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error('Error fetching machine categories:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch machine categories' });
    }
});

// @route   POST /api/master/machines/:machineId/categories
// @desc    Add category to a machine
// @access  Private (Admin)
router.post('/machines/:machineId/categories', authenticateToken, async (req, res) => {
    try {
        const { category_id, is_primary, notes } = req.body;

        if (!category_id) {
            return res.status(400).json({ success: false, message: 'Category ID is required' });
        }

        // If setting as primary, unset any existing primary
        if (is_primary) {
            await pool.query(
                'UPDATE machine_categories SET is_primary = FALSE WHERE machine_id = ?',
                [req.params.machineId]
            );
        }

        const [result] = await pool.query(
            `INSERT INTO machine_categories (machine_id, category_id, is_primary, notes)
             VALUES (?, ?, ?, ?)`,
            [req.params.machineId, category_id, is_primary || false, notes || null]
        );

        res.json({
            success: true,
            message: 'Category added to machine',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error adding category to machine:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: 'Category already assigned to this machine' });
        }
        res.status(500).json({ success: false, message: 'Failed to add category to machine' });
    }
});

// @route   PUT /api/master/machines/:machineId/categories/sync
// @desc    Sync all categories for a machine (replace all)
// @access  Private (Admin)
router.put('/machines/:machineId/categories/sync', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();
    try {
        const { category_ids } = req.body;

        if (!Array.isArray(category_ids)) {
            return res.status(400).json({ success: false, message: 'category_ids must be an array' });
        }

        await connection.beginTransaction();

        // Delete all existing categories for this machine
        await connection.query(
            'DELETE FROM machine_categories WHERE machine_id = ?',
            [req.params.machineId]
        );

        // Insert new categories
        if (category_ids.length > 0) {
            const values = category_ids.map((catId, index) => [
                req.params.machineId,
                catId,
                index === 0 // First one is primary
            ]);

            await connection.query(
                `INSERT INTO machine_categories (machine_id, category_id, is_primary)
                 VALUES ?`,
                [values]
            );
        }

        await connection.commit();

        res.json({
            success: true,
            message: 'Machine categories synced successfully'
        });
    } catch (error) {
        await connection.rollback();
        console.error('Error syncing machine categories:', error);
        res.status(500).json({ success: false, message: 'Failed to sync machine categories' });
    } finally {
        connection.release();
    }
});

// @route   DELETE /api/master/machines/:machineId/categories/:categoryId
// @desc    Remove category from a machine
// @access  Private (Admin)
router.delete('/machines/:machineId/categories/:categoryId', authenticateToken, async (req, res) => {
    try {
        await pool.query(
            'DELETE FROM machine_categories WHERE machine_id = ? AND category_id = ?',
            [req.params.machineId, req.params.categoryId]
        );

        res.json({
            success: true,
            message: 'Category removed from machine'
        });
    } catch (error) {
        console.error('Error removing category from machine:', error);
        res.status(500).json({ success: false, message: 'Failed to remove category from machine' });
    }
});

// =============================================
// OC STAGES ROUTES
// =============================================

// @route   GET /api/master/oc-stages
// @desc    Get all OC stages
// @access  Private
router.get('/oc-stages', authenticateToken, async (req, res) => {
    try {
        const [stages] = await pool.query(
            'SELECT * FROM oc_stages ORDER BY display_order, name'
        );

        res.json({
            success: true,
            data: stages
        });
    } catch (error) {
        console.error('Error fetching OC stages:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch OC stages' });
    }
});

// @route   POST /api/master/oc-stages
// @desc    Create new OC stage
// @access  Private (Admin)
router.post('/oc-stages', authenticateToken, async (req, res) => {
    try {
        const { name, description, display_order } = req.body;

        if (!name) {
            return res.status(400).json({ success: false, message: 'Stage name is required' });
        }

        const [result] = await pool.query(
            'INSERT INTO oc_stages (name, description, display_order) VALUES (?, ?, ?)',
            [name, description || null, display_order || 0]
        );

        res.status(201).json({
            success: true,
            message: 'OC stage created successfully',
            data: { id: result.insertId, name, description, display_order }
        });
    } catch (error) {
        console.error('Error creating OC stage:', error);
        res.status(500).json({ success: false, message: 'Failed to create OC stage' });
    }
});

// @route   PUT /api/master/oc-stages/:id
// @desc    Update OC stage
// @access  Private (Admin)
router.put('/oc-stages/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, display_order, is_active } = req.body;

        await pool.query(
            'UPDATE oc_stages SET name = ?, description = ?, display_order = ?, is_active = ? WHERE id = ?',
            [name, description, display_order || 0, is_active !== false, id]
        );

        res.json({
            success: true,
            message: 'OC stage updated successfully'
        });
    } catch (error) {
        console.error('Error updating OC stage:', error);
        res.status(500).json({ success: false, message: 'Failed to update OC stage' });
    }
});

// @route   DELETE /api/master/oc-stages/:id
// @desc    Delete OC stage
// @access  Private (Admin)
router.delete('/oc-stages/:id', authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query('DELETE FROM oc_stages WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'OC stage deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting OC stage:', error);
        res.status(500).json({ success: false, message: 'Failed to delete OC stage' });
    }
});

module.exports = router;

