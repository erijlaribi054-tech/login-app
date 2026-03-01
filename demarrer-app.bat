@echo off
echo ========================================
echo   Demarrage de l'application
echo ========================================
echo.

:: Demarrer le backend en arriere-plan
echo [1/2] Demarrage du backend Spring Boot...
start "Backend" cmd /k "cd /d "%~dp0back hounaida" && mvnw.cmd spring-boot:run"

:: Attendre un peu pour le demarrage du backend
timeout /t 10 /nobreak >nul

:: Demarrer le frontend
echo [2/2] Demarrage du frontend React...
start "Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo   Application en cours de demarrage!
echo.
echo   Backend: http://localhost:8080
echo   Frontend: http://localhost:5173
echo ========================================
echo.
pause
