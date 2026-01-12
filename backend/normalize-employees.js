const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const crypto = require('crypto');

// Configuration
const INPUT_CSV = path.join(__dirname, '..', 'Employee_list__from_EmployeeMaster_xlsx_.csv');
const OUTPUT_DIR = __dirname;
const NORMALIZED_FILE = 'employee_master_normalized.xlsx';
const MAPPING_FILE = 'department_mapping_required.csv';
const BLOCKERS_FILE = 'blockers_and_missing_fields.md';
const SQL_FILE = 'employee_import.sql';

async function processData() {
    console.log('1. Loading Data...');

    // Read raw CSV text manually to handle potential parsing quirks or use simple split if robust enough
    // Given the simple structure seen in check, a simple parser is likely fine, but ExcelJS is robust.
    const workbook = new ExcelJS.Workbook();
    let worksheet;

    try {
        if (!fs.existsSync(INPUT_CSV)) {
            throw new Error(`Input file not found: ${INPUT_CSV}`);
        }
        worksheet = await workbook.csv.readFile(INPUT_CSV);
    } catch (e) {
        console.error("Failed to read CSV:", e.message);
        process.exit(1);
    }

    const rows = [];
    worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // Skip Header
        // Map columns based on observed header in step 998:
        // 1: Type, 2: Name, 3: Full Name, 4: Dept, 5: Desig, 6: Code, 7: Manager, 8: Email, 9: Contact
        rows.push({
            rowNumber,
            type: row.getCell(1).value,
            name: row.getCell(3).value || row.getCell(2).value, // Prefer Full Name column
            dept: row.getCell(4).value,
            desig: row.getCell(5).value,
            code: row.getCell(6).value,
            manager: row.getCell(7).value,
            email: row.getCell(8).value,
            phone: row.getCell(9).value
        });
    });

    console.log(`Loaded ${rows.length} rows.`);

    // 2. Normalization
    const normalized = [];
    const missingDepartment = [];
    const missingCode = [];

    rows.forEach(r => {
        // Clean Name
        let rawName = r.name ? r.name.toString().trim().replace(/\s+/g, ' ') : '';
        const nameParts = rawName.split(' ');

        // Handle Prefix (Mr. etc)
        const prefixes = ['Mr.', 'Mrs.', 'Ms.', 'Dr.'];
        if (prefixes.includes(nameParts[0])) {
            nameParts.shift(); // Remove prefix for first/last split, but keep in original?
            // Actually request says "Standardize name prefixes... BUT also preserve original"
        }

        const firstName = nameParts[0] || '';
        const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

        let dept = r.dept ? r.dept.toString().trim() : null;
        let code = r.code ? r.code.toString().trim() : null;

        // Gap Detection
        if (!dept) missingDepartment.push({ ...r, rawName });
        if (!code) {
            missingCode.push({ ...r, rawName });
            // Generate temp code
            code = 'TEMP-' + crypto.randomBytes(4).toString('hex').toUpperCase();
        }

        normalized.push({
            employee_id: crypto.randomUUID(),
            employee_code: code,
            full_name: rawName,
            first_name: firstName,
            last_name: lastName,
            designation: r.desig ? r.desig.toString().trim() : null,
            department: dept,
            reporting_manager: r.manager,
            email: r.email,
            phone: r.phone,
            employee_type: r.type || 'Staff',
            source_sheet: 'Staff_Employee', // inferred
            source_row_number: r.rowNumber,
            full_name_original: r.name ? r.name.toString() : '',
            status: (!dept || !code) ? 'INCOMPLETE' : 'ACTIVE'
        });
    });

    // 3. Generate Outputs

    // A. Normalized XLSX
    console.log('Generating Normalized XLSX...');
    const outWorkbook = new ExcelJS.Workbook();
    const outSheet = outWorkbook.addWorksheet('Employees');
    outSheet.columns = [
        { header: 'employee_id', key: 'employee_id', width: 36 },
        { header: 'employee_code', key: 'employee_code', width: 15 },
        { header: 'full_name', key: 'full_name', width: 30 },
        { header: 'first_name', key: 'first_name', width: 15 },
        { header: 'last_name', key: 'last_name', width: 15 },
        { header: 'department', key: 'department', width: 20 },
        { header: 'designation', key: 'designation', width: 20 },
        { header: 'employee_type', key: 'employee_type', width: 15 },
        { header: 'status', key: 'status', width: 15 },
        { header: 'reporting_manager', key: 'reporting_manager', width: 20 },
        { header: 'email', key: 'email', width: 25 },
        { header: 'phone', key: 'phone', width: 15 },
        { header: 'source_row_number', key: 'source_row_number', width: 10 }
    ];
    outSheet.addRows(normalized);
    await outWorkbook.xlsx.writeFile(path.join(OUTPUT_DIR, NORMALIZED_FILE));

    // B. Department Mapping CSV
    console.log('Generating Mapping CSV...');
    if (missingDepartment.length > 0) {
        let csvContent = "full_name,employee_code,suggested_department,notes\n";
        missingDepartment.forEach(m => {
            csvContent += `"${m.rawName}","${m.code || ''}","","Missing in Source"\n`;
        });
        fs.writeFileSync(path.join(OUTPUT_DIR, MAPPING_FILE), csvContent);
    }

    // C. Blockers MD
    console.log('Generating Blockers Report...');
    let mdContent = `# Employee Data Import - Blockers & Missing Fields
Generated on: ${new Date().toISOString()}

## Summary
- Total Rows Processed: ${rows.length}
- Missing Department: ${missingDepartment.length}
- Missing Employee Code: ${missingCode.length}

## Critical Blockers (Missing Department)
These records cannot be fully active until a department is assigned.
`;
    missingDepartment.forEach(m => {
        mdContent += `- [ ] ${m.rawName} (Row ${m.rowNumber})\n`;
    });
    fs.writeFileSync(path.join(OUTPUT_DIR, BLOCKERS_FILE), mdContent);

    // D. SQL Scripts
    console.log('Generating SQL...');
    let sql = `-- Employee Table Schema
-- (Schema matches existing DB: id INT AI, etc)

-- Insert Statements:
`;
    normalized.forEach(n => {
        // Safe string escape
        const safe = (val) => val ? `'${val.replace(/'/g, "''")}'` : 'NULL';

        // Removed 'id' to allow Auto-Increment
        // Mapped phone -> mobile
        sql += `INSERT INTO employees (employee_code, full_name, designation, employee_type, raw_department, status, mobile) VALUES (
${safe(n.employee_code)}, ${safe(n.full_name)}, ${safe(n.designation)}, ${safe(n.employee_type)}, ${safe(n.department)}, ${safe(n.status)}, ${safe(n.phone)}
);\n`;
    });
    fs.writeFileSync(path.join(OUTPUT_DIR, SQL_FILE), sql);

    console.log('Done.');
}

processData();
