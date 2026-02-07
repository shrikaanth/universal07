-- ================================================================
-- UNIVERSAL CABLES INCENTIVE SYSTEM - FINAL DEPLOYMENT SQL
-- Generated: January 28, 2026
-- This file contains the complete database export with all fixes applied
-- ================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- Table structure for table `approvals`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `approvals` (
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
  KEY `approver_user_id` (`approver_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------
-- Table structure for table `approval_matrix`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `approval_matrix` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `section_id` int(11) NOT NULL,
  `approval_level` int(11) NOT NULL,
  `approver_user_id` int(11) NOT NULL,
  `approver_type` varchar(50) DEFAULT NULL,
  `is_primary` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `section_id` (`section_id`),
  KEY `approver_user_id` (`approver_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `approval_matrix` (`id`, `section_id`, `approval_level`, `approver_user_id`, `approver_type`, `is_primary`) VALUES
(1, 1, 1, 3, 'A', 1),
(2, 1, 2, 4, 'A', 1),
(3, 1, 3, 2, 'A', 1)
ON DUPLICATE KEY UPDATE `id`=`id`;

-- --------------------------------------------------------
-- Table structure for table `categories`
-- NOTE: Added `code` column for CRUD operations
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `categories` (`id`, `name`, `code`, `description`, `created_at`, `updated_at`) VALUES
(1, 'Inner Sheath', 'INSHEATH', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(2, 'Outer Sheath', 'OUTSHEATH', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(3, 'Insulation', 'INSUL', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(4, 'Bedding', 'BEDDING', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(5, 'Armoring', 'ARMORING', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(6, 'General', 'GENERAL', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48')
ON DUPLICATE KEY UPDATE `code`=VALUES(`code`);

-- --------------------------------------------------------
-- Table structure for table `divisions`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `divisions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `divisions` (`id`, `name`, `code`, `created_at`, `updated_at`) VALUES
(1, 'Cables', 'CABLE', '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(2, 'Capacitor', 'CAPACITOR', '2026-01-14 23:06:48', '2026-01-14 23:06:48')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- --------------------------------------------------------
-- Table structure for table `departments`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `departments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `division_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_dept` (`division_id`,`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `departments` (`id`, `division_id`, `name`, `code`, `created_at`, `updated_at`) VALUES
(1, 1, 'Compound Plant', 'PLTCOM0', '2026-01-14 23:06:48', '2026-01-27 09:30:10'),
(2, 1, 'Old Plant', 'PLTOLD0', '2026-01-14 23:06:48', '2026-01-27 09:30:55'),
(3, 1, 'CC Plant', 'PLTCC0', '2026-01-14 23:06:48', '2026-01-27 09:30:17'),
(4, 1, 'MVC', 'PLTMVC0', '2026-01-14 23:06:48', '2026-01-27 09:30:37'),
(5, 1, 'Rubber Plant', 'PLTRUB0', '2026-01-14 23:06:48', '2026-01-27 09:38:14'),
(6, 1, 'VCV', 'PLTVCV0', '2026-01-27 09:31:34', '2026-01-27 09:31:34'),
(7, 1, 'Testing', 'PLTTES0', '2026-01-27 09:39:24', '2026-01-27 09:39:24'),
(8, 2, 'Capacitor ', 'PLTCPA0', '2026-01-27 10:56:07', '2026-01-27 10:56:07')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- --------------------------------------------------------
-- Table structure for table `sections`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `sections` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `department_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_section` (`department_id`,`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `sections` (`id`, `department_id`, `name`, `code`, `created_at`, `updated_at`) VALUES
(1, 1, 'COMPOUNDING', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:57:24'),
(2, 2, 'PVC,ARMORING, REWINDING', 'SEC03', '2026-01-14 23:06:48', '2026-01-27 10:58:26'),
(3, 3, 'CONTROL CABLE', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:57:11'),
(4, 2, 'CCV-1, CCV-3, CCV-4', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:58:08'),
(5, 4, 'CCV-2 & Sio-Plas-2', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:57:37'),
(6, 5, 'RUBBER', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:58:51'),
(7, 6, 'EHV Testing', 'SEC01', '2026-01-27 09:34:38', '2026-01-27 11:00:27'),
(8, 6, 'Vcv Line', 'SEC03', '2026-01-27 09:35:03', '2026-01-27 11:00:53'),
(9, 6, 'Ground Flor', 'SEC02', '2026-01-27 09:35:39', '2026-01-27 11:00:35'),
(10, 7, 'Old Testing', 'SEC103', '2026-01-27 09:40:02', '2026-01-27 11:00:09'),
(11, 7, 'Rubber Testing ', 'SEC04', '2026-01-27 09:40:29', '2026-01-27 11:00:16'),
(12, 7, 'Control Testing', 'SEC02', '2026-01-27 09:41:12', '2026-01-27 11:00:00'),
(13, 7, 'China Testing', 'SEC01', '2026-01-27 09:41:56', '2026-01-27 10:59:55'),
(14, 2, 'STRANDING & W/D', 'SEC04', '2026-01-27 10:51:52', '2026-01-27 10:58:34'),
(15, 2, 'Old Testing', 'SEC02', '2026-01-27 10:52:40', '2026-01-27 10:58:18'),
(16, 4, 'MVC', 'SEC03', '2026-01-27 10:54:01', '2026-01-27 10:57:57'),
(17, 4, 'China Testing', 'SEC02', '2026-01-27 10:54:18', '2026-01-27 10:57:45'),
(18, 5, 'Rubber Testing', 'SEC02', '2026-01-27 10:55:07', '2026-01-27 10:58:57'),
(19, 8, 'Capacitor', 'SEC01', '2026-01-27 10:56:41', '2026-01-27 11:01:16')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- --------------------------------------------------------
-- Table structure for table `subcategories`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `subcategories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `category_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_subcat` (`category_id`,`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------
-- Table structure for table `roles`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`permissions`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `roles` (`id`, `name`, `display_name`, `description`, `permissions`, `created_at`, `updated_at`) VALUES
(1, 'admin', 'Administrator', 'Full system access', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(2, 'operator', 'Operator', 'Can submit production data', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(3, 'shift_incharge', 'Shift Incharge', 'Level 1 approver', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(4, 'site_approver', 'Site Approver / HOD', 'Level 2 approver', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(5, 'hr', 'HR / Functional Head', 'Level 3 approver', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(6, 'viewer', 'Viewer', 'Read-only access', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- --------------------------------------------------------
-- Table structure for table `users`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `users` (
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

INSERT INTO `users` (`id`, `username`, `password_hash`, `email`, `full_name`, `employee_code`, `mobile`, `is_active`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'admin', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'admin@ucl.com', 'System Administrator', NULL, NULL, 1, NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(2, 'hr1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'hr@ucl.com', 'Shashikant Kumar', 'HR001', NULL, 1, NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(3, 'supervisor1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'supervisor@ucl.com', 'DK Yadav', 'SUP001', NULL, 1, NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(4, 'hod1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'hod@ucl.com', 'Vikram Singh', 'HOD001', NULL, 1, NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(5, 'operator1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'operator@ucl.com', 'Rajesh Kumar', 'EMP001', NULL, 1, NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- --------------------------------------------------------
-- Table structure for table `user_roles`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `user_roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `section_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_role_section` (`user_id`,`role_id`,`section_id`),
  KEY `role_id` (`role_id`),
  KEY `section_id` (`section_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `user_roles` (`id`, `user_id`, `role_id`, `section_id`, `created_at`) VALUES
(1, 1, 1, NULL, '2026-01-14 23:06:48'),
(2, 2, 5, NULL, '2026-01-14 23:06:48'),
(3, 3, 3, 1, '2026-01-14 23:06:48'),
(4, 4, 4, NULL, '2026-01-14 23:06:48'),
(5, 5, 2, NULL, '2026-01-14 23:06:48')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- --------------------------------------------------------
-- Table structure for table `employees`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `employees` (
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
  KEY `reporting_manager_id` (`reporting_manager_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------
-- Table structure for table `machines`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `machines` (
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
  KEY `idx_machines_section` (`section_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------
-- Table structure for table `machine_categories` (Multi-Category Support)
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `machine_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `is_primary` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_machine_category` (`machine_id`,`category_id`),
  KEY `idx_machine_categories_machine` (`machine_id`),
  KEY `idx_machine_categories_category` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `machine_bonus_rules`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `machine_bonus_rules` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) NOT NULL,
  `bonus_type` varchar(100) NOT NULL COMMENT 'size_changeover, attendance, quality',
  `amount` decimal(10,2) NOT NULL,
  `unit` varchar(50) DEFAULT 'per_occurrence',
  `rule_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Conditions e.g., { "min_changeovers": 1 }' CHECK (json_valid(`rule_json`)),
  `is_active` tinyint(1) DEFAULT 1,
  `source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------
-- Table structure for table `oc_stages`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `oc_stages` (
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

INSERT INTO `oc_stages` (`id`, `name`, `description`, `display_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'OC Stage', NULL, 1, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56'),
(2, 'Conductor Stage', NULL, 2, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56'),
(3, 'Insulation Stage', NULL, 3, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56'),
(4, 'Laid up Stage', NULL, 4, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56'),
(5, 'Outer Sheath', NULL, 5, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- --------------------------------------------------------
-- Table structure for table `incentive_schemes`
-- NOTE: Added scheme_type column
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `incentive_schemes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL,
  `scheme_name` varchar(200) NOT NULL,
  `scheme_type` varchar(50) DEFAULT 'production' COMMENT 'production, attendance, quality',
  `calculation_mode` enum('FLAT_ON_TOTAL','INCREMENTAL_TIERS','ABOVE_THRESHOLD_ONLY') DEFAULT 'FLAT_ON_TOTAL',
  `incentive_type` enum('METER_BASED','TIME_ADJUSTED','HOURLY_ONLY') DEFAULT 'METER_BASED',
  `standard_shift_hours` decimal(4,2) DEFAULT 8.00,
  `effective_from` date DEFAULT NULL,
  `effective_to` date DEFAULT NULL,
  `source_ref` varchar(255) DEFAULT NULL COMMENT 'Original Excel sheet name/row',
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  KEY `fk_scheme_category` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------
-- Table structure for table `scheme_variants`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `scheme_variants` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `scheme_id` int(11) NOT NULL,
  `variant_name` varchar(200) NOT NULL COMMENT 'e.g. "Dia 0-20mm" or "Armoured"',
  `param_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`param_json`)),
  `target_qty` decimal(10,2) DEFAULT NULL COMMENT 'Base production target if applicable',
  `target_unit` varchar(50) DEFAULT 'meters',
  `is_active` tinyint(1) DEFAULT 1,
  `source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_variants_scheme` (`scheme_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------
-- Table structure for table `scheme_slabs`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `scheme_slabs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `variant_id` int(11) NOT NULL,
  `slab_order` int(11) DEFAULT 1,
  `from_qty` decimal(10,2) NOT NULL,
  `to_qty` decimal(10,2) DEFAULT NULL COMMENT 'NULL means AND ABOVE',
  `rate_value` decimal(10,4) NOT NULL,
  `rate_unit` varchar(50) NOT NULL COMMENT 'Rs_per_100mtr, Rs_per_mtr, Rs_per_hour, fixed_amount',
  `calc_method` varchar(50) DEFAULT NULL COMMENT 'Override scheme mode if needed',
  `min_qualifier_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'e.g. { "min_hours": 4 }' CHECK (json_valid(`min_qualifier_json`)),
  `source_ref` varchar(255) DEFAULT NULL COMMENT 'Original text like "5600-6400 mtr @Rs.2.00"',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_slabs_variant` (`variant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------
-- Table structure for table `production_entries`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `production_entries` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `oc_number` varchar(50) DEFAULT NULL,
  `date` date NOT NULL,
  `shift` varchar(10) NOT NULL,
  `machine_id` int(11) NOT NULL,
  `employee_id` int(11) DEFAULT NULL,
  `variant_id` int(11) DEFAULT NULL COMMENT 'The specific scheme variant applied',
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
  `created_by` int(11) DEFAULT NULL COMMENT 'User ID who entered data',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  KEY `employee_id` (`employee_id`),
  KEY `variant_id` (`variant_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_entries_date` (`date`),
  KEY `idx_entries_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------
-- Table structure for table `incentive_calculations`
-- --------------------------------------------------------

CREATE TABLE IF NOT EXISTS `incentive_calculations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `production_entry_id` int(11) NOT NULL,
  `scheme_id` int(11) DEFAULT NULL,
  `variant_id` int(11) DEFAULT NULL,
  `calculated_amount` decimal(10,2) DEFAULT 0.00,
  `calculation_details` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`calculation_details`)),
  `status` varchar(20) DEFAULT 'PENDING',
  `calculated_incentive_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `breakdown_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Includes matched slabs, unit conversions, bonus details' CHECK (json_valid(`breakdown_json`)),
  `calculated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `production_entry_id` (`production_entry_id`),
  KEY `scheme_id` (`scheme_id`),
  KEY `variant_id` (`variant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ================================================================
-- FOREIGN KEY CONSTRAINTS
-- ================================================================

-- Disable foreign key checks during setup
SET FOREIGN_KEY_CHECKS = 0;

ALTER TABLE `departments`
  ADD CONSTRAINT `departments_ibfk_1` FOREIGN KEY (`division_id`) REFERENCES `divisions` (`id`) ON DELETE CASCADE;

ALTER TABLE `sections`
  ADD CONSTRAINT `sections_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE;

ALTER TABLE `subcategories`
  ADD CONSTRAINT `subcategories_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

ALTER TABLE `machines`
  ADD CONSTRAINT `machines_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `machines_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `machines_ibfk_3` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories` (`id`) ON DELETE SET NULL;

ALTER TABLE `machine_categories`
  ADD CONSTRAINT `machine_categories_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `machine_categories_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

ALTER TABLE `machine_bonus_rules`
  ADD CONSTRAINT `machine_bonus_rules_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE;

ALTER TABLE `incentive_schemes`
  ADD CONSTRAINT `fk_scheme_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `incentive_schemes_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE;

ALTER TABLE `scheme_variants`
  ADD CONSTRAINT `scheme_variants_ibfk_1` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE CASCADE;

ALTER TABLE `scheme_slabs`
  ADD CONSTRAINT `scheme_slabs_ibfk_1` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE CASCADE;

ALTER TABLE `user_roles`
  ADD CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE;

ALTER TABLE `approval_matrix`
  ADD CONSTRAINT `approval_matrix_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `approval_matrix_ibfk_2` FOREIGN KEY (`approver_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `employees`
  ADD CONSTRAINT `employees_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `employees_ibfk_2` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE SET NULL;

ALTER TABLE `production_entries`
  ADD CONSTRAINT `production_entries_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `production_entries_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `production_entries_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `production_entries_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `approvals`
  ADD CONSTRAINT `approvals_ibfk_1` FOREIGN KEY (`production_entry_id`) REFERENCES `production_entries` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `approvals_ibfk_2` FOREIGN KEY (`approver_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `incentive_calculations`
  ADD CONSTRAINT `incentive_calculations_ibfk_1` FOREIGN KEY (`production_entry_id`) REFERENCES `production_entries` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `incentive_calculations_ibfk_2` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `incentive_calculations_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE SET NULL;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

-- ================================================================
-- END OF SCHEMA
-- Default admin login: admin / admin123
-- ================================================================
