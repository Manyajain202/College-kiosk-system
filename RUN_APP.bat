@echo off
title BMSCCM Kiosk
echo ========================================================
echo   Starting BMS College of Commerce & Management Kiosk
echo ========================================================
echo.
echo Installing dependencies (fast / if needed)...
call npm install
echo.
echo Launching Kiosk in your default browser...
call npm run dev
pause
