-- Add category_id to incentive_schemes
ALTER TABLE incentive_schemes 
ADD COLUMN category_id INT DEFAULT NULL AFTER machine_id,
ADD CONSTRAINT fk_scheme_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;

-- Make machine_id nullable to allow category-only schemes
ALTER TABLE incentive_schemes 
MODIFY COLUMN machine_id INT DEFAULT NULL;
