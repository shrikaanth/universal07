-- Add photo_url column if not exists
SET @dbname = DATABASE();
SET @tablename = "employees";
SET @columnname = "photo_url";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      (table_name = @tablename)
      AND (table_schema = @dbname)
      AND (column_name = @columnname)
  ) > 0,
  "SELECT 1",
  "ALTER TABLE employees ADD COLUMN photo_url VARCHAR(255) NULL"
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- Update employee_type ENUM
ALTER TABLE employees MODIFY COLUMN employee_type ENUM('staff', 'operator', 'supervisor', 'admin') DEFAULT 'operator';
