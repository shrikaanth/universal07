const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorize } = require('../middleware/auth');
const ExcelJS = require('exceljs');

// @route   GET /api/reports/incentive-summary
// @desc    Get incentive summary report with filters
// @access  Private (HR, Admin)
router.get('/incentive-summary', authenticateToken, authorize('hr', 'admin'), async (req, res) => {
    try {
        const { startDate, endDate, divisionId, departmentId, sectionId, status = 'hr_approved' } = req.query;

        let query = `
            SELECT pe.*, 
                   m.name as machine_name,
                   e.full_name as employee_name, e.employee_code,
                   s.name as section_name,
                   d.name as department_name,
                   dv.name as division_name,
                   COALESCE(ic.calculated_incentive_amount, 0) as total_incentive
            FROM production_entries pe
            JOIN machines m ON pe.machine_id = m.id
            LEFT JOIN employees e ON pe.employee_id = e.id
            JOIN sections s ON m.section_id = s.id
            JOIN departments d ON s.department_id = d.id
            JOIN divisions dv ON d.division_id = dv.id
            LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
            WHERE 1=1
        `;

        const params = [];

        if (startDate) {
            query += ' AND pe.date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND pe.date <= ?';
            params.push(endDate);
        }

        if (divisionId) {
            query += ' AND dv.id = ?';
            params.push(divisionId);
        }

        if (departmentId) {
            query += ' AND d.id = ?';
            params.push(departmentId);
        }

        if (sectionId) {
            query += ' AND s.id = ?';
            params.push(sectionId);
        }

        if (status) {
            query += ' AND pe.status = ?';
            params.push(status);
        }

        query += ' ORDER BY pe.date DESC, pe.submitted_at DESC';

        const [entries] = await pool.query(query, params);

        // Calculate totals
        const totalIncentive = entries.reduce((sum, entry) => sum + parseFloat(entry.total_incentive || 0), 0);
        const totalEntries = entries.length;

        res.json({
            success: true,
            data: {
                entries,
                summary: {
                    totalEntries,
                    totalIncentive: totalIncentive.toFixed(2)
                }
            }
        });

    } catch (error) {
        console.error('Error fetching incentive summary:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch report' });
    }
});

// @route   GET /api/reports/employee/:employeeId
// @desc    Get employee-wise incentive report
// @access  Private
router.get('/employee/:employeeId', authenticateToken, async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        let query = `
            SELECT pe.*, m.name as machine_name,
                   COALESCE(ic.calculated_incentive_amount, 0) as total_incentive
            FROM production_entries pe
            JOIN machines m ON pe.machine_id = m.id
            LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
            WHERE pe.employee_id = ?
        `;

        const params = [req.params.employeeId];

        if (startDate) {
            query += ' AND pe.date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND pe.date <= ?';
            params.push(endDate);
        }

        query += ' ORDER BY pe.date DESC';

        const [entries] = await pool.query(query, params);

        const totalIncentive = entries.reduce((sum, entry) => sum + parseFloat(entry.total_incentive || 0), 0);

        res.json({
            success: true,
            data: {
                entries,
                summary: {
                    totalEntries: entries.length,
                    totalIncentive: totalIncentive.toFixed(2),
                    approved: entries.filter(e => e.status === 'hr_approved').length,
                    pending: entries.filter(e => e.status.includes('pending') || e.status.includes('level')).length,
                    rejected: entries.filter(e => e.status === 'rejected').length
                }
            }
        });

    } catch (error) {
        console.error('Error fetching employee report:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch employee report' });
    }
});

