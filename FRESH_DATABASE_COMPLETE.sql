-- ================================================================
-- UNIVERSAL CABLES INCENTIVE SYSTEM - COMPLETE FRESH DATABASE
-- Generated: January 28, 2026
-- FOR FRESH DATABASE ONLY - DROP EXISTING DATABASE FIRST!
-- ================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET FOREIGN_KEY_CHECKS = 0;
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- ================================================================
-- DROP ALL EXISTING TABLES (for fresh start)
-- ================================================================
DROP TABLE IF EXISTS `approvals`;
DROP TABLE IF EXISTS `incentive_calculations`;
DROP TABLE IF EXISTS `production_entries`;
DROP TABLE IF EXISTS `scheme_slabs`;
DROP TABLE IF EXISTS `scheme_variants`;
DROP TABLE IF EXISTS `incentive_schemes`;
DROP TABLE IF EXISTS `machine_bonus_rules`;
DROP TABLE IF EXISTS `machine_categories`;
DROP TABLE IF EXISTS `machines`;
DROP TABLE IF EXISTS `approval_matrix`;
DROP TABLE IF EXISTS `employees`;
DROP TABLE IF EXISTS `user_roles`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `roles`;
DROP TABLE IF EXISTS `sections`;
DROP TABLE IF EXISTS `departments`;
DROP TABLE IF EXISTS `divisions`;
DROP TABLE IF EXISTS `subcategories`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `oc_stages`;

-- ================================================================
-- TABLE: divisions
-- ================================================================
CREATE TABLE `divisions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `divisions` (`id`, `name`, `code`) VALUES
(1, 'Cables', 'CABLE'),
(2, 'Capacitor', 'CAPACITOR');

-- ================================================================
-- TABLE: departments
-- ================================================================
CREATE TABLE `departments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `division_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_dept` (`division_id`,`code`),
  KEY `division_id` (`division_id`),
  CONSTRAINT `departments_ibfk_1` FOREIGN KEY (`division_id`) REFERENCES `divisions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `departments` (`id`, `division_id`, `name`, `code`) VALUES
(1, 1, 'Compound Plant', 'PLTCOM0'),
(2, 1, 'Old Plant', 'PLTOLD0'),
(3, 1, 'CC Plant', 'PLTCC0'),
(4, 1, 'MVC', 'PLTMVC0'),
(5, 1, 'Rubber Plant', 'PLTRUB0'),
(6, 1, 'VCV', 'PLTVCV0'),
(7, 1, 'Testing', 'PLTTES0'),
(8, 2, 'Capacitor', 'PLTCPA0');

-- ================================================================
-- TABLE: sections
-- ================================================================
CREATE TABLE `sections` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `department_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_section` (`department_id`,`code`),
  KEY `department_id` (`department_id`),
  CONSTRAINT `sections_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `sections` (`id`, `department_id`, `name`, `code`) VALUES
(1, 1, 'COMPOUNDING', 'SEC01'),
(2, 2, 'PVC,ARMORING, REWINDING', 'SEC03'),
(3, 3, 'CONTROL CABLE', 'SEC01'),
(4, 2, 'CCV-1, CCV-3, CCV-4', 'SEC01'),
(5, 4, 'CCV-2 & Sio-Plas-2', 'SEC01'),
(6, 5, 'RUBBER', 'SEC01'),
(7, 6, 'EHV Testing', 'SEC01'),
(8, 6, 'Vcv Line', 'SEC03'),
(9, 6, 'Ground Floor', 'SEC02'),
(10, 7, 'Old Testing', 'SEC103'),
(11, 7, 'Rubber Testing', 'SEC04'),
(12, 7, 'Control Testing', 'SEC02'),
(13, 7, 'China Testing', 'SEC01'),
(14, 2, 'STRANDING & W/D', 'SEC04'),
(15, 2, 'Old Testing', 'SEC02'),
(16, 4, 'MVC', 'SEC03'),
(17, 4, 'China Testing', 'SEC02'),
(18, 5, 'Rubber Testing', 'SEC02'),
(19, 8, 'Capacitor', 'SEC01');

