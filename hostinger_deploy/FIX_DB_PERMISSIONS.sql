-- =====================================================
-- FIX DATABASE PERMISSIONS FOR HOSTINGER
-- =====================================================
-- This script grants permissions to the MySQL user for both localhost and 127.0.0.1
-- Run this in your Hostinger MySQL database (via phpMyAdmin or SSH)
-- =====================================================

-- IMPORTANT: Replace these values with your actual credentials
SET @db_user = 'u109567155_helloworld';
SET @db_name = 'u109567155_hello';
SET @db_password = 'Shri9424@#';

-- Grant all privileges for localhost (most common on Hostinger)
GRANT ALL PRIVILEGES ON `@db_name`.* TO `@db_user`@`localhost` IDENTIFIED BY @db_password;

-- Grant all privileges for 127.0.0.1 (IPv4 localhost)
GRANT ALL PRIVILEGES ON `@db_name`.* TO `@db_user`@`127.0.0.1` IDENTIFIED BY @db_password;

-- Flush privileges to apply changes
FLUSH PRIVILEGES;

-- Verify permissions
SELECT User, Host FROM mysql.user WHERE User = @db_user;

-- =====================================================
-- ALTERNATIVE: If the above doesn't work, try this:
-- =====================================================
-- Go to Hostinger hPanel -> Databases -> MySQL Databases
-- 1. Find your user: u109567155_helloworld
-- 2. Click "Manage" or "Edit"
-- 3. Make sure the user has access to database: u109567155_hello
-- 4. If not, add the user to the database with ALL privileges
-- =====================================================


