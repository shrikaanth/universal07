-- Fix Machine 50 (Compounding Plant) to show dynamic inputs
-- This configures it to ask for 'cable_diameter' and 'compound_grade'
UPDATE machines 
SET input_config_json = '{"fields": ["cable_diameter", "compound_grade"]}'
WHERE id = 50;

-- Fix Slabs for Variant 56 (Scheme 62) associated with Machine 50
-- Currently starts at 7500. Setting to 0 to ensure ANY production gets incentive during test.
UPDATE scheme_slabs 
SET from_qty = 0.00, to_qty = 8000.00
WHERE id = 145;

-- Update Variant 56 to act as a proper test variant
UPDATE scheme_variants
SET variant_name = 'Standard Output'
WHERE id = 56;
