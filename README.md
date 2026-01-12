# Universal Cables Limited - Incentive Management System

A comprehensive web-based incentive management system for Universal Cables Limited to automate production incentive calculations, submissions, and multi-level approvals across divisions, departments, and machines.

## 🚀 Features

- **Multi-level Approval Workflow**: 3-tier approval system (Shift Incharge → Site Approver → HR)
- **Dynamic Incentive Calculation**: Automatic calculation based on machine-specific slabs and production metrics
- **Role-Based Access Control**: Operators, Supervisors, Site Approvers, HR, and Admin roles
- **Real-time Dashboard**: Track submissions, approvals, and incentive statistics
- **Comprehensive Reporting**: Filter by date, division, department, section, machine, or employee
- **28+ Incentive Schemes**: Support for diameter-based and quantity-based calculations

## 📋 Prerequisites

- **XAMPP** (or standalone MySQL 5.7+)
- **Node.js** (v14+)
- **npm** (v6+)
- **Web Browser** (Chrome, Firefox, Edge)

## 🔧 Installation

### 1. Database Setup

1. Start XAMPP and ensure MySQL is running
2. Open phpMyAdmin at `http://localhost/phpmyadmin`
3. Import the database schema:
   ```bash
   # Option 1: Using phpMyAdmin
   - Click "Import" tab
   - Choose file: backend/database-schema.sql
   - Click "Go"

   # Option 2: Using MySQL command line (if available in PATH)
   mysql -u root -p < backend/database-schema.sql
   ```

4. Verify database `universal_cables_incentive` is created with 15+ tables

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies (already done if following guide)
npm install

# Configure environment (update .env if needed)
# Default settings work with XAMPP MySQL with no root password

# Seed the database with master data
npm run seed

# Start the backend server
npm start
```

Backend will run on: **http://localhost:5000**

### 3. Frontend Setup

```bash
# Navigate to frontend directory  
cd frontend

# Install dependencies
npm install

# Start the React development server
npm start
```

Frontend will open automatically at: **http://localhost:3000**

## 👥 Default Login Credentials

After running the seeder (`npm run seed`), use these credentials:

| Role | Username | Password | Access Level |
|------|----------|----------|--------------|
| **Admin** | admin | password123 | Full system access |
| **HR** | hr1 | password123 | Final approvals, reports |
| **Site Approver** | hod1 | password123 | Level 2 approvals |
| **Supervisor** | supervisor1 | password123 | Level 1 approvals |
| **Operator** | operator1 | password123 | Submit production data |

## 📁 Project Structure

```
Universal Cables Limited/
├── backend/
│   ├── config/
│   │   └── database.js          # MySQL connection pool
│   ├── middleware/
│   │   └── auth.js               # JWT authentication
│   ├── routes/
│   │   ├── auth.routes.js        # Login, logout
│   │   ├── master.routes.js      # Master data APIs
│   │   ├── production.routes.js  # Production entry
│   │   ├── approval.routes.js    # Multi-level approvals
│   │   ├── dashboard.routes.js   # Statistics
│   │   └── report.routes.js      # Reports
│   ├── seeders/
│   │   └── masterDataSeeder.js   # Populate from Excel
│   ├── utils/
│   │   └── incentiveCalculator.js # Core calculation logic
│   ├── .env                      # Environment config
│   ├── package.json
│   ├── server.js                 # Express server
│   └── database-schema.sql       # Complete schema
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/           # React components
│   │   ├── pages/                # Page components
│   │   ├── api/                  # Axios configuration
│   │   ├── context/              # Auth context
│   │   └── App.js
│   └── package.json
├── Master_Details.xlsx
├── UserLogin-Section wise supervisor list.xlsx
└── README.md
```

## 🔄 Workflow

### Production Entry Flow
1. **Operator** logs in and submits production data
2. **System** calculates incentive based on machine slabs
3. **Shift Incharge** (Level 1) reviews and approves/rejects
4. **Site Approver/HOD** (Level 2) reviews and approves
5. **HR** (Level 3) gives final approval
6. Entry status becomes "Approved" and ready for payment

### Incentive Calculation
- Fetches machine-specific incentive scheme
- Applies slab rules based on:
  - Production quantity (meters/pieces)
  - Cable diameter (for diameter-based schemes)
  - Progressive or compound slabs
- Adds size-change incentive if applicable
- Returns detailed breakdown with slab-wise calculation

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Master Data
- `GET /api/master/divisions` - All divisions
- `GET /api/master/departments/:divisionId` - Departments by division
- `GET /api/master/sections/:departmentId` - Sections by department
- `GET /api/master/machines/:sectionId` - Machines by section
- `GET /api/master/scheme/:machineId` - Incentive scheme for machine

### Production
- `POST /api/production/calculate-preview` - Preview calculation
- `POST /api/production/submit` - Submit production entry
- `GET /api/production/my-submissions` - User's submissions

### Approvals
- `GET /api/approvals/level1/pending` - Level 1 pending
- `POST /api/approvals/level1/:id/approve` - Approve at Level 1
- `POST /api/approvals/level1/:id/reject` - Reject at Level 1
- (Similar endpoints for level2 and hr)

### Dashboard & Reports
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/reports/incentive-summary` - Filtered report
- `GET /api/reports/employee/:employeeId` - Employee report

## 🧪 Testing

```bash
# Test backend API
curl http://localhost:5000/api/health

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

## 📊 Database Schema

Key tables:
- `divisions`, `departments`, `sections` - Organizational hierarchy
- `machines`, `categories`, `subcategories` - Machine master
- `incentive_schemes`, `incentive_slabs` - Scheme configuration
- `users`, `roles`, `user_roles` - User management
- `employees` - Employee master
- `production_entries` - Production submissions
- `approvals` - Approval history
- `approval_matrix` - Approval hierarchy

## 🤝 Troubleshooting

**Database connection fails:**
- Ensure XAMPP MySQL is running
- Check `.env` file has correct credentials
- Verify database exists in phpMyAdmin

**Port 3000 or 5000 already in use:**
- Change PORT in backend/.env
- Update REACT_APP_API_URL in frontend

**Seeder fails:**
- Check Excel files exist in root directory
- Ensure database is created first
- Run schema.sql before seeder

## 📝 License

Proprietary - Universal Cables Limited

## 👨‍💻 Support

For support, contact the IT department or system administrator.
