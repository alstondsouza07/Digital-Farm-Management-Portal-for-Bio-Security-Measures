@echo off
cd /d "%~dp0"
echo Starting FarmSecure at http://localhost:3000
echo Keep this window open while using the website.
echo.
where node >nul 2>nul
if %errorlevel%==0 (
  node server\server.js
) else if exist "C:\Program Files\nodejs\node.exe" (
  "C:\Program Files\nodejs\node.exe" server\server.js
) else (
  echo Node.js was not found. Install Node.js LTS from https://nodejs.org/
)
echo.
echo FarmSecure stopped. Read the error above, then press any key to close.
pause >nul
