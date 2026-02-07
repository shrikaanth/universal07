# 🚨 EMERGENCY 503 FIX - Step by Step

## If you're getting 503 error RIGHT NOW:

### **STEP 1: Restart App from hPanel (90% of cases)**
1. Login to **Hostinger hPanel**
2. Go to **Domains** → **Manage**
3. Find: `whitesmoke-cattle-281594.hostingersite.com`
4. Click **Node.js** or **Applications**
5. Click **RESTART** button
6. Wait **60 seconds**
7. Test: `https://whitesmoke-cattle-281594.hostingersite.com/api/health`

**If this works, you're done! ✅**

---

### **STEP 2: If still 503, run diagnostic via SSH**

```bash
# SSH into Hostinger
ssh -p 65002 u109567155@46.28.47.67

# Navigate to app directory
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html

# Run diagnostic script
bash DIAGNOSE_503.sh
```

This will:
- ✅ Check/create .env file
- ✅ Install missing dependencies
- ✅ Test database connection
- ✅ Verify server.js syntax
- ✅ Show error logs

---

### **STEP 3: Manual Quick Fixes**

#### Fix 1: Create/Update .env file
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

#### Fix 2: Install Dependencies
```bash
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
npm install --production
```

#### Fix 3: Verify .htaccess
```bash
cat .htaccess
```

Should contain:
```apache
PassengerAppRoot /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
PassengerAppType node
PassengerStartupFile server.js
PassengerNodejs /opt/alt/alt-nodejs22/root/bin/node
```

#### Fix 4: Restart from hPanel
- Go to hPanel → Domains → Node.js → **RESTART**

---

### **STEP 4: Check hPanel Node.js Settings**

In Hostinger hPanel, verify:
- ✅ **Startup file**: `server.js`
- ✅ **App root**: `/public_html`
- ✅ **Node.js version**: `22.x` (or latest available)
- ✅ **Environment variables**: All set correctly (see .env above)

---

### **STEP 5: Check Error Logs**

```bash
# SSH into Hostinger
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html

# Check Passenger logs
tail -50 ~/logs/error.log

# Or check app-specific logs
tail -50 ~/logs/nodejs.log
```

Look for:
- Database connection errors
- Missing module errors
- Syntax errors in server.js
- Port already in use errors

---

## Common Causes & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| 503 Service Unavailable | App not running | Restart from hPanel |
| Module not found | Missing dependencies | Run `npm install --production` |
| Database error | Wrong credentials | Update .env file |
| Syntax error | Bad server.js | Check server.js syntax |
| Port in use | App already running | Restart from hPanel |

---

## Still Not Working?

1. **Check if Passenger is enabled** in hPanel
2. **Verify Node.js app is created** in hPanel
3. **Check file permissions**: `chmod 755 server.js`
4. **Contact Hostinger support** with error logs

---

## Success Indicators

✅ `https://whitesmoke-cattle-281594.hostingersite.com/api/health` returns:
```json
{
  "status": "ok",
  "message": "Universal Cables Incentive Management System API is running",
  "timestamp": "..."
}
```

✅ Login page loads without 503 error
✅ No errors in browser console

---

**Most common fix: Just restart the app from hPanel! 🚀**

