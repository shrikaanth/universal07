-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Jan 28, 2026 at 06:57 AM
-- Server version: 11.8.3-MariaDB-log
-- PHP Version: 7.2.34

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `u109567155_uclu`
--

-- --------------------------------------------------------

--
-- Table structure for table `approvals`
--

CREATE TABLE `approvals` (
  `id` int(11) NOT NULL,
  `production_entry_id` int(11) NOT NULL,
  `approval_level` int(11) NOT NULL,
  `approver_user_id` int(11) NOT NULL,
  `action` enum('approved','rejected','modified') NOT NULL,
  `original_quantity` decimal(10,2) DEFAULT NULL,
  `modified_quantity` decimal(10,2) DEFAULT NULL,
  `comments` text DEFAULT NULL,
  `approved_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `original_incentive` decimal(10,2) DEFAULT NULL,
  `recalculated_incentive` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `approval_matrix`
--

CREATE TABLE `approval_matrix` (
  `id` int(11) NOT NULL,
  `section_id` int(11) NOT NULL,
  `approval_level` int(11) NOT NULL,
  `approver_user_id` int(11) NOT NULL,
  `approver_type` varchar(50) DEFAULT NULL,
  `is_primary` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `approval_matrix`
--

INSERT INTO `approval_matrix` (`id`, `section_id`, `approval_level`, `approver_user_id`, `approver_type`, `is_primary`) VALUES
(1, 1, 1, 3, 'A', 1),
(2, 1, 2, 4, 'A', 1),
(3, 1, 3, 2, 'A', 1);

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES
(1, 'Inner Sheath', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(2, 'Outer Sheath', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(3, 'Insulation', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(4, 'Bedding', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(5, 'Armoring', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(6, 'General', NULL, '2026-01-14 23:06:48', '2026-01-14 23:06:48');

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

CREATE TABLE `departments` (
  `id` int(11) NOT NULL,
  `division_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`id`, `division_id`, `name`, `code`, `created_at`, `updated_at`) VALUES
(1, 1, 'Compound Plant', 'PLTCOM0', '2026-01-14 23:06:48', '2026-01-27 09:30:10'),
(2, 1, 'Old Plant', 'PLTOLD0', '2026-01-14 23:06:48', '2026-01-27 09:30:55'),
(3, 1, 'CC Plant', 'PLTCC0', '2026-01-14 23:06:48', '2026-01-27 09:30:17'),
(4, 1, 'MVC', 'PLTMVC0', '2026-01-14 23:06:48', '2026-01-27 09:30:37'),
(5, 1, 'Rubber Plant', 'PLTRUB0', '2026-01-14 23:06:48', '2026-01-27 09:38:14'),
(6, 1, 'VCV', 'PLTVCV0', '2026-01-27 09:31:34', '2026-01-27 09:31:34'),
(7, 1, 'Testing', 'PLTTES0', '2026-01-27 09:39:24', '2026-01-27 09:39:24'),
(8, 2, 'Capacitor ', 'PLTCPA0', '2026-01-27 10:56:07', '2026-01-27 10:56:07');

-- --------------------------------------------------------

--
-- Table structure for table `divisions`
--

CREATE TABLE `divisions` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `divisions`
--

INSERT INTO `divisions` (`id`, `name`, `code`, `created_at`, `updated_at`) VALUES
(1, 'Cables', 'CABLE', '2026-01-14 23:06:48', '2026-01-14 23:06:48'),
(2, 'Capacitor', 'CAPACITOR', '2026-01-14 23:06:48', '2026-01-14 23:06:48');

-- --------------------------------------------------------

--
-- Table structure for table `employees`
--

