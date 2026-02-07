const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

async function resetAdminPassword() {
    const pool = await mysql.createPool({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: '',
        database: 'universal_cables_incentive',
        waitForConnections: true,
        connectionLimit: 5
    });

    try {
        // Check existing users
        const [users] = await pool.query('SELECT id, username, email, is_active FROM users LIMIT 10');
        console.log('Existing users:', users);

        // Check if admin exists
        const [admin] = await pool.query('SELECT id, username, password_hash FROM users WHERE username = ?', ['admin']);

        if (admin.length === 0) {
            console.log('Admin user not found. Creating admin user...');
            const passwordHash = await bcrypt.hash('Admin@123', 10);
            await pool.query(
                `INSERT INTO users (username, password_hash, full_name, email, is_active, role) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                ['admin', passwordHash, 'System Admin', 'admin@universal.com', true, 'admin']
            );
            console.log('Admin user created with password: Admin@123');

            // Also add to user_roles
            const [newAdmin] = await pool.query('SELECT id FROM users WHERE username = ?', ['admin']);
            const [adminRole] = await pool.query('SELECT id FROM roles WHERE name = ?', ['admin']);
            if (adminRole.length > 0 && newAdmin.length > 0) {
                await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [newAdmin[0].id, adminRole[0].id]);
                console.log('Admin role assigned');
            }
        } else {
            console.log('Admin user exists. Resetting password...');
            const passwordHash = await bcrypt.hash('Admin@123', 10);
            await pool.query('UPDATE users SET password_hash = ?, is_active = true WHERE username = ?', [passwordHash, 'admin']);
            console.log('Admin password reset to: Admin@123');
        }

        // Verify
        const [verifyAdmin] = await pool.query('SELECT id, username, is_active FROM users WHERE username = ?', ['admin']);
        console.log('Verified admin user:', verifyAdmin);

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await pool.end();
    }
}

resetAdminPassword();
