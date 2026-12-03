@echo off
title MEDWATCH Launcher
color 0B
echo ====================================================
echo   MEDWATCH - Kerala Drug Control Platform Launcher
echo ====================================================
echo.

echo [1/3] Starting Django Backend on http://localhost:8000 ...
start "MEDWATCH Backend (8000)" cmd /k "cd /d d:\medwatch\backend && python manage.py runserver 8000"

echo [2/3] Starting Next.js Frontend (Production Mode) on http://localhost:3000 ...
start "MEDWATCH Frontend (3000)" cmd /k "cd /d d:\medwatch\frontend && if not exist .next\BUILD_ID (call npm run build) && npm run start"

echo [3/3] Waiting 5 seconds before opening browser...
timeout /t 5 /nobreak >nul

start http://localhost:3000
echo.
echo MEDWATCH is running!
echo   - App:         http://localhost:3000
echo   - Swagger API: http://localhost:8000/api/docs/
echo   - Redoc API:   http://localhost:8000/api/redoc/
echo.
echo To stop both servers later, close those two windows or run stop_medwatch.bat.
pause
