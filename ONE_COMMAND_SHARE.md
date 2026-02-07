# ⚡ ONE COMMAND SHARE

## 🚀 Fastest Way to Share Your App

### Option 1: ngrok (2 commands)

```bash
# Terminal 1: Start everything
./start-sharing-ngrok.sh

# Terminal 2: Get URLs
open http://127.0.0.1:4040
```

Then update `frontend/.env` and restart frontend!

---

### Option 2: localtunnel (2 commands)

```bash
# Install once (if not installed)
npm install -g localtunnel

# Start everything
./start-sharing-localtunnel.sh
```

Then update `frontend/.env` with: `REACT_APP_API_URL=https://universal-backend.loca.lt/api`

---

### Option 3: Manual (4 terminals)

```bash
# Terminal 1
cd backend && npm start

# Terminal 2
cd frontend && npm start

# Terminal 3 (Backend tunnel)
ngrok http 5001
# OR
lt --port 5001 --subdomain universal-backend

# Terminal 4 (Frontend tunnel)
ngrok http 3000
# OR
lt --port 3000 --subdomain universal-frontend
```

---

## 📝 Quick Config Update

After getting your backend URL, run:

```bash
# For ngrok
echo "REACT_APP_API_URL=https://YOUR-BACKEND-URL.ngrok.io/api" > frontend/.env

# For localtunnel
echo "REACT_APP_API_URL=https://universal-backend.loca.lt/api" > frontend/.env
```

Then restart frontend (Ctrl+C, then `npm start`)

---

## 🎯 Share This URL

**Frontend URL** (from ngrok/localtunnel) - Share this with anyone!

Example:
- `https://xyz789.ngrok.io` (ngrok)
- `https://universal-frontend.loca.lt` (localtunnel)

---

## ⚠️ Remember

- Keep your computer ON
- Don't close terminal windows
- URLs change each restart (free tier)
- Backend must be running on port 5001
- Frontend must be running on port 3000

---

**That's it!** Your app is now shareable! 🎉

