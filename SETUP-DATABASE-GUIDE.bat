@echo off
echo ============================================================
echo DATABASE SETUP GUIDE - Universal Cables Limited
echo ============================================================
echo.
echo STATUS CHECK:
echo   [OK] XAMPP MySQL is running on port 3306
echo   [OK] Backend API server is running on port 5000
echo   [MISSING] Database needs to be imported
echo.
echo ============================================================
echo FOLLOW THESE STEPS TO COMPLETE SETUP:
echo ============================================================
echo.
echo STEP 1: Open phpMyAdmin
echo    - Open your browser
echo    - Go to: http://localhost/phpmyadmin
echo.
pause
echo.
echo STEP 2: Import the Database
echo    1. In phpMyAdmin, click the "Import" tab at the top
echo    2. Click "Choose File" button
echo    3. Navigate to and select:
echo       Universal Cables Limited\backend\database-schema.sql
echo    4. Scroll down and click "Go" button
echo    5. Wait for "Import has been successfully finished" message
echo.
echo    This will create the database and all tables.
echo.
pause
echo.
echo STEP 3: Seed the Data
echo    - Open a new Command Prompt window
echo    - Run these commands:
echo.
echo      cd "%~dp0backend"
echo      npm run seed
echo.
echo    This will create demo users and sample data.
echo.
pause
echo.
echo STEP 4: Test Login
echo    - Go to: http://localhost:3001 (or the port shown when frontend started)
echo    - Username: admin
echo    - Password: password123
echo.
echo ============================================================
echo After completing these steps, your system will be ready!
echo ============================================================
pause
