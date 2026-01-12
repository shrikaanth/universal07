@echo off
color 0E
title ngrok Setup - Universal Cables

echo.
echo ================================================
echo   NGROK AUTHENTICATION REQUIRED
echo ================================================
echo.
echo Opening ngrok signup page...
start https://dashboard.ngrok.com/signup
echo.
echo FOLLOW THESE STEPS:
echo.
echo 1. Sign up for FREE ngrok account (use Google/GitHub)
echo 2. After login, you'll see a page with your AUTHTOKEN
echo 3. Copy your authtoken (looks like: 2abc123def456...)
echo.
echo 4. Come back here and paste it when prompted
echo.
pause
echo.

set /p TOKEN="Paste your authtoken here and press Enter: "

echo.
echo Configuring ngrok with your authtoken...
ngrok config add-authtoken %TOKEN%

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ================================================
    echo   SUCCESS! ngrok is configured
    echo ================================================
    echo.
    echo Now starting tunnels...
    timeout /t 2 /nobreak >nul
    
    echo Starting Backend Tunnel (Port 5004)...
    start "Backend API - COPY THIS URL" cmd /k "color 0B && title Backend API Tunnel && ngrok http 5004"
    timeout /t 3 /nobreak >nul
    
    echo Starting Frontend Tunnel (Port 3000)...
    start "Frontend Web - SHARE THIS URL" cmd /k "color 0C && title Frontend Web Tunnel && ngrok http 3000"
    timeout /t 3 /nobreak >nul
    
    echo.
    echo ================================================
    echo   TUNNELS STARTED!
    echo ================================================
    echo.
    echo Look at the two terminal windows for your URLs.
    echo.
    echo SHARE THE FRONTEND URL (port 3000) with users!
    echo.
    echo Opening ngrok dashboard...
    start http://127.0.0.1:4040
    echo.
) else (
    echo.
    echo [ERROR] Authentication failed!
    echo Please check your authtoken and try again.
    echo.
)

pause
