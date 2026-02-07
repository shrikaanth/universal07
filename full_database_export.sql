-- MariaDB dump 10.19  Distrib 10.4.28-MariaDB, for osx10.10 (x86_64)
--
-- Host: localhost    Database: universal_cables_incentive
-- ------------------------------------------------------
-- Server version	10.4.28-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `approval_matrix`
--

DROP TABLE IF EXISTS `approval_matrix`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `approval_matrix`
--

LOCK TABLES `approval_matrix` WRITE;
/*!40000 ALTER TABLE `approval_matrix` DISABLE KEYS */;
INSERT INTO `approval_matrix` VALUES (1,1,1,3,'A',1),(2,1,2,4,'A',1),(3,1,3,2,'A',1);
/*!40000 ALTER TABLE `approval_matrix` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `approvals`
--

DROP TABLE IF EXISTS `approvals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `approvals`
--

LOCK TABLES `approvals` WRITE;
/*!40000 ALTER TABLE `approvals` DISABLE KEYS */;
INSERT INTO `approvals` VALUES (5,28,1,1,'approved',3456.00,3456.00,NULL,'2026-02-02 06:20:45',1964.80,1964.80),(6,29,1,1,'approved',4567.00,4567.00,NULL,'2026-02-03 18:40:04',4280.40,4280.40);
/*!40000 ALTER TABLE `approvals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Inner Sheath',NULL,'2026-01-14 17:36:48','2026-01-14 17:36:48'),(2,'Outer Sheath',NULL,'2026-01-14 17:36:48','2026-01-14 17:36:48'),(3,'Insulation',NULL,'2026-01-14 17:36:48','2026-01-14 17:36:48'),(4,'Bedding',NULL,'2026-01-14 17:36:48','2026-01-14 17:36:48'),(5,'Armoring',NULL,'2026-01-14 17:36:48','2026-01-14 17:36:48'),(6,'General',NULL,'2026-01-14 17:36:48','2026-01-14 17:36:48');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,1,'Compound Plant','COMPOUND P','2026-01-14 17:36:48','2026-01-14 17:36:48'),(2,1,'Old Plant','OLD PLANT','2026-01-14 17:36:48','2026-01-14 17:36:48'),(3,1,'CC Plant','CC PLANT','2026-01-14 17:36:48','2026-01-14 17:36:48'),(4,1,'MVC','MVC','2026-01-14 17:36:48','2026-01-14 17:36:48'),(5,1,'RUBBER Plant','RUBBER PLA','2026-01-14 17:36:48','2026-01-14 17:36:48'),(7,1,'Test Dept','TD1','2026-01-21 06:06:55','2026-01-21 06:06:55'),(8,1,'New Dept','ND01','2026-01-21 06:18:12','2026-01-21 06:18:12'),(10,9,'switch','12345','2026-02-03 18:30:01','2026-02-03 18:30:01');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `divisions`
--

DROP TABLE IF EXISTS `divisions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `divisions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `divisions`
--

LOCK TABLES `divisions` WRITE;
/*!40000 ALTER TABLE `divisions` DISABLE KEYS */;
INSERT INTO `divisions` VALUES (1,'Cables','CABLE','2026-01-14 17:36:48','2026-01-14 17:36:48'),(2,'Capacitor','CAPACITOR','2026-01-14 17:36:48','2026-01-14 17:36:48'),(9,'test','123','2026-02-03 18:29:40','2026-02-03 18:29:40');
/*!40000 ALTER TABLE `divisions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=60 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES (1,'EMP001_MRMAHE','Mr. Mahesh Singh',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(2,'EMP002_MRPIJU','Mr. Pijus Mandal',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(3,'EMP003_MRMANO','Mr. Manoj Shukla',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(4,'EMP004_MRMANO','Mr. Manoj Agarwal',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(5,'EMP005_MRSKTI','Mr. S.k. Tiwari',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(6,'EMP006_MRSANT','Mr. Santosh Singh',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(7,'EMP007_MRPANK','Mr. Pankaj Tiwari',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(8,'EMP008_MRSKGU','Mr. S.k. Gupta',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(9,'EMP009_MRHPSH','Mr. H.P. Shukla',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(10,'EMP010_MRDEVA','Mr. Devajyoti',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(11,'EMP011_MRSPSH','Mr.S.P. Shukla',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(12,'EMP012_MRRRTI','Mr. R.R. Tiwari',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(13,'EMP013_MRSHAI','Mr. Shailendra Soni',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(14,'EMP014_MRMANO','Mr. Manoj Chauhan',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(15,'EMP015_MRRAJE','Mr Rajesh',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(16,'EMP016_MRDUSH','Mr.Dushyant',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(17,'EMP017_MRAKHI','Mr Akhil',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(18,'EMP018_MRMUKU','Mr. Mukul Garg',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(19,'EMP019_MRRAMJ','Mr. Ramji',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(20,'EMP020_MRPRAM','Mr Pramod Dubey',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(21,'EMP021_MRSHAM','Mr Shamlal yadav',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(22,'EMP023_MRANAN','Mr Anand Tiwari',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(23,'EMP024_MRSATI','Mr. Satish',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(24,'EMP025_MRSARA','Mr Sarad',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(25,'EMP026_MRJBSI','Mr J.B. singh',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(26,'EMP027_MRLALS','Mr. LAL Sandeep',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(27,'EMP028_MRANAN','Mr. Anant',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(28,'EMP029_MRSUBH','Mr. Subham',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(29,'EMP030_MRPART','Mr Parth',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(30,'EMP031_MROMPR','Mr Om prakash',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(31,'EMP032_MRDEEP','Mr. Deepak',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(32,'EMP033_MRSATY','Mr. Satyam',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(33,'EMP034_MRAJAY','Mr. Ajay',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(34,'EMP035_MRSHAI','Mr. Shailendra',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(35,'EMP036_MRSASH','Mr Sashank',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(36,'EMP037_MRVIKA','Mr. Vikas',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(37,'EMP038_MRSACH','Mr Sachin Singh',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(38,'EMP039_MRPRAV','Mr. Praval',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(39,'EMP040_MRNIHA','Mr. Nihal',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(40,'EMP041_MRPARA','Mr. Parashnath',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(41,'EMP042_MRPAVA','Mr Pavan Soni',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(42,'EMP043_MRRAHU','Mr Rahul Singh',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(43,'EMP044_MRPRAD','Mr. Pradeep',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(44,'EMP045_MRSANJ','Mr. Sanjay Pandey',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(45,'EMP046_MRVIVE','Mr. Vivek',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(46,'EMP047_MRASHI','Mr. Ashish',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(47,'EMP048_MRANKI','Mr. Ankit',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(48,'EMP049_MRVINA','Mr. Vinay Azad',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(49,'EMP051_MRARUN','Mr.Arun',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(50,'EMP052_MRKULD','Mr. Kuldeep',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(51,'EMP053_MRAFJA','Mr. Afjal',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(52,'EMP054_MRKART','Mr. Kartik',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(53,'EMP055_MRDILI','Mr. Dilip',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'staff',1,'2026-01-14 17:41:12','2026-01-14 17:41:12'),(54,'TEST001','Test Verify Employee',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operator',1,'2026-01-20 09:22:46','2026-01-20 09:22:46'),(55,'TEST002','Second Operator',NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operator',1,'2026-01-20 09:22:46','2026-01-20 09:22:46');
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `incentive_calculations`
--

DROP TABLE IF EXISTS `incentive_calculations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `incentive_calculations`
--

LOCK TABLES `incentive_calculations` WRITE;
/*!40000 ALTER TABLE `incentive_calculations` DISABLE KEYS */;
INSERT INTO `incentive_calculations` VALUES (21,23,NULL,NULL,537.60,'{\"scheme_id\":63,\"variant_id\":57,\"mode\":\"INCREMENTAL_TIERS\",\"incentive_type\":\"METER_BASED\",\"standard_shift_hours\":8,\"actual_hours\":8,\"original_qty\":2344,\"slabs_applied\":[{\"slab_id\":148,\"qty_used\":1344,\"rate\":\"40.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":537.6}],\"calculation_method\":\"METER_BASED\",\"counted_meters\":2300,\"formula\":\"FLOOR(2344 / 100) × 100 = 2300 counted meters\",\"bonuses\":[],\"total_bonus\":0}','PENDING',0.00,NULL,'2026-02-01 09:31:44'),(23,25,NULL,NULL,233.00,'{\"scheme_id\":63,\"variant_id\":57,\"variant_name\":\"1000\",\"selected_params\":\"{}\",\"original_qty\":4567,\"actual_hours\":8,\"standard_hours\":\"8.00\",\"adjustment_method\":\"METER_BASED\",\"qualifying_qty\":4567,\"adjustment_details\":[],\"calculation_mode\":\"INCREMENTAL_TIERS\",\"base_incentive\":1426.8000000000002,\"slabs_applied\":[{\"slab_id\":148,\"qty_used\":3567,\"rate\":\"40.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":1426.8000000000002}],\"addons_total\":0,\"addons_breakdown\":[],\"worker_count\":1,\"per_person_incentive\":1426.8,\"manual_override\":true,\"original_calculated\":1426.8}','PENDING',0.00,NULL,'2026-02-02 04:19:32'),(26,28,NULL,NULL,1964.80,'{\"scheme_id\":64,\"variant_id\":58,\"variant_name\":\"1000\",\"selected_params\":\"{}\",\"original_qty\":3456,\"actual_hours\":8,\"standard_hours\":\"8.00\",\"adjustment_method\":\"METER_BASED\",\"qualifying_qty\":3456,\"adjustment_details\":[],\"calculation_mode\":\"INCREMENTAL_TIERS\",\"base_incentive\":982.4,\"slabs_applied\":[{\"slab_id\":149,\"qty_used\":2456,\"rate\":\"40.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":982.4}],\"addons_total\":0,\"addons_breakdown\":[],\"worker_count\":2,\"per_person_incentive\":982.4}','PENDING',0.00,NULL,'2026-02-02 06:19:43'),(27,29,NULL,NULL,4280.40,'{\"scheme_id\":63,\"variant_id\":57,\"variant_name\":\"1000\",\"selected_params\":\"{}\",\"original_qty\":4567,\"actual_hours\":8,\"standard_hours\":\"8.00\",\"adjustment_method\":\"METER_BASED\",\"qualifying_qty\":4567,\"adjustment_details\":[],\"calculation_mode\":\"INCREMENTAL_TIERS\",\"base_incentive\":1426.8000000000002,\"slabs_applied\":[{\"slab_id\":148,\"qty_used\":3567,\"rate\":\"40.0000\",\"unit\":\"Rs_per_100mtr\",\"amount\":1426.8000000000002}],\"addons_total\":0,\"addons_breakdown\":[],\"worker_count\":3,\"per_person_incentive\":1426.8}','PENDING',0.00,NULL,'2026-02-03 18:39:38');
/*!40000 ALTER TABLE `incentive_calculations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `incentive_schemes`
--

DROP TABLE IF EXISTS `incentive_schemes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `incentive_schemes` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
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
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  KEY `fk_scheme_category` (`category_id`),
  CONSTRAINT `fk_scheme_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `incentive_schemes_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `incentive_schemes`
--

LOCK TABLES `incentive_schemes` WRITE;
/*!40000 ALTER TABLE `incentive_schemes` DISABLE KEYS */;
INSERT INTO `incentive_schemes` VALUES (47,NULL,6,'TESTING','FLAT_ON_TOTAL','METER_BASED',8.00,NULL,NULL,NULL,1,'2026-01-26 05:46:31','2026-01-26 05:46:31'),(48,NULL,1,'TESTING VARIANTS','FLAT_ON_TOTAL','METER_BASED',8.00,NULL,NULL,NULL,1,'2026-01-26 06:03:35','2026-01-26 06:03:35'),(49,NULL,6,'example01','FLAT_ON_TOTAL','METER_BASED',8.00,NULL,NULL,NULL,1,'2026-01-26 09:42:46','2026-01-26 09:42:46'),(63,51,NULL,'12233','INCREMENTAL_TIERS','METER_BASED',8.00,NULL,NULL,NULL,1,'2026-02-01 09:23:46','2026-02-01 09:23:46'),(64,52,NULL,'12233','INCREMENTAL_TIERS','METER_BASED',8.00,NULL,NULL,NULL,1,'2026-02-02 06:09:48','2026-02-02 06:09:48'),(65,53,NULL,'12233','INCREMENTAL_TIERS','METER_BASED',8.00,NULL,NULL,NULL,1,'2026-02-02 06:10:22','2026-02-02 06:10:22'),(66,54,NULL,'12233','INCREMENTAL_TIERS','METER_BASED',8.00,NULL,NULL,NULL,1,'2026-02-02 06:17:02','2026-02-02 06:17:02'),(67,55,NULL,'12233','INCREMENTAL_TIERS','METER_BASED',8.00,NULL,NULL,NULL,1,'2026-02-02 06:17:48','2026-02-02 06:17:48'),(70,57,NULL,'12233','INCREMENTAL_TIERS','METER_BASED',8.00,NULL,NULL,NULL,1,'2026-02-03 18:44:44','2026-02-03 18:44:44');
/*!40000 ALTER TABLE `incentive_schemes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `machine_bonus_rules`
--

DROP TABLE IF EXISTS `machine_bonus_rules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `machine_bonus_rules`
--

LOCK TABLES `machine_bonus_rules` WRITE;
/*!40000 ALTER TABLE `machine_bonus_rules` DISABLE KEYS */;
/*!40000 ALTER TABLE `machine_bonus_rules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `machine_categories`
--

DROP TABLE IF EXISTS `machine_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `machine_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `is_primary` tinyint(1) DEFAULT 0,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_machine_category` (`machine_id`,`category_id`),
  KEY `idx_machine_categories_machine` (`machine_id`),
  KEY `idx_machine_categories_category` (`category_id`),
  CONSTRAINT `machine_categories_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  CONSTRAINT `machine_categories_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=48 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `machine_categories`
--

LOCK TABLES `machine_categories` WRITE;
/*!40000 ALTER TABLE `machine_categories` DISABLE KEYS */;
INSERT INTO `machine_categories` VALUES (31,53,4,1,NULL,'2026-02-02 06:10:22'),(38,51,4,1,NULL,'2026-02-02 06:15:06'),(39,51,1,0,NULL,'2026-02-02 06:15:06'),(40,54,1,0,NULL,'2026-02-02 06:17:02'),(41,54,4,1,NULL,'2026-02-02 06:17:02'),(42,55,1,0,NULL,'2026-02-02 06:17:48'),(43,55,4,1,NULL,'2026-02-02 06:17:48'),(44,52,5,1,NULL,'2026-02-02 06:18:13'),(45,56,4,1,NULL,'2026-02-03 18:32:28'),(46,57,1,0,NULL,'2026-02-03 18:44:44'),(47,57,4,1,NULL,'2026-02-03 18:44:44');
/*!40000 ALTER TABLE `machine_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `machine_column_configs`
--

DROP TABLE IF EXISTS `machine_column_configs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `machine_column_configs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `machine_id` int(11) NOT NULL,
  `column_key` varchar(100) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `data_type` enum('NUMBER','TEXT','SELECT','BOOLEAN') DEFAULT 'NUMBER',
  `is_required` tinyint(1) DEFAULT 0,
  `validation_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`validation_json`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_machine_col` (`machine_id`,`column_key`),
  CONSTRAINT `machine_column_configs_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `machine_column_configs`
--

LOCK TABLES `machine_column_configs` WRITE;
/*!40000 ALTER TABLE `machine_column_configs` DISABLE KEYS */;
/*!40000 ALTER TABLE `machine_column_configs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `machines`
--

DROP TABLE IF EXISTS `machines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
  `input_config_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`input_config_json`)),
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `category_id` (`category_id`),
  KEY `subcategory_id` (`subcategory_id`),
  KEY `idx_machines_section` (`section_id`),
  CONSTRAINT `machines_ibfk_1` FOREIGN KEY (`section_id`) REFERENCES `sections` (`id`) ON DELETE CASCADE,
  CONSTRAINT `machines_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `machines_ibfk_3` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=58 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `machines`
--

LOCK TABLES `machines` WRITE;
/*!40000 ALTER TABLE `machines` DISABLE KEYS */;
INSERT INTO `machines` VALUES (51,3,4,NULL,'testtt','12345',NULL,'1000',1,0,0.00,0.00,NULL,'2026-02-01 09:23:28','2026-02-02 06:12:18','{\"fields\":[\"sheath_thickness\",\"wire_gauge\",\"conductor_type\",\"compound_grade\",\"no_of_cores\",\"strip_length\",\"cable_diameter\"]}'),(52,3,5,NULL,'testtt Armoring ','12345_COPY_1770012588376',NULL,'1000',1,0,0.00,0.00,NULL,'2026-02-02 06:09:48','2026-02-02 06:18:13','{\"fields\":[]}'),(53,3,4,NULL,'testtt (Copy)','12345_COPY_1770012622055',NULL,'1000',1,0,0.00,0.00,NULL,'2026-02-02 06:10:22','2026-02-02 06:10:22',NULL),(54,3,4,NULL,'testtt (Copy)','12345_COPY_1770013022690',NULL,'1000',1,0,0.00,0.00,NULL,'2026-02-02 06:17:02','2026-02-02 06:17:02',NULL),(55,3,4,NULL,'testtt (Copy)','12345_COPY_1770013068836',NULL,'1000',1,0,0.00,0.00,NULL,'2026-02-02 06:17:48','2026-02-02 06:17:48',NULL),(56,10,4,NULL,'zsdxfcgv','xcvb',NULL,'cvb',1,0,0.00,0.00,NULL,'2026-02-03 18:32:28','2026-02-03 18:32:28','{\"fields\":[]}'),(57,3,4,NULL,'testtt (Copy)','12345_COPY_1770144284617',NULL,'1000',1,0,0.00,0.00,NULL,'2026-02-03 18:44:44','2026-02-03 18:44:44',NULL);
/*!40000 ALTER TABLE `machines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oc_stages`
--

DROP TABLE IF EXISTS `oc_stages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `oc_stages` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `display_order` int(11) DEFAULT 0,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_oc_stages_active` (`is_active`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oc_stages`
--

LOCK TABLES `oc_stages` WRITE;
/*!40000 ALTER TABLE `oc_stages` DISABLE KEYS */;
INSERT INTO `oc_stages` VALUES (1,'OC Stage',NULL,1,1,'2026-01-24 03:47:26','2026-01-24 03:47:26'),(2,'Conductor Stage',NULL,2,1,'2026-01-24 03:47:26','2026-01-24 03:47:26'),(3,'Insulation Stage',NULL,3,1,'2026-01-24 03:47:26','2026-01-24 03:47:26'),(4,'Laid up Stage',NULL,4,1,'2026-01-24 03:47:26','2026-01-24 03:47:26'),(5,'Outer Sheath',NULL,5,1,'2026-01-24 03:47:26','2026-01-24 03:47:26'),(7,'xdfghj','SZdxfcgvhbjn',6,1,'2026-02-03 18:41:03','2026-02-03 18:41:03');
/*!40000 ALTER TABLE `oc_stages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `production_entries`
--

DROP TABLE IF EXISTS `production_entries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
  `oc_stage_id` int(11) DEFAULT NULL,
  `addons_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`addons_data`)),
  `input_data_snapshot` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`input_data_snapshot`)),
  PRIMARY KEY (`id`),
  KEY `machine_id` (`machine_id`),
  KEY `employee_id` (`employee_id`),
  KEY `variant_id` (`variant_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_entries_date` (`date`),
  KEY `idx_entries_status` (`status`),
  KEY `fk_pe_oc_stage` (`oc_stage_id`),
  CONSTRAINT `fk_pe_oc_stage` FOREIGN KEY (`oc_stage_id`) REFERENCES `oc_stages` (`id`) ON DELETE SET NULL,
  CONSTRAINT `production_entries_ibfk_1` FOREIGN KEY (`machine_id`) REFERENCES `machines` (`id`) ON DELETE CASCADE,
  CONSTRAINT `production_entries_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  CONSTRAINT `production_entries_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `scheme_variants` (`id`) ON DELETE SET NULL,
  CONSTRAINT `production_entries_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `production_entries`
--

LOCK TABLES `production_entries` WRITE;
/*!40000 ALTER TABLE `production_entries` DISABLE KEYS */;
INSERT INTO `production_entries` VALUES (23,'as','2026-02-01','A',51,35,57,2344.00,'meters',NULL,2,0,NULL,0,NULL,'submitted',1,'2026-02-01 09:31:44',1,'2026-02-01 09:31:44','2026-02-01 09:31:44',4,NULL,NULL),(25,'123456','2026-02-02','A',51,35,57,4567.00,'meters',NULL,1,0,NULL,0,NULL,'submitted',1,'2026-02-02 04:19:32',1,'2026-02-02 04:19:32','2026-02-02 04:19:32',2,'[]','{}'),(28,'12345','2026-02-02','A',52,35,58,3456.00,'meters',NULL,2,0,NULL,0,NULL,'level1_approved',2,'2026-02-02 06:19:43',1,'2026-02-02 06:19:43','2026-02-02 06:20:45',2,'[]','{}'),(29,'sedrftgy','2026-02-03','A',51,37,57,4567.00,'meters',NULL,3,0,NULL,0,NULL,'level1_approved',2,'2026-02-03 18:39:38',1,'2026-02-03 18:39:38','2026-02-03 18:40:04',2,'[]','{}');
/*!40000 ALTER TABLE `production_entries` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `production_entry_employees`
--

DROP TABLE IF EXISTS `production_entry_employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `production_entry_employees` (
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
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `production_entry_employees`
--

LOCK TABLES `production_entry_employees` WRITE;
/*!40000 ALTER TABLE `production_entry_employees` DISABLE KEYS */;
INSERT INTO `production_entry_employees` VALUES (14,23,35,1,'2026-02-01 09:31:44'),(15,23,24,0,'2026-02-01 09:31:44'),(17,25,35,1,'2026-02-02 04:19:32'),(20,28,35,1,'2026-02-02 06:19:43'),(21,28,37,0,'2026-02-02 06:19:43'),(22,29,37,1,'2026-02-03 18:39:38'),(23,29,20,0,'2026-02-03 18:39:38'),(24,29,35,0,'2026-02-03 18:39:38');
/*!40000 ALTER TABLE `production_entry_employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'admin','Administrator','Full system access',NULL,'2026-01-14 17:35:31','2026-01-14 17:35:31'),(2,'operator','Operator','Can submit production data',NULL,'2026-01-14 17:35:31','2026-01-14 17:35:31'),(3,'shift_incharge','Shift Incharge','Level 1 approver',NULL,'2026-01-14 17:35:31','2026-01-14 17:35:31'),(4,'site_approver','Site Approver / HOD','Level 2 approver',NULL,'2026-01-14 17:35:31','2026-01-14 17:35:31'),(5,'hr','HR / Functional Head','Level 3 approver',NULL,'2026-01-14 17:35:31','2026-01-14 17:35:31'),(6,'viewer','Viewer','Read-only access',NULL,'2026-01-14 17:35:31','2026-01-14 17:35:31');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scheme_addons`
--

DROP TABLE IF EXISTS `scheme_addons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `scheme_addons` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `scheme_id` int(11) NOT NULL,
  `addon_name` varchar(255) NOT NULL,
  `addon_type` enum('PER_COUNT','PER_HOUR','FIXED_PER_SHIFT','PER_WORKER') DEFAULT 'PER_COUNT',
  `rate_value` decimal(10,4) NOT NULL,
  `rate_unit` varchar(50) DEFAULT NULL,
  `applicable_to_role` enum('ALL','OPERATOR_ONLY','HELPER_ONLY') DEFAULT 'ALL',
  `conditions_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`conditions_json`)),
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `scheme_id` (`scheme_id`),
  CONSTRAINT `scheme_addons_ibfk_1` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scheme_addons`
--

LOCK TABLES `scheme_addons` WRITE;
/*!40000 ALTER TABLE `scheme_addons` DISABLE KEYS */;
/*!40000 ALTER TABLE `scheme_addons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scheme_slabs`
--

DROP TABLE IF EXISTS `scheme_slabs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=156 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scheme_slabs`
--

LOCK TABLES `scheme_slabs` WRITE;
/*!40000 ALTER TABLE `scheme_slabs` DISABLE KEYS */;
INSERT INTO `scheme_slabs` VALUES (132,46,1,5000.00,10000.00,90.0000,'per_100_meter',NULL,NULL,NULL,'2026-01-26 05:51:02'),(133,47,1,10000.00,120001.00,9000.0000,'per_100_meter',NULL,NULL,NULL,'2026-01-26 06:04:03'),(137,50,1,1000.00,2000.00,10.0000,'per_100_meter',NULL,NULL,NULL,'2026-01-26 09:43:29'),(148,57,1,1000.00,5000.00,40.0000,'Rs_per_100mtr',NULL,NULL,NULL,'2026-02-01 09:24:15'),(149,58,1,1000.00,5000.00,40.0000,'Rs_per_100mtr',NULL,NULL,NULL,'2026-02-02 06:09:48'),(150,59,1,1000.00,5000.00,40.0000,'Rs_per_100mtr',NULL,NULL,NULL,'2026-02-02 06:10:22'),(151,60,1,1000.00,5000.00,40.0000,'Rs_per_100mtr',NULL,NULL,NULL,'2026-02-02 06:17:02'),(152,61,1,1000.00,5000.00,40.0000,'Rs_per_100mtr',NULL,NULL,NULL,'2026-02-02 06:17:48'),(155,64,1,1000.00,5000.00,40.0000,'Rs_per_100mtr',NULL,NULL,NULL,'2026-02-03 18:44:44');
/*!40000 ALTER TABLE `scheme_slabs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scheme_variants`
--

DROP TABLE IF EXISTS `scheme_variants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
  `rate_unit` enum('per_100_meter','Rs_per_100mtr','per_meter','Rs_per_mtr','per_kg','Rs_per_kg','per_100_kg','Rs_per_100kg','per_drum','Rs_per_drum','per_batch','Rs_per_batch','per_piece','Rs_per_pc','per_hour','Rs_per_hour','fixed_amount') DEFAULT 'per_100_meter',
  `baseline_qty` decimal(10,2) DEFAULT 0.00,
  `rounding_step` decimal(10,2) DEFAULT 0.00,
  `rounding_method` enum('FLOOR','CEIL','NONE') DEFAULT 'FLOOR',
  PRIMARY KEY (`id`),
  KEY `idx_variants_scheme` (`scheme_id`),
  CONSTRAINT `scheme_variants_ibfk_1` FOREIGN KEY (`scheme_id`) REFERENCES `incentive_schemes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=65 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scheme_variants`
--

LOCK TABLES `scheme_variants` WRITE;
/*!40000 ALTER TABLE `scheme_variants` DISABLE KEYS */;
INSERT INTO `scheme_variants` VALUES (46,47,'4004','{}',NULL,'meters',1,NULL,'2026-01-26 05:50:28','per_100_meter',0.00,0.00,'FLOOR'),(47,48,'00000','{}',NULL,'meters',1,NULL,'2026-01-26 06:03:44','per_100_meter',0.00,0.00,'FLOOR'),(50,49,'10-20','{}',NULL,'meters',1,NULL,'2026-01-26 09:43:04','per_100_meter',0.00,0.00,'FLOOR'),(57,63,'1000','{}',NULL,'meters',1,NULL,'2026-02-01 09:23:53','per_100_meter',0.00,0.00,'FLOOR'),(58,64,'1000','{}',NULL,'meters',1,NULL,'2026-02-02 06:09:48','per_100_meter',0.00,0.00,'FLOOR'),(59,65,'1000','{}',NULL,'meters',1,NULL,'2026-02-02 06:10:22','per_100_meter',0.00,0.00,'FLOOR'),(60,66,'1000','{}',NULL,'meters',1,NULL,'2026-02-02 06:17:02','per_100_meter',0.00,0.00,'FLOOR'),(61,67,'1000','{}',NULL,'meters',1,NULL,'2026-02-02 06:17:48','per_100_meter',0.00,0.00,'FLOOR'),(64,70,'1000','{}',NULL,'meters',1,NULL,'2026-02-03 18:44:44','per_100_meter',0.00,0.00,'FLOOR');
/*!40000 ALTER TABLE `scheme_variants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sections`
--

DROP TABLE IF EXISTS `sections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sections`
--

LOCK TABLES `sections` WRITE;
/*!40000 ALTER TABLE `sections` DISABLE KEYS */;
INSERT INTO `sections` VALUES (1,1,'COMPOUNDING','COMPOUNDIN','2026-01-14 17:36:48','2026-01-14 17:36:48'),(2,2,'PVC,ARMORING, REWINDING','PVC,ARMORI','2026-01-14 17:36:48','2026-01-14 17:36:48'),(3,3,'CONTROL CABLE','CONTROL CA','2026-01-14 17:36:48','2026-01-14 17:36:48'),(4,2,'CCV-1, CCV-3, CCV-4','CCV-1, CCV','2026-01-14 17:36:48','2026-01-14 17:36:48'),(5,4,'CCV-2 & Sio-Plas-2','CCV-2 & SI','2026-01-14 17:36:48','2026-01-14 17:36:48'),(6,5,'RUBBER','RUBBER','2026-01-14 17:36:48','2026-01-14 17:36:48'),(10,10,'12333','QWQW','2026-02-03 18:30:22','2026-02-03 18:30:22');
/*!40000 ALTER TABLE `sections` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subcategories`
--

DROP TABLE IF EXISTS `subcategories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subcategories`
--

LOCK TABLES `subcategories` WRITE;
/*!40000 ALTER TABLE `subcategories` DISABLE KEYS */;
/*!40000 ALTER TABLE `subcategories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_roles`
--

DROP TABLE IF EXISTS `user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_roles`
--

LOCK TABLES `user_roles` WRITE;
/*!40000 ALTER TABLE `user_roles` DISABLE KEYS */;
INSERT INTO `user_roles` VALUES (1,1,1,NULL,'2026-01-14 17:36:48'),(2,2,5,NULL,'2026-01-14 17:36:48'),(3,3,3,1,'2026-01-14 17:36:48'),(4,4,4,NULL,'2026-01-14 17:36:48'),(5,5,2,NULL,'2026-01-14 17:36:48'),(6,6,1,NULL,'2026-01-20 09:22:46'),(7,6,1,NULL,'2026-01-20 09:23:59'),(8,6,1,NULL,'2026-01-20 09:24:29');
/*!40000 ALTER TABLE `user_roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','$2a$10$gf8V32nhGDGkGdJDS5TVeOeYdXTr7ZGIar/hnz3KIXlw56YYGICc6','admin@ucl.com','System Administrator',NULL,NULL,1,'2026-02-04 09:24:12','2026-01-14 17:36:48','2026-02-04 09:24:12'),(2,'hr1','$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG','hr@ucl.com','Shashikant Kumar','HR001',NULL,1,'2026-01-15 05:58:12','2026-01-14 17:36:48','2026-01-15 05:58:12'),(3,'supervisor1','$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG','supervisor@ucl.com','DK Yadav','SUP001',NULL,1,'2026-01-15 06:06:35','2026-01-14 17:36:48','2026-01-15 06:06:35'),(4,'hod1','$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG','hod@ucl.com','Vikram Singh','HOD001',NULL,1,'2026-01-15 06:05:01','2026-01-14 17:36:48','2026-01-15 06:05:01'),(5,'operator1','$2a$10$3m8F7mr.dJXhfX0YqzwzWuVyQLYactD9WHbPfcaxPHsiiN78.0tqG','operator@ucl.com','Rajesh Kumar','EMP001',NULL,1,'2026-01-15 05:57:58','2026-01-14 17:36:48','2026-01-15 05:57:58'),(6,'testverify','$2a$10$Z8cx54.xtWOUHOWSSb3cuun.62wRq/BSGBAbm8W8Hn6W.zXK4rFEC',NULL,'Test Verify User','TEST001',NULL,1,'2026-01-20 09:58:53','2026-01-20 09:22:46','2026-01-20 09:58:53');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-02-04 16:42:52

-- 
-- MIGRATION: 006_enhance_employees.sql
-- 
ALTER TABLE employees ADD COLUMN IF NOT EXISTS photo_url VARCHAR(255) NULL;
ALTER TABLE employees MODIFY COLUMN employee_type ENUM('staff', 'operator', 'supervisor', 'admin') DEFAULT 'operator';
