const fs = require('fs');
const path = require('path');
const { pool } = require('./config/database');

async function importEmployees() {
    console.log('='.repeat(60));
    console.log('Importing Employees from CSV...');
    console.log('='.repeat(60));

    try {
        // Read CSV file
        const csvPath = path.join(__dirname, '../Employee_list__from_EmployeeMaster_xlsx_.csv');
        const csvContent = fs.readFileSync(csvPath, 'utf-8');
        const lines = csvContent.split('\n');

        // Parse header
        const header = lines[0].split(',');
        console.log('CSV Headers:', header);

        let importedCount = 0;
        let skippedCount = 0;

        // Process each row (skip header)
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            // Parse CSV line (handle commas within quoted fields if needed)
            const values = line.split(',');

            const employeeType = values[0]?.trim() || 'staff';
            const name = values[1]?.trim();
            const fullName = values[2]?.trim();
            const department = values[3]?.trim() || null;
            const designation = values[4]?.trim() || null;
            let employeeCode = values[5]?.trim() || null;
            const reportingManager = values[6]?.trim() || null;
            const email = values[7]?.trim() || null;
            const mobile = values[8]?.trim() || null;

            if (!fullName) {
                skippedCount++;
                continue;
            }

            // Generate employee code if not provided
            if (!employeeCode) {
                // Create a code based on name and index
                const nameCode = fullName.replace(/[^a-zA-Z]/g, '').substring(0, 6).toUpperCase();
                employeeCode = `EMP${String(i).padStart(3, '0')}_${nameCode}`;
            }

            // Check if employee already exists
            const [existing] = await pool.query(
                'SELECT id FROM employees WHERE employee_code = ? OR full_name = ?',
                [employeeCode, fullName]
            );

            if (existing.length > 0) {
                console.log(`  Skipping (exists): ${fullName}`);
                skippedCount++;
                continue;
            }

            // Insert employee
            await pool.query(
                `INSERT INTO employees (employee_code, full_name, designation, employee_type, email, mobile, is_active) 
                 VALUES (?, ?, ?, ?, ?, ?, true)`,
                [employeeCode, fullName, designation, employeeType.toLowerCase(), email, mobile]
            );

            console.log(`  ✓ Imported: ${fullName} (${employeeCode})`);
            importedCount++;
        }

        console.log('\n' + '='.repeat(60));
        console.log(`✅ Import Complete!`);
        console.log(`   Imported: ${importedCount} employees`);
        console.log(`   Skipped:  ${skippedCount} (empty or already exists)`);
        console.log('='.repeat(60));

        // Show total employees in database
        const [total] = await pool.query('SELECT COUNT(*) as count FROM employees');
        console.log(`\n📊 Total employees in database: ${total[0].count}`);

    } catch (error) {
        console.error('❌ Import Error:', error);
        throw error;
    } finally {
        await pool.end();
    }
}

importEmployees();
