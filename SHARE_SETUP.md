# Universal Cables - Quick Share Setup

This will create shareable links for testing.

## Manual Setup (If script doesn't work):

### 1. Install ngrok
Download from: https://ngrok.com/download

### 2. Open TWO Command Prompts

**Command Prompt 1 - Backend Tunnel:**
```bash
ngrok http 5004
```
Copy the URL shown (e.g., `https://abc123.ngrok.io`)

**Command Prompt 2 - Frontend Tunnel:**
```bash
ngrok http 3000
```
Copy the URL shown (e.g., `https://xyz789.ngrok.io`)

### 3. Update Frontend Configuration

Edit `frontend/.env` (create if doesn't exist):
```
REACT_APP_API_URL=https://abc123.ngrok.io/api
```
Replace `abc123.ngrok.io` with YOUR backend ngrok URL from step 2.

### 4. Restart Frontend
```bash
cd frontend
# Press Ctrl+C to stop
npm start
```

### 5. Share the Frontend URL
Share the frontend ngrok URL (port 3000) with anyone for testing!

## Important Notes:
- ✅ Your computer must stay on and connected
- ✅ Don't close the ngrok terminal windows
- ✅ URLs change each time you restart ngrok (free version)
- ✅ Backend must be running on port 5004
- ✅ Frontend must be running on port 3000