-- ================================================================
-- TABLE: categories
-- ================================================================
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `categories` (`id`, `name`, `code`, `description`) VALUES
(1, 'Inner Sheath', 'INSHEATH', NULL),
(2, 'Outer Sheath', 'OUTSHEATH', NULL),
(3, 'Insulation', 'INSUL', NULL),
(4, 'Bedding', 'BEDDING', NULL),
(5, 'Armoring', 'ARMORING', NULL),
(6, 'General', 'GENERAL', NULL);

-- ================================================================
-- TABLE: subcategories
-- ================================================================
CREATE TABLE `subcategories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `category_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_subcat` (`category_id`,`name`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `subcategories_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- TABLE: roles
-- ================================================================
CREATE TABLE `roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `permissions` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `roles` (`id`, `name`, `display_name`, `description`) VALUES
(1, 'admin', 'Administrator', 'Full system access'),
(2, 'operator', 'Operator', 'Can submit production data'),
(3, 'shift_incharge', 'Shift Incharge', 'Level 1 approver'),
(4, 'site_approver', 'Site Approver / HOD', 'Level 2 approver'),
(5, 'hr', 'HR / Functional Head', 'Level 3 approver'),
(6, 'viewer', 'Viewer', 'Read-only access');

-- ================================================================
-- TABLE: users (Password: admin123)
-- ================================================================
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `full_name` varchar(200) NOT NULL,
  `employee_code` varchar(50) DEFAULT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `users` (`id`, `username`, `password_hash`, `email`, `full_name`, `employee_code`) VALUES
(1, 'admin', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'admin@ucl.com', 'System Administrator', NULL),
(2, 'hr1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'hr@ucl.com', 'Shashikant Kumar', 'HR001'),
(3, 'supervisor1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'supervisor@ucl.com', 'DK Yadav', 'SUP001'),
(4, 'hod1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'hod@ucl.com', 'Vikram Singh', 'HOD001'),
(5, 'operator1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'operator@ucl.com', 'Rajesh Kumar', 'EMP001');

-- ================================================================
-- TABLE: user_roles
-- ================================================================
CREATE TABLE `user_roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `section_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_role_section` (`user_id`,`role_id`,`section_id`),
  KEY `role_id` (`role_id`),
  KEY `section_id` (`section_id`),
  CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `user_roles` (`id`, `user_id`, `role_id`, `section_id`) VALUES
(1, 1, 1, NULL),
(2, 2, 5, NULL),
(3, 3, 3, 1),
(4, 4, 4, NULL),
(5, 5, 2, NULL);

-- ================================================================
-- TABLE: employees
-- ================================================================
CREATE TABLE `employees` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `employee_code` varchar(50) NOT NULL,
  `full_name` varchar(200) NOT NULL,
  `first_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `designation` varchar(100) DEFAULT NULL,
  `department_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `reporting_manager_id` int(11) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `employee_type` enum('staff','operator') DEFAULT 'operator',
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `employee_code` (`employee_code`),
  KEY `department_id` (`department_id`),
  KEY `section_id` (`section_id`),
  KEY `reporting_manager_id` (`reporting_manager_id`),
  CONSTRAINT `employees_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `employees_ibfk_2` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `employees` (`id`, `employee_code`, `full_name`, `employee_type`) VALUES
(1, 'EMP001_MRMAHE', 'Mr. Mahesh Singh', 'staff'),
(2, 'EMP002_MRPIJU', 'Mr. Pijus Mandal', 'staff'),
(3, 'EMP003_MRMANO', 'Mr. Manoj Shukla', 'staff'),
(4, 'EMP004_MRMANO', 'Mr. Manoj Agarwal', 'staff'),
(5, 'EMP005_MRSKTI', 'Mr. S.k. Tiwari', 'staff');

-- ================================================================
-- TABLE: machines
-- ================================================================
CREATE TABLE `machines` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `section_id` int(11) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `subcategory_id` int(11) DEFAULT NULL,
  `name` varchar(200) NOT NULL,
  `code` varchar(50) DEFAULT NULL,
  `machine_code` varchar(50) DEFAULT NULL,
  `machine_type` varchar(100) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `size_changeover_applicable` tinyint(1) DEFAULT 0,
  `size_changeover_incentive` decimal(10,2) DEFAULT 0.00,
  `size_changeover_time_hours` decimal(5,2) DEFAULT 0.00,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `category_id` (`category_id`),
  KEY `subcategory_id` (`subcategory_id`),
  KEY `idx_machines_section` (`section_id`),
  CONSTRAINT `machines_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE,
  CONSTRAINT `machines_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `machines_ibfk_3` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- TABLE: machine_categories (Multi-category support)
-- ================================================================
CREATE TABLE `machine_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `is_primary` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_machine_category` (`machine_id`,`category_id`),
  KEY `idx_machine_categories_machine` (`machine_id`),
  KEY `idx_machine_categories_category` (`category_id`),
  CONSTRAINT `machine_categories_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  CONSTRAINT `machine_categories_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- TABLE: machine_bonus_rules
-- ================================================================
CREATE TABLE `machine_bonus_rules` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) NOT NULL,
  `bonus_type` varchar(100) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `unit` varchar(50) DEFAULT 'per_occurrence',
  `rule_json` longtext DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  CONSTRAINT `machine_bonus_rules_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- TABLE: oc_stages
