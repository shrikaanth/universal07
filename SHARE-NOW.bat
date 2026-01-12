@echo off
title Universal Cables - Quick Share
color 0A

echo.
echo ================================================
echo   BUILDING AND STARTING SHARE SERVER
echo ================================================
echo.

echo Step 1: Building frontend...
cd frontend
call npm run build
cd ..

echo.
echo Step 2: Installing proxy package...
call npm install http-proxy-middleware

echo.
echo Step 3: Starting combined server on port 8080...
start "Combined Server - Keep Open" cmd /k "color 0B && title Combined Server && node combined-server.js"
timeout /t 5 /nobreak >nul

echo.
echo Step 4: Starting ngrok tunnel...
start "ngrok Tunnel - COPY URL" cmd /k "color 0C && title Public URL && ngrok http 8080"

echo.
echo ================================================
echo   SUCCESS!
echo ================================================
echo.
echo Look at the ngrok window for your PUBLIC URL!
echo It looks like: https://xxxx.ngrok-free.app
echo.
echo SHARE THAT URL with anyone to test!
echo.
pause
