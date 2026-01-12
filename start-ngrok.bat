@echo off
echo ========================================
echo   Universal Cables - ngrok Setup
echo ========================================
echo.

REM Check if ngrok is installed
where ngrok >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ngrok is not installed!
    echo.
    echo Please download and install ngrok:
    echo 1. Go to: https://ngrok.com/download
    echo 2. Download ngrok for Windows
    echo 3. Extract ngrok.exe to a folder
    echo 4. Run this script again
    echo.
    pause
    exit /b 1
)

echo Step 1: Starting backend tunnel on port 5004...
start "Backend Tunnel" cmd /k "ngrok http 5004"
timeout /t 3 /nobreak >nul

echo Step 2: Starting frontend tunnel on port 3000...
start "Frontend Tunnel" cmd /k "ngrok http 3000"

echo.
echo ========================================
echo   Tunnels Started!
echo ========================================
echo.
echo IMPORTANT: 
echo 1. Check the tunnel windows for your URLs
echo 2. Look for lines like: "Forwarding https://xxxx.ngrok.io -> http://localhost:5004"
echo 3. Copy the FRONTEND URL (port 3000) and share it
echo 4. Update frontend/.env with the BACKEND URL (port 5004)
echo.
echo Keep these windows open while testing!
echo.
pause
