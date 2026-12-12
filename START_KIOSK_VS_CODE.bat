@echo off
title BMSCCM Kiosk - Web Frontend
echo ========================================================
echo   Starting BMSCCM Kiosk Frontend (React + Vite)
echo ========================================================
echo.
echo Installing dependencies (if needed)...
call npm install
echo.
echo Starting Vite Kiosk Development Server...
start http://localhost:5173
call npm run dev
pause
