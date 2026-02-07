-- Run this to fix the orphan records BEFORE constraints

SET FOREIGN_KEY_CHECKS = 0;

-- Delete machine_categories entries that reference non-existent machines
DELETE FROM `machine_categories` WHERE `machine_id` NOT IN (SELECT `id` FROM `machines`);

-- Delete machine_categories entries that reference non-existent categories  
DELETE FROM `machine_categories` WHERE `category_id` NOT IN (SELECT `id` FROM `categories`);

-- Now you can add the constraints
ALTER TABLE `machine_categories`
  ADD CONSTRAINT `machine_categories_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `machine_categories_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

-- Add missing columns
ALTER TABLE `categories` ADD COLUMN `code` varchar(50) DEFAULT NULL AFTER `name`;
UPDATE `categories` SET `code` = 'INSHEATH' WHERE `id` = 1;
UPDATE `categories` SET `code` = 'OUTSHEATH' WHERE `id` = 2;
UPDATE `categories` SET `code` = 'INSUL' WHERE `id` = 3;
UPDATE `categories` SET `code` = 'BEDDING' WHERE `id` = 4;
UPDATE `categories` SET `code` = 'ARMORING' WHERE `id` = 5;
UPDATE `categories` SET `code` = 'GENERAL' WHERE `id` = 6;

SET FOREIGN_KEY_CHECKS = 1;

SELECT 'Fixed!' AS status;
