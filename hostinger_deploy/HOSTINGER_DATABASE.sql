-- ================================================================
-- Universal Cables Limited - Incentive Management System
-- HOSTINGER DATABASE SETUP
-- Database: u109567155_hello
-- Domain: whitesmoke-cattle-281594.hostingersite.com
-- Generated: 2026-02-03
-- ================================================================

-- Use existing database (do not drop/create)
USE u109567155_hello;

-- Drop existing tables (in reverse order due to foreign keys)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS approvals;
DROP TABLE IF EXISTS approval_matrix;
DROP TABLE IF EXISTS incentive_calculations;
DROP TABLE IF EXISTS production_entries;
DROP TABLE IF EXISTS production_entry_employees;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS machine_bonus_rules;
DROP TABLE IF EXISTS scheme_slabs;
DROP TABLE IF EXISTS scheme_variants;
DROP TABLE IF EXISTS scheme_addons;
DROP TABLE IF EXISTS incentive_schemes;
DROP TABLE IF EXISTS machine_categories;
DROP TABLE IF EXISTS machines;
DROP TABLE IF EXISTS oc_stages;
DROP TABLE IF EXISTS subcategories;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS sections;
DROP TABLE IF EXISTS departments;
DROP TABLE IF EXISTS divisions;
SET FOREIGN_KEY_CHECKS = 1;

-- ================================================================
-- MASTER DATA TABLES
-- ================================================================

