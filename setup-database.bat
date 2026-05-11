@echo off
cd /d "%~dp0"
echo FarmSecure database setup
echo.
echo This will create/reset the farmsecure MySQL database using server\db\schema.sql
echo You will be asked for the MySQL root password.
echo.

where mysql >nul 2>nul
if %errorlevel%==0 (
  mysql -u root -p < "%~dp0server\db\schema.sql"
) else if exist "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" (
  "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < "%~dp0server\db\schema.sql"
) else (
  echo MySQL command was not found.
  echo Open MySQL 8.0 Command Line Client and run:
  echo source %~dp0server/db/schema.sql;
  echo.
  pause
  exit /b 1
)

echo.
echo Database setup finished. If there were no red errors above, it worked.
pause
