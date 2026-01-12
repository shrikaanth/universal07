const { pool } = require('./config/database');

async function checkUserRoles() {
    try {
        console.log('--- Checking User Roles ---\n');

        // Get all users with their roles
        const [users] = await pool.query(`
            SELECT u.id, u.username, u.full_name, u.is_active,
                   GROUP_CONCAT(r.name) as roles
            FROM users u
            LEFT JOIN user_roles ur ON u.id = ur.user_id
            LEFT JOIN roles r ON ur.role_id = r.id
            GROUP BY u.id
            ORDER BY u.id
        `);

        console.log('Users and their roles:');
        users.forEach(user => {
            console.log(`\nUser: ${user.username} (${user.full_name})`);
            console.log(`  ID: ${user.id}`);
            console.log(`  Active: ${user.is_active ? 'Yes' : 'No'}`);
            console.log(`  Roles: ${user.roles || 'NONE - NO ROLES ASSIGNED!'}`);

            if (user.roles && (user.roles.includes('admin') || user.roles.includes('hr'))) {
                console.log(`  ✓ Can add/edit slabs and variants`);
            } else {
                console.log(`  ✗ Cannot add/edit slabs (needs 'admin' or 'hr' role)`);
            }
        });

        console.log('\n--- Available Roles ---');
        const [roles] = await pool.query('SELECT * FROM roles');
        roles.forEach(role => {
            console.log(`${role.id}. ${role.name} - ${role.display_name}`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
}

checkUserRoles();
