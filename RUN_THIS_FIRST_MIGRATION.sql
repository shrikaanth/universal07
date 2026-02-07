-- ================================================================
-- RUN THIS FIRST - Adds missing 'code' column to categories
-- Then import your existing data from u109567155_uclu.sql
-- ================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- Add code column to categories if it doesn't exist
ALTER TABLE `categories` ADD COLUMN `code` varchar(50) DEFAULT NULL AFTER `name`;

-- Add scheme_type to incentive_schemes if missing
ALTER TABLE `incentive_schemes` ADD COLUMN `scheme_type` varchar(50) DEFAULT 'production' AFTER `scheme_name`;

-- Update category codes
UPDATE `categories` SET `code` = 'INSHEATH' WHERE `id` = 1 AND `code` IS NULL;
UPDATE `categories` SET `code` = 'OUTSHEATH' WHERE `id` = 2 AND `code` IS NULL;
UPDATE `categories` SET `code` = 'INSUL' WHERE `id` = 3 AND `code` IS NULL;
UPDATE `categories` SET `code` = 'BEDDING' WHERE `id` = 4 AND `code` IS NULL;
UPDATE `categories` SET `code` = 'ARMORING' WHERE `id` = 5 AND `code` IS NULL;
UPDATE `categories` SET `code` = 'GENERAL' WHERE `id` = 6 AND `code` IS NULL;

-- Fix empty calculation_mode
UPDATE `incentive_schemes` SET `calculation_mode` = 'FLAT_ON_TOTAL' WHERE `calculation_mode` = '' OR `calculation_mode` IS NULL;

SET FOREIGN_KEY_CHECKS = 1;

SELECT 'Migration done! Your database is ready.' AS status;