CREATE TABLE `employees` (
  `id` int(11) NOT NULL,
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
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `employees`
--

INSERT INTO `employees` (`id`, `employee_code`, `full_name`, `first_name`, `last_name`, `designation`, `department_id`, `section_id`, `reporting_manager_id`, `email`, `mobile`, `employee_type`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'EMP001_MRMAHE', 'Mr. Mahesh Singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(2, 'EMP002_MRPIJU', 'Mr. Pijus Mandal', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(3, 'EMP003_MRMANO', 'Mr. Manoj Shukla', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(4, 'EMP004_MRMANO', 'Mr. Manoj Agarwal', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(5, 'EMP005_MRSKTI', 'Mr. S.k. Tiwari', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(6, 'EMP006_MRSANT', 'Mr. Santosh Singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(7, 'EMP007_MRPANK', 'Mr. Pankaj Tiwari', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(8, 'EMP008_MRSKGU', 'Mr. S.k. Gupta', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(9, 'EMP009_MRHPSH', 'Mr. H.P. Shukla', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(10, 'EMP010_MRDEVA', 'Mr. Devajyoti', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(11, 'EMP011_MRSPSH', 'Mr.S.P. Shukla', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(12, 'EMP012_MRRRTI', 'Mr. R.R. Tiwari', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(13, 'EMP013_MRSHAI', 'Mr. Shailendra Soni', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(14, 'EMP014_MRMANO', 'Mr. Manoj Chauhan', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(15, 'EMP015_MRRAJE', 'Mr Rajesh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(16, 'EMP016_MRDUSH', 'Mr.Dushyant', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(17, 'EMP017_MRAKHI', 'Mr Akhil', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(18, 'EMP018_MRMUKU', 'Mr. Mukul Garg', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(19, 'EMP019_MRRAMJ', 'Mr. Ramji', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(20, 'EMP020_MRPRAM', 'Mr Pramod Dubey', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(21, 'EMP021_MRSHAM', 'Mr Shamlal yadav', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(22, 'EMP023_MRANAN', 'Mr Anand Tiwari', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(23, 'EMP024_MRSATI', 'Mr. Satish', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(24, 'EMP025_MRSARA', 'Mr Sarad', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(25, 'EMP026_MRJBSI', 'Mr J.B. singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(26, 'EMP027_MRLALS', 'Mr. LAL Sandeep', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(27, 'EMP028_MRANAN', 'Mr. Anant', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(28, 'EMP029_MRSUBH', 'Mr. Subham', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(29, 'EMP030_MRPART', 'Mr Parth', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(30, 'EMP031_MROMPR', 'Mr Om prakash', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(31, 'EMP032_MRDEEP', 'Mr. Deepak', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(32, 'EMP033_MRSATY', 'Mr. Satyam', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(33, 'EMP034_MRAJAY', 'Mr. Ajay', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(34, 'EMP035_MRSHAI', 'Mr. Shailendra', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(35, 'EMP036_MRSASH', 'Mr Sashank', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(36, 'EMP037_MRVIKA', 'Mr. Vikas', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(37, 'EMP038_MRSACH', 'Mr Sachin Singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(38, 'EMP039_MRPRAV', 'Mr. Praval', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(39, 'EMP040_MRNIHA', 'Mr. Nihal', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(40, 'EMP041_MRPARA', 'Mr. Parashnath', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(41, 'EMP042_MRPAVA', 'Mr Pavan Soni', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(42, 'EMP043_MRRAHU', 'Mr Rahul Singh', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(43, 'EMP044_MRPRAD', 'Mr. Pradeep', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(44, 'EMP045_MRSANJ', 'Mr. Sanjay Pandey', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(45, 'EMP046_MRVIVE', 'Mr. Vivek', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(46, 'EMP047_MRASHI', 'Mr. Ashish', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(47, 'EMP048_MRANKI', 'Mr. Ankit', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(48, 'EMP049_MRVINA', 'Mr. Vinay Azad', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(49, 'EMP051_MRARUN', 'Mr.Arun', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(50, 'EMP052_MRKULD', 'Mr. Kuldeep', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(51, 'EMP053_MRAFJA', 'Mr. Afjal', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(52, 'EMP054_MRKART', 'Mr. Kartik', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12'),
(53, 'EMP055_MRDILI', 'Mr. Dilip', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'staff', 1, '2026-01-14 23:11:12', '2026-01-14 23:11:12');

-- --------------------------------------------------------

--
-- Table structure for table `incentive_calculations`
--

CREATE TABLE `incentive_calculations` (
  `id` int(11) NOT NULL,
  `production_entry_id` int(11) NOT NULL,
  `scheme_id` int(11) DEFAULT NULL,
  `variant_id` int(11) DEFAULT NULL,
  `calculated_amount` decimal(10,2) DEFAULT 0.00,
  `calculation_details` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`calculation_details`)),
  `status` varchar(20) DEFAULT 'PENDING',
  `calculated_incentive_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `breakdown_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Includes matched slabs, unit conversions, bonus details' CHECK (json_valid(`breakdown_json`)),
  `calculated_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `incentive_schemes`
--

CREATE TABLE `incentive_schemes` (
  `id` int(11) NOT NULL,
  `machine_id` int(11) DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL,
  `scheme_name` varchar(200) NOT NULL,
  `calculation_mode` enum('FLAT_ON_TOTAL','INCREMENTAL_TIERS','ABOVE_THRESHOLD_ONLY') DEFAULT 'FLAT_ON_TOTAL',
  `incentive_type` enum('METER_BASED','TIME_ADJUSTED','HOURLY_ONLY') DEFAULT 'METER_BASED',
  `standard_shift_hours` decimal(4,2) DEFAULT 8.00,
  `effective_from` date DEFAULT NULL,
  `effective_to` date DEFAULT NULL,
  `source_ref` varchar(255) DEFAULT NULL COMMENT 'Original Excel sheet name/row',
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `incentive_schemes`
--

INSERT INTO `incentive_schemes` (`id`, `machine_id`, `category_id`, `scheme_name`, `calculation_mode`, `incentive_type`, `standard_shift_hours`, `effective_from`, `effective_to`, `source_ref`, `is_active`, `created_at`, `updated_at`) VALUES
(45, NULL, 5, 'edfrgbhnjmk,', 'FLAT_ON_TOTAL', 'METER_BASED', 8.00, NULL, NULL, NULL, 1, '2026-01-27 09:20:06', '2026-01-27 09:20:06'),
(46, NULL, 1, '20 to 30 mm', '', 'METER_BASED', 8.00, NULL, NULL, NULL, 1, '2026-01-27 11:04:21', '2026-01-27 11:04:21'),
(47, NULL, 1, 'up to 55', '', 'METER_BASED', 8.00, NULL, NULL, NULL, 1, '2026-01-27 11:27:06', '2026-01-27 11:27:06'),
(48, NULL, 1, 'Up to 30', '', 'METER_BASED', 8.00, NULL, NULL, NULL, 1, '2026-01-27 11:29:33', '2026-01-27 11:29:33'),
(49, NULL, 1, '20 to 30 mm', 'FLAT_ON_TOTAL', 'METER_BASED', 8.00, NULL, NULL, NULL, 1, '2026-01-27 11:53:33', '2026-01-27 11:53:33');

-- --------------------------------------------------------

--
-- Table structure for table `machines`
--

CREATE TABLE `machines` (
  `id` int(11) NOT NULL,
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
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `machines`
--

INSERT INTO `machines` (`id`, `section_id`, `category_id`, `subcategory_id`, `name`, `code`, `machine_code`, `machine_type`, `is_active`, `size_changeover_applicable`, `size_changeover_incentive`, `size_changeover_time_hours`, `notes`, `created_at`, `updated_at`) VALUES
(47, 2, 1, NULL, '150mm sheathing machine extruder', 'MCN015', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 05:40:58', '2026-01-28 05:40:58'),
(48, 2, NULL, NULL, '150mm/175mm sheathing machine extruder (Inner sheath(pressure extrusion))', 'MCN017', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 05:43:13', '2026-01-28 05:57:43'),
(49, 2, 1, NULL, '150mm/175mm sheathing machine extruder ( INNER SHEATH WITH ZHFR COMPOUND)', 'MCN018', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 05:45:39', '2026-01-28 06:45:21'),
(51, 2, NULL, NULL, '150mm sheathing machine extruder(Outer sheath (normal compound) for cable with round wire armouring)', 'MCN020', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 05:51:27', '2026-01-28 06:00:03'),
(52, 2, 2, NULL, '150mm sheathing machine extruder(outer sheath (normal compound) for cable with flat wire armouring)', 'MCN021', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 06:03:27', '2026-01-28 06:03:27'),
(53, 2, 2, NULL, '150mm sheathing machine extruder(outer sheath (special compound))', 'MCN022', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 06:04:15', '2026-01-28 06:04:15'),
(54, 2, NULL, NULL, '150mm sheathing machine extruder(outer sheath (unarmoured cable) with normal &special compound)', 'MCN023', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 06:04:54', '2026-01-28 06:52:19'),
(56, 2, NULL, NULL, '3 (1/2) \'\' Extruder(Bedding)', 'MCN034', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 06:16:14', '2026-01-28 06:56:04'),
(58, 2, 1, NULL, '120 MM SHEATHING LINE (Inner Sheath)', 'MCN011', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 06:21:37', '2026-01-28 06:21:37'),
(60, 2, NULL, NULL, 'PVC rewinding insulation ( 90\'\'R,92\'\'R,78\'\'R,R-4 ) (Insulation)', 'MCN116', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 06:25:49', '2026-01-28 06:54:59'),
(61, 2, NULL, NULL, 'Revised Incentive scheme for 6\' Ext (Insulation)', 'MCN117', NULL, NULL, 1, 0, 0.00, 0.00, NULL, '2026-01-28 06:28:42', '2026-01-28 06:55:17');

-- --------------------------------------------------------

--
-- Table structure for table `machine_bonus_rules`
--

CREATE TABLE `machine_bonus_rules` (
  `id` int(11) NOT NULL,
  `machine_id` int(11) NOT NULL,
  `bonus_type` varchar(100) NOT NULL COMMENT 'size_changeover, attendance, quality',
  `amount` decimal(10,2) NOT NULL,
  `unit` varchar(50) DEFAULT 'per_occurrence',
  `rule_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'Conditions e.g., { "min_changeovers": 1 }' CHECK (json_valid(`rule_json`)),
  `is_active` tinyint(1) DEFAULT 1,
  `source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `machine_categories`
--

CREATE TABLE `machine_categories` (
  `id` int(11) NOT NULL,
  `machine_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `is_primary` tinyint(1) DEFAULT 0,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `machine_categories`
--

INSERT INTO `machine_categories` (`id`, `machine_id`, `category_id`, `is_primary`, `created_at`) VALUES
(44, 81, 1, 1, '2026-01-27 06:53:51'),
(56, 47, 1, 1, '2026-01-28 05:40:58'),
(57, 48, 1, 1, '2026-01-28 05:43:13'),
(60, 51, 2, 1, '2026-01-28 05:51:27'),
(61, 52, 2, 1, '2026-01-28 06:03:28'),
(62, 53, 2, 1, '2026-01-28 06:04:15'),
(63, 54, 2, 1, '2026-01-28 06:04:54'),
(70, 60, 1, 1, '2026-01-28 06:26:27'),
(71, 60, 4, 0, '2026-01-28 06:26:27'),
(72, 61, 3, 1, '2026-01-28 06:28:42'),
(73, 58, 1, 1, '2026-01-28 06:43:05'),
(74, 58, 2, 0, '2026-01-28 06:43:05'),
(75, 49, 1, 1, '2026-01-28 06:45:21'),
(76, 49, 2, 0, '2026-01-28 06:45:21'),
(77, 56, 4, 1, '2026-01-28 06:46:04'),
(78, 56, 3, 0, '2026-01-28 06:46:04'),
(79, 56, 2, 0, '2026-01-28 06:46:04');

-- --------------------------------------------------------

--
-- Table structure for table `oc_stages`
--

CREATE TABLE `oc_stages` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `oc_stages`
--

INSERT INTO `oc_stages` (`id`, `name`, `description`, `display_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'OC Stage', NULL, 1, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56'),
(2, 'Conductor Stage', NULL, 2, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56'),
(3, 'Insulation Stage', NULL, 3, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56'),
(4, 'Laid up Stage', NULL, 4, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56'),
(5, 'Outer Sheath', NULL, 5, 1, '2026-01-24 04:27:56', '2026-01-24 04:27:56');

-- --------------------------------------------------------

--
-- Table structure for table `production_entries`
--

CREATE TABLE `production_entries` (
  `id` int(11) NOT NULL,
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
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`permissions`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`, `display_name`, `description`, `permissions`, `created_at`, `updated_at`) VALUES
(1, 'admin', 'Administrator', 'Full system access', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(2, 'operator', 'Operator', 'Can submit production data', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(3, 'shift_incharge', 'Shift Incharge', 'Level 1 approver', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(4, 'site_approver', 'Site Approver / HOD', 'Level 2 approver', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(5, 'hr', 'HR / Functional Head', 'Level 3 approver', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31'),
(6, 'viewer', 'Viewer', 'Read-only access', NULL, '2026-01-14 23:05:31', '2026-01-14 23:05:31');

-- --------------------------------------------------------

--
-- Table structure for table `scheme_slabs`
--

CREATE TABLE `scheme_slabs` (
  `id` int(11) NOT NULL,
  `variant_id` int(11) NOT NULL,
  `slab_order` int(11) DEFAULT 1,
  `from_qty` decimal(10,2) NOT NULL,
  `to_qty` decimal(10,2) DEFAULT NULL COMMENT 'NULL means AND ABOVE',
  `rate_value` decimal(10,4) NOT NULL,
  `rate_unit` varchar(50) NOT NULL COMMENT 'Rs_per_100mtr, Rs_per_mtr, Rs_per_hour, fixed_amount',
  `calc_method` varchar(50) DEFAULT NULL COMMENT 'Override scheme mode if needed',
  `min_qualifier_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL COMMENT 'e.g. { "min_hours": 4 }' CHECK (json_valid(`min_qualifier_json`)),
  `source_ref` varchar(255) DEFAULT NULL COMMENT 'Original text like "5600-6400 mtr @Rs.2.00"',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `scheme_slabs`
--

INSERT INTO `scheme_slabs` (`id`, `variant_id`, `slab_order`, `from_qty`, `to_qty`, `rate_value`, `rate_unit`, `calc_method`, `min_qualifier_json`, `source_ref`, `created_at`) VALUES
(131, 46, 1, 8000.00, NULL, 50.0000, 'per_100_meter', NULL, NULL, NULL, '2026-01-27 09:55:22'),
(132, 47, 1, 5600.00, 6400.00, 2.0000, 'per_100_meter', NULL, NULL, NULL, '2026-01-27 11:07:32'),
(133, 47, 2, 6401.00, 7200.00, 3.0000, 'per_100_meter', NULL, NULL, NULL, '2026-01-27 11:08:04'),
(134, 47, 3, 7201.00, NULL, 4.5000, 'per_100_meter', NULL, NULL, NULL, '2026-01-27 11:08:37'),
(135, 80, 1, 5600.00, 6400.00, 2.0000, 'per_100_meter', NULL, NULL, NULL, '2026-01-27 11:54:37');

-- --------------------------------------------------------

--
-- Table structure for table `scheme_variants`
--

CREATE TABLE `scheme_variants` (
  `id` int(11) NOT NULL,
  `scheme_id` int(11) NOT NULL,
  `variant_name` varchar(200) NOT NULL COMMENT 'e.g. "Dia 0-20mm" or "Armoured"',
  `param_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`param_json`)),
  `target_qty` decimal(10,2) DEFAULT NULL COMMENT 'Base production target if applicable',
  `target_unit` varchar(50) DEFAULT 'meters',
  `is_active` tinyint(1) DEFAULT 1,
  `source_ref` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `scheme_variants`
--

INSERT INTO `scheme_variants` (`id`, `scheme_id`, `variant_name`, `param_json`, `target_qty`, `target_unit`, `is_active`, `source_ref`, `created_at`) VALUES
(45, 45, 'qwsedrftgyhuj', '{}', NULL, 'meters', 1, NULL, '2026-01-27 09:20:14'),
(46, 45, '00-50', '{}', NULL, 'meters', 1, NULL, '2026-01-27 09:54:13'),
(47, 46, '20 to 30 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:06:57'),
(48, 46, '30 to 35 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:08:50'),
(49, 46, '36 to 40', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:09:16'),
(50, 46, '36 to 40 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:13:07'),
(51, 46, '40 to 45 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:13:20'),
(52, 46, '46 to 50 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:13:32'),
(53, 46, '50 to 55 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:13:42'),
(54, 46, '56 to 60 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:13:53'),
(55, 46, '60 to 65 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:18:27'),
(56, 46, '60 to 65 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:18:29'),
(57, 46, '66 to 70 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:18:58'),
(58, 46, '70 to75 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:19:10'),
(59, 46, '76 to 80 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:19:23'),
(60, 46, '80 to 85 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:19:50'),
(61, 46, '86 to 90 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:20:04'),
(62, 46, '90 to 95 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:20:18'),
(63, 46, '96 to 100 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:20:26'),
(64, 46, '100 to 105 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:20:35'),
(65, 46, '100 to 105 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:20:35'),
(66, 46, '106 to 110 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:20:42'),
(67, 46, 'ABOVE 110 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:20:52'),
(68, 47, 'up to 55', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:28:33'),
(69, 47, '55.1 to 65', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:28:42'),
(70, 47, '65.1 to 80', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:28:48'),
(71, 47, '81 and above', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:28:56'),
(72, 48, 'Up to 30', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:29:40'),
(73, 48, '31 to 40', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:29:51'),
(74, 48, '41 to 50', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:30:02'),
(75, 48, '51 to 60', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:30:10'),
(76, 48, '61 to 70', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:30:18'),
(77, 48, '71 to 80', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:30:27'),
(78, 48, '81 to 90', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:30:34'),
(79, 48, '91 to 100', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:30:42'),
(80, 49, '20 to 30 mm', '{}', NULL, 'meters', 1, NULL, '2026-01-27 11:54:15');

-- --------------------------------------------------------

--
-- Table structure for table `sections`
--

CREATE TABLE `sections` (
  `id` int(11) NOT NULL,
  `department_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `sections`
--

INSERT INTO `sections` (`id`, `department_id`, `name`, `code`, `created_at`, `updated_at`) VALUES
(1, 1, 'COMPOUNDING', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:57:24'),
(2, 2, 'PVC,ARMORING, REWINDING', 'SEC03', '2026-01-14 23:06:48', '2026-01-27 10:58:26'),
(3, 3, 'CONTROL CABLE', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:57:11'),
(4, 2, 'CCV-1, CCV-3, CCV-4', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:58:08'),
(5, 4, 'CCV-2 & Sio-Plas-2', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:57:37'),
(6, 5, 'RUBBER', 'SEC01', '2026-01-14 23:06:48', '2026-01-27 10:58:51'),
(7, 6, 'EHV Testing', 'SEC01', '2026-01-27 09:34:38', '2026-01-27 11:00:27'),
(8, 6, 'Vcv Line', 'SEC03', '2026-01-27 09:35:03', '2026-01-27 11:00:53'),
(9, 6, 'Ground Flor', 'SEC02', '2026-01-27 09:35:39', '2026-01-27 11:00:35'),
(10, 7, 'Old Testing', 'SEC103', '2026-01-27 09:40:02', '2026-01-27 11:00:09'),
(11, 7, 'Rubber Testing ', 'SEC04', '2026-01-27 09:40:29', '2026-01-27 11:00:16'),
(12, 7, 'Control Testing', 'SEC02', '2026-01-27 09:41:12', '2026-01-27 11:00:00'),
(13, 7, 'China Testing', 'SEC01', '2026-01-27 09:41:56', '2026-01-27 10:59:55'),
(14, 2, 'STRANDING & W/D', 'SEC04', '2026-01-27 10:51:52', '2026-01-27 10:58:34'),
(15, 2, 'Old Testing', 'SEC02', '2026-01-27 10:52:40', '2026-01-27 10:58:18'),
(16, 4, 'MVC', 'SEC03', '2026-01-27 10:54:01', '2026-01-27 10:57:57'),
(17, 4, 'China Testing', 'SEC02', '2026-01-27 10:54:18', '2026-01-27 10:57:45'),
(18, 5, 'Rubber Testing', 'SEC02', '2026-01-27 10:55:07', '2026-01-27 10:58:57'),
(19, 8, 'Capacitor', 'SEC01', '2026-01-27 10:56:41', '2026-01-27 11:01:16');

-- --------------------------------------------------------

--
-- Table structure for table `subcategories`
--

CREATE TABLE `subcategories` (
  `id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `full_name` varchar(200) NOT NULL,
  `employee_code` varchar(50) DEFAULT NULL,
  `mobile` varchar(20) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `last_login` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password_hash`, `email`, `full_name`, `employee_code`, `mobile`, `is_active`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'admin', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'admin@ucl.com', 'System Administrator', NULL, NULL, 1, '2026-01-28 06:56:50', '2026-01-14 23:06:48', '2026-01-28 06:56:50'),
(2, 'hr1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'hr@ucl.com', 'Shashikant Kumar', 'HR001', NULL, 1, '2026-01-15 11:28:12', '2026-01-14 23:06:48', '2026-01-15 11:28:12'),
(3, 'supervisor1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'supervisor@ucl.com', 'DK Yadav', 'SUP001', NULL, 1, '2026-01-15 11:36:35', '2026-01-14 23:06:48', '2026-01-15 11:36:35'),
(4, 'hod1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'hod@ucl.com', 'Vikram Singh', 'HOD001', NULL, 1, '2026-01-15 11:35:01', '2026-01-14 23:06:48', '2026-01-15 11:35:01'),
(5, 'operator1', '$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG', 'operator@ucl.com', 'Rajesh Kumar', 'EMP001', NULL, 1, '2026-01-15 11:27:58', '2026-01-14 23:06:48', '2026-01-15 11:27:58');

-- --------------------------------------------------------

--
-- Table structure for table `user_roles`
--

CREATE TABLE `user_roles` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `role_id` int(11) NOT NULL,
  `section_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_roles`
--

INSERT INTO `user_roles` (`id`, `user_id`, `role_id`, `section_id`, `created_at`) VALUES
(1, 1, 1, NULL, '2026-01-14 23:06:48'),
(2, 2, 5, NULL, '2026-01-14 23:06:48'),
(3, 3, 3, 1, '2026-01-14 23:06:48'),
(4, 4, 4, NULL, '2026-01-14 23:06:48'),
(5, 5, 2, NULL, '2026-01-14 23:06:48');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `approvals`
--
ALTER TABLE `approvals`
  ADD PRIMARY KEY (`id`),
  ADD KEY `production_entry_id` (`production_entry_id`),
  ADD KEY `approver_user_id` (`approver_user_id`);

--
-- Indexes for table `approval_matrix`
--
ALTER TABLE `approval_matrix`
  ADD PRIMARY KEY (`id`),
  ADD KEY `section_id` (`section_id`),
  ADD KEY `approver_user_id` (`approver_user_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_dept` (`division_id`,`code`);

--
-- Indexes for table `divisions`
--
ALTER TABLE `divisions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `employees`
--
ALTER TABLE `employees`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `employee_code` (`employee_code`),
  ADD KEY `department_id` (`department_id`),
  ADD KEY `section_id` (`section_id`),
  ADD KEY `reporting_manager_id` (`reporting_manager_id`);

--
-- Indexes for table `incentive_calculations`
--
ALTER TABLE `incentive_calculations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `production_entry_id` (`production_entry_id`),
  ADD KEY `scheme_id` (`scheme_id`),
  ADD KEY `variant_id` (`variant_id`);

--
-- Indexes for table `incentive_schemes`
--
ALTER TABLE `incentive_schemes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `machine_id` (`machine_id`),
  ADD KEY `fk_scheme_category` (`category_id`);

--
-- Indexes for table `machines`
--
ALTER TABLE `machines`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `subcategory_id` (`subcategory_id`),
  ADD KEY `idx_machines_section` (`section_id`);

--
-- Indexes for table `machine_bonus_rules`
--
ALTER TABLE `machine_bonus_rules`
  ADD PRIMARY KEY (`id`),
  ADD KEY `machine_id` (`machine_id`);

--
-- Indexes for table `machine_categories`
--
ALTER TABLE `machine_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_machine_category` (`machine_id`,`category_id`),
  ADD KEY `idx_machine_categories_machine` (`machine_id`),
  ADD KEY `idx_machine_categories_category` (`category_id`);

--
-- Indexes for table `oc_stages`
--
ALTER TABLE `oc_stages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_oc_stages_active` (`is_active`);

--
-- Indexes for table `production_entries`
--
ALTER TABLE `production_entries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `machine_id` (`machine_id`),
  ADD KEY `employee_id` (`employee_id`),
  ADD KEY `variant_id` (`variant_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_entries_date` (`date`),
  ADD KEY `idx_entries_status` (`status`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `scheme_slabs`
--
ALTER TABLE `scheme_slabs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_slabs_variant` (`variant_id`);

--
-- Indexes for table `scheme_variants`
--
ALTER TABLE `scheme_variants`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_variants_scheme` (`scheme_id`);

--
-- Indexes for table `sections`
--
ALTER TABLE `sections`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_section` (`department_id`,`code`);

--
-- Indexes for table `subcategories`
--
ALTER TABLE `subcategories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_subcat` (`category_id`,`name`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indexes for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_role_section` (`user_id`,`role_id`,`section_id`),
  ADD KEY `role_id` (`role_id`),
  ADD KEY `section_id` (`section_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `approvals`
--
ALTER TABLE `approvals`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `approval_matrix`
--
ALTER TABLE `approval_matrix`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `divisions`
--
ALTER TABLE `divisions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `employees`
--
ALTER TABLE `employees`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=54;

--
-- AUTO_INCREMENT for table `incentive_calculations`
--
ALTER TABLE `incentive_calculations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `incentive_schemes`
--
ALTER TABLE `incentive_schemes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=50;

--
-- AUTO_INCREMENT for table `machines`
--
ALTER TABLE `machines`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=62;

--
-- AUTO_INCREMENT for table `machine_bonus_rules`
--
ALTER TABLE `machine_bonus_rules`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `machine_categories`
--
ALTER TABLE `machine_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=80;

--
-- AUTO_INCREMENT for table `oc_stages`
--
ALTER TABLE `oc_stages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `production_entries`
--
ALTER TABLE `production_entries`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `scheme_slabs`
--
ALTER TABLE `scheme_slabs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=136;

--
-- AUTO_INCREMENT for table `scheme_variants`
--
ALTER TABLE `scheme_variants`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=81;

--
-- AUTO_INCREMENT for table `sections`
--
ALTER TABLE `sections`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `subcategories`
--
ALTER TABLE `subcategories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `user_roles`
--
ALTER TABLE `user_roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `approvals`
--
ALTER TABLE `approvals`
  ADD CONSTRAINT `approvals_ibfk_1` FOREIGN KEY (`production_entry_id`) REFERENCES `production_entries` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `approvals_ibfk_2` FOREIGN KEY (`approver_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `approval_matrix`
--
ALTER TABLE `approval_matrix`
  ADD CONSTRAINT `approval_matrix_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `approval_matrix_ibfk_2` FOREIGN KEY (`approver_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `departments`
--
ALTER TABLE `departments`
  ADD CONSTRAINT `departments_ibfk_1` FOREIGN KEY (`division_id`) REFERENCES `divisions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `employees`
--
ALTER TABLE `employees`
  ADD CONSTRAINT `employees_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `employees_ibfk_2` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `employees_ibfk_3` FOREIGN KEY (`reporting_manager_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `incentive_calculations`
--
ALTER TABLE `incentive_calculations`
  ADD CONSTRAINT `incentive_calculations_ibfk_1` FOREIGN KEY (`production_entry_id`) REFERENCES `production_entries` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `incentive_calculations_ibfk_2` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `incentive_calculations_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `incentive_schemes`
--
ALTER TABLE `incentive_schemes`
  ADD CONSTRAINT `fk_scheme_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `incentive_schemes_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `machines`
--
ALTER TABLE `machines`
  ADD CONSTRAINT `machines_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `machines_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `machines_ibfk_3` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `machine_bonus_rules`
--
ALTER TABLE `machine_bonus_rules`
  ADD CONSTRAINT `machine_bonus_rules_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `machine_categories`
--
ALTER TABLE `machine_categories`
  ADD CONSTRAINT `machine_categories_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `machine_categories_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `production_entries`
--
ALTER TABLE `production_entries`
  ADD CONSTRAINT `production_entries_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `production_entries_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `production_entries_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `production_entries_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `scheme_slabs`
--
ALTER TABLE `scheme_slabs`
  ADD CONSTRAINT `scheme_slabs_ibfk_1` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `scheme_variants`
--
ALTER TABLE `scheme_variants`
  ADD CONSTRAINT `scheme_variants_ibfk_1` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `sections`
--
ALTER TABLE `sections`
  ADD CONSTRAINT `sections_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `subcategories`
--
ALTER TABLE `subcategories`
  ADD CONSTRAINT `subcategories_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_roles_ibfk_3` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
-- Add code column to categories table after import
ALTER TABLE `categories` ADD COLUMN `code` varchar(50) DEFAULT NULL AFTER `name`;
UPDATE `categories` SET `code` = 'INSHEATH' WHERE `id` = 1;
UPDATE `categories` SET `code` = 'OUTSHEATH' WHERE `id` = 2;
UPDATE `categories` SET `code` = 'INSUL' WHERE `id` = 3;
UPDATE `categories` SET `code` = 'BEDDING' WHERE `id` = 4;
UPDATE `categories` SET `code` = 'ARMORING' WHERE `id` = 5;
UPDATE `categories` SET `code` = 'GENERAL' WHERE `id` = 6;

-- Add scheme_type to incentive_schemes
ALTER TABLE `incentive_schemes` ADD COLUMN `scheme_type` varchar(50) DEFAULT 'production' AFTER `scheme_name`;

-- Fix empty calculation_mode values
UPDATE `incentive_schemes` SET `calculation_mode` = 'FLAT_ON_TOTAL' WHERE `calculation_mode` = '' OR `calculation_mode` IS NULL;
