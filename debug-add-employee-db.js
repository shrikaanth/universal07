const { pool } = require('./backend/config/database');

async function testInsert() {
    try {
        const employee_code = 'TEST-' + Date.now();
        const first_name = 'Test';
        const last_name = 'User';
        const full_name = 'Test User';
        const email = 'test' + Date.now() + '@example.com';

        // Simulating incoming empty values
        const department_id_input = ''; // Empty string from form
        const section_id_input = 'null'; // "null" string from formData sometimes

        // Logic from master.routes.js (mimicked)
        const department_id = (department_id_input === '' || department_id_input === 'null') ? null : department_id_input;
        const section_id = (section_id_input === '' || section_id_input === 'null') ? null : section_id_input;

        // My current route logic uses: department_id || null
        // Let's test EXACTLY what the route does currently
        const current_route_dept_id = '' || null; // This calculates to null.
        const current_route_sec_id = 'null' || null; // This calculates to 'null' (string). 
        // ^^^ THIS IS THE BUG if 'null' string is passed.

        console.log("Current Route Logic for '' || null:", '' || null);
        console.log("Current Route Logic for 'null' || null:", 'null' || null);

        // Try inserting with 'null' string to see if it fails
        // We will test the FIXED logic insert

        console.log('Attempting Insert...');
        const [result] = await pool.query(
            `INSERT INTO employees (
                employee_code, first_name, last_name, full_name, 
                email, mobile, designation, department_id, section_id, 
                employee_type, photo_url, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                employee_code, first_name, last_name, full_name,
                email, '9999999999', 'Tester',
                department_id, // sanitized
                section_id, // sanitized
                'operator', null, true
            ]
        );
        console.log('Insert SUCCESS. ID:', result.insertId);

    } catch (error) {
        console.error('Insert FAILED:', error.message);
        console.error('Code:', error.code);
    } finally {
        process.exit();
    }
}

testInsert();
