@echo off
title BMSCCM Kiosk - Flutter App
echo ========================================================
echo   Starting Flutter Kiosk App
echo ========================================================
echo.
cd flutter_app
echo Getting Flutter dependencies...
call flutter pub get
echo.
echo Launching Flutter in Chrome...
call flutter run -d chrome
pause