// @route   GET /api/reports/export-excel
// @desc    Download comprehensive incentive report as Excel file
// @access  Private (All authenticated users)
router.get('/export-excel', authenticateToken, async (req, res) => {
    try {
        console.log('Excel export requested');
        const { startDate, endDate, divisionId, departmentId, sectionId, machineId, employeeId, status, ocStageId } = req.query;

        // Build comprehensive query with all details
        let query = `
            SELECT 
                pe.id as entry_id,
                pe.oc_number,
                pe.date as production_date,
                pe.shift,
                pe.qty as produced_quantity,
                pe.qty_unit,
                pe.hours_run,
                pe.workers_count,
                pe.size_changeovers,
                pe.cable_diameter,
                pe.faults_repaired,
                pe.remarks,
                pe.status,
                pe.submitted_at,
                pe.addons_data,
                pe.input_data_snapshot,
                
                m.name as machine_name,
                m.code as machine_code,
                
                e.full_name as employee_name,
                e.employee_code,
                e.designation,
                
                s.name as section_name,
                d.name as department_name,
                dv.name as division_name,
                
                sv.name as variant_name,
                sv.rate_unit,
                sv.min_qty,
                sv.max_qty,
                
                sch.name as scheme_name,
                sch.effective_from,
                sch.effective_to,
                
                ocs.name as oc_stage_name,
                
                ic.calculated_incentive_amount,
                ic.breakdown_json,
                ic.calculated_at,
                
                u.full_name as created_by_name
                
            FROM production_entries pe
            JOIN machines m ON pe.machine_id = m.id
            LEFT JOIN employees e ON pe.employee_id = e.id
            JOIN sections s ON m.section_id = s.id
            JOIN departments d ON s.department_id = d.id
            JOIN divisions dv ON d.division_id = dv.id
            LEFT JOIN scheme_variants sv ON pe.variant_id = sv.id
            LEFT JOIN incentive_schemes sch ON sv.scheme_id = sch.id
            LEFT JOIN oc_stages ocs ON pe.oc_stage_id = ocs.id
            LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
            LEFT JOIN users u ON pe.created_by = u.id
            WHERE 1=1
        `;

        const params = [];

        if (startDate) {
            query += ' AND pe.date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND pe.date <= ?';
            params.push(endDate);
        }

        if (divisionId) {
            query += ' AND dv.id = ?';
            params.push(divisionId);
        }

        if (departmentId) {
            query += ' AND d.id = ?';
            params.push(departmentId);
        }

        if (sectionId) {
            query += ' AND s.id = ?';
            params.push(sectionId);
        }

        if (machineId) {
            query += ' AND m.id = ?';
            params.push(machineId);
        }

        if (employeeId) {
            query += ' AND e.id = ?';
            params.push(employeeId);
        }

        if (status) {
            query += ' AND pe.status = ?';
            params.push(status);
        }

        if (ocStageId) {
            query += ' AND pe.oc_stage_id = ?';
            params.push(ocStageId);
        }

        query += ' ORDER BY pe.date DESC, pe.submitted_at DESC';

        const [entries] = await pool.query(query, params);

        // Create Excel workbook
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Universal Cables Limited';
        workbook.created = new Date();

        // ===== SHEET 1: Summary =====
        const summarySheet = workbook.addWorksheet('Summary', {
            properties: { tabColor: { argb: '4472C4' } }
        });

        // Title
        summarySheet.mergeCells('A1:F1');
        summarySheet.getCell('A1').value = 'UNIVERSAL CABLES LIMITED - INCENTIVE REPORT';
        summarySheet.getCell('A1').font = { bold: true, size: 16, color: { argb: 'FFFFFF' } };
        summarySheet.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
        summarySheet.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' };
        summarySheet.getRow(1).height = 30;

        // Report period
        summarySheet.mergeCells('A2:F2');
        const periodText = `Report Period: ${startDate || 'All Time'} to ${endDate || 'Present'}`;
        summarySheet.getCell('A2').value = periodText;
        summarySheet.getCell('A2').font = { italic: true, size: 11 };
        summarySheet.getCell('A2').alignment = { horizontal: 'center' };

        // Summary stats
        const totalIncentive = entries.reduce((sum, e) => sum + parseFloat(e.calculated_incentive_amount || 0), 0);
        const totalProduction = entries.reduce((sum, e) => sum + parseFloat(e.produced_quantity || 0), 0);
        const uniqueEmployees = [...new Set(entries.map(e => e.employee_code).filter(Boolean))].length;
        const uniqueMachines = [...new Set(entries.map(e => e.machine_code).filter(Boolean))].length;

        summarySheet.addRow([]);
        summarySheet.addRow(['SUMMARY STATISTICS']);
        summarySheet.getRow(4).font = { bold: true, size: 12 };

        summarySheet.addRow(['Total Entries:', entries.length]);
        summarySheet.addRow(['Total Incentive Amount:', `₹ ${totalIncentive.toFixed(2)}`]);
        summarySheet.addRow(['Total Production:', `${totalProduction.toFixed(2)}`]);
        summarySheet.addRow(['Unique Employees:', uniqueEmployees]);
        summarySheet.addRow(['Unique Machines:', uniqueMachines]);
        summarySheet.addRow(['Generated On:', new Date().toLocaleString('en-IN')]);

        // Style summary
        for (let i = 5; i <= 10; i++) {
            summarySheet.getRow(i).getCell(1).font = { bold: true };
            summarySheet.getRow(i).getCell(2).font = { color: { argb: '2E7D32' } };
        }

        summarySheet.columns = [
            { width: 25 }, { width: 25 }, { width: 20 }, { width: 20 }, { width: 20 }, { width: 20 }
        ];

        // ===== SHEET 2: Detailed Report =====
        const detailSheet = workbook.addWorksheet('Detailed Report', {
            properties: { tabColor: { argb: '70AD47' } }
        });

        // Headers
        const headers = [
            'Entry ID', 'Date', 'Shift', 'OC Number', 'OC Stage',
            'Division', 'Department', 'Section',
            'Machine Code', 'Machine Name',
            'Employee Code', 'Employee Name', 'Designation',
            'Produced Qty', 'Unit', 'Hours Run', 'Workers',
            'Changeovers', 'Faults Repaired', 'Cable Diameter',
            'Scheme Name', 'Variant', 'Rate Unit',
            'Incentive Amount (₹)', 'Status',
            'Submitted At', 'Created By', 'Remarks'
        ];

        const headerRow = detailSheet.addRow(headers);
        headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
        headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
        headerRow.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        headerRow.height = 30;

        // Add data rows
        entries.forEach(entry => {
            const row = detailSheet.addRow([
                entry.entry_id,
                entry.production_date ? new Date(entry.production_date).toLocaleDateString('en-IN') : '',
                entry.shift,
                entry.oc_number || '',
                entry.oc_stage_name || '',
                entry.division_name || '',
                entry.department_name || '',
                entry.section_name || '',
                entry.machine_code || '',
                entry.machine_name || '',
                entry.employee_code || '',
                entry.employee_name || '',
                entry.designation || '',
                parseFloat(entry.produced_quantity || 0),
                entry.qty_unit || 'meters',
                parseFloat(entry.hours_run || 0),
                parseInt(entry.workers_count || 1),
                parseInt(entry.size_changeovers || 0),
                parseInt(entry.faults_repaired || 0),
                entry.cable_diameter ? parseFloat(entry.cable_diameter) : '',
                entry.scheme_name || '',
                entry.variant_name || '',
                entry.rate_unit || '',
                parseFloat(entry.calculated_incentive_amount || 0),
                entry.status || '',
                entry.submitted_at ? new Date(entry.submitted_at).toLocaleString('en-IN') : '',
                entry.created_by_name || '',
                entry.remarks || ''
            ]);

            // Alternate row colors
            if (detailSheet.rowCount % 2 === 0) {
                row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E8F4FD' } };
            }

            // Highlight incentive column
            row.getCell(24).font = { bold: true, color: { argb: '2E7D32' } };
            row.getCell(24).numFmt = '₹ #,##0.00';
        });

        // Auto-fit columns
        detailSheet.columns.forEach((col, index) => {
            col.width = Math.max(12, headers[index].length + 2);
        });

        // Freeze header row
        detailSheet.views = [{ state: 'frozen', ySplit: 1 }];

        // ===== SHEET 3: By Employee =====
        const empSheet = workbook.addWorksheet('By Employee', {
            properties: { tabColor: { argb: 'FFC000' } }
        });

        // Group by employee
        const employeeGroups = {};
        entries.forEach(entry => {
            const key = entry.employee_code || 'Unassigned';
            if (!employeeGroups[key]) {
                employeeGroups[key] = {
                    employee_code: entry.employee_code || 'N/A',
                    employee_name: entry.employee_name || 'Unassigned',
                    designation: entry.designation || '',
                    entries: 0,
                    total_qty: 0,
                    total_incentive: 0
                };
            }
            employeeGroups[key].entries++;
            employeeGroups[key].total_qty += parseFloat(entry.produced_quantity || 0);
            employeeGroups[key].total_incentive += parseFloat(entry.calculated_incentive_amount || 0);
        });

        const empHeaders = ['Employee Code', 'Employee Name', 'Designation', 'Total Entries', 'Total Production', 'Total Incentive (₹)'];
        const empHeaderRow = empSheet.addRow(empHeaders);
        empHeaderRow.font = { bold: true, color: { argb: 'FFFFFF' } };
        empHeaderRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC000' } };

        Object.values(employeeGroups).sort((a, b) => b.total_incentive - a.total_incentive).forEach(emp => {
            empSheet.addRow([
                emp.employee_code,
                emp.employee_name,
                emp.designation,
                emp.entries,
                emp.total_qty.toFixed(2),
                emp.total_incentive.toFixed(2)
            ]);
        });

        empSheet.columns = [
            { width: 15 }, { width: 25 }, { width: 20 }, { width: 15 }, { width: 18 }, { width: 20 }
        ];

        // ===== SHEET 4: By Machine =====
        const machineSheet = workbook.addWorksheet('By Machine', {
            properties: { tabColor: { argb: 'ED7D31' } }
        });

        // Group by machine
        const machineGroups = {};
        entries.forEach(entry => {
            const key = entry.machine_code || 'Unknown';
            if (!machineGroups[key]) {
                machineGroups[key] = {
                    machine_code: entry.machine_code || 'N/A',
                    machine_name: entry.machine_name || 'Unknown',
                    section: entry.section_name || '',
                    department: entry.department_name || '',
                    entries: 0,
                    total_qty: 0,
                    total_incentive: 0
                };
            }
            machineGroups[key].entries++;
            machineGroups[key].total_qty += parseFloat(entry.produced_quantity || 0);
            machineGroups[key].total_incentive += parseFloat(entry.calculated_incentive_amount || 0);
        });

        const machHeaders = ['Machine Code', 'Machine Name', 'Section', 'Department', 'Total Entries', 'Total Production', 'Total Incentive (₹)'];
        const machHeaderRow = machineSheet.addRow(machHeaders);
        machHeaderRow.font = { bold: true, color: { argb: 'FFFFFF' } };
        machHeaderRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'ED7D31' } };

        Object.values(machineGroups).sort((a, b) => b.total_incentive - a.total_incentive).forEach(m => {
            machineSheet.addRow([
                m.machine_code,
                m.machine_name,
                m.section,
                m.department,
                m.entries,
                m.total_qty.toFixed(2),
                m.total_incentive.toFixed(2)
            ]);
        });

        machineSheet.columns = [
            { width: 15 }, { width: 25 }, { width: 20 }, { width: 20 }, { width: 15 }, { width: 18 }, { width: 20 }
        ];

        // ===== SHEET 5: By OC Stage =====
        const ocStageSheet = workbook.addWorksheet('By OC Stage', {
            properties: { tabColor: { argb: '5B9BD5' } }
        });

        // Group by OC Stage
        const ocStageGroups = {};
        entries.forEach(entry => {
            const key = entry.oc_stage_name || 'No Stage';
            if (!ocStageGroups[key]) {
                ocStageGroups[key] = {
                    oc_stage_name: entry.oc_stage_name || 'No Stage',
                    entries: 0,
                    total_qty: 0,
                    total_incentive: 0,
                    unique_employees: new Set(),
                    unique_machines: new Set()
                };
            }
            ocStageGroups[key].entries++;
            ocStageGroups[key].total_qty += parseFloat(entry.produced_quantity || 0);
            ocStageGroups[key].total_incentive += parseFloat(entry.calculated_incentive_amount || 0);
            if (entry.employee_code) ocStageGroups[key].unique_employees.add(entry.employee_code);
            if (entry.machine_code) ocStageGroups[key].unique_machines.add(entry.machine_code);
        });

        const ocHeaders = ['OC Stage', 'Total Entries', 'Total Production', 'Total Incentive (₹)', 'Unique Employees', 'Unique Machines'];
        const ocHeaderRow = ocStageSheet.addRow(ocHeaders);
        ocHeaderRow.font = { bold: true, color: { argb: 'FFFFFF' } };
        ocHeaderRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '5B9BD5' } };

        Object.values(ocStageGroups).sort((a, b) => b.total_incentive - a.total_incentive).forEach(stage => {
            ocStageSheet.addRow([
                stage.oc_stage_name,
                stage.entries,
                stage.total_qty.toFixed(2),
                stage.total_incentive.toFixed(2),
                stage.unique_employees.size,
                stage.unique_machines.size
            ]);
        });

        ocStageSheet.columns = [
            { width: 25 }, { width: 15 }, { width: 18 }, { width: 20 }, { width: 18 }, { width: 18 }
        ];

        // ===== SHEET 6: Add-ons Breakdown =====
        const addonsSheet = workbook.addWorksheet('Add-ons Breakdown', {
            properties: { tabColor: { argb: '7030A0' } }
        });

        const addonsHeaders = ['Entry ID', 'Date', 'Machine', 'Employee', 'Add-on Type', 'Add-on Value', 'Add-on Amount (₹)'];
        const addonsHeaderRow = addonsSheet.addRow(addonsHeaders);
        addonsHeaderRow.font = { bold: true, color: { argb: 'FFFFFF' } };
        addonsHeaderRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '7030A0' } };

        entries.forEach(entry => {
            if (entry.breakdown_json) {
                try {
                    const breakdown = typeof entry.breakdown_json === 'string' 
                        ? JSON.parse(entry.breakdown_json) 
                        : entry.breakdown_json;
                    
                    if (breakdown.addons && Array.isArray(breakdown.addons)) {
                        breakdown.addons.forEach(addon => {
                            addonsSheet.addRow([
                                entry.entry_id,
                                entry.production_date ? new Date(entry.production_date).toLocaleDateString('en-IN') : '',
                                entry.machine_name || '',
                                entry.employee_name || '',
                                addon.name || addon.type || 'Add-on',
                                addon.value || '',
                                parseFloat(addon.amount || 0).toFixed(2)
                            ]);
                        });
                    }
                } catch (e) {
                    // Skip if JSON parsing fails
                }
            }
        });

        addonsSheet.columns = [
            { width: 12 }, { width: 15 }, { width: 25 }, { width: 25 }, { width: 20 }, { width: 15 }, { width: 18 }
        ];

        // Generate filename
        const dateStr = new Date().toISOString().split('T')[0];
        const filename = `Incentive_Report_${dateStr}.xlsx`;

        console.log(`Generating Excel with ${entries.length} entries`);

        // Set response headers with CORS support
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
        res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
        res.setHeader('Access-Control-Allow-Credentials', 'true');

        // Write to response
        await workbook.xlsx.write(res);
        console.log('Excel file written successfully');
        res.end();

    } catch (error) {
        console.error('Error generating Excel report:', error);
        console.error('Error stack:', error.stack);
        
        // If headers already sent, we can't send JSON response
        if (res.headersSent) {
            return res.end();
        }
        
        res.status(500).json({ 
            success: false, 
            message: 'Failed to generate Excel report',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   GET /api/reports/data
// @desc    Get report data for display (with filters)
// @access  Private
router.get('/data', authenticateToken, async (req, res) => {
    try {
        const { startDate, endDate, divisionId, departmentId, sectionId, machineId, employeeId, status, ocStageId } = req.query;

        let query = `
            SELECT 
                pe.id,
                pe.oc_number,
                pe.oc_stage_id,
                pe.date,
                pe.shift,
                pe.qty,
                pe.qty_unit,
                pe.hours_run,
                pe.workers_count,
                pe.status,
                pe.remarks,
                
                m.name as machine_name,
                m.code as machine_code,
                
                e.full_name as employee_name,
                e.employee_code,
                
                s.name as section_name,
                d.name as department_name,
                dv.name as division_name,
                
                ocs.name as oc_stage_name,
                
                COALESCE(ic.calculated_incentive_amount, 0) as incentive_amount
                
            FROM production_entries pe
            JOIN machines m ON pe.machine_id = m.id
            LEFT JOIN employees e ON pe.employee_id = e.id
            JOIN sections s ON m.section_id = s.id
            JOIN departments d ON s.department_id = d.id
            JOIN divisions dv ON d.division_id = dv.id
            LEFT JOIN oc_stages ocs ON pe.oc_stage_id = ocs.id
            LEFT JOIN incentive_calculations ic ON pe.id = ic.production_entry_id
            WHERE 1=1
        `;

        const params = [];

        if (startDate) {
            query += ' AND pe.date >= ?';
            params.push(startDate);
        }

        if (endDate) {
            query += ' AND pe.date <= ?';
            params.push(endDate);
        }

        if (divisionId) {
            query += ' AND dv.id = ?';
            params.push(divisionId);
        }

        if (departmentId) {
            query += ' AND d.id = ?';
            params.push(departmentId);
        }

        if (sectionId) {
            query += ' AND s.id = ?';
            params.push(sectionId);
        }

        if (machineId) {
            query += ' AND m.id = ?';
            params.push(machineId);
        }

        if (employeeId) {
            query += ' AND e.id = ?';
            params.push(employeeId);
        }

        if (status) {
            query += ' AND pe.status = ?';
            params.push(status);
        }

        if (ocStageId) {
            query += ' AND pe.oc_stage_id = ?';
            params.push(ocStageId);
        }

        query += ' ORDER BY pe.date DESC, pe.submitted_at DESC LIMIT 500';

        const [entries] = await pool.query(query, params);

        // Calculate summary
        const totalIncentive = entries.reduce((sum, e) => sum + parseFloat(e.incentive_amount || 0), 0);
        const totalProduction = entries.reduce((sum, e) => sum + parseFloat(e.qty || 0), 0);

        // Group by OC Stage for summary
        const byOcStage = {};
        entries.forEach(e => {
            const stage = e.oc_stage_name || 'No Stage';
            if (!byOcStage[stage]) {
                byOcStage[stage] = { name: stage, count: 0, incentive: 0, production: 0 };
            }
            byOcStage[stage].count++;
            byOcStage[stage].incentive += parseFloat(e.incentive_amount || 0);
            byOcStage[stage].production += parseFloat(e.qty || 0);
        });

        res.json({
            success: true,
            data: {
                entries,
                summary: {
                    totalEntries: entries.length,
                    totalIncentive: totalIncentive.toFixed(2),
                    totalProduction: totalProduction.toFixed(2),
                    byOcStage: Object.values(byOcStage)
                }
            }
        });

    } catch (error) {
        console.error('Error fetching report data:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch report data' });
    }
});

module.exports = router;
