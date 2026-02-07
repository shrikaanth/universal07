@echo off
REM 🚀 Universal Cables - Quick Share (Windows)
REM This script starts your app and creates shareable URLs with ngrok

echo.
echo 🚀 Starting Universal Cables App Sharing...
echo.

REM Check if ngrok is installed
where ngrok >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ ngrok is not installed!
    echo.
    echo Install it:
    echo   1. Download from: https://ngrok.com/download
    echo   2. Extract ngrok.exe to a folder in your PATH
    echo   3. Sign up at https://dashboard.ngrok.com
    echo   4. Run: ngrok config add-authtoken YOUR_TOKEN
    echo.
    pause
    exit /b 1
)

REM Get script directory
set "SCRIPT_DIR=%~dp0"
set "BACKEND_DIR=%SCRIPT_DIR%backend"
set "FRONTEND_DIR=%SCRIPT_DIR%frontend"

REM Check if directories exist
if not exist "%BACKEND_DIR%" (
    echo ❌ Backend directory not found: %BACKEND_DIR%
    pause
    exit /b 1
)

if not exist "%FRONTEND_DIR%" (
    echo ❌ Frontend directory not found: %FRONTEND_DIR%
    pause
    exit /b 1
)

echo ✅ Found backend and frontend directories
echo.

REM Start backend
echo 📦 Starting backend server...
start "Universal Backend" cmd /k "cd /d %BACKEND_DIR% && npm start"
timeout /t 3 /nobreak >nul

REM Start frontend
echo 📦 Starting frontend server...
start "Universal Frontend" cmd /k "cd /d %FRONTEND_DIR% && npm start"
timeout /t 5 /nobreak >nul

REM Start ngrok tunnels
echo.
echo 🌐 Starting ngrok tunnels...
echo.

REM Backend tunnel
echo Backend tunnel (port 5001):
start "ngrok Backend" cmd /k "ngrok http 5001"
timeout /t 2 /nobreak >nul

REM Frontend tunnel
echo Frontend tunnel (port 3000):
start "ngrok Frontend" cmd /k "ngrok http 3000"
timeout /t 3 /nobreak >nul

echo.
echo ✅ All services started!
echo.
echo ════════════════════════════════════════════
echo.
echo 📋 YOUR SHAREABLE URLs:
echo.
echo Visit ngrok dashboard to see your URLs:
echo   http://127.0.0.1:4040 (Backend tunnel)
echo   http://127.0.0.1:4041 (Frontend tunnel - if available)
echo.
echo ════════════════════════════════════════════
echo.
echo ⚠️  IMPORTANT:
echo 1. Keep all terminal windows OPEN
echo 2. Copy the backend URL from ngrok dashboard (http://127.0.0.1:4040)
echo 3. Update frontend\.env with:
echo    REACT_APP_API_URL=https://YOUR-BACKEND-URL.ngrok.io/api
echo 4. Restart frontend after updating .env
echo 5. Share the FRONTEND URL with others!
echo.
echo ════════════════════════════════════════════
echo.
echo Press any key to exit (services will keep running)...
pause >nul
