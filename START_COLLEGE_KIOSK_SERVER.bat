@echo off
title BMSCCM Entrance Kiosk - Central Server & WhatsApp Gateway
color 0B
echo ======================================================================
echo   B.M.S. COLLEGE OF COMMERCE & MANAGEMENT (BMSCCM)
echo   Central Entrance Kiosk System & Two-Way WhatsApp / Gmail Gateway
echo ======================================================================
echo.

:: Automatically detect project root directory (whether run from Desktop, inside folder, or Downloads)
set "KIOSK_ROOT="
if exist "%~dp0backend\server.js" set "KIOSK_ROOT=%~dp0"
if exist "%~dp0bmsccm123_kiosk\backend\server.js" set "KIOSK_ROOT=%~dp0bmsccm123_kiosk"
if exist "%USERPROFILE%\Desktop\bmsccm123_kiosk\backend\server.js" set "KIOSK_ROOT=%USERPROFILE%\Desktop\bmsccm123_kiosk"
if exist "%USERPROFILE%\OneDrive\Desktop\bmsccm123_kiosk\backend\server.js" set "KIOSK_ROOT=%USERPROFILE%\OneDrive\Desktop\bmsccm123_kiosk"
if exist "%USERPROFILE%\Downloads\bmsccm123_kiosk\backend\server.js" set "KIOSK_ROOT=%USERPROFILE%\Downloads\bmsccm123_kiosk"
if exist "C:\bmsccm123_kiosk\backend\server.js" set "KIOSK_ROOT=C:\bmsccm123_kiosk"

if "%KIOSK_ROOT%"=="" (
  color 0C
  echo.
  echo [ERROR] Could not find the 'bmsccm123_kiosk' project folder!
  echo Please make sure the 'bmsccm123_kiosk' folder is placed on your Desktop
  echo or in Downloads, then run this file again.
  echo.
  pause
  exit /b 1
)

cd /d "%KIOSK_ROOT%\backend"

echo [1/4] Checking Node.js environment...
where node >nul 2>nul
if %errorlevel% neq 0 (
  color 0C
  echo.
  echo [ERROR] Node.js is not installed on this computer!
  echo Please download and install Node.js (LTS version) from:
  echo   https://nodejs.org
  echo.
  pause
  exit /b 1
)

echo [2/4] Verifying dependencies...
if not exist "node_modules" (
  echo Dependencies not found. Installing packages for first-time setup...
  call npm install
)

echo [3/4] Ensuring Port 5000 is free...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000 ^| findstr LISTENING 2^>nul') do (
  taskkill /f /pid %%a >nul 2>&1
)

echo [4/4] Starting Kiosk Server & Two-Way Gateways...
echo.
echo ======================================================================
echo   KIOSK ACCESS URLS:
echo    - Open on THIS Laptop:        http://localhost:5000
echo    - WhatsApp Link / QR Page:    http://localhost:5000/api/whatsapp/qr
echo    - Server Health Check:        http://localhost:5000/api/college/health
echo ======================================================================
echo.
echo Launching Kiosk in your default browser...
start "" "http://localhost:5000"

:SERVER_LOOP
node server.js
echo.
echo ======================================================================
echo [SUPERVISOR NOTICE] Server process exited.
echo Auto-restarting server in 3 seconds...
echo ======================================================================
timeout /t 3 /nobreak >nul
goto SERVER_LOOP
