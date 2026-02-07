-- 1. Insert Test Machine into COMPOUNDER (Section 1)
INSERT INTO `machines` 
(`id`, `section_id`, `category_id`, `subcategory_id`, `name`, `code`, `is_active`, `size_changeover_applicable`, `size_changeover_incentive`, `size_changeover_time_hours`)
VALUES 
(9001, 1, NULL, NULL, 'TEST MACHINE - COMPOUNDING', 'TEST001', 1, 0, 0, 0)
ON DUPLICATE KEY UPDATE name='TEST MACHINE - COMPOUNDING';

-- 2. Link Test Category "General" (ID 6) to this machine
INSERT INTO `machine_categories` (`machine_id`, `category_id`, `is_primary`) 
VALUES (9001, 6, 1)
ON DUPLICATE KEY UPDATE is_primary=1;

-- 3. Create an Incentive Scheme for this machine (Linked to Category 6)
INSERT INTO `incentive_schemes` 
(`id`, `machine_id`, `category_id`, `scheme_name`, `calculation_mode`, `incentive_type`, `standard_shift_hours`, `is_active`)
VALUES 
(9001, 9001, 6, 'Test Scheme - Standard', 'FLAT_ON_TOTAL', 'METER_BASED', 8.00, 1)
ON DUPLICATE KEY UPDATE scheme_name='Test Scheme - Standard';

-- 4. Create a Variant for the scheme
INSERT INTO `scheme_variants` 
(`id`, `scheme_id`, `variant_name`, `target_qty`, `target_unit`, `is_active`)
VALUES 
(9001, 9001, 'Standard Output', 1000, 'meters', 1)
ON DUPLICATE KEY UPDATE variant_name='Standard Output';

-- 5. Create a Slab for the variant (Rate: 2.0 per 100 meters, for qty > 0)
INSERT INTO `scheme_slabs` 
(`variant_id`, `slab_order`, `from_qty`, `to_qty`, `rate_value`, `rate_unit`)
VALUES 
(9001, 1, 0, NULL, 2.00, 'per_100_meter');
