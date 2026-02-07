-- Full Database Export for universal_cables_incentive
-- Generated at: 2026-01-15T11:22:31.034Z

SET FOREIGN_KEY_CHECKS=0;
SET SQL_MODE="NO_AUTO_VALUE_ON_ZERO";

-- Table structure for table `approval_matrix`
DROP TABLE IF EXISTS `approval_matrix`;
CREATE TABLE `approval_matrix` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `section_id` int(11) NOT NULL,
  `approval_level` int(11) NOT NULL,
  `approver_user_id` int(11) NOT NULL,
  `approver_type` varchar(50) DEFAULT NULL,
  `is_primary` tinyint(1) DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `section_id` (`section_id`),
  KEY `approver_user_id` (`approver_user_id`),
  CONSTRAINT `approval_matrix_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE,
  CONSTRAINT `approval_matrix_ibfk_2` FOREIGN KEY (`approver_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `approval_matrix`
INSERT INTO `approval_matrix` VALUES 
(1, 1, 1, 3, 'A', 1),
(2, 1, 2, 4, 'A', 1),
(3, 1, 3, 2, 'A', 1);

-- Table structure for table `approvals`
DROP TABLE IF EXISTS `approvals`;
CREATE TABLE `approvals` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `production_entry_id` int(11) NOT NULL,
  `approval_level` int(11) NOT NULL,
  `approver_user_id` int(11) NOT NULL,
  `action` enum('approved','rejected','modified') NOT NULL,
  `original_quantity` decimal(10,2) DEFAULT NULL,
  `modified_quantity` decimal(10,2) DEFAULT NULL,
  `comments` text DEFAULT NULL,
  `approved_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `original_incentive` decimal(10,2) DEFAULT NULL,
  `recalculated_incentive` decimal(10,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `production_entry_id` (`production_entry_id`),
  KEY `approver_user_id` (`approver_user_id`),
  CONSTRAINT `approvals_ibfk_1` FOREIGN KEY (`production_entry_id`) REFERENCES `production_entries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `approvals_ibfk_2` FOREIGN KEY (`approver_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `approvals`
INSERT INTO `approvals` VALUES 
(1, 7, 1, 1, 'rejected', NULL, NULL, 'fvfvf', '2026-01-15 11:37:14.000', NULL, NULL),
(2, 2, 1, 1, 'rejected', NULL, NULL, 'sd', '2026-01-15 11:41:29.000', NULL, NULL),
(3, 1, 1, 1, 'rejected', NULL, NULL, 'NA', '2026-01-15 12:22:24.000', NULL, NULL),
(4, 12, 1, 1, 'approved', '7890.00', '7890.00', NULL, '2026-01-15 16:12:52.000', '355.05', '355.05');

-- Table structure for table `categories`
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `categories`
INSERT INTO `categories` VALUES 
(1, 'Inner Sheath', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(2, 'Outer Sheath', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(3, 'Insulation', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(4, 'Bedding', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(5, 'Armoring', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(6, 'General', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000');

-- Table structure for table `departments`
DROP TABLE IF EXISTS `departments`;
CREATE TABLE `departments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `division_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_dept` (`division_id`,`code`),
  CONSTRAINT `departments_ibfk_1` FOREIGN KEY (`division_id`) REFERENCES `divisions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `departments`
INSERT INTO `departments` VALUES 
(1, 1, 'Compound Plant', 'COMPOUND P', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(2, 1, 'Old Plant', 'OLD PLANT', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(3, 1, 'CC Plant', 'CC PLANT', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(4, 1, 'MVC', 'MVC', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(5, 1, 'RUBBER Plant', 'RUBBER PLA', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000');

-- Table structure for table `divisions`
DROP TABLE IF EXISTS `divisions`;
CREATE TABLE `divisions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `divisions`
INSERT INTO `divisions` VALUES 
(1, 'Cables', 'CABLE', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(2, 'Capacitor', 'CAPACITOR', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000');

-- Table structure for table `employees`
DROP TABLE IF EXISTS `employees`;
CREATE TABLE `employees` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `employee_code` varchar(50) NOT NULL,
  `full_name` varchar(200) NOT NULL,
  `first_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `designation` varchar(100) DEFAULT NULL,
  `department_id` int(11) DEFAULT NULL,
  `section_id` int(11) DEFAULT NULL,
  `reporting_manager_id` int(11) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `employee_type` enum('staff','operator') DEFAULT 'operator',
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `employee_code` (`employee_code`),
  KEY `department_id` (`department_id`),
  KEY `section_id` (`section_id`),
  KEY `reporting_manager_id` (`reporting_manager_id`),
  CONSTRAINT `employees_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `employees_ibfk_2` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE SET NULL,
  CONSTRAINT `employees_ibfk_3` FOREIGN KEY (`reporting_manager_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=54 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `employees`
INSERT INTO `employees` VALUES 
(1, 'EMP001_MRMAHE', 'Mr. Mahesh Singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(2, 'EMP002_MRPIJU', 'Mr. Pijus Mandal', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(3, 'EMP003_MRMANO', 'Mr. Manoj Shukla', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(4, 'EMP004_MRMANO', 'Mr. Manoj Agarwal', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(5, 'EMP005_MRSKTI', 'Mr. S.k. Tiwari', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(6, 'EMP006_MRSANT', 'Mr. Santosh Singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(7, 'EMP007_MRPANK', 'Mr. Pankaj Tiwari', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(8, 'EMP008_MRSKGU', 'Mr. S.k. Gupta', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(9, 'EMP009_MRHPSH', 'Mr. H.P. Shukla', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(10, 'EMP010_MRDEVA', 'Mr. Devajyoti', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(11, 'EMP011_MRSPSH', 'Mr.S.P. Shukla', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(12, 'EMP012_MRRRTI', 'Mr. R.R. Tiwari', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(13, 'EMP013_MRSHAI', 'Mr. Shailendra Soni', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(14, 'EMP014_MRMANO', 'Mr. Manoj Chauhan', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(15, 'EMP015_MRRAJE', 'Mr Rajesh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(16, 'EMP016_MRDUSH', 'Mr.Dushyant', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(17, 'EMP017_MRAKHI', 'Mr Akhil', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(18, 'EMP018_MRMUKU', 'Mr. Mukul Garg', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(19, 'EMP019_MRRAMJ', 'Mr. Ramji', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(20, 'EMP020_MRPRAM', 'Mr Pramod Dubey', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(21, 'EMP021_MRSHAM', 'Mr Shamlal yadav', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(22, 'EMP023_MRANAN', 'Mr Anand Tiwari', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(23, 'EMP024_MRSATI', 'Mr. Satish', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(24, 'EMP025_MRSARA', 'Mr Sarad', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(25, 'EMP026_MRJBSI', 'Mr J.B. singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(26, 'EMP027_MRLALS', 'Mr. LAL Sandeep', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(27, 'EMP028_MRANAN', 'Mr. Anant', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(28, 'EMP029_MRSUBH', 'Mr. Subham', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(29, 'EMP030_MRPART', 'Mr Parth', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(30, 'EMP031_MROMPR', 'Mr Om prakash', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(31, 'EMP032_MRDEEP', 'Mr. Deepak', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(32, 'EMP033_MRSATY', 'Mr. Satyam', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(33, 'EMP034_MRAJAY', 'Mr. Ajay', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(34, 'EMP035_MRSHAI', 'Mr. Shailendra', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(35, 'EMP036_MRSASH', 'Mr Sashank', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(36, 'EMP037_MRVIKA', 'Mr. Vikas', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(37, 'EMP038_MRSACH', 'Mr Sachin Singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(38, 'EMP039_MRPRAV', 'Mr. Praval', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(39, 'EMP040_MRNIHA', 'Mr. Nihal', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(40, 'EMP041_MRPARA', 'Mr. Parashnath', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(41, 'EMP042_MRPAVA', 'Mr Pavan Soni', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(42, 'EMP043_MRRAHU', 'Mr Rahul Singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(43, 'EMP044_MRPRAD', 'Mr. Pradeep', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(44, 'EMP045_MRSANJ', 'Mr. Sanjay Pandey', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(45, 'EMP046_MRVIVE', 'Mr. Vivek', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(46, 'EMP047_MRASHI', 'Mr. Ashish', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(47, 'EMP048_MRANKI', 'Mr. Ankit', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(48, 'EMP049_MRVINA', 'Mr. Vinay Azad', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(49, 'EMP051_MRARUN', 'Mr.Arun', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(50, 'EMP052_MRKULD', 'Mr. Kuldeep', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(51, 'EMP053_MRAFJA', 'Mr. Afjal', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(52, 'EMP054_MRKART', 'Mr. Kartik', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000'),
(53, 'EMP055_MRDILI', 'Mr. Dilip', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12.000', '2026-01-14 23:11:12.000');

-- Table structure for table `incentive_calculations`
DROP TABLE IF EXISTS `incentive_calculations`;
CREATE TABLE `incentive_calculations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `production_entry_id` int(11) NOT NULL,
  `scheme_id` int(11) DEFAULT NULL,
  `variant_id` int(11) DEFAULT NULL,
  `calculated_amount` decimal(10,2) DEFAULT 0.00,
  `calculation_details` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`calculation_details`)),
  `status` varchar(20) DEFAULT 'PENDING',
  `calculated_incentive_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `breakdown_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Includes matched slabs, unit conversions, bonus details' CHECK (json_valid(`breakdown_json`)),
  `calculated_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `production_entry_id` (`production_entry_id`),
  KEY `scheme_id` (`scheme_id`),
  KEY `variant_id` (`variant_id`),
  CONSTRAINT `incentive_calculations_ibfk_1` FOREIGN KEY (`production_entry_id`) REFERENCES `production_entries` (`id`) ON DELETE CASCADE,
  CONSTRAINT `incentive_calculations_ibfk_2` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE SET NULL,
  CONSTRAINT `incentive_calculations_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `incentive_calculations`
INSERT INTO `incentive_calculations` VALUES 
(1, 1, NULL, NULL, '2700.54', '{\"scheme_id\":5,\"variant_id\":5,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":60012,\"slabs_applied\":[{\"slab_id\":15,\"qty_used\":60012,\"rate\":\"4.5000\",\"unit\":\"Rs_per_100mtr\",\"amount\":2700.54}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":60000,\"formula\":\"FLOOR(60012 / 100) × 100 = 60000 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 11:54:28.000'),
(2, 2, NULL, NULL, '210.00', '{\"scheme_id\":6,\"variant_id\":6,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":7000,\"slabs_applied\":[{\"slab_id\":17,\"qty_used\":7000,\"rate\":\"3.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":210}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":7000,\"formula\":\"FLOOR(7000 / 100) × 100 = 7000 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 09:53:14.000'),
(3, 3, NULL, NULL, '210.00', '{\"scheme_id\":6,\"variant_id\":6,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":7000,\"slabs_applied\":[{\"slab_id\":17,\"qty_used\":7000,\"rate\":\"3.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":210}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":7000,\"formula\":\"FLOOR(7000 / 100) × 100 = 7000 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 09:54:05.000'),
(4, 4, NULL, NULL, '80.00', '{\"scheme_id\":43,\"variant_id\":43,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":3500,\"slabs_applied\":[{\"slab_id\":128,\"qty_used\":3500,\"rate\":\"10.0000\",\"unit\":\"Rs_per_hour\",\"amount\":80}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":3500,\"formula\":\"FLOOR(3500 / 100) × 100 = 3500 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 10:15:53.000'),
(5, 5, NULL, NULL, '80.00', '{\"scheme_id\":43,\"variant_id\":43,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":4678,\"slabs_applied\":[{\"slab_id\":128,\"qty_used\":4678,\"rate\":\"10.0000\",\"unit\":\"Rs_per_hour\",\"amount\":80}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":4600,\"formula\":\"FLOOR(4678 / 100) × 100 = 4600 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 10:18:56.000'),
(6, 6, NULL, NULL, '80.00', '{\"scheme_id\":5,\"variant_id\":5,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":5000,\"slabs_applied\":[{\"slab_id\":127,\"qty_used\":5000,\"rate\":\"10.0000\",\"unit\":\"Rs_per_hour\",\"amount\":80}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":5000,\"formula\":\"FLOOR(5000 / 100) × 100 = 5000 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 10:56:40.000'),
(7, 7, NULL, NULL, '80.00', '{\"scheme_id\":43,\"variant_id\":43,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":4789,\"slabs_applied\":[{\"slab_id\":128,\"qty_used\":4789,\"rate\":\"10.0000\",\"unit\":\"Rs_per_hour\",\"amount\":80}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":4700,\"formula\":\"FLOOR(4789 / 100) × 100 = 4700 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 11:10:50.000'),
(8, 8, NULL, NULL, '9450.00', '{\"scheme_id\":44,\"variant_id\":44,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"TIME_ADJUSTED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":10500,\"slabs_applied\":[{\"slab_id\":129,\"qty_used\":10500,\"rate\":\"90.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":9450}],\"calculation_method\":\"TIME_ADJUSTED\",\"adjusted_qty\":10500,\"formula\":\"(10500 × 8) / 8 = 10500.00 adjusted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 11:15:07.000'),
(9, 9, NULL, NULL, '9000.00', '{\"scheme_id\":44,\"variant_id\":44,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"TIME_ADJUSTED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":10000,\"slabs_applied\":[{\"slab_id\":129,\"qty_used\":10000,\"rate\":\"90.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":9000}],\"calculation_method\":\"TIME_ADJUSTED\",\"adjusted_qty\":10000,\"formula\":\"(10000 × 8) / 8 = 10000.00 adjusted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 11:56:29.000'),
(10, 10, NULL, NULL, '117.80', '{\"scheme_id\":5,\"variant_id\":5,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":5890,\"slabs_applied\":[{\"slab_id\":13,\"qty_used\":5890,\"rate\":\"2.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":117.8}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":5800,\"formula\":\"FLOOR(5890 / 100) × 100 = 5800 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 12:15:50.000'),
(11, 11, NULL, NULL, '119.60', '{\"scheme_id\":5,\"variant_id\":5,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":5980,\"slabs_applied\":[{\"slab_id\":13,\"qty_used\":5980,\"rate\":\"2.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":119.6}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":5900,\"formula\":\"FLOOR(5980 / 100) × 100 = 5900 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 12:19:41.000'),
(12, 12, NULL, NULL, '355.05', '{\"scheme_id\":5,\"variant_id\":5,\"mode\":\"FLAT_ON_TOTAL\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":7890,\"slabs_applied\":[{\"slab_id\":15,\"qty_used\":7890,\"rate\":\"4.5000\",\"unit\":\"Rs_per_100mtr\",\"amount\":355.05}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":7800,\"formula\":\"FLOOR(7890 / 100) × 100 = 7800 counted meters\",\"bonuses\":[],\"total_bonus\":0}', 'PENDING', '0.00', NULL, '2026-01-15 16:12:07.000');

-- Table structure for table `incentive_schemes`
DROP TABLE IF EXISTS `incentive_schemes`;
CREATE TABLE `incentive_schemes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) NOT NULL,
  `scheme_name` varchar(200) NOT NULL,
  `calculation_mode` enum('FLAT_ON_TOTAL','INCREMENTAL_TIERS','ABOVE_THRESHOLD_ONLY') DEFAULT 'FLAT_ON_TOTAL',
  `incentive_type` enum('METER_BASED','TIME_ADJUSTED','HOURLY_ONLY') DEFAULT 'METER_BASED',
  `standard_shift_hours` decimal(4,2) DEFAULT 8.00,
  `effective_from` date DEFAULT NULL,
  `effective_to` date DEFAULT NULL,
  `source_ref` varchar(255) DEFAULT NULL COMMENT 'Original Excel sheet name/row',
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  CONSTRAINT `incentive_schemes_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `incentive_schemes`
INSERT INTO `incentive_schemes` VALUES 
(1, 1, 'Scheme for Dcomp-72', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(2, 2, 'Scheme for 150mm/175mm sheathing machine extruder', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(3, 3, 'Scheme for 3 (1/2) \'\' Extruder', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(4, 4, 'Scheme for SIO-PLAS 1', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(5, 5, 'Scheme for 100  EXT.', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(6, 6, 'Scheme for 120 EXT.', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(7, 7, 'Scheme for 80 EXT.', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(8, 8, 'Scheme for 2.5\" EXT.', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(9, 9, 'Scheme for 24 B ARM -1', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(10, 10, 'Scheme for 24 B ARM -2', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(11, 11, 'Scheme for ARM -6', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(12, 12, 'Scheme for ARM -7', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(13, 13, 'Scheme for ARM -8', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(14, 14, 'Scheme for BUNCHER', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(15, 15, 'Scheme for NEW BUNCHER', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(16, 16, 'Scheme for 7 B', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(17, 17, 'Scheme for 19 B', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(18, 18, 'Scheme for Drum twister 1st & 4th', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(19, 19, 'Scheme for Drum twister 3rd', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(20, 20, 'Scheme for CCV line 1', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(21, 21, 'Scheme for CCV line 3', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(22, 22, 'Scheme for CCV line 4', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(23, 23, 'Scheme for SIO-PAS -2', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(24, 24, 'Scheme for CCV-2', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(25, 25, 'Scheme for 2 1/2\'\' cv machine', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(26, 26, 'Scheme for 20\'\' core R/W machine', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(27, 27, 'Scheme for 80mm machine (off set type printing machine)', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(28, 28, 'Scheme for 24 three head/ 24h braiding/24 V braiding machine', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(29, 29, 'Scheme for wardwelll braiding m/c (16-I,16-II,24-I,24-II &winders)', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(30, 30, 'Scheme for A-17(I), A-17(II),A(III), henrich single wire intermidiate copper wire drawing m/c', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(31, 31, 'Scheme for Vulcanisation chamber', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(32, 32, 'Scheme for Rubber cable rewinding m/c (54\'\'-I/54\'\'-II/78\'\'?S102\'\'/130\'\'R/W)', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(33, 33, 'Scheme for 36 H braiding M/C', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(34, 34, 'Scheme for Tapping M/C of rubber cables (PLCV WAY)', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(35, 35, 'Scheme for PLCV line machine', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(36, 36, 'Scheme for 4 (1/2)\'\'/ 6\'\'rubber extruder', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(37, 37, 'Scheme for 120 mm cv line', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(38, 38, 'Scheme for 6 bob m/c (rubber)', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(39, 39, 'Scheme for 30 BOBIN II', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(40, 40, 'Scheme for 30 BOBIN III', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(41, 41, 'Scheme for 36\'\' laying', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(42, 42, 'Scheme for Jet printing machine at rewinding machine (78\'\' & 102\'\')', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(43, 43, 'test', 'FLAT_ON_TOTAL', 'METER_BASED', '8.00', NULL, NULL, NULL, 1, '2026-01-15 10:14:38.000', '2026-01-15 10:14:38.000'),
(44, 44, 'Innere testing ', 'FLAT_ON_TOTAL', 'TIME_ADJUSTED', '8.00', NULL, NULL, NULL, 1, '2026-01-15 11:13:13.000', '2026-01-15 11:13:13.000');

-- Table structure for table `machine_bonus_rules`
DROP TABLE IF EXISTS `machine_bonus_rules`;
CREATE TABLE `machine_bonus_rules` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) NOT NULL,
  `bonus_type` varchar(100) NOT NULL COMMENT 'size_changeover, attendance, quality',
  `amount` decimal(10,2) NOT NULL,
  `unit` varchar(50) DEFAULT 'per_occurrence',
  `rule_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Conditions e.g., { "min_changeovers": 1 }' CHECK (json_valid(`rule_json`)),
  `is_active` tinyint(1) DEFAULT 1,
  `source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  CONSTRAINT `machine_bonus_rules_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- No data for table `machine_bonus_rules`

-- Table structure for table `machines`
DROP TABLE IF EXISTS `machines`;
CREATE TABLE `machines` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `section_id` int(11) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `subcategory_id` int(11) DEFAULT NULL,
  `name` varchar(200) NOT NULL,
  `code` varchar(50) DEFAULT NULL,
  `machine_code` varchar(50) DEFAULT NULL,
  `machine_type` varchar(100) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `size_changeover_applicable` tinyint(1) DEFAULT 0,
  `size_changeover_incentive` decimal(10,2) DEFAULT 0.00,
  `size_changeover_time_hours` decimal(5,2) DEFAULT 0.00,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `category_id` (`category_id`),
  KEY `subcategory_id` (`subcategory_id`),
  KEY `idx_machines_section` (`section_id`),
  CONSTRAINT `machines_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE,
  CONSTRAINT `machines_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `machines_ibfk_3` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `machines`
INSERT INTO `machines` VALUES 
(1, 1, NULL, NULL, 'Dcomp-72', 'M1768412208302_0', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(2, 2, 1, NULL, '150mm/175mm sheathing machine extruder', 'M1768412208309_1', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(3, 2, 3, NULL, '3 (1/2) \'\' Extruder', 'M1768412208363_2', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(4, 3, 3, NULL, 'SIO-PLAS 1', 'M1768412208372_3', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(5, 3, NULL, NULL, '100  EXT.', 'M1768412208386_4', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(6, 3, NULL, NULL, '120 EXT.', 'M1768412208388_5', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(7, 3, NULL, NULL, '80 EXT.', 'M1768412208389_6', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(8, 3, NULL, NULL, '2.5\" EXT.', 'M1768412208391_7', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(9, 3, NULL, NULL, '24 B ARM -1', 'M1768412208392_8', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(10, 3, NULL, NULL, '24 B ARM -2', 'M1768412208393_9', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(11, 3, NULL, NULL, 'ARM -6', 'M1768412208394_10', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(12, 3, NULL, NULL, 'ARM -7', 'M1768412208395_11', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(13, 3, NULL, NULL, 'ARM -8', 'M1768412208396_12', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(14, 3, NULL, NULL, 'BUNCHER', 'M1768412208399_13', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(15, 3, NULL, NULL, 'NEW BUNCHER', 'M1768412208400_14', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(16, 3, NULL, NULL, '7 B', 'M1768412208401_15', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(17, 3, NULL, NULL, '19 B', 'M1768412208402_16', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(18, 2, NULL, NULL, 'Drum twister 1st & 4th', 'M1768412208404_17', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(19, 2, NULL, NULL, 'Drum twister 3rd', 'M1768412208405_18', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(20, 4, NULL, NULL, 'CCV line 1', 'M1768412208408_19', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(21, 4, NULL, NULL, 'CCV line 3', 'M1768412208409_20', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(22, 4, NULL, NULL, 'CCV line 4', 'M1768412208411_21', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(23, 5, 3, NULL, 'SIO-PAS -2', 'M1768412208412_22', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(24, 5, NULL, NULL, 'CCV-2', 'M1768412208419_23', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(25, 6, NULL, NULL, '2 1/2\'\' cv machine', 'M1768412208420_24', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(26, 6, NULL, NULL, '20\'\' core R/W machine', 'M1768412208421_25', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(27, 6, NULL, NULL, '80mm machine (off set type printing machine)', 'M1768412208423_26', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(28, 6, NULL, NULL, '24 three head/ 24h braiding/24 V braiding machine', 'M1768412208424_27', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(29, 6, NULL, NULL, 'wardwelll braiding m/c (16-I,16-II,24-I,24-II &winders)', 'M1768412208428_28', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(30, 6, NULL, NULL, 'A-17(I), A-17(II),A(III), henrich single wire intermidiate copper wire drawing m/c', 'M1768412208430_29', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(31, 6, NULL, NULL, 'Vulcanisation chamber', 'M1768412208431_30', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(32, 6, 3, NULL, 'Rubber cable rewinding m/c (54\'\'-I/54\'\'-II/78\'\'?S102\'\'/130\'\'R/W)', 'M1768412208433_31', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(33, 6, NULL, NULL, '36 H braiding M/C', 'M1768412208435_32', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(34, 6, NULL, NULL, 'Tapping M/C of rubber cables (PLCV WAY)', 'M1768412208436_33', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(35, 6, 3, NULL, 'PLCV line machine', 'M1768412208437_34', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(36, 6, NULL, NULL, '4 (1/2)\'\'/ 6\'\'rubber extruder', 'M1768412208440_35', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(37, 6, 3, NULL, '120 mm cv line', 'M1768412208441_36', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(38, 6, NULL, NULL, '6 bob m/c (rubber)', 'M1768412208443_37', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(39, 6, NULL, NULL, '30 BOBIN II', 'M1768412208444_38', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(40, 6, NULL, NULL, '30 BOBIN III', 'M1768412208445_39', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(41, 6, NULL, NULL, '36\'\' laying', 'M1768412208447_40', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(42, 6, NULL, NULL, 'Jet printing machine at rewinding machine (78\'\' & 102\'\')', 'M1768412208448_41', NULL, NULL, 1, 1, '15.00', '0.00', NULL, '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(43, 3, 4, NULL, 'TESTINGG', '9090', NULL, 'TESTING', 1, 0, '0.00', '0.00', NULL, '2026-01-15 10:12:45.000', '2026-01-15 10:12:45.000'),
(44, 3, 5, NULL, 'test11', '11', NULL, '11', 1, 0, '0.00', '0.00', NULL, '2026-01-15 11:12:49.000', '2026-01-15 11:12:49.000');

-- Table structure for table `production_entries`
DROP TABLE IF EXISTS `production_entries`;
CREATE TABLE `production_entries` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `oc_number` varchar(50) DEFAULT NULL,
  `date` date NOT NULL,
  `shift` varchar(10) NOT NULL,
  `machine_id` int(11) NOT NULL,
  `employee_id` int(11) DEFAULT NULL,
  `variant_id` int(11) DEFAULT NULL COMMENT 'The specific scheme variant applied',
  `qty` decimal(10,2) NOT NULL DEFAULT 0.00,
  `qty_unit` varchar(50) DEFAULT 'meters',
  `hours_run` decimal(5,2) DEFAULT NULL,
  `workers_count` int(11) DEFAULT 1,
  `size_changeovers` int(11) DEFAULT 0,
  `cable_diameter` decimal(10,2) DEFAULT NULL,
  `faults_repaired` int(11) DEFAULT 0,
  `remarks` text DEFAULT NULL,
  `status` varchar(20) DEFAULT 'draft',
  `current_approval_level` int(11) DEFAULT 1,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `created_by` int(11) DEFAULT NULL COMMENT 'User ID who entered data',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  KEY `employee_id` (`employee_id`),
  KEY `variant_id` (`variant_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_entries_date` (`date`),
  KEY `idx_entries_status` (`status`),
  CONSTRAINT `production_entries_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  CONSTRAINT `production_entries_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  CONSTRAINT `production_entries_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE SET NULL,
  CONSTRAINT `production_entries_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `production_entries`
INSERT INTO `production_entries` VALUES 
(1, NULL, '2026-01-10 00:00:00.000', 'A', 5, 1, 5, '60012.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'rejected', 1, '2026-01-14 23:25:17.000', 1, '2026-01-14 23:19:42.000', '2026-01-15 12:22:24.000'),
(2, NULL, '2026-01-15 00:00:00.000', 'A', 6, NULL, 6, '7000.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'rejected', 1, '2026-01-15 09:53:14.000', 1, '2026-01-15 09:53:14.000', '2026-01-15 11:41:29.000'),
(3, NULL, '2026-01-15 00:00:00.000', 'A', 6, NULL, 6, '7000.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'PENDING', 1, '2026-01-15 09:54:05.000', 3, '2026-01-15 09:54:05.000', '2026-01-15 09:54:05.000'),
(4, NULL, '2026-01-15 00:00:00.000', 'A', 43, NULL, 43, '3500.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'PENDING', 1, '2026-01-15 10:15:53.000', 1, '2026-01-15 10:15:53.000', '2026-01-15 10:15:53.000'),
(5, NULL, '2026-01-15 00:00:00.000', 'A', 43, NULL, 43, '4705.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'level1_approved', 2, '2026-01-15 10:18:56.000', 3, '2026-01-15 10:18:56.000', '2026-01-15 12:22:09.000'),
(6, NULL, '2026-01-15 00:00:00.000', 'A', 5, 1, 5, '5000.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'level1_approved', 2, '2026-01-15 10:56:40.000', 1, '2026-01-15 10:56:40.000', '2026-01-15 11:40:50.000'),
(7, NULL, '2026-01-15 00:00:00.000', 'A', 43, 1, 43, '4789.00', 'meters', '8.00', 1, 0, NULL, 10, NULL, 'rejected', 1, '2026-01-15 11:10:50.000', 3, '2026-01-15 11:10:50.000', '2026-01-15 11:37:14.000'),
(8, NULL, '2026-01-15 00:00:00.000', 'A', 44, 1, 44, '10500.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'level1_approved', 2, '2026-01-15 11:15:07.000', 1, '2026-01-15 11:15:07.000', '2026-01-15 11:39:26.000'),
(9, NULL, '2026-01-15 00:00:00.000', 'A', 44, 1, 44, '10000.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'level1_approved', 2, '2026-01-15 11:56:28.000', 1, '2026-01-15 11:56:28.000', '2026-01-15 15:58:38.000'),
(10, 'OCTETST', '2026-01-15 00:00:00.000', 'A', 5, 1, 5, '5890.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'level1_approved', 2, '2026-01-15 12:15:50.000', 1, '2026-01-15 12:15:50.000', '2026-01-15 12:15:59.000'),
(11, NULL, '2026-01-15 00:00:00.000', 'A', 5, 1, 5, '5980.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'level1_approved', 2, '2026-01-15 12:19:41.000', 1, '2026-01-15 12:19:41.000', '2026-01-15 12:21:59.000'),
(12, 'OCTEST', '2026-01-15 00:00:00.000', 'A', 5, 1, 5, '7890.00', 'meters', '8.00', 1, 0, NULL, 0, NULL, 'level1_approved', 2, '2026-01-15 16:12:07.000', 1, '2026-01-15 16:12:07.000', '2026-01-15 16:12:52.000');

-- Table structure for table `roles`
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`permissions`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `roles`
INSERT INTO `roles` VALUES 
(1, 'admin', 'Administrator', 'Full system access', NULL, '2026-01-14 23:05:31.000', '2026-01-14 23:05:31.000'),
(2, 'operator', 'Operator', 'Can submit production data', NULL, '2026-01-14 23:05:31.000', '2026-01-14 23:05:31.000'),
(3, 'shift_incharge', 'Shift Incharge', 'Level 1 approver', NULL, '2026-01-14 23:05:31.000', '2026-01-14 23:05:31.000'),
(4, 'site_approver', 'Site Approver / HOD', 'Level 2 approver', NULL, '2026-01-14 23:05:31.000', '2026-01-14 23:05:31.000'),
(5, 'hr', 'HR / Functional Head', 'Level 3 approver', NULL, '2026-01-14 23:05:31.000', '2026-01-14 23:05:31.000'),
(6, 'viewer', 'Viewer', 'Read-only access', NULL, '2026-01-14 23:05:31.000', '2026-01-14 23:05:31.000');

-- Table structure for table `scheme_slabs`
DROP TABLE IF EXISTS `scheme_slabs`;
CREATE TABLE `scheme_slabs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `variant_id` int(11) NOT NULL,
  `slab_order` int(11) DEFAULT 1,
  `from_qty` decimal(10,2) NOT NULL,
  `to_qty` decimal(10,2) DEFAULT NULL COMMENT 'NULL means AND ABOVE',
  `rate_value` decimal(10,4) NOT NULL,
  `rate_unit` varchar(50) NOT NULL COMMENT 'Rs_per_100mtr, Rs_per_mtr, Rs_per_hour, fixed_amount',
  `calc_method` varchar(50) DEFAULT NULL COMMENT 'Override scheme mode if needed',
  `min_qualifier_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'e.g. { "min_hours": 4 }' CHECK (json_valid(`min_qualifier_json`)),
  `source_ref` varchar(255) DEFAULT NULL COMMENT 'Original text like "5600-6400 mtr @Rs.2.00"',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_slabs_variant` (`variant_id`),
  CONSTRAINT `scheme_slabs_ibfk_1` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=130 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `scheme_slabs`
INSERT INTO `scheme_slabs` VALUES 
(1, 1, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(2, 1, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(3, 1, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(4, 2, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(5, 2, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(6, 2, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(7, 3, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(8, 3, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(9, 3, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(10, 4, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(11, 4, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(12, 4, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(13, 5, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(14, 5, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(15, 5, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(16, 6, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(17, 6, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(18, 6, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(19, 7, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(20, 7, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(21, 7, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(22, 8, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(23, 8, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(24, 8, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(25, 9, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(26, 9, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(27, 9, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(28, 10, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(29, 10, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(30, 10, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(31, 11, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(32, 11, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(33, 11, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(34, 12, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(35, 12, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(36, 12, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(37, 13, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(38, 13, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(39, 13, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(40, 14, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(41, 14, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(42, 14, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(43, 15, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(44, 15, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(45, 15, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(46, 16, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(47, 16, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(48, 16, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(49, 17, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(50, 17, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(51, 17, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(52, 18, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(53, 18, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(54, 18, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(55, 19, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(56, 19, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(57, 19, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(58, 20, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(59, 20, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(60, 20, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(61, 21, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(62, 21, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(63, 21, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(64, 22, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(65, 22, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(66, 22, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(67, 23, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(68, 23, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(69, 23, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(70, 24, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(71, 24, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(72, 24, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(73, 25, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(74, 25, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(75, 25, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(76, 26, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(77, 26, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(78, 26, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(79, 27, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(80, 27, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(81, 27, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(82, 28, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(83, 28, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(84, 28, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(85, 29, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(86, 29, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(87, 29, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(88, 30, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(89, 30, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(90, 30, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(91, 31, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(92, 31, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(93, 31, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(94, 32, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(95, 32, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(96, 32, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(97, 33, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(98, 33, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(99, 33, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(100, 34, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(101, 34, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(102, 34, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(103, 35, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(104, 35, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(105, 35, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(106, 36, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(107, 36, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(108, 36, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(109, 37, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(110, 37, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(111, 37, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(112, 38, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(113, 38, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(114, 38, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(115, 39, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(116, 39, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(117, 39, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(118, 40, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(119, 40, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(120, 40, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(121, 41, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(122, 41, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(123, 41, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(124, 42, 1, '5600.00', '6400.00', '2.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(125, 42, 2, '6401.00', '7200.00', '3.0000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(126, 42, 3, '7201.00', NULL, '4.5000', 'Rs_per_100mtr', NULL, NULL, 'Seeded', '2026-01-14 23:06:48.000'),
(128, 43, 1, '1000.00', '5000.00', '10.0000', 'Rs_per_hour', NULL, NULL, NULL, '2026-01-15 10:15:13.000'),
(129, 44, 1, '10000.00', '14999.00', '90.0000', 'Rs_per_100mtr', NULL, NULL, NULL, '2026-01-15 11:14:06.000');

-- Table structure for table `scheme_variants`
DROP TABLE IF EXISTS `scheme_variants`;
CREATE TABLE `scheme_variants` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `scheme_id` int(11) NOT NULL,
  `variant_name` varchar(200) NOT NULL COMMENT 'e.g. "Dia 0-20mm" or "Armoured"',
  `param_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`param_json`)),
  `target_qty` decimal(10,2) DEFAULT NULL COMMENT 'Base production target if applicable',
  `target_unit` varchar(50) DEFAULT 'meters',
  `is_active` tinyint(1) DEFAULT 1,
  `source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_variants_scheme` (`scheme_id`),
  CONSTRAINT `scheme_variants_ibfk_1` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `scheme_variants`
INSERT INTO `scheme_variants` VALUES 
(1, 1, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(2, 2, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(3, 3, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(4, 4, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(5, 5, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(6, 6, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(7, 7, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(8, 8, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(9, 9, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(10, 10, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(11, 11, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(12, 12, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(13, 13, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(14, 14, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(15, 15, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(16, 16, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(17, 17, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(18, 18, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(19, 19, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(20, 20, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(21, 21, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(22, 22, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(23, 23, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(24, 24, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(25, 25, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(26, 26, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(27, 27, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(28, 28, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(29, 29, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(30, 30, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(31, 31, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(32, 32, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(33, 33, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(34, 34, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(35, 35, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(36, 36, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(37, 37, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(38, 38, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(39, 39, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(40, 40, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(41, 41, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(42, 42, 'Dia 0-25mm', '{\"min_dia\":0,\"max_dia\":25}', NULL, 'meters', 1, NULL, '2026-01-14 23:06:48.000'),
(43, 43, 'testess', '{\"min_dia\":10,\"max_dia\":20}', NULL, 'meters', 1, NULL, '2026-01-15 10:14:53.000'),
(44, 44, 'Testing dia', '{\"min_dia\":10,\"max_dia\":20}', NULL, 'meters', 1, NULL, '2026-01-15 11:13:37.000');

-- Table structure for table `sections`
DROP TABLE IF EXISTS `sections`;
CREATE TABLE `sections` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `department_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_section` (`department_id`,`code`),
  CONSTRAINT `sections_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `sections`
INSERT INTO `sections` VALUES 
(1, 1, 'COMPOUNDING', 'COMPOUNDIN', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(2, 2, 'PVC,ARMORING, REWINDING', 'PVC,ARMORI', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(3, 3, 'CONTROL CABLE', 'CONTROL CA', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(4, 2, 'CCV-1, CCV-3, CCV-4', 'CCV-1, CCV', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(5, 4, 'CCV-2 & Sio-Plas-2', 'CCV-2 & SI', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000'),
(6, 5, 'RUBBER', 'RUBBER', '2026-01-14 23:06:48.000', '2026-01-14 23:06:48.000');

-- Table structure for table `subcategories`
DROP TABLE IF EXISTS `subcategories`;
CREATE TABLE `subcategories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `category_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_subcat` (`category_id`,`name`),
  CONSTRAINT `subcategories_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- No data for table `subcategories`

-- Table structure for table `user_roles`
DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `section_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_role_section` (`user_id`,`role_id`,`section_id`),
  KEY `role_id` (`role_id`),
  KEY `section_id` (`section_id`),
  CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `user_roles_ibfk_3` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `user_roles`
INSERT INTO `user_roles` VALUES 
(1, 1, 1, NULL, '2026-01-14 23:06:48.000'),
(2, 2, 5, NULL, '2026-01-14 23:06:48.000'),
(3, 3, 3, 1, '2026-01-14 23:06:48.000'),
(4, 4, 4, NULL, '2026-01-14 23:06:48.000'),
(5, 5, 2, NULL, '2026-01-14 23:06:48.000');

-- Table structure for table `users`
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `full_name` varchar(200) NOT NULL,
  `employee_code` varchar(50) DEFAULT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Dumping data for table `users`
INSERT INTO `users` VALUES 
(1, 'admin', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'admin@ucl.com', 'System Administrator', NULL, NULL, 1, '2026-01-15 15:48:59.000', '2026-01-14 23:06:48.000', '2026-01-15 15:48:59.000'),
(2, 'hr1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'hr@ucl.com', 'Shashikant Kumar', 'HR001', NULL, 1, '2026-01-15 11:28:12.000', '2026-01-14 23:06:48.000', '2026-01-15 11:28:12.000'),
(3, 'supervisor1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'supervisor@ucl.com', 'DK Yadav', 'SUP001', NULL, 1, '2026-01-15 11:36:35.000', '2026-01-14 23:06:48.000', '2026-01-15 11:36:35.000'),
(4, 'hod1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'hod@ucl.com', 'Vikram Singh', 'HOD001', NULL, 1, '2026-01-15 11:35:01.000', '2026-01-14 23:06:48.000', '2026-01-15 11:35:01.000'),
(5, 'operator1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'operator@ucl.com', 'Rajesh Kumar', 'EMP001', NULL, 1, '2026-01-15 11:27:58.000', '2026-01-14 23:06:48.000', '2026-01-15 11:27:58.000');

SET FOREIGN_KEY_CHECKS=1;
