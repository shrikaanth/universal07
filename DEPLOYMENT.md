# Universal Cables Limited - Production Deployment Guide

This guide covers deploying the Universal Cables Limited Incentive Management System to Hostinger.

## 📋 Prerequisites

- **Node.js**: Version 14.x or higher
- **npm**: Version 6.x or higher  
- **Database Access**: MySQL database credentials from Hostinger
- **Server Access**: SSH or File Manager access to Hostinger hosting

## 🔧 Environment Setup

### Backend Environment Configuration

1. Navigate to the `backend` directory
2. Copy the production environment template:
   ```bash
   cp .env.production .env
   ```
3. The `.env` file contains your Hostinger database credentials:
   ```
   DB_HOST=localhost
   DB_USER=u109567155_universal
   DB_PASSWORD=Universal@2026@#$
   DB_NAME=u109567155_universal
   PORT=5001
   NODE_ENV=production
   CORS_ORIGIN=https://lightyellow-lapwing-816511.hostingersite.com
   ```

### Frontend Environment Configuration

1. Navigate to the `frontend` directory
2. Copy the production environment template:
   ```bash
   cp .env.production .env
   ```
3. The `.env` file contains the production API URL:
   ```
   REACT_APP_API_URL=https://lightyellow-lapwing-816511.hostingersite.com/api
   ```

## 💾 Database Setup

### 1. Upload Database Schema

Access your Hostinger MySQL database through phpMyAdmin or command line:

1. **Via phpMyAdmin**:
   - Log into your Hostinger control panel
   - Navigate to phpMyAdmin
   - Select database: `u109567155_universal`
   - Go to the "Import" tab
   - Upload `backend/database-schema.sql`
   - Click "Go" to execute

2. **Via Command Line** (if SSH access available):
   ```bash
   mysql -u u109567155_universal -p u109567155_universal < backend/database-schema.sql
   ```
   Enter password: `Universal@2026@#$`

### 2. Verify Database Structure

After import, verify the following tables exist:
- `users`
- `divisions`
- `departments`
- `sections`
- `machines`
- `employees`
- `incentive_schemes`
- `production_entries`
- And other application tables

## 🚀 Backend Deployment

### Option 1: Direct Deployment (Shared Hosting)

1. **Install Dependencies**:
   ```bash
   cd backend
   npm install --production
   ```

2. **Test Database Connection**:
   ```bash
   node -e "require('dotenv').config(); const {testConnection} = require('./config/database'); testConnection();"
   ```

3. **Start Server**:
   ```bash
   npm start
   ```

4. **Setup Process Manager** (if available):
   ```bash
   npm install -g pm2
   pm2 start server.js --name ucl-backend
   pm2 save
   pm2 startup
   ```

### Option 2: Using Node.js Hosting Features

If Hostinger provides Node.js hosting:

1. Upload the `backend` directory to your hosting
2. Set the startup file to `server.js`
3. Configure environment variables in hosting panel
4. Restart the Node.js application

## 🌐 Frontend Build & Deployment

### 1. Build the Frontend

From your local machine:

```bash
cd frontend
npm install
npm run build
```

This creates an optimized production build in the `frontend/build` directory.

### 2. Upload to Hostinger

**Via File Manager**:
1. Log into Hostinger File Manager
2. Navigate to `public_html` (or your web root)
3. Upload all files from `frontend/build` directory
4. Ensure `.htaccess` is configured for React Router

**Via FTP**:
1. Connect to FTP server: `ftp.yourdomain.com`
2. Upload `frontend/build/*` to `public_html/`

### 3. Configure `.htaccess` for React Router

Create or update `.htaccess` in your web root:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteCond %{REQUEST_FILENAME} !-l
  RewriteRule . /index.html [L]
</IfModule>
```

## 🔍 Verification Steps

### 1. Test Backend API

```bash
curl https://lightyellow-lapwing-816511.hostingersite.com/api/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "Universal Cables Incentive Management System API is running",
  "timestamp": "2026-01-12T..."
}
```

### 2. Test Frontend

1. Open browser: `https://lightyellow-lapwing-816511.hostingersite.com`
2. Verify login page loads
3. Test login with demo credentials (if seeded)

### 3. Test Database Connection

From backend directory:
```bash
node check-db.js
```

Should show counts for divisions, departments, machines, etc.

## 🔐 Security Checklist

- ✅ `.env` files are NOT committed to Git (check `.gitignore`)
- ✅ `JWT_SECRET` changed from default value
- ✅ Database password is strong
- ✅ CORS configured to only allow your frontend domain
- ✅ `NODE_ENV` set to `production`

## 📊 Monitoring & Maintenance

### View Application Logs

If using PM2:
```bash
pm2 logs ucl-backend
```

### Restart Backend
```bash
pm2 restart ucl-backend
```

### Update Application

1. **Pull Latest Code**:
   ```bash
   git pull origin main
   ```

2. **Update Backend**:
   ```bash
   cd backend
   npm install
   pm2 restart ucl-backend
   ```

3. **Update Frontend**:
   ```bash
   cd frontend
   npm install
   npm run build
   # Upload build/* to hosting
   ```

## 🆘 Troubleshooting

### Backend Won't Connect to Database

1. Verify credentials in `.env` file
2. Check database server is running
3. Verify hostname is `localhost` (not external IP)
4. Test connection:
   ```bash
   mysql -u u109567155_universal -p -h localhost u109567155_universal
   ```

### Frontend Shows "Network Error"

1. Check `REACT_APP_API_URL` in frontend `.env`
2. Verify backend is running and accessible
3. Check CORS configuration in backend
4. Open browser console for detailed error messages

### 404 Errors on Frontend Routes

1. Verify `.htaccess` is properly configured
2. Check Apache `mod_rewrite` is enabled
3. Ensure files uploaded to correct directory

## 📞 Support

For hosting-specific issues, contact Hostinger support with:
- Database: `u109567155_universal`
- Domain: `lightyellow-lapwing-816511.hostingersite.com`

---

**Deployment Date**: January 12, 2026  
**Last Updated**: January 12, 2026
