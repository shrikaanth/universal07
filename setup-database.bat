@echo off
echo ============================================================
echo Universal Cables Limited - Database Setup Script
echo ============================================================
echo.
echo This script will help you set up the MySQL database.
echo.
echo PREREQUISITES:
echo  1. XAMPP is installed
echo  2. MySQL service is running in XAMPP
echo.
pause

echo.
echo Attempting to import database schema...
echo.

REM Try to find MySQL in common XAMPP installation paths
set MYSQL_PATH=
if exist "C:\xampp\mysql\bin\mysql.exe" (
    set MYSQL_PATH=C:\xampp\mysql\bin\mysql.exe
)
if exist "C:\XAMPP\mysql\bin\mysql.exe" (
    set MYSQL_PATH=C:\XAMPP\mysql\bin\mysql.exe
)
if exist "D:\xampp\mysql\bin\mysql.exe" (
    set MYSQL_PATH=D:\xampp\mysql\bin\mysql.exe
)

if "%MYSQL_PATH%"=="" (
    echo.
    echo ERROR: Could not find MySQL in XAMPP directory.
    echo.
    echo Please import the database manually:
    echo  1. Open phpMyAdmin at http://localhost/phpmyadmin
    echo  2. Click "Import" tab
    echo  3. Choose file: backend\database-schema.sql
    echo  4. Click "Go"
    echo.
    pause
    exit /b 1
)

echo Found MySQL at: %MYSQL_PATH%
echo.

REM Import the schema
"%MYSQL_PATH%" -u root < backend\database-schema.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================================
    echo SUCCESS! Database created successfully
    echo ============================================================
    echo.
    echo Next steps:
    echo  1. Run: cd backend
    echo  2. Run: npm run seed
    echo  3. Run: npm start
    echo.
) else (
    echo.
    echo ============================================================
    echo Import may have failed. Please check XAMPP MySQL is running.
    echo ============================================================
    echo.
    echo Manual import instructions:
    echo  1. Open phpMyAdmin at http://localhost/phpmyadmin
    echo  2. Click "Import" tab  
    echo  3. Choose file: backend\database-schema.sql
    echo  4. Click "Go"
    echo.
)

pause
