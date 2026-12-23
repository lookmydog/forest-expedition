@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Please install Node.js 22 or 24 LTS first: https://nodejs.org/
  pause
  exit /b 1
)
if not exist node_modules (
  call npm ci
  if errorlevel 1 goto fail
)
call npm run build
if errorlevel 1 goto fail
echo.
echo Local URL: http://localhost:8787
echo For other devices: use the PC IPv4 address and port 8787.
echo Only allow Windows Firewall access on private networks.
call npm start
exit /b %errorlevel%
:fail
echo Build or install failed.
pause
exit /b 1
