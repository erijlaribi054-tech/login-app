@echo off
echo ========================================
echo   Redemarrage du Backend Spring Boot
echo ========================================
echo.

:: Trouver et arreter le processus Java existant
echo [1/3] Arret du backend existant...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8080" ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)
echo   Backend arrete.
echo.

:: Construire le projet
echo [2/3] Construction du projet...
cd /d "%~dp0"
call mvnw.cmd clean package -DskipTests
if %ERRORLEVEL% NEQ 0 (
    echo   ERREUR: Echec de la construction
    pause
    exit /b 1
)
echo   Projet construit avec succes.
echo.

:: Demarrer le backend
echo [3/3] Demarrage du backend...
start "Backend Spring Boot" cmd /k "cd /d "%~dp0" && java -jar target\demo-0.0.1-SNAPSHOT.jar"
echo.
echo ========================================
echo   Backend redemarre avec succes!
echo   L'application est disponible sur:
echo   http://localhost:8080
echo ========================================
echo.
pause
