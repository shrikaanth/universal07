-- Migration: Create OC Stages table
-- Run this in your MySQL database

CREATE TABLE IF NOT EXISTS oc_stages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default stages
INSERT INTO oc_stages (name, display_order) VALUES
('OC Stage', 1),
('Conductor Stage', 2),
('Insulation Stage', 3),
('Laid up Stage', 4),
('Outer Sheath', 5);

-- Add index for active filter
CREATE INDEX idx_oc_stages_active ON oc_stages(is_active);
