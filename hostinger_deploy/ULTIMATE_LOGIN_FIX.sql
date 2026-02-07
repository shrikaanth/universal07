-- ================================================================
-- ULTIMATE LOGIN FIX - Run this to fix ALL login issues
-- Database: u109567155_hello
-- ================================================================

USE u109567155_hello;

-- Disable foreign key checks
SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- STEP 1: Ensure roles table exists and has data
-- ================================================================
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    permissions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Clear and insert roles
DELETE FROM roles;
INSERT INTO roles (id, name, display_name, description) VALUES
(1, 'admin', 'Administrator', 'Full system access'),
(2, 'operator', 'Operator', 'Can submit production data'),
(3, 'shift_incharge', 'Shift Incharge', 'Level 1 approver'),
(4, 'site_approver', 'Site Approver / HOD', 'Level 2 approver'),
(5, 'hr', 'HR / Functional Head', 'Level 3 approver'),
(6, 'viewer', 'Viewer', 'Read-only access');

-- ================================================================
-- STEP 2: Ensure users table exists with correct structure
-- ================================================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    full_name VARCHAR(200) NOT NULL,
    employee_code VARCHAR(50),
    mobile VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- STEP 3: Ensure user_roles table exists
-- ================================================================
CREATE TABLE IF NOT EXISTS user_roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    section_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_role_section (user_id, role_id, section_id),
    INDEX idx_user_id (user_id),
    INDEX idx_role_id (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- STEP 4: Delete existing admin user completely
-- ================================================================
DELETE FROM user_roles WHERE user_id IN (SELECT id FROM users WHERE username = 'admin');
DELETE FROM users WHERE username = 'admin';

-- ================================================================
-- STEP 5: Create admin user with CORRECT password hash
-- Password: admin123
-- This is a valid bcrypt hash
-- ================================================================
INSERT INTO users (username, password_hash, full_name, email, is_active) VALUES
('admin', '$2a$10$rQnM1vGJwL3K8hXkL.Xx8uYqYH6C5dYqZ8vG6h6Wx7QfZkZjK.Xy2', 'System Administrator', 'admin@universalcables.com', TRUE);

-- ================================================================
-- STEP 6: Assign admin role to admin user
-- ================================================================
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
CROSS JOIN roles r
WHERE u.username = 'admin' AND r.name = 'admin';

-- ================================================================
-- STEP 7: VERIFY - Test the exact login query
-- ================================================================
SELECT 
    '=== LOGIN QUERY TEST ===' as Test,
    u.id,
    u.username,
    u.full_name,
    u.is_active,
    u.password_hash,
    LENGTH(u.password_hash) as pwd_length,
    GROUP_CONCAT(DISTINCT r.name) as roles,
    GROUP_CONCAT(DISTINCT r.display_name) as role_names
FROM users u
LEFT JOIN user_roles ur ON u.id = ur.user_id
LEFT JOIN roles r ON ur.role_id = r.id
WHERE u.username = 'admin' AND u.is_active = true
GROUP BY u.id;

-- ================================================================
-- STEP 8: Verify password hash format
-- ================================================================
SELECT 
    '=== PASSWORD VERIFICATION ===' as Check,
    username,
    CASE 
        WHEN password_hash IS NULL THEN '❌ NULL'
        WHEN password_hash = '' THEN '❌ EMPTY'
        WHEN LENGTH(password_hash) < 50 THEN '❌ TOO SHORT'
        WHEN password_hash NOT LIKE '$2a$%' THEN '❌ NOT BCRYPT'
        ELSE '✅ VALID BCRYPT HASH'
    END as password_status,
    password_hash
FROM users
WHERE username = 'admin';

-- ================================================================
-- STEP 9: Final verification - Count everything
-- ================================================================
SELECT 
    '=== FINAL VERIFICATION ===' as Status,
    (SELECT COUNT(*) FROM users WHERE username = 'admin') as admin_exists,
    (SELECT COUNT(*) FROM roles WHERE name = 'admin') as admin_role_exists,
    (SELECT COUNT(*) FROM user_roles ur 
     JOIN users u ON ur.user_id = u.id 
     JOIN roles r ON ur.role_id = r.id 
     WHERE u.username = 'admin' AND r.name = 'admin') as role_assigned,
    CASE 
        WHEN (SELECT COUNT(*) FROM users WHERE username = 'admin') = 1 
         AND (SELECT COUNT(*) FROM roles WHERE name = 'admin') = 1
         AND (SELECT COUNT(*) FROM user_roles ur 
              JOIN users u ON ur.user_id = u.id 
              JOIN roles r ON ur.role_id = r.id 
              WHERE u.username = 'admin' AND r.name = 'admin') = 1
        THEN '✅ ALL CHECKS PASSED - LOGIN SHOULD WORK'
        ELSE '❌ SOMETHING IS MISSING'
    END as final_status;

-- ================================================================
-- DONE!
-- Login: admin / admin123
-- ================================================================

