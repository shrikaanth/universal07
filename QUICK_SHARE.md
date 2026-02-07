# ⚡ QUICK SHARE - 2 Minutes Setup

## 🚀 Method 1: ngrok (Recommended)

### Step 1: Install & Setup (1 minute)
```bash
# Install ngrok
brew install ngrok
# OR download from: https://ngrok.com/download

# Sign up at https://dashboard.ngrok.com (free)
# Get your authtoken and run:
ngrok config add-authtoken YOUR_TOKEN
```

### Step 2: Run Script (30 seconds)
```bash
chmod +x start-sharing-ngrok.sh
./start-sharing-ngrok.sh
```

### Step 3: Get URLs (30 seconds)
1. Open browser: http://127.0.0.1:4040
2. Copy the backend URL (e.g., `https://abc123.ngrok.io`)
3. Copy the frontend URL (e.g., `https://xyz789.ngrok.io`)

### Step 4: Update Config (30 seconds)
```bash
# Edit frontend/.env
echo "REACT_APP_API_URL=https://YOUR-BACKEND-URL.ngrok.io/api" > frontend/.env

# Restart frontend (Ctrl+C, then npm start)
```

### Step 5: Share! 🎉
Share the **frontend URL** with anyone!

---

## 🔗 Method 2: localtunnel (No Signup!)

### Step 1: Install (30 seconds)
```bash
npm install -g localtunnel
```

### Step 2: Run Script (30 seconds)
```bash
chmod +x start-sharing-localtunnel.sh
./start-sharing-localtunnel.sh
```

### Step 3: Update Config (30 seconds)
```bash
# Edit frontend/.env
echo "REACT_APP_API_URL=https://universal-backend.loca.lt/api" > frontend/.env

# Restart frontend
```

### Step 4: Share! 🎉
Share: `https://universal-frontend.loca.lt`

**Note:** Visitors need to click "Continue" on first visit.

---

## 📋 Manual Method (If scripts don't work)

### Terminal 1: Backend
```bash
cd backend
npm start
```

### Terminal 2: Frontend
```bash
cd frontend
npm start
```

### Terminal 3: Backend Tunnel
```bash
# For ngrok:
ngrok http 5001

# For localtunnel:
lt --port 5001 --subdomain universal-backend
```

### Terminal 4: Frontend Tunnel
```bash
# For ngrok:
ngrok http 3000

# For localtunnel:
lt --port 3000 --subdomain universal-frontend
```

### Update frontend/.env
```env
REACT_APP_API_URL=https://YOUR-BACKEND-URL/api
```

### Restart Frontend
Press Ctrl+C, then `npm start`

---

## ⚠️ Important

- ✅ Keep your computer ON
- ✅ Don't close terminal windows
- ✅ URLs change each restart (free tier)
- ✅ Share the FRONTEND URL, not backend

---

## 🎯 Which Method?

- **Quick Demo:** → localtunnel (no signup)
- **Professional:** → ngrok (stable URLs)
- **Long-term:** → Railway/Render (permanent URLs)

See `SHARE_APP_GUIDE.md` for cloud deployment options!

