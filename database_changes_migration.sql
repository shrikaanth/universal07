-- ============================================
-- DATABASE CHANGES MIGRATION
-- Run this on your existing database
-- ============================================

-- 1. Create machine_categories junction table (for multi-category support)
CREATE TABLE IF NOT EXISTS machine_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT NOT NULL,
    category_id INT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    UNIQUE KEY unique_machine_category (machine_id, category_id)
);

-- Migrate existing category data to junction table
INSERT IGNORE INTO machine_categories (machine_id, category_id, is_primary)
SELECT id, category_id, TRUE 
FROM machines 
WHERE category_id IS NOT NULL;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_machine_categories_machine ON machine_categories(machine_id);
CREATE INDEX IF NOT EXISTS idx_machine_categories_category ON machine_categories(category_id);

-- 2. Create OC Stages table
CREATE TABLE IF NOT EXISTS oc_stages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default OC stages
INSERT IGNORE INTO oc_stages (name, display_order) VALUES
('OC Stage', 1),
('Conductor Stage', 2),
('Insulation Stage', 3),
('Laid up Stage', 4),
('Outer Sheath', 5);

-- Add index for active filter
CREATE INDEX IF NOT EXISTS idx_oc_stages_active ON oc_stages(is_active);

-- ============================================
-- VERIFY: Run these queries to check
-- ============================================
-- SELECT * FROM machine_categories;
-- SELECT * FROM oc_stages;
