# FIX: 503 Service Unavailable Error

## Problem
Getting `503 Service Unavailable` error on Hostinger.

## Root Causes
1. **Node.js app not running** - Passenger can't start the app
2. **Missing dependencies** - `node_modules` not installed
3. **Database connection blocking startup** - App crashes before starting
4. **Wrong Passenger configuration** - `.htaccess` misconfigured
5. **App trying to listen on port** - Passenger manages the server, app shouldn't call `app.listen()`

## Solutions

### Solution 1: Restart App from hPanel (Try This First)
1. Login to **Hostinger hPanel**
2. Go to **Domains** → **Manage**
3. Find your domain: `whitesmoke-cattle-281594.hostingersite.com`
4. Click **Node.js** or **Applications**
5. Click **Restart** or **Restart App**
6. Wait 30 seconds
7. Test: `https://whitesmoke-cattle-281594.hostingersite.com/api/health`

### Solution 2: Install Dependencies via SSH
```bash
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
npm install --production
```

### Solution 3: Check Error Logs
```bash
# SSH into Hostinger
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html

# Check Passenger logs
tail -f ~/logs/error.log

# Or check app logs
cat ~/logs/nodejs.log
```

### Solution 4: Verify .env File
```bash
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
cat .env
```

**Must have:**
```env
NODE_ENV=production
PORT=5001
DB_HOST=127.0.0.1
DB_USER=u109567155_helloworld
DB_PASSWORD=Shri9424@#
DB_NAME=u109567155_hello
JWT_SECRET=super_secret_jwt_key_For_Universal_Cables_2025!
CORS_ORIGIN=https://whitesmoke-cattle-281594.hostingersite.com
```

### Solution 5: Verify .htaccess
```bash
cat .htaccess
```

**Should have:**
```apache
PassengerAppRoot /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
PassengerAppType node
PassengerStartupFile server.js
PassengerNodejs /opt/alt/alt-nodejs22/root/bin/node
```

### Solution 6: Test Database Connection
```bash
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
node -e "require('dotenv').config(); const mysql = require('mysql2/promise'); (async () => { try { const conn = await mysql.createConnection({host: '127.0.0.1', user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, family: 4}); await conn.query('SELECT 1'); console.log('✅ DB OK'); conn.end(); } catch(e) { console.error('❌ DB Error:', e.message); } })();"
```

## Quick Fix Checklist
- [ ] Restart app from hPanel
- [ ] Verify `.env` file exists and has correct values
- [ ] Run `npm install --production` via SSH
- [ ] Check error logs for specific errors
- [ ] Verify `.htaccess` configuration
- [ ] Test database connection

## Most Common Fix
**Just restart the app from hPanel!** This fixes 90% of 503 errors.

---

**Updated server.js now handles Passenger correctly - app won't try to listen on port when running under Passenger.**


