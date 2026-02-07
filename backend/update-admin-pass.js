const { pool } = require('./config/database');
const bcrypt = require('bcryptjs');

const updateAdminPassword = async () => {
    try {
        const password = 'admin123';
        const hashedPassword = await bcrypt.hash(password, 10);

        console.log('Updating admin password...');

        const [result] = await pool.query('UPDATE users SET password_hash = ? WHERE username = ?', [hashedPassword, 'admin']);

        if (result.affectedRows > 0) {
            console.log('✅ Admin password updated to: admin123');
        } else {
            console.log('❌ Admin user not found!');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

updateAdminPassword();
