@echo off
title BMSCCM Kiosk - Backend API
echo ========================================================
echo   Starting Node.js + Express + MongoDB Backend API
echo ========================================================
echo.
cd backend
echo Installing backend dependencies (if needed)...
call npm install
echo.
echo Starting backend server on http://localhost:5000/api ...
call npm start
pause
