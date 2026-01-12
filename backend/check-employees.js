const { pool } = require('./config/database');

async function checkEmployees() {
    console.log('Checking Employee Details...\n');

    try {
        const [employees] = await pool.query(
            `SELECT e.id, e.employee_code, e.full_name, e.designation, 
                    d.name as department, s.name as section
             FROM employees e
             LEFT JOIN departments d ON e.department_id = d.id
             LEFT JOIN sections s ON e.section_id = s.id
             ORDER BY e.full_name`
        );

        if (employees.length === 0) {
            console.log('No employees found in the database.');
        } else {
            console.log(`Found ${employees.length} employees:\n`);
            console.table(employees);
        }

        process.exit(0);
    } catch (error) {
        console.error('Error fetching employees:', error);
        process.exit(1);
    }
}

checkEmployees();
