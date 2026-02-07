-- Add test add-ons for Scheme 62 (Machine 50)
-- 1. Cleaning: Fixed 50 per count
INSERT INTO scheme_addons 
(scheme_id, addon_name, addon_type, rate_value, rate_unit, is_active)
VALUES 
(62, 'Cleaning', 'PER_COUNT', 50.00, 'per_shift', true);

-- 2. Waste Recovery: 10 per kg
INSERT INTO scheme_addons 
(scheme_id, addon_name, addon_type, rate_value, rate_unit, is_active)
VALUES 
(62, 'Waste Recovery', 'PER_COUNT', 10.00, 'per_kg', true);
