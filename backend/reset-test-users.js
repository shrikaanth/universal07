const { pool } = require('./config/database');
const bcrypt = require('bcryptjs');

const resetPasswords = async () => {
    try {
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log('Resetting passwords to:', password);

        // 1. Admin
        await pool.query('UPDATE users SET password_hash = ? WHERE username = ?', [hashedPassword, 'admin']);
        console.log('Updated admin');

        // 2. Operator
        // Check if exists, if not create
        const [op] = await pool.query('SELECT * FROM users WHERE username = ?', ['operator']);
        if (op.length === 0) {
            const [res] = await pool.query('INSERT INTO users (username, password_hash, full_name, email, employee_code, is_active) VALUES (?, ?, ?, ?, ?, ?)',
                ['operator', hashedPassword, 'Test Operator', 'operator@test.com', 'OP001', true]);
            await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES (?, 2)', [res.insertId]);
            console.log('Created operator');
        } else {
            await pool.query('UPDATE users SET password_hash = ? WHERE username = ?', [hashedPassword, 'operator']);
            console.log('Updated operator');
        }

        // 3. Supervisor (Shift Incharge)
        const [sup] = await pool.query('SELECT * FROM users WHERE username = ?', ['supervisor']);
        if (sup.length === 0) {
            const [res] = await pool.query('INSERT INTO users (username, password_hash, full_name, email, employee_code, is_active) VALUES (?, ?, ?, ?, ?, ?)',
                ['supervisor', hashedPassword, 'Test Supervisor', 'supervisor@test.com', 'SUP001', true]);
            await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES (?, 3)', [res.insertId]);
            console.log('Created supervisor');
        } else {
            await pool.query('UPDATE users SET password_hash = ? WHERE username = ?', [hashedPassword, 'supervisor']);
            console.log('Updated supervisor');
        }

        // 4. HOD (Site Approver)
        const [hod] = await pool.query('SELECT * FROM users WHERE username = ?', ['hod']);
        if (hod.length === 0) {
            const [res] = await pool.query('INSERT INTO users (username, password_hash, full_name, email, employee_code, is_active) VALUES (?, ?, ?, ?, ?, ?)',
                ['hod', hashedPassword, 'Test HOD', 'hod@test.com', 'HOD001', true]);
            await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES (?, 4)', [res.insertId]);
            console.log('Created hod');
        } else {
            await pool.query('UPDATE users SET password_hash = ? WHERE username = ?', [hashedPassword, 'hod']);
            console.log('Updated hod');
        }

        // 5. HR
        const [hr] = await pool.query('SELECT * FROM users WHERE username = ?', ['hr']);
        if (hr.length === 0) {
            const [res] = await pool.query('INSERT INTO users (username, password_hash, full_name, email, employee_code, is_active) VALUES (?, ?, ?, ?, ?, ?)',
                ['hr', hashedPassword, 'Test HR', 'hr@test.com', 'HR001', true]);
            await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES (?, 5)', [res.insertId]);
            console.log('Created hr');
        } else {
            await pool.query('UPDATE users SET password_hash = ? WHERE username = ?', [hashedPassword, 'hr']);
            console.log('Updated hr');
        }

        console.log('Done!');
        process.exit(0);

    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

resetPasswords();
