-- Migration: OC Stages
-- Description: Adds table for managing Operational Code (OC) Stages

CREATE TABLE IF NOT EXISTS oc_stages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Optional: Seed default stages if table is empty
INSERT INTO oc_stages (name, description, display_order)
SELECT 'Stage 1', 'Initial Setup', 1
WHERE NOT EXISTS (SELECT 1 FROM oc_stages);

INSERT INTO oc_stages (name, description, display_order)
SELECT 'Stage 2', 'Processing', 2
WHERE NOT EXISTS (SELECT 1 FROM oc_stages);
