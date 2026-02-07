# 🚀 Complete Deployment Guide - Universal Cables Incentive System

## 📦 Package: `04-02-26hdp.zip`

**Size:** ~480KB  
**Date:** February 4, 2026  
**Status:** ✅ Ready for Production

---

## 📋 What's Included

### Core Application Files
- ✅ `server.js` - Main Node.js server (bulletproof error handling)
- ✅ `server-minimal.js` - Backup minimal server (if main fails)
- ✅ `package.json` - Dependencies list
- ✅ `.htaccess` - Apache/Passenger configuration
- ✅ `public/` - Frontend React build (complete)

### Backend Components
- ✅ `routes/` - All API routes (auth, master, production, reports, etc.)
- ✅ `config/` - Database configuration (IPv4 fix included)
- ✅ `middleware/` - Authentication middleware
- ✅ `services/` - Business logic (incentive calculation engine)
- ✅ `utils/` - Utility functions
- ✅ `seeders/` - Database seeders

### Database Files
- ✅ `HOSTINGER_DATABASE.sql` - Complete database schema
- ✅ `ULTIMATE_LOGIN_FIX.sql` - Admin user setup
- ✅ `FIX_DB_PERMISSIONS.sql` - Database permissions fix

### Fix Scripts
- ✅ `FIX_503_NOW.sh` - Emergency 503 fix (run via SSH)
- ✅ `DIAGNOSE_503.sh` - Comprehensive diagnostic tool
- ✅ `QUICK_503_FIX.sh` - Quick fix script
- ✅ `QUICK_IPV6_FIX.sh` - IPv6 connection fix
- ✅ `UPDATE_DB_HOST.sh` - Database host update

### Documentation
- ✅ `EMERGENCY_503_FIX.md` - Step-by-step 503 fix guide
- ✅ `FIX_503_ERROR.md` - Detailed troubleshooting
- ✅ `IMMEDIATE_IPV6_FIX.md` - IPv6 connection guide
- ✅ `DB_CONNECTION_FIX.md` - Database connection guide

---

## 🚀 Quick Deployment Steps

### Step 1: Upload Files
1. Login to **Hostinger hPanel**
2. Go to **File Manager**
3. Navigate to: `/home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html/`
4. Upload `04-02-26hdp.zip`
5. Extract all files (right-click → Extract)

### Step 2: Set Environment Variables
**Option A: Via hPanel (Recommended)**
1. Go to **Domains** → **Manage**
2. Find: `whitesmoke-cattle-281594.hostingersite.com`
3. Click **Node.js** or **Applications**
4. Set environment variables:
   ```
   NODE_ENV=production
   PORT=5001
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=u109567155_helloworld
   DB_PASSWORD=Shri9424@#
   DB_NAME=u109567155_hello
   JWT_SECRET=super_secret_jwt_key_For_Universal_Cables_2025!
   JWT_EXPIRES_IN=24h
   CORS_ORIGIN=https://whitesmoke-cattle-281594.hostingersite.com
   ```

**Option B: Via SSH (Create .env file)**
```bash
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
cat > .env << 'EOF'
NODE_ENV=production
PORT=5001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=u109567155_helloworld
DB_PASSWORD=Shri9424@#
DB_NAME=u109567155_hello
JWT_SECRET=super_secret_jwt_key_For_Universal_Cables_2025!
JWT_EXPIRES_IN=24h
CORS_ORIGIN=https://whitesmoke-cattle-281594.hostingersite.com
EOF
```

### Step 3: Install Dependencies
**Via SSH:**
```bash
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
npm install --production
```

**Or run the fix script (does everything):**
```bash
bash FIX_503_NOW.sh
```

### Step 4: Import Database
1. Go to **phpMyAdmin** in hPanel
2. Select database: `u109567155_hello`
3. Click **Import**
4. Upload `HOSTINGER_DATABASE.sql`
5. Click **Go**

**Then run login fix:**
```sql
-- Run this in phpMyAdmin SQL tab
-- Or upload ULTIMATE_LOGIN_FIX.sql
```

### Step 5: Configure Node.js App in hPanel
1. Go to **Domains** → **Manage** → **Node.js**
2. Find your app: `whitesmoke-cattle-281594.hostingersite.com`
3. Verify settings:
   - **Startup file:** `server.js`
   - **App root:** `/public_html`
   - **Node.js version:** `22.x` (or latest)
4. Click **RESTART**

### Step 6: Verify Deployment
1. Wait 60 seconds after restart
2. Test health endpoint:
   ```
   https://whitesmoke-cattle-281594.hostingersite.com/api/health
   ```
   Should return:
   ```json
   {
     "status": "ok",
     "message": "Universal Cables Incentive Management System API is running",
     "timestamp": "..."
   }
   ```
3. Test login:
   - URL: `https://whitesmoke-cattle-281594.hostingersite.com`
   - Username: `admin`
   - Password: `admin123`

---

## 🔧 Troubleshooting

### If you get 503 Error:
1. **Run fix script via SSH:**
   ```bash
   bash FIX_503_NOW.sh
   ```
2. **Restart app from hPanel**
3. **Check error logs:**
   ```bash
   tail -50 ~/logs/error.log
   ```

### If you get Database Error:
1. **Verify .env file exists and has correct credentials**
2. **Run IPv6 fix:**
   ```bash
   bash QUICK_IPV6_FIX.sh
   ```
3. **Check database permissions:**
   ```sql
   -- Run FIX_DB_PERMISSIONS.sql in phpMyAdmin
   ```

### If Login Fails:
1. **Run login fix SQL:**
   ```sql
   -- Upload and run ULTIMATE_LOGIN_FIX.sql in phpMyAdmin
   ```
2. **Verify admin user exists:**
   ```sql
   SELECT * FROM users WHERE username = 'admin';
   ```

### If Routes Don't Work:
- The server.js now has error handling - routes that fail won't crash the app
- Check logs for specific route errors
- All routes are loaded with try-catch protection

---

## 📊 Default Login Credentials

- **Username:** `admin`
- **Password:** `admin123`

**⚠️ IMPORTANT:** Change password after first login!

---

## 🔐 Security Checklist

- [ ] Change admin password after first login
- [ ] Verify `.env` file is not publicly accessible
- [ ] Check that JWT_SECRET is strong and unique
- [ ] Ensure CORS_ORIGIN is set correctly
- [ ] Verify database credentials are correct

---

## 📞 Support

If issues persist:
1. Run `DIAGNOSE_503.sh` via SSH for detailed diagnostics
2. Check error logs: `tail -50 ~/logs/error.log`
3. Verify all environment variables are set correctly
4. Ensure Node.js app is running in hPanel

---

## ✅ Success Indicators

- ✅ `/api/health` returns `{"status":"ok"}`
- ✅ Login page loads without errors
- ✅ Can login with admin/admin123
- ✅ Dashboard loads successfully
- ✅ No errors in browser console
- ✅ No 503/500 errors

---

## 📝 Notes

- **IPv4 Fix:** Database connection is forced to use IPv4 (127.0.0.1) to prevent IPv6 issues
- **Error Handling:** All routes are loaded with try-catch - app won't crash if one route fails
- **Passenger Compatible:** Server detects Passenger and doesn't call `app.listen()`
- **Frontend Included:** Complete React build is in `public/` folder

---

**Package Version:** 04-02-26hdp  
**Last Updated:** February 4, 2026  
**Status:** ✅ Production Ready