-- Divisions Table
CREATE TABLE divisions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Departments Table
CREATE TABLE departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    division_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (division_id) REFERENCES divisions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_dept (division_id, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sections Table
CREATE TABLE sections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    department_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE,
    UNIQUE KEY unique_section (department_id, code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Categories Table
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Subcategories Table
CREATE TABLE subcategories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE,
    UNIQUE KEY unique_subcat (category_id, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- OC Stages Table
CREATE TABLE oc_stages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Machines Table
CREATE TABLE machines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    section_id INT NOT NULL,
    category_id INT,
    subcategory_id INT,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(50) UNIQUE,
    machine_code VARCHAR(50),
    machine_type VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    size_changeover_applicable BOOLEAN DEFAULT FALSE,
    size_changeover_incentive DECIMAL(10,2) DEFAULT 0,
    size_changeover_time_hours DECIMAL(5,2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (subcategory_id) REFERENCES subcategories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Machine Categories Junction Table (for multi-category support)
CREATE TABLE machine_categories (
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

-- ================================================================
-- INCENTIVE STRUCTURE TABLES
-- ================================================================

CREATE TABLE incentive_schemes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    calculation_mode ENUM('FLAT_ON_TOTAL', 'INCREMENTAL_TIERS', 'ABOVE_THRESHOLD_ONLY') DEFAULT 'FLAT_ON_TOTAL',
    effective_from DATE,
    effective_to DATE,
    source_ref VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE scheme_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    scheme_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    param_json JSON,
    target_qty DECIMAL(10,2),
    target_unit VARCHAR(50) DEFAULT 'meters',
    min_qty DECIMAL(10,2),
    max_qty DECIMAL(10,2),
    rate_unit VARCHAR(50) DEFAULT 'per_meter',
    is_active BOOLEAN DEFAULT TRUE,
    source_ref VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scheme_id) REFERENCES incentive_schemes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE scheme_slabs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    variant_id INT NOT NULL,
    slab_order INT DEFAULT 1,
    from_qty DECIMAL(10,2) NOT NULL,
    to_qty DECIMAL(10,2),
    rate_value DECIMAL(10,4) NOT NULL,
    rate_unit VARCHAR(50) NOT NULL,
    calc_method VARCHAR(50),
    min_qualifier_json JSON,
    source_ref VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (variant_id) REFERENCES scheme_variants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE scheme_addons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    scheme_id INT NOT NULL,
    addon_name VARCHAR(200) NOT NULL,
    addon_type VARCHAR(100) NOT NULL,
    calculation_method VARCHAR(100),
    value DECIMAL(10,2),
    unit VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scheme_id) REFERENCES incentive_schemes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE machine_bonus_rules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT NOT NULL,
    bonus_type VARCHAR(100) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    unit VARCHAR(50) DEFAULT 'per_occurrence',
    rule_json JSON,
    is_active BOOLEAN DEFAULT TRUE,
    source_ref VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ================================================================
-- USER MANAGEMENT TABLES
-- ================================================================

CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    permissions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    full_name VARCHAR(200) NOT NULL,
    employee_code VARCHAR(50),
    mobile VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE user_roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    section_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_role_section (user_id, role_id, section_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ================================================================
-- EMPLOYEE MASTER
-- ================================================================

CREATE TABLE employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_code VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(200) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    designation VARCHAR(100),
    department_id INT,
    section_id INT,
    reporting_manager_id INT,
    email VARCHAR(100),
    mobile VARCHAR(20),
    employee_type ENUM('staff', 'operator') DEFAULT 'operator',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE SET NULL,
    FOREIGN KEY (reporting_manager_id) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ================================================================
-- TRANSACTION TABLES
-- ================================================================

CREATE TABLE production_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    oc_number VARCHAR(50),
    date DATE NOT NULL,
    shift VARCHAR(10) NOT NULL,
    machine_id INT NOT NULL,
    employee_id INT,
    variant_id INT,
    qty DECIMAL(10,2) NOT NULL DEFAULT 0,
    qty_unit VARCHAR(50) DEFAULT 'meters',
    hours_run DECIMAL(5,2),
    workers_count INT DEFAULT 1,
    size_changeovers INT DEFAULT 0,
    faults_repaired INT DEFAULT 0,
    cable_diameter DECIMAL(10,2),
    remarks TEXT,
    status VARCHAR(20) DEFAULT 'draft',
    current_approval_level INT DEFAULT 1,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    oc_stage_id INT,
    addons_data LONGTEXT,
    input_data_snapshot LONGTEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL,
    FOREIGN KEY (variant_id) REFERENCES scheme_variants(id) ON DELETE SET NULL,
    FOREIGN KEY (oc_stage_id) REFERENCES oc_stages(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    KEY idx_entries_date (date),
    KEY idx_entries_status (status),
    KEY idx_entries_machine (machine_id),
    KEY idx_entries_employee (employee_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE production_entry_employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    production_entry_id INT NOT NULL,
    employee_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (production_entry_id) REFERENCES production_entries(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    UNIQUE KEY unique_entry_employee (production_entry_id, employee_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE incentive_calculations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    production_entry_id INT NOT NULL,
    scheme_id INT,
    variant_id INT,
    calculated_amount DECIMAL(10,2) DEFAULT 0,
    calculated_incentive_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    calculation_details LONGTEXT,
    breakdown_json LONGTEXT,
    status VARCHAR(20) DEFAULT 'PENDING',
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (production_entry_id) REFERENCES production_entries(id) ON DELETE CASCADE,
    FOREIGN KEY (scheme_id) REFERENCES incentive_schemes(id) ON DELETE SET NULL,
    FOREIGN KEY (variant_id) REFERENCES scheme_variants(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ================================================================
-- APPROVAL WORKFLOW
-- ================================================================

CREATE TABLE approval_matrix (
    id INT AUTO_INCREMENT PRIMARY KEY,
    section_id INT NOT NULL,
    approval_level INT NOT NULL,
    approver_user_id INT NOT NULL,
    approver_type VARCHAR(50),
    is_primary BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
    FOREIGN KEY (approver_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE approvals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    production_entry_id INT NOT NULL,
    approval_level INT NOT NULL,
    approver_user_id INT NOT NULL,
    action ENUM('approved', 'rejected', 'modified') NOT NULL,
    original_quantity DECIMAL(10,2),
    modified_quantity DECIMAL(10,2),
    comments TEXT,
    approved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (production_entry_id) REFERENCES production_entries(id) ON DELETE CASCADE,
    FOREIGN KEY (approver_user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ================================================================
-- INDEXES
-- ================================================================

CREATE INDEX idx_machines_section ON machines(section_id);
CREATE INDEX idx_variants_scheme ON scheme_variants(scheme_id);
CREATE INDEX idx_slabs_variant ON scheme_slabs(variant_id);
CREATE INDEX idx_machine_categories_machine ON machine_categories(machine_id);
CREATE INDEX idx_machine_categories_category ON machine_categories(category_id);
CREATE INDEX idx_oc_stages_active ON oc_stages(is_active);

-- ================================================================
-- SEED DATA
-- ================================================================

-- Roles
INSERT INTO roles (name, display_name, description) VALUES
('admin', 'Administrator', 'Full system access'),
('operator', 'Operator', 'Can submit production data'),
('shift_incharge', 'Shift Incharge', 'Level 1 approver'),
('site_approver', 'Site Approver / HOD', 'Level 2 approver'),
('hr', 'HR / Functional Head', 'Level 3 approver'),
('viewer', 'Viewer', 'Read-only access');

-- Admin User (password: admin123)
INSERT INTO users (username, password_hash, full_name, email, is_active) VALUES
('admin', '$2a$10$rQnM1vGJwL3K8hXkL.Xx8uYqYH6C5dYqZ8vG6h6Wx7QfZkZjK.Xy2', 'System Administrator', 'admin@universalcables.com', TRUE);

-- Assign admin role
INSERT INTO user_roles (user_id, role_id) VALUES (1, 1);

-- OC Stages
INSERT INTO oc_stages (name, display_order, is_active) VALUES
('OC Stage', 1, TRUE),
('Conductor Stage', 2, TRUE),
('Insulation Stage', 3, TRUE),
('Laid up Stage', 4, TRUE),
('Outer Sheath', 5, TRUE);

-- Sample Division
INSERT INTO divisions (name, code) VALUES ('Cable Division', 'CABLE');

-- Sample Department
INSERT INTO departments (division_id, name, code) VALUES (1, 'Production', 'PROD');

-- Sample Section
INSERT INTO sections (department_id, name, code) VALUES (1, 'Extrusion', 'EXT');

-- Sample Category
INSERT INTO categories (name, description) VALUES ('Power Cables', 'Power cable production');

-- ================================================================
-- DONE!
-- Login: admin / admin123
-- ================================================================
