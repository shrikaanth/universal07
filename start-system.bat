@echo off
echo ============================================================
echo Universal Cables Limited - Complete System Startup
echo ============================================================
echo.
echo This will start both the backend API and frontend React app
echo.
pause

echo.
echo [1/2] Starting Backend API Server...
echo.
start cmd /k "cd backend && npm start"

timeout /t 3 /nobreak > nul

echo.
echo [2/2] Starting Frontend React App...
echo.
start cmd /k "cd frontend && npm start"

echo.
echo ============================================================
echo Both servers are starting in separate windows
echo ============================================================
echo.
echo Backend API: http://localhost:5000
echo Frontend App: http://localhost:3000
echo.
echo Press any key to close this window...
pause > nul
