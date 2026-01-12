@echo off
color 0E
title Get Share Links - Universal Cables

echo.
echo ================================================
echo     GET YOUR SHAREABLE LINKS
echo ================================================
echo.

echo STEP 1: Download ngrok
echo ----------------------
echo.
echo Opening ngrok download page...
start https://ngrok.com/download
echo.
echo 1. Download ngrok for Windows
echo 2. Extract ngrok.exe
echo 3. Move ngrok.exe to: %~dp0
echo.
echo After moving ngrok.exe here, press any key...
pause >nul

if not exist "ngrok.exe" (
    echo [ERROR] ngrok.exe still not found!
    echo Please place ngrok.exe in this folder: %~dp0
    pause
    exit /b 1
)

echo.
echo STEP 2: Starting Tunnels
echo ----------------------
echo.

echo Starting Backend Tunnel (Port 5004)...
start "Backend API - Keep Open" cmd /c "color 0B && title Backend API Tunnel && echo. && echo ============================================ && echo    BACKEND API TUNNEL && echo ============================================ && echo. && ngrok http 5004 && pause"
timeout /t 3 /nobreak >nul

echo Starting Frontend Tunnel (Port 3000)...
start "Frontend Web - Keep Open" cmd /c "color 0C && title Frontend Web Tunnel && echo. && echo ============================================ && echo    FRONTEND WEB TUNNEL && echo ============================================ && echo. && ngrok http 3000 && pause"
timeout /t 3 /nobreak >nul

echo.
echo ================================================
echo   TUNNELS STARTED!
echo ================================================
echo.
echo LOOK at the two terminal windows that opened.
echo.
echo You'll see URLs like:
echo   https://xxxx-xx-xxx.ngrok-free.app
echo.
echo COPY THESE:
echo   1. Backend URL (port 5004) - for config
echo   2. Frontend URL (port 3000) - THIS IS YOUR SHARE LINK!
echo.
echo.
echo STEP 3: Update Frontend Config
echo ----------------------
echo.
echo 1. Open: frontend\.env
echo 2. Add this line (replace with YOUR backend URL):
echo    REACT_APP_API_URL=https://YOUR-BACKEND-URL/api
echo 3. Save and restart frontend (npm start)
echo.
echo.
echo Opening ngrok dashboard...
start http://127.0.0.1:4040
echo.
echo ================================================
echo   YOUR SHARE LINK: Frontend URL (port 3000)
echo ================================================
echo.
echo Share that link with anyone to test your app!
echo.
pause
