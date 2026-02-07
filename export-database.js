const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DB_NAME = 'universal_cables_incentive';
const DB_USER = 'root';
const DB_PASS = '';
const SOCKET = '/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock';
const OUTPUT_FILE = path.join(__dirname, 'hostinger_deploy', 'HOSTINGER_DATABASE.sql');

console.log('📊 Exporting database...\n');

// MySQL dump command
const mysqlPath = '/Applications/XAMPP/xamppfiles/bin/mysqldump';
const command = `"${mysqlPath}" -u ${DB_USER} --socket="${SOCKET}" ${DB_PASS ? `-p${DB_PASS}` : ''} ${DB_NAME} --routines --triggers --single-transaction 2>/dev/null`;

try {
    console.log('Exporting database structure and data...');
    const output = execSync(command, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
    
    // Add Hostinger-specific header
    const header = `-- ============================================
-- Universal Cables Limited - Incentive Management System
-- Database Export for Hostinger Deployment
-- Generated: ${new Date().toISOString()}
-- Domain: whitesmoke-cattle-281594.hostingersite.com
-- ============================================

-- Drop existing database (if exists)
DROP DATABASE IF EXISTS u109567155_ulcdb;

-- Create database
CREATE DATABASE IF NOT EXISTS u109567155_ulcdb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE u109567155_ulcdb;

-- ============================================
-- Database Schema and Data
-- ============================================

`;

    // Replace database name in the dump
    let sqlContent = output.replace(/CREATE DATABASE.*?;/gi, '');
    sqlContent = sqlContent.replace(/USE.*?;/gi, 'USE u109567155_ulcdb;');
    sqlContent = sqlContent.replace(/`${DB_NAME}`/g, '`u109567155_ulcdb`');
    
    // Write to file
    fs.writeFileSync(OUTPUT_FILE, header + sqlContent);
    
    console.log(`✅ Database exported successfully!`);
    console.log(`📁 File: ${OUTPUT_FILE}`);
    console.log(`📊 Size: ${(fs.statSync(OUTPUT_FILE).size / 1024).toFixed(2)} KB\n`);
    
} catch (error) {
    console.error('❌ Error exporting database:', error.message);
    process.exit(1);
}



