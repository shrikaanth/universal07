# 🚀 QUICK SHARE - 3 MINUTE SETUP

## Step 1: Download ngrok (1 minute)

**Click this link:** https://ngrok.com/download

1. Click **"Download for Windows"**
2. Extract the ZIP file
3. Copy **ngrok.exe** to this folder:
   ```
   C:\Users\shrik\OneDrive\Desktop\Universal Cables Limited\
   ```

## Step 2: Run the Setup (30 seconds)

**Double-click:** `START-SHARING.bat`

This will open 2 terminal windows - **DO NOT CLOSE THEM!**

## Step 3: Get Your URLs (30 seconds)

In the terminal windows, look for lines like:
```
Forwarding    https://abc123.ngrok.io -> http://localhost:5004
```

You'll have TWO URLs:
- **Backend URL** (port 5004) - Example: `https://abc123.ngrok.io`
- **Frontend URL** (port 3000) - Example: `https://xyz789.ngrok.io`

## Step 4: Update Frontend Config (1 minute)

1. Open/Create: `frontend\.env`
2. Add this line (replace with YOUR backend URL):
   ```
   REACT_APP_API_URL=https://abc123.ngrok.io/api
   ```
3. Save the file

## Step 5: Restart Frontend

In your frontend terminal:
1. Press `Ctrl+C` to stop
2. Run: `npm start`

## Step 6: SHARE THE LINK! 🎉

**Share the FRONTEND URL (port 3000)** with anyone!

Example: `https://xyz789.ngrok.io`

---

## ⚠️ Important:
- Keep both ngrok terminal windows OPEN
- Keep your computer ON and connected to internet
- Backend must be running on port 5004
- Frontend must be running on port 3000

## 🔍 View All Connections:
ngrok provides a web dashboard at: http://127.0.0.1:4040

---

## Troubleshooting:

**"This site can't be reached"**
- Make sure backend is running: `npm start` in backend folder
- Make sure frontend is running: `npm start` in frontend folder
- Check if ngrok windows are still open

**"API Error"**
- Verify frontend/.env has correct backend URL
- Restart frontend after changing .env
