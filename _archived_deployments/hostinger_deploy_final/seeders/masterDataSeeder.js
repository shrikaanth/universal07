const ExcelJS = require('exceljs');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');
const path = require('path');

async function seedDatabase() {
    console.log('='.repeat(60));
    console.log('Starting Database Seeding...');
    console.log('='.repeat(60));

    try {
        // 1. Seed Divisions
        console.log('\n📁 Seeding Divisions...');
        await pool.query(
            `INSERT INTO divisions (name, code) VALUES 
             ('Cables', 'CABLE'),
             ('Capacitor', 'CAPACITOR')
             ON DUPLICATE KEY UPDATE name=name`
        );
        console.log('✓ Divisions seeded');

        // Read Master_Details.xlsx for Cable Division
        const masterFile = path.join(__dirname, '../../Master_Details.xlsx');
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(masterFile);

        // Get division IDs
        const [divisions] = await pool.query('SELECT * FROM divisions');
        const cableDivisionId = divisions.find(d => d.code === 'CABLE').id;
        const capacitorDivisionId = divisions.find(d => d.code === 'CAPACITOR').id;

        // 2. Seed Departments and Sections from Cable Division sheet
        console.log('\n🏢 Seeding Departments and Sections...');
        const cableSheet = workbook.getWorksheet('CABLE DIVISION');

        const departmentsMap = new Map();
        const sectionsMap = new Map();

        for (let i = 2; i <= cableSheet.rowCount; i++) {
            const row = cableSheet.getRow(i);
            const departmentName = row.getCell(2).value;
            const sectionName = row.getCell(3).value;

            if (departmentName && typeof departmentName === 'string') {
                const deptKey = departmentName.trim();
                if (!departmentsMap.has(deptKey)) {
                    const deptCode = deptKey.substring(0, 10).toUpperCase().replace(/\\s+/g, '_');
                    await pool.query(
                        `INSERT INTO departments (division_id, name, code) 
                         VALUES (?, ?, ?)
                         ON DUPLICATE KEY UPDATE name=VALUES(name)`,
                        [cableDivisionId, deptKey, deptCode]
                    );
                    departmentsMap.set(deptKey, true);
                }
            }

            if (sectionName && typeof sectionName === 'string') {
                const sectKey = sectionName.trim();
                if (!sectionsMap.has(sectKey) && departmentName) {
                    const [dept] = await pool.query(
                        'SELECT id FROM departments WHERE name = ? LIMIT 1',
                        [departmentName.trim()]
                    );
                    if (dept.length > 0) {
                        const sectCode = sectKey.substring(0, 10).toUpperCase().replace(/\\s+/g, '_');
                        await pool.query(
                            `INSERT INTO sections (department_id, name, code) 
                             VALUES (?, ?, ?)
                             ON DUPLICATE KEY UPDATE name=VALUES(name)`,
                            [dept[0].id, sectKey, sectCode]
                        );
                        sectionsMap.set(sectKey, true);
                    }
                }
            }
        }
        console.log(`✓ Seeded ${departmentsMap.size} departments and ${sectionsMap.size} sections`);

        // 3. Seed Categories
        console.log('\n📦 Seeding Categories...');
        const categories = ['Inner Sheath', 'Outer Sheath', 'Insulation', 'Bedding', 'Armoring', 'General'];
        for (const cat of categories) {
            await pool.query(
                `INSERT INTO categories (name) VALUES (?) ON DUPLICATE KEY UPDATE name=name`,
                [cat]
            );
        }
        console.log('✓ Categories seeded');

        // 4. Create sample machines and schemes from Cable Division
        console.log('\n🏭 Seeding Machines and Incentive Schemes...');
        let machineCount = 0;
        let schemeCount = 0;

        for (let i = 2; i <= cableSheet.rowCount; i++) {
            const row = cableSheet.getRow(i);
            const sectionName = row.getCell(3).value;
            const machineName = row.getCell(19).value;
            const categoryName = row.getCell(20).value;
            const schemeType = row.getCell(22).value;

            if (machineName && typeof machineName === 'string' && sectionName) {
                const [section] = await pool.query(
                    'SELECT id FROM sections WHERE name = ? LIMIT 1',
                    [sectionName.toString().trim()]
                );

                if (section.length > 0) {
                    // Check if machine already exists
                    const [existingMachine] = await pool.query(
                        'SELECT id FROM machines WHERE name = ? AND section_id = ? LIMIT 1',
                        [machineName.toString().trim(), section[0].id]
                    );

                    if (existingMachine.length === 0) {
                        const machineCode = `M${Date.now()}_${machineCount}`;

                        let categoryId = null;
                        if (categoryName && typeof categoryName === 'string') {
                            // Try exact match first
                            let [cat] = await pool.query(
                                'SELECT id FROM categories WHERE name = ? LIMIT 1',
                                [categoryName.toString().trim()]
                            );

                            // If not found, try lax match
                            if (cat.length === 0) {
                                [cat] = await pool.query(
                                    'SELECT id FROM categories WHERE ? LIKE CONCAT("%", name, "%") OR name LIKE CONCAT("%", ?, "%") LIMIT 1',
                                    [categoryName.toString().trim(), categoryName.toString().trim()]
                                );
                            }

                            if (cat.length > 0) categoryId = cat[0].id;
                        }

                        const [machineResult] = await pool.query(
                            `INSERT INTO machines (section_id, category_id, name, code, size_changeover_applicable, size_changeover_incentive) 
                             VALUES (?, ?, ?, ?, true, 15.00)`,
                            [section[0].id, categoryId, machineName.toString().trim(), machineCode]
                        );

                        const machineId = machineResult.insertId;

                        // Create incentive scheme for this machine
                        if (machineId) {
                            const [schemeResult] = await pool.query(
                                `INSERT INTO incentive_schemes (machine_id, scheme_name, calculation_mode, is_active) 
                                 VALUES (?, ?, 'FLAT_ON_TOTAL', true)`,
                                [machineId, `Scheme for ${machineName.toString().trim()}`]
                            );

                            const schemeId = schemeResult.insertId;

                            // Create sample variant and slabs
                            const [variantResult] = await pool.query(
                                `INSERT INTO scheme_variants (scheme_id, variant_name, param_json, is_active) 
                                 VALUES (?, 'Dia 0-25mm', ?, true)`,
                                [schemeId, JSON.stringify({ min_dia: 0, max_dia: 25 })]
                            );

                            const variantId = variantResult.insertId;

                            await pool.query(
                                `INSERT INTO scheme_slabs (variant_id, slab_order, from_qty, to_qty, rate_value, rate_unit, source_ref) VALUES
                                 (?, 1, 5600, 6400, 2.00, 'Rs_per_100mtr', 'Seeded'),
                                 (?, 2, 6401, 7200, 3.00, 'Rs_per_100mtr', 'Seeded'),
                                 (?, 3, 7201, NULL, 4.50, 'Rs_per_100mtr', 'Seeded')`,
                                [variantId, variantId, variantId]
                            );

                            machineCount++;
                            schemeCount++;
                        }
                    }
                }
            }
        }
        console.log(`✓ Seeded ${machineCount} machines with ${schemeCount} schemes`);

        // 5. Seed Users
        console.log('\n👥 Seeding Users...');
        const hashedPassword = await bcrypt.hash('password123', 10);

        const [roleAdmin] = await pool.query('SELECT id FROM roles WHERE name = "admin"');
        const [roleOperator] = await pool.query('SELECT id FROM roles WHERE name = "operator"');
        const [roleShift] = await pool.query('SELECT id FROM roles WHERE name = "shift_incharge"');
        const [roleSite] = await pool.query('SELECT id FROM roles WHERE name = "site_approver"');
        const [roleHR] = await pool.query('SELECT id FROM roles WHERE name = "hr"');

        // Create Admin
        const [adminUser] = await pool.query(
            `INSERT INTO users (username, password_hash, full_name, email, is_active) 
             VALUES ('admin', ?, 'System Administrator', 'admin@ucl.com', true)
             ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
            [hashedPassword]
        );
        await pool.query(
            'INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)',
            [adminUser.insertId, roleAdmin[0].id]
        );

        // Create HR User
        const [hrUser] = await pool.query(
            `INSERT INTO users (username, password_hash, full_name, email, employee_code, is_active) 
             VALUES ('hr1', ?, 'Shashikant Kumar', 'hr@ucl.com', 'HR001', true)
             ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
            [hashedPassword]
        );
        await pool.query(
            'INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)',
            [hrUser.insertId, roleHR[0].id]
        );

        // Create Supervisor/Shift Incharge
        const [supervisor] = await pool.query(
            `INSERT INTO users (username, password_hash, full_name, email, employee_code, is_active) 
             VALUES ('supervisor1', ?, 'DK Yadav', 'supervisor@ucl.com', 'SUP001', true)
             ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
            [hashedPassword]
        );
        const [firstSection] = await pool.query('SELECT id FROM sections LIMIT 1');
        await pool.query(
            'INSERT IGNORE INTO user_roles (user_id, role_id, section_id) VALUES (?, ?, ?)',
            [supervisor.insertId, roleShift[0].id, firstSection[0]?.id || null]
        );

        // Create Site Approver
        const [siteApprover] = await pool.query(
            `INSERT INTO users (username, password_hash, full_name, email, employee_code, is_active) 
             VALUES ('hod1', ?, 'Vikram Singh', 'hod@ucl.com', 'HOD001', true)
             ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
            [hashedPassword]
        );
        await pool.query(
            'INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)',
            [siteApprover.insertId, roleSite[0].id]
        );

        // Create Operator
        const [operator] = await pool.query(
            `INSERT INTO users (username, password_hash, full_name, email, employee_code, is_active) 
             VALUES ('operator1', ?, 'Rajesh Kumar', 'operator@ucl.com', 'EMP001', true)
             ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)`,
            [hashedPassword]
        );
        await pool.query(
            'INSERT IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)',
            [operator.insertId, roleOperator[0].id]
        );

        console.log('✓ Users seeded');

        // 6. Seed Employees from Excel
        console.log('\n👔 Seeding Employees from Excel...');
        const employeeFile = path.join(__dirname, '../../Incentive Schemes/EmployeeMaster.xlsx');
        const empWorkbook = new ExcelJS.Workbook();
        await empWorkbook.xlsx.readFile(employeeFile);
        const empSheet = empWorkbook.getWorksheet(1);

        let empCount = 0;

        // Cache departments for faster lookup
        const [allDepts] = await pool.query('SELECT id, name FROM departments');
        const deptMap = new Map(allDepts.map(d => [d.name.toLowerCase().trim(), d.id]));

        for (let i = 2; i <= empSheet.rowCount; i++) {
            const row = empSheet.getRow(i);
            const empCode = row.getCell(3).value; // Employee Code
            const fullName = row.getCell(4).value; // Full Name
            const designation = row.getCell(7).value; // Designation
            const deptName = row.getCell(8).value; // Department
            const email = row.getCell(10).value; // Email
            const mobile = row.getCell(11).value; // Contact No

            if (empCode && fullName) {
                let deptId = null;
                if (deptName && typeof deptName === 'string') {
                    // Try exact match first
                    const key = deptName.toLowerCase().trim();
                    if (deptMap.has(key)) {
                        deptId = deptMap.get(key);
                    } else {
                        // Try partial match
                        for (const [name, id] of deptMap) {
                            if (name.includes(key) || key.includes(name)) {
                                deptId = id;
                                break;
                            }
                        }
                    }
                }

                // If department not found, default to first department or NULL based on requirements
                // For now, keeping it NULL if not found, or maybe 'CC Plant' if generic

                await pool.query(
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
                empCount++;
            }
        }
        console.log(`✓ Seeded ${empCount} employees from Excel`);

        // 7. Seed Approval Matrix
        console.log('\n✅ Seeding Approval Matrix...');
        if (firstSection.length > 0) {
            await pool.query(
                `INSERT IGNORE INTO approval_matrix (section_id, approval_level, approver_user_id, approver_type, is_primary) VALUES
                 (?, 1, ?, 'A', true),
                 (?, 2, ?, 'A', true),
                 (?, 3, ?, 'A', true)`,
                [
                    firstSection[0].id, supervisor.insertId,
                    firstSection[0].id, siteApprover.insertId,
                    firstSection[0].id, hrUser.insertId
                ]
            );
        }
        console.log('✓ Approval matrix seeded');

        console.log('\n' + '='.repeat(60));
        console.log('✅ Database Seeding Completed Successfully!');
        console.log('='.repeat(60));
        console.log('\nDefault Login Credentials:');
        console.log('  Admin:      username: admin       password: password123');
        console.log('  HR:         username: hr1         password: password123');
        console.log('  Supervisor: username: supervisor1 password: password123');
        console.log('  Site HOD:   username: hod1        password: password123');
        console.log('  Operator:   username: operator1   password: password123');
        console.log('='.repeat(60));

    } catch (error) {
        console.error('\n❌ Seeding Error:', error);
        throw error;
    } finally {
        await pool.end();
    }
}

// Run seeder
seedDatabase();
