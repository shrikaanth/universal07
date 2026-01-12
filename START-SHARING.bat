@echo off
title Universal Cables - Share Setup
color 0A

echo.
echo ============================================
echo   Universal Cables - Quick Share Setup
echo ============================================
echo.

REM Check if ngrok exists in current directory
if not exist "ngrok.exe" (
    echo [ERROR] ngrok.exe not found!
    echo.
    echo Please download ngrok:
    echo 1. Open: https://ngrok.com/download
    echo 2. Click "Download for Windows"
    echo 3. Extract ngrok.exe to this folder:
    echo    %~dp0
    echo 4. Run this script again
    echo.
    pause
    exit /b 1
)

echo [1/3] Starting Backend Tunnel (Port 5004)...
start "Backend Tunnel - DO NOT CLOSE" cmd /k "title Backend API Tunnel && color 0B && ngrok http 5004"
timeout /t 5 /nobreak >nul

echo [2/3] Starting Frontend Tunnel (Port 3000)...
start "Frontend Tunnel - DO NOT CLOSE" cmd /k "title Frontend Web Tunnel && color 0C && ngrok http 3000"
timeout /t 5 /nobreak >nul

echo.
echo ============================================
echo   SUCCESS! Tunnels are running!
echo ============================================
echo.
echo NEXT STEPS:
echo.
echo 1. Look at the two new windows that opened
echo 2. Find the HTTPS URLs (they look like: https://xxxx.ngrok.io)
echo 3. The FRONTEND URL (port 3000) is what you SHARE
echo 4. Copy the BACKEND URL (port 5004) 
echo 5. Open frontend\.env and paste backend URL there
echo 6. Restart your frontend (npm start)
echo.
echo SHARING URL: Use the Frontend URL (port 3000)
echo.
echo Press any key to open ngrok web dashboard...
pause >nul
start http://127.0.0.1:4040