-- ================================================================
CREATE TABLE `oc_stages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_oc_stages_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `oc_stages` (`id`, `name`, `display_order`, `is_active`) VALUES
(1, 'OC Stage', 1, 1),
(2, 'Conductor Stage', 2, 1),
(3, 'Insulation Stage', 3, 1),
(4, 'Laid up Stage', 4, 1),
(5, 'Outer Sheath', 5, 1);

-- ================================================================
-- TABLE: incentive_schemes
-- ================================================================
CREATE TABLE `incentive_schemes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL,
  `scheme_name` varchar(200) NOT NULL,
  `scheme_type` varchar(50) DEFAULT 'production',
  `calculation_mode` enum('FLAT_ON_TOTAL','INCREMENTAL_TIERS','ABOVE_THRESHOLD_ONLY') DEFAULT 'FLAT_ON_TOTAL',
  `incentive_type` enum('METER_BASED','TIME_ADJUSTED','HOURLY_ONLY') DEFAULT 'METER_BASED',
  `standard_shift_hours` decimal(4,2) DEFAULT 8.00,
  `effective_from` date DEFAULT NULL,
  `effective_to` date DEFAULT NULL,
  `source_ref` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  KEY `fk_scheme_category` (`category_id`),
  CONSTRAINT `fk_scheme_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `incentive_schemes_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- TABLE: scheme_variants
-- ================================================================
CREATE TABLE `scheme_variants` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `scheme_id` int(11) NOT NULL,
  `variant_name` varchar(200) NOT NULL,
  `param_json` longtext DEFAULT NULL,
  `target_qty` decimal(10,2) DEFAULT NULL,
  `target_unit` varchar(50) DEFAULT 'meters',
  `is_active` tinyint(1) DEFAULT 1,
  `source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_variants_scheme` (`scheme_id`),
  CONSTRAINT `scheme_variants_ibfk_1` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- TABLE: scheme_slabs
