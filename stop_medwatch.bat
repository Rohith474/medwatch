@echo off
title Stop MEDWATCH
echo Stopping MEDWATCH Backend and Frontend windows...
taskkill /FI "WINDOWTITLE eq MEDWATCH Backend (8000)*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq MEDWATCH Frontend (3000)*" /T /F >nul 2>&1
echo Done! MEDWATCH servers stopped.
pause
