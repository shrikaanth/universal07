-- ================================================================
-- Migration: Add machine_categories junction table
-- Purpose: Enable many-to-many relationship between machines and categories
-- Run this migration on your database before using the new features
-- ================================================================

-- Create junction table for machine-category many-to-many relationship
CREATE TABLE IF NOT EXISTS machine_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT NOT NULL,
    category_id INT NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    UNIQUE KEY unique_machine_category (machine_id, category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Migrate existing category assignments from machines table to junction table
INSERT INTO machine_categories (machine_id, category_id, is_primary)
SELECT id, category_id, TRUE
FROM machines
WHERE category_id IS NOT NULL
ON DUPLICATE KEY UPDATE is_primary = TRUE;

-- Create index for better query performance
CREATE INDEX idx_machine_categories_machine ON machine_categories(machine_id);
CREATE INDEX idx_machine_categories_category ON machine_categories(category_id);

-- Note: The old category_id column in machines table is kept for backward compatibility
-- It can be removed in a future migration once the new system is verified working
