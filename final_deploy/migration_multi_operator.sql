
-- Create production_entry_employees table
CREATE TABLE IF NOT EXISTS `production_entry_employees` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `production_entry_id` int(11) NOT NULL,
  `employee_id` int(11) NOT NULL,
  `is_primary` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `production_entry_id` (`production_entry_id`),
  KEY `employee_id` (`employee_id`),
  CONSTRAINT `prod_entry_emp_fk1` FOREIGN KEY (`production_entry_id`) REFERENCES `production_entries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `prod_entry_emp_fk2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
