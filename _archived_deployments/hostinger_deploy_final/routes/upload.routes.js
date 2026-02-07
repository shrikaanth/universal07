const express = require('express');
const router = express.Router();
const multer = require('multer');
const ExcelJS = require('exceljs');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Configure Multer (memory storage)
const upload = multer({ storage: multer.memoryStorage() });

// @route   POST /api/upload/employees
// @desc    Upload and process Employee Excel file
// @access  Private (Admin)
router.post('/employees', authenticateToken, upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    try {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(req.file.buffer);
        const worksheet = workbook.getWorksheet(1); // First sheet

        if (!worksheet) {
            return res.status(400).json({ success: false, message: 'Invalid Excel file: No worksheet found' });
        }

        let importedCount = 0;
        let updatedCount = 0;

        // Cache departments
        const [allDepts] = await pool.query('SELECT id, name FROM departments');
        const deptMap = new Map(allDepts.map(d => [d.name.toLowerCase().trim(), d.id]));

        for (let i = 2; i <= worksheet.rowCount; i++) {
            const row = worksheet.getRow(i);
            const empCode = row.getCell(3).value; // Employee Code
            const fullName = row.getCell(4).value; // Full Name
            const designation = row.getCell(7).value; // Designation
            const deptName = row.getCell(8).value; // Department
            const email = row.getCell(10).value; // Email
            const mobile = row.getCell(11).value; // Contact No

            if (empCode && fullName) {
                let deptId = null;
                if (deptName && typeof deptName === 'string') {
                    const key = deptName.toLowerCase().trim();
                    if (deptMap.has(key)) {
                        deptId = deptMap.get(key);
                    } else {
                        // Partial match check
                        for (const [name, id] of deptMap) {
                            if (name.includes(key) || key.includes(name)) {
                                deptId = id;
                                break;
                            }
                        }
                    }
                }

                // Upsert Employee
                const [result] = await pool.query(
                    `INSERT INTO employees (employee_code, full_name, designation, department_id, email, mobile, employee_type, is_active) 
                     VALUES (?, ?, ?, ?, ?, ?, 'staff', true)
                     ON DUPLICATE KEY UPDATE 
                        full_name=VALUES(full_name), 
                        designation=VALUES(designation),
                        department_id=VALUES(department_id),
                        email=VALUES(email),
                        mobile=VALUES(mobile)`,
                    [
                        empCode.toString().trim(),
                        fullName.toString().trim(),
                        designation ? designation.toString().trim() : null,
                        deptId,
                        email ? email.toString().trim() : null,
                        mobile ? mobile.toString().trim() : null
                    ]
                );

                if (result.affectedRows === 1) importedCount++;
                else if (result.affectedRows === 2) updatedCount++;
            }
        }

        res.json({
            success: true,
            message: `Import successful: ${importedCount} new, ${updatedCount} updated`,
            data: { importedCount, updatedCount }
        });

    } catch (error) {
        console.error('Error processing Excel upload:', error);
        res.status(500).json({ success: false, message: 'Failed to process file' });
    }
});

module.exports = router;
