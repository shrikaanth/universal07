-- ================================================================
-- Universal Cables Limited - Incentive Management System
-- MySQL Database Schema
-- Updated: 2026-01-11 (Dynamic Engine Support)
-- ================================================================

DROP DATABASE IF EXISTS universal_cables_incentive;
CREATE DATABASE universal_cables_incentive CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE universal_cables_incentive;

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

-- Machines Table
CREATE TABLE machines (
    id INT AUTO_INCREMENT PRIMARY KEY,
    section_id INT NOT NULL,
    category_id INT,
    subcategory_id INT,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(50) UNIQUE, -- Changed to nullable as per requirements
    machine_code VARCHAR(50), -- Added alias/code
    machine_type VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Legacy fields (kept for reference, but moved to machine_bonus_rules)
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

-- ================================================================
-- INCENTIVE STRUCTURE TABLES (DYNAMIC ENGINE)
-- ================================================================

-- Incentive Schemes (Header)
CREATE TABLE incentive_schemes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT NOT NULL,
    scheme_name VARCHAR(200) NOT NULL,
    
    -- Calculation Logic
    calculation_mode ENUM('FLAT_ON_TOTAL', 'INCREMENTAL_TIERS', 'ABOVE_THRESHOLD_ONLY') DEFAULT 'FLAT_ON_TOTAL',
    
    -- Validity & Meta
    effective_from DATE,
    effective_to DATE,
    source_ref VARCHAR(255) COMMENT 'Original Excel sheet name/row',
    is_active BOOLEAN DEFAULT TRUE,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Scheme Variants (e.g., Diameter Ranges, Compound Types, Voltage Class)
CREATE TABLE scheme_variants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    scheme_id INT NOT NULL,
    variant_name VARCHAR(200) NOT NULL COMMENT 'e.g. "Dia 0-20mm" or "Armoured"',
    
    -- Parameters JSON for flexible matching (e.g. { "min_dia": 0, "max_dia": 20 })
    param_json JSON,
    
    target_qty DECIMAL(10,2) COMMENT 'Base production target if applicable',
    target_unit VARCHAR(50) DEFAULT 'meters',
    
    is_active BOOLEAN DEFAULT TRUE,
    source_ref VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scheme_id) REFERENCES incentive_schemes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Scheme Slabs (Tiers)
CREATE TABLE scheme_slabs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    variant_id INT NOT NULL,
    slab_order INT DEFAULT 1,
    
    -- Range Definition
    from_qty DECIMAL(10,2) NOT NULL,
    to_qty DECIMAL(10,2) COMMENT 'NULL means AND ABOVE',
    
    -- Rate
    rate_value DECIMAL(10,4) NOT NULL,
    rate_unit VARCHAR(50) NOT NULL COMMENT 'Rs_per_100mtr, Rs_per_mtr, Rs_per_hour, fixed_amount',
    
    -- Advanced Rules
    calc_method VARCHAR(50) COMMENT 'Override scheme mode if needed',
    min_qualifier_json JSON COMMENT 'e.g. { "min_hours": 4 }',
    
    source_ref VARCHAR(255) COMMENT 'Original text like "5600-6400 mtr @Rs.2.00"',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (variant_id) REFERENCES scheme_variants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Machine Bonus Rules (e.g., Size Changeover, No Breakpoint Bonus)
CREATE TABLE machine_bonus_rules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    machine_id INT NOT NULL,
    bonus_type VARCHAR(100) NOT NULL COMMENT 'size_changeover, attendance, quality',
    amount DECIMAL(10,2) NOT NULL,
    unit VARCHAR(50) DEFAULT 'per_occurrence',
    
    rule_json JSON COMMENT 'Conditions e.g., { "min_changeovers": 1 }',
    is_active BOOLEAN DEFAULT TRUE,
    source_ref VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ================================================================
-- USER MANAGEMENT TABLES
-- ================================================================

-- Roles Table
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    permissions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Users Table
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

-- User Roles Junction Table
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

-- Employees Table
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
-- TRANSACTION TABLES (PRODUCTION & CALCULATION)
-- ================================================================

-- Production Entries Table (Updated for Dynamic Engine)
CREATE TABLE production_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date DATE NOT NULL,
    shift VARCHAR(10) NOT NULL,
    
    machine_id INT NOT NULL,
    employee_id INT NOT NULL,
    
    -- Linked Configuration
    variant_id INT COMMENT 'The specific scheme variant applied',
    
    -- Inputs
    qty DECIMAL(10,2) NOT NULL DEFAULT 0,
    qty_unit VARCHAR(50) DEFAULT 'meters',
    hours_run DECIMAL(5,2),
    workers_count INT DEFAULT 1,
    size_changeovers INT DEFAULT 0,
    faults_repaired INT DEFAULT 0,
    cable_diameter DECIMAL(10,2),
    oc_number VARCHAR(50),
    remarks TEXT,
    
    -- Access Control
    status ENUM('draft', 'submitted', 'approved', 'rejected') DEFAULT 'draft',
    created_by INT COMMENT 'User ID who entered data',
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (machine_id) REFERENCES machines(id) ON DELETE CASCADE,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (variant_id) REFERENCES scheme_variants(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Calculation Results (Stored Output)
CREATE TABLE incentive_calculations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    production_entry_id INT NOT NULL,
    
    scheme_id INT,
    variant_id INT,
    
    calculated_incentive_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    
    -- Detailed breakdown for transparency/audit
    breakdown_json JSON COMMENT 'Includes matched slabs, unit conversions, bonus details',
    
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (production_entry_id) REFERENCES production_entries(id) ON DELETE CASCADE,
    FOREIGN KEY (scheme_id) REFERENCES incentive_schemes(id) ON DELETE SET NULL,
    FOREIGN KEY (variant_id) REFERENCES scheme_variants(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ================================================================
-- APPROVAL WORKFLOW
-- ================================================================

-- Approval Matrix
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

-- Approval Logs (Updated link to production_entries)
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
-- SEED DEFAULT ROLES
-- ================================================================

INSERT INTO roles (name, display_name, description) VALUES
('admin', 'Administrator', 'Full system access'),
('operator', 'Operator', 'Can submit production data'),
('shift_incharge', 'Shift Incharge', 'Level 1 approver'),
('site_approver', 'Site Approver / HOD', 'Level 2 approver'),
('hr', 'HR / Functional Head', 'Level 3 approver'),
('viewer', 'Viewer', 'Read-only access');

-- ================================================================
-- INDEXES
-- ================================================================

CREATE INDEX idx_machines_section ON machines(section_id);
CREATE INDEX idx_variants_scheme ON scheme_variants(scheme_id);
CREATE INDEX idx_slabs_variant ON scheme_slabs(variant_id);
CREATE INDEX idx_entries_date ON production_entries(date);
CREATE INDEX idx_entries_status ON production_entries(status);
