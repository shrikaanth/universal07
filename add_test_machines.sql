-- Insert a test machine into Section 1 (Compound Plant -> Compounding)
INSERT INTO `machines` 
(`section_id`, `category_id`, `subcategory_id`, `name`, `code`, `is_active`, `size_changeover_applicable`, `size_changeover_incentive`, `size_changeover_time_hours`)
VALUES 
(1, NULL, NULL, 'TEST MACHINE - COMPOUNDING', 'TEST001', 1, 0, 0, 0);

-- Insert a test machine into Section 2 (Old Plant -> PVC...) just in case
INSERT INTO `machines` 
(`section_id`, `category_id`, `subcategory_id`, `name`, `code`, `is_active`, `size_changeover_applicable`, `size_changeover_incentive`, `size_changeover_time_hours`)
VALUES 
(2, NULL, NULL, 'TEST MACHINE - PVC SECTION', 'TEST002', 1, 0, 0, 0);
