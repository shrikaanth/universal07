-- Migration 002: Add addons_data to production_entries
ALTER TABLE production_entries
ADD COLUMN IF NOT EXISTS addons_data JSON DEFAULT NULL,
ADD COLUMN IF NOT EXISTS input_data_snapshot JSON DEFAULT NULL; 
-- input_data_snapshot can store the raw dynamic inputs (OD, etc) for audit.