-- ================================================================
CREATE TABLE `scheme_slabs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `variant_id` int(11) NOT NULL,
  `slab_order` int(11) DEFAULT 1,
  `from_qty` decimal(10,2) NOT NULL,
  `to_qty` decimal(10,2) DEFAULT NULL,
  `rate_value` decimal(10,4) NOT NULL,
  `rate_unit` varchar(50) NOT NULL,
  `calc_method` varchar(50) DEFAULT NULL,
  `min_qualifier_json` longtext DEFAULT NULL,
  `source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_slabs_variant` (`variant_id`),
  CONSTRAINT `scheme_slabs_ibfk_1` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- TABLE: production_entries
-- ================================================================
CREATE TABLE `production_entries` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `oc_number` varchar(50) DEFAULT NULL,
  `date` date NOT NULL,
  `shift` varchar(10) NOT NULL,
  `machine_id` int(11) NOT NULL,
  `employee_id` int(11) DEFAULT NULL,
  `variant_id` int(11) DEFAULT NULL,
  `qty` decimal(10,2) NOT NULL DEFAULT 0.00,
  `qty_unit` varchar(50) DEFAULT 'meters',
  `hours_run` decimal(5,2) DEFAULT NULL,
  `workers_count` int(11) DEFAULT 1,
  `size_changeovers` int(11) DEFAULT 0,
  `cable_diameter` decimal(10,2) DEFAULT NULL,
  `faults_repaired` int(11) DEFAULT 0,
  `remarks` text DEFAULT NULL,
  `status` varchar(20) DEFAULT 'draft',
  `current_approval_level` int(11) DEFAULT 1,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `created_by` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  KEY `employee_id` (`employee_id`),
  KEY `variant_id` (`variant_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_entries_date` (`date`),
  KEY `idx_entries_status` (`status`),
  CONSTRAINT `production_entries_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  CONSTRAINT `production_entries_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  CONSTRAINT `production_entries_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE SET NULL,
  CONSTRAINT `production_entries_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- TABLE: approval_matrix
-- ================================================================
CREATE TABLE `approval_matrix` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `section_id` int(11) NOT NULL,
  `approval_level` int(11) NOT NULL,
  `approver_user_id` int(11) NOT NULL,
  `approver_type` varchar(50) DEFAULT NULL,
  `is_primary` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `section_id` (`section_id`),
  KEY `approver_user_id` (`approver_user_id`),
  CONSTRAINT `approval_matrix_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE,
  CONSTRAINT `approval_matrix_ibfk_2` FOREIGN KEY (`approver_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `approval_matrix` (`id`, `section_id`, `approval_level`, `approver_user_id`, `approver_type`, `is_primary`) VALUES
(1, 1, 1, 3, 'A', 1),
(2, 1, 2, 4, 'A', 1),
(3, 1, 3, 2, 'A', 1);

-- ================================================================
-- TABLE: approvals
-- ================================================================
CREATE TABLE `approvals` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `production_entry_id` int(11) NOT NULL,
  `approval_level` int(11) NOT NULL,
  `approver_user_id` int(11) NOT NULL,
  `action` enum('approved','rejected','modified') NOT NULL,
  `original_quantity` decimal(10,2) DEFAULT NULL,
  `modified_quantity` decimal(10,2) DEFAULT NULL,
  `comments` text DEFAULT NULL,
  `approved_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `original_incentive` decimal(10,2) DEFAULT NULL,
  `recalculated_incentive` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `production_entry_id` (`production_entry_id`),
  KEY `approver_user_id` (`approver_user_id`),
  CONSTRAINT `approvals_ibfk_1` FOREIGN KEY (`production_entry_id`) REFERENCES `production_entries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `approvals_ibfk_2` FOREIGN KEY (`approver_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- TABLE: incentive_calculations
-- ================================================================
CREATE TABLE `incentive_calculations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `production_entry_id` int(11) NOT NULL,
  `scheme_id` int(11) DEFAULT NULL,
  `variant_id` int(11) DEFAULT NULL,
  `calculated_amount` decimal(10,2) DEFAULT 0.00,
  `calculation_details` longtext DEFAULT NULL,
  `status` varchar(20) DEFAULT 'PENDING',
  `calculated_incentive_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `breakdown_json` longtext DEFAULT NULL,
  `calculated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `production_entry_id` (`production_entry_id`),
  KEY `scheme_id` (`scheme_id`),
  KEY `variant_id` (`variant_id`),
  CONSTRAINT `incentive_calculations_ibfk_1` FOREIGN KEY (`production_entry_id`) REFERENCES `production_entries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `incentive_calculations_ibfk_2` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE SET NULL,
  CONSTRAINT `incentive_calculations_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- DONE!
-- ================================================================
SET FOREIGN_KEY_CHECKS = 1;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

-- ================================================================
-- LOGIN CREDENTIALS:
-- Username: admin
-- Password: admin123
-- ================================================================
