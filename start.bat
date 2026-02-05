@echo off
echo ========================================
echo SmartGov Guide - Starting Services
echo ========================================
echo.

REM Check if .env exists
if not exist ".env" (
    echo ERROR: .env file not found!
    echo Please copy .env.example to .env and add your API keys
    echo.
    pause
    exit /b 1
)

echo [1/3] Stopping existing containers...
docker-compose down >nul 2>&1

echo [2/3] Building and starting containers...
docker-compose up -d --build

if %errorlevel% equ 0 (
    echo [3/3] Waiting for services to be ready...
    timeout /t 5 /nobreak >nul
    
    echo.
    echo ========================================
    echo SmartGov Guide is running!
    echo ========================================
    echo Frontend:    http://localhost
    echo Backend API: http://localhost:5000
    echo AI Service:  http://localhost:8000
    echo.
    echo Press Ctrl+C to view logs or close this window
    echo.
    docker-compose logs -f
) else (
    echo.
    echo ERROR: Failed to start containers!
    echo Please check:
    echo   1. Docker Desktop is running
    echo   2. Ports 80, 5000, 8000 are not in use
    echo   3. .env file contains valid API keys
    echo.
    pause
)
