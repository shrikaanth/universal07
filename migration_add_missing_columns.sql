-- ================================================================
-- MIGRATION: Add missing columns to EXISTING Hostinger database
-- This script is safe to run on a database that already has data
-- ================================================================

-- Disable foreign key checks during migration
SET FOREIGN_KEY_CHECKS = 0;

-- ================================================================
-- 1. ADD MISSING COLUMNS
-- ================================================================

-- Add 'code' column to categories table
ALTER TABLE `categories` ADD COLUMN IF NOT EXISTS `code` varchar(50) DEFAULT NULL AFTER `name`;

-- Add 'scheme_type' column to incentive_schemes  
ALTER TABLE `incentive_schemes` ADD COLUMN IF NOT EXISTS `scheme_type` varchar(50) DEFAULT 'production' AFTER `scheme_name`;

-- ================================================================
-- 2. UPDATE EXISTING DATA
-- ================================================================

-- Update categories with codes
UPDATE `categories` SET `code` = 'INSHEATH' WHERE `id` = 1 AND (`code` IS NULL OR `code` = '');
UPDATE `categories` SET `code` = 'OUTSHEATH' WHERE `id` = 2 AND (`code` IS NULL OR `code` = '');
UPDATE `categories` SET `code` = 'INSUL' WHERE `id` = 3 AND (`code` IS NULL OR `code` = '');
UPDATE `categories` SET `code` = 'BEDDING' WHERE `id` = 4 AND (`code` IS NULL OR `code` = '');
UPDATE `categories` SET `code` = 'ARMORING' WHERE `id` = 5 AND (`code` IS NULL OR `code` = '');
UPDATE `categories` SET `code` = 'GENERAL' WHERE `id` = 6 AND (`code` IS NULL OR `code` = '');

-- Fix any empty calculation_mode values
UPDATE `incentive_schemes` SET `calculation_mode` = 'FLAT_ON_TOTAL' WHERE `calculation_mode` = '' OR `calculation_mode` IS NULL;

-- ================================================================
-- 3. CREATE MISSING TABLES (if not exist)
-- ================================================================

-- machine_categories junction table for multi-category support
CREATE TABLE IF NOT EXISTS `machine_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `is_primary` tinyint(1) DEFAULT 0,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_machine_category` (`machine_id`,`category_id`),
  KEY `idx_machine_categories_machine` (`machine_id`),
  KEY `idx_machine_categories_category` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- oc_stages table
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

-- Insert oc_stages if empty
INSERT IGNORE INTO `oc_stages` (`id`, `name`, `description`, `display_order`, `is_active`) VALUES
(1, 'OC Stage', NULL, 1, 1),
(2, 'Conductor Stage', NULL, 2, 1),
(3, 'Insulation Stage', NULL, 3, 1),
(4, 'Laid up Stage', NULL, 4, 1),
(5, 'Outer Sheath', NULL, 5, 1);

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

SELECT 'Migration completed!' AS status;
