@echo off
rem Gets Bili's latest kit. Double-click (your own shorts in src\videos and out\ are kept).
cd /d "%~dp0"
git pull --ff-only || (echo Update failed: ask Bili. & pause & exit /b 1)
call npm ci --no-audit --no-fund
echo.
echo Updated.
pause
