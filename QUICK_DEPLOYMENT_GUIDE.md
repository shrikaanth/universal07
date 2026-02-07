# 🚀 Quick Hostinger Deployment Guide

## Deployment Package
**File:** `hostinger_deployment_20260204_041001.zip`  
**Size:** ~1.9 MB  
**Domain:** whitesmoke-cattle-281594.hostingersite.com

---

## ⚡ 5-Minute Deployment Steps

### 1. Upload Files (2 minutes)
- Login to Hostinger hPanel
- Go to **File Manager**
- Navigate to: `/domains/whitesmoke-cattle-281594.hostingersite.com/public_html/`
- **Delete all existing files** (if any)
- Upload and extract `hostinger_deployment_20260204_041001.zip`
- Extract all files to `public_html/`

### 2. Set Environment Variables (1 minute)
- In hPanel, go to **Node.js App** settings
- Click on your app or create new Node.js app
- Set these environment variables:

```
NODE_ENV=production
PORT=5001
DB_HOST=localhost
DB_USER=u109567155_uclu
DB_PASSWORD=Your_Database_Password_Here
DB_NAME=u109567155_ulcdb
DB_PORT=3306
JWT_SECRET=super_secret_jwt_key_For_Universal_Cables_2025!
JWT_EXPIRES_IN=24h
CORS_ORIGIN=https://whitesmoke-cattle-281594.hostingersite.com
```

### 3. Install Dependencies (1 minute)
- In hPanel, go to **SSH Access** or use **Terminal**
- Run:
```bash
cd /home/u109567155/domains/whitesmoke-cattle-281594.hostingersite.com/public_html
npm install --production
```

### 4. Import Database (1 minute)
- In hPanel, go to **phpMyAdmin**
- Select database: `u109567155_ulcdb`
- Click **Import** tab
- Choose file: `HOSTINGER_DATABASE.sql` (from the ZIP)
- Click **Go**

### 5. Restart Node.js App (30 seconds)
- In hPanel, go to **Node.js App**
- Click **Restart** button

---

## ✅ Verification

1. **Health Check:**
   - Visit: https://whitesmoke-cattle-281594.hostingersite.com/api/health
   - Should return: `{"status":"ok"}`

2. **Login:**
   - Visit: https://whitesmoke-cattle-281594.hostingersite.com
   - Username: `admin`
   - Password: `admin123`

---

## 🔧 Troubleshooting

### 503 Service Unavailable
- **Solution:** Restart Node.js app in hPanel

### Database Connection Error
- **Check:** Environment variables in Node.js app settings
- **Verify:** Database credentials match phpMyAdmin

### API Not Working
- **Check:** `.htaccess` file exists in `public_html/`
- **Verify:** Passenger configuration in `.htaccess`

### Frontend Not Loading
- **Check:** `public/` folder contains `index.html`
- **Verify:** All static files are uploaded

---

## 📁 File Structure

```
public_html/
├── server.js              # Main Node.js server
├── package.json          # Dependencies
├── .htaccess            # Apache/Passenger config
├── .env.example         # Environment template
├── public/              # Frontend React build
│   ├── index.html
│   └── static/
├── routes/              # API routes
├── config/              # Configuration
├── middleware/          # Auth middleware
├── services/            # Business logic
└── HOSTINGER_DATABASE.sql  # Database schema
```

---

## 📝 Important Notes

1. **Database Name:** `u109567155_ulcdb` (NOT `u109567155_ulcu`)
2. **Port:** Must be `5001` (as configured in Passenger)
3. **CORS:** Must match your domain exactly
4. **Password:** Update admin password after first login

---

## 🎯 Default Login Credentials

- **Username:** `admin`
- **Password:** `admin123`

**⚠️ IMPORTANT:** Change the admin password immediately after deployment!

---

## 📞 Support

If you encounter any issues:
1. Check hPanel Node.js app logs
2. Verify database connection in phpMyAdmin
3. Check `.htaccess` Passenger configuration
4. Ensure all environment variables are set correctly

---

**Deployment Time:** ~5 minutes  
**Status:** ✅ Ready to Deploy



