-- Migration: Universal Calculation Pipeline Schema
-- Description: Adds tables and columns for dynamic incentive calculation

-- 1. Update Machines to support dynamic input configuration
-- Allows defining what fields to show (e.g. ["cable_od", "compound_grade"])
ALTER TABLE machines 
ADD COLUMN IF NOT EXISTS input_config_json JSON DEFAULT NULL;

-- 2. Update Scheme Variants to store full calculation configuration
-- Moves configuration from implicit/hardcoded to explicit

ALTER TABLE scheme_variants 
ADD COLUMN IF NOT EXISTS rate_unit ENUM(
    'per_100_meter', 'Rs_per_100mtr', 
    'per_meter', 'Rs_per_mtr', 
    'per_kg', 'Rs_per_kg',
    'per_100_kg', 'Rs_per_100kg',
    'per_drum', 'Rs_per_drum', 
    'per_batch', 'Rs_per_batch', 
    'per_piece', 'Rs_per_pc', 
    'per_hour', 'Rs_per_hour', 
    'fixed_amount'
) DEFAULT 'per_100_meter';

-- Baseline Quantity (pay only above this amount)
ALTER TABLE scheme_variants 
ADD COLUMN IF NOT EXISTS baseline_qty DECIMAL(10,2) DEFAULT 0.00;

-- Rounding Rules (e.g. Floor to nearest 100)
ALTER TABLE scheme_variants 
ADD COLUMN IF NOT EXISTS rounding_step DECIMAL(10,2) DEFAULT 0.00;

ALTER TABLE scheme_variants 
ADD COLUMN IF NOT EXISTS rounding_method ENUM('FLOOR', 'CEIL', 'NONE') DEFAULT 'FLOOR';

-- 3. Create Scheme Add-ons Table
-- Stores "Extra" incentives like Changeovers, Cleaning, etc.
CREATE TABLE IF NOT EXISTS scheme_addons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    scheme_id INT NOT NULL,
    addon_name VARCHAR(255) NOT NULL,
    addon_type ENUM('PER_COUNT', 'PER_HOUR', 'FIXED_PER_SHIFT', 'PER_WORKER') DEFAULT 'PER_COUNT',
    rate_value DECIMAL(10,4) NOT NULL,
    rate_unit VARCHAR(50) DEFAULT NULL, -- Display unit e.g. "Rs"
    applicable_to_role ENUM('ALL', 'OPERATOR_ONLY', 'HELPER_ONLY') DEFAULT 'ALL',
    conditions_json JSON DEFAULT NULL, -- e.g. { "min_hours": 5, "max_limit": 2 }
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (scheme_id) REFERENCES incentive_schemes(id) ON DELETE CASCADE
);

-- 4. Create Machine Columns Configuration Table (Optional but good for strict validation)
CREATE TABLE IF NOT EXISTS machine_column_configs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT NOT NULL,
    column_key VARCHAR(100) NOT NULL, -- e.g. "cable_od"
    display_name VARCHAR(100) NOT NULL, -- e.g. "Cable OD (mm)"
    data_type ENUM('NUMBER', 'TEXT', 'SELECT', 'BOOLEAN') DEFAULT 'NUMBER',
    is_required BOOLEAN DEFAULT FALSE,
    validation_json JSON DEFAULT NULL, -- e.g. { "min": 0, "max": 1000 }
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE,
    UNIQUE KEY unique_machine_col (machine_id, column_key)
);
