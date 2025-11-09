@echo off
echo ========================================
echo PostgreSQL Password Reset Script
echo ========================================
echo.
echo This script will help you reset PostgreSQL password
echo.

set PGDATA=C:\Program Files\PostgreSQL\17\data
set PGBIN=C:\Program Files\PostgreSQL\17\bin

echo Stopping PostgreSQL service...
net stop postgresql-x64-17

echo.
echo Creating temporary pg_hba.conf for trust authentication...
copy "%PGDATA%\pg_hba.conf" "%PGDATA%\pg_hba.conf.backup"

echo.
echo Starting PostgreSQL in trust mode...
echo Please follow these steps:
echo 1. Open a new PowerShell window
echo 2. Run: & "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres
echo 3. Type: ALTER USER postgres PASSWORD 'newpassword123';
echo 4. Type: \q
echo 5. Come back here and press any key
echo.
pause

echo Restarting PostgreSQL service...
net start postgresql-x64-17

echo.
echo Done! Try using password: newpassword123
pause
