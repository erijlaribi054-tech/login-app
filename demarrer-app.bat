@echo off
echo ========================================
echo   Demarrage de l'application
echo ========================================
echo.

echo [1/1] Demarrage orchestre backend + frontend...
start "Login App Dev" cmd /k "cd /d \"%~dp0\" && npm run dev"

echo.
echo ========================================
echo   Application en cours de demarrage!
echo.
echo   Backend: http://localhost:8080
echo   Frontend: http://localhost:5173
echo ========================================
echo.
pause
