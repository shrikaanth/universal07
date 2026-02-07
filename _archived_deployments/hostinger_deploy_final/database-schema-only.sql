-- ================================================================
-- Universal Cables Limited - Incentive Management System
-- MySQL Database Schema (TABLES ONLY - NO FOREIGN KEYS)
-- Updated: 2026-01-27
-- ================================================================
-- This file creates tables WITHOUT foreign key constraints
-- to avoid any dependency errors during import.
-- Your existing data will NOT be affected.
-- ================================================================

-- Disable foreign key checks
SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';

-- ================================================================
-- ALL TABLES (Simple Structure - No Foreign Keys)
-- ================================================================

-- Divisions Table
CREATE TABLE IF NOT EXISTS `divisions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `code` VARCHAR(20) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Departments Table
CREATE TABLE IF NOT EXISTS `departments` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `division_id` INT NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `code` VARCHAR(20) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sections Table
CREATE TABLE IF NOT EXISTS `sections` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `department_id` INT NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `code` VARCHAR(20) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Categories Table
CREATE TABLE IF NOT EXISTS `categories` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `description` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Subcategories Table
CREATE TABLE IF NOT EXISTS `subcategories` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `category_id` INT NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Machines Table
CREATE TABLE IF NOT EXISTS `machines` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `section_id` INT NOT NULL,
    `category_id` INT,
    `subcategory_id` INT,
    `name` VARCHAR(200) NOT NULL,
    `code` VARCHAR(50),
    `machine_code` VARCHAR(50),
    `machine_type` VARCHAR(100),
    `is_active` BOOLEAN DEFAULT TRUE,
    `size_changeover_applicable` BOOLEAN DEFAULT FALSE,
    `size_changeover_incentive` DECIMAL(10,2) DEFAULT 0,
    `size_changeover_time_hours` DECIMAL(5,2) DEFAULT 0,
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Machine Categories Junction Table
CREATE TABLE IF NOT EXISTS `machine_categories` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `machine_id` INT NOT NULL,
    `category_id` INT NOT NULL,
    `is_primary` BOOLEAN DEFAULT FALSE,
    `notes` TEXT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- OC Stages Table
CREATE TABLE IF NOT EXISTS `oc_stages` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `description` TEXT,
    `display_order` INT DEFAULT 0,
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Roles Table
CREATE TABLE IF NOT EXISTS `roles` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(50) NOT NULL,
    `display_name` VARCHAR(100) NOT NULL,
    `description` TEXT,
    `permissions` JSON,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Users Table
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(100) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `email` VARCHAR(100),
    `full_name` VARCHAR(200) NOT NULL,
    `employee_code` VARCHAR(50),
    `mobile` VARCHAR(20),
    `is_active` BOOLEAN DEFAULT TRUE,
    `last_login` TIMESTAMP NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- User Roles Junction Table
CREATE TABLE IF NOT EXISTS `user_roles` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `role_id` INT NOT NULL,
    `section_id` INT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Employees Table
CREATE TABLE IF NOT EXISTS `employees` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `employee_code` VARCHAR(50) NOT NULL,
    `full_name` VARCHAR(200) NOT NULL,
    `first_name` VARCHAR(100),
    `last_name` VARCHAR(100),
    `designation` VARCHAR(100),
    `department_id` INT,
    `section_id` INT,
    `reporting_manager_id` INT,
    `email` VARCHAR(100),
    `mobile` VARCHAR(20),
    `employee_type` ENUM('staff', 'operator') DEFAULT 'operator',
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Incentive Schemes Table
CREATE TABLE IF NOT EXISTS `incentive_schemes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `machine_id` INT NOT NULL,
    `scheme_name` VARCHAR(200) NOT NULL,
    `calculation_mode` ENUM('FLAT_ON_TOTAL', 'INCREMENTAL_TIERS', 'ABOVE_THRESHOLD_ONLY') DEFAULT 'FLAT_ON_TOTAL',
    `effective_from` DATE,
    `effective_to` DATE,
    `source_ref` VARCHAR(255),
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Scheme Variants Table
CREATE TABLE IF NOT EXISTS `scheme_variants` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `scheme_id` INT NOT NULL,
    `variant_name` VARCHAR(200) NOT NULL,
    `param_json` JSON,
    `target_qty` DECIMAL(10,2),
    `target_unit` VARCHAR(50) DEFAULT 'meters',
    `is_active` BOOLEAN DEFAULT TRUE,
    `source_ref` VARCHAR(255),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Scheme Slabs Table
CREATE TABLE IF NOT EXISTS `scheme_slabs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `variant_id` INT NOT NULL,
    `slab_order` INT DEFAULT 1,
    `from_qty` DECIMAL(10,2) NOT NULL,
    `to_qty` DECIMAL(10,2),
    `rate_value` DECIMAL(10,4) NOT NULL,
    `rate_unit` VARCHAR(50) NOT NULL,
    `calc_method` VARCHAR(50),
    `min_qualifier_json` JSON,
    `source_ref` VARCHAR(255),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Machine Bonus Rules Table
CREATE TABLE IF NOT EXISTS `machine_bonus_rules` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `machine_id` INT NOT NULL,
    `bonus_type` VARCHAR(100) NOT NULL,
    `amount` DECIMAL(10,2) NOT NULL,
    `unit` VARCHAR(50) DEFAULT 'per_occurrence',
    `rule_json` JSON,
    `is_active` BOOLEAN DEFAULT TRUE,
    `source_ref` VARCHAR(255),
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Production Entries Table
CREATE TABLE IF NOT EXISTS `production_entries` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `date` DATE NOT NULL,
    `shift` VARCHAR(10) NOT NULL,
    `machine_id` INT NOT NULL,
    `employee_id` INT NOT NULL,
    `variant_id` INT,
    `qty` DECIMAL(10,2) NOT NULL DEFAULT 0,
    `qty_unit` VARCHAR(50) DEFAULT 'meters',
    `hours_run` DECIMAL(5,2),
    `workers_count` INT DEFAULT 1,
    `size_changeovers` INT DEFAULT 0,
    `faults_repaired` INT DEFAULT 0,
    `cable_diameter` DECIMAL(10,2),
    `oc_number` VARCHAR(50),
    `remarks` TEXT,
    `status` ENUM('draft', 'submitted', 'approved', 'rejected') DEFAULT 'draft',
    `created_by` INT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Incentive Calculations Table
CREATE TABLE IF NOT EXISTS `incentive_calculations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `production_entry_id` INT NOT NULL,
    `scheme_id` INT,
    `variant_id` INT,
    `calculated_incentive_amount` DECIMAL(10,2) NOT NULL DEFAULT 0,
    `breakdown_json` JSON,
    `calculated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Approval Matrix Table
CREATE TABLE IF NOT EXISTS `approval_matrix` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `section_id` INT NOT NULL,
    `approval_level` INT NOT NULL,
    `approver_user_id` INT NOT NULL,
    `approver_type` VARCHAR(50),
    `is_primary` BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Approvals Table
CREATE TABLE IF NOT EXISTS `approvals` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `production_entry_id` INT NOT NULL,
    `approval_level` INT NOT NULL,
    `approver_user_id` INT NOT NULL,
    `action` ENUM('approved', 'rejected', 'modified') NOT NULL,
    `original_quantity` DECIMAL(10,2),
    `modified_quantity` DECIMAL(10,2),
    `comments` TEXT,
    `approved_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- DONE! Tables created successfully.
-- ================================================================
