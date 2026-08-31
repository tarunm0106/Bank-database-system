@echo off
title NexaBank - Setup and Start Manager
color 0B
cls

echo ==========================================================
echo               NexaBank System Startup Manager
echo ==========================================================
echo.

:: Add portable Node.js to path if it exists in the project root
set "PORTABLE_NODE_PATH=%~dp0node-portable"
if not exist "%PORTABLE_NODE_PATH%" goto :CHECK_NODE
echo [INFO] Found portable Node.js in %PORTABLE_NODE_PATH%
echo [INFO] Prepending portable Node.js to local PATH...
set "PATH=%PORTABLE_NODE_PATH%;%PATH%"

:CHECK_NODE

:: Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Node.js is not installed and portable Node.js was not found!
    echo.
    echo Please make sure the 'node-portable' folder exists in the project root,
    echo or install Node.js from https://nodejs.org/
    echo.
    echo ==========================================================
    pause
    exit /b
)

echo [INFO] Node.js detected:
node -v
echo.

:: Start Portable MongoDB Server
echo [STEP 0.5/4] Starting Portable MongoDB server...
set "MONGO_DIR=%~dp0mongodb-portable\mongodb-win32-x86_64-windows-7.0.12\bin"
set "MONGO_DATA=%~dp0mongodb-data"
if not exist "%MONGO_DATA%" mkdir "%MONGO_DATA%"
if exist "%MONGO_DIR%\mongod.exe" (
    echo [INFO] Starting mongod...
    start cmd /c "title MongoDB Server && ""%MONGO_DIR%\mongod.exe"" --dbpath ""%MONGO_DATA%"""
    timeout /t 3 /nobreak >nul
) else (
    echo [WARNING] Portable MongoDB not found. Backend may fail if MongoDB is not installed globally.
)
echo.

:: Install Backend Dependencies
echo [STEP 1/4] Checking Backend dependencies...
if not exist "Backend\node_modules" (
    echo [INFO] Installing Backend dependencies, this may take a minute...
    cd Backend
    call npm install
    cd ..
) else (
    echo [INFO] Backend dependencies already installed.
)
echo.

:: Install Frontend Dependencies
echo [STEP 2/4] Checking Frontend dependencies...
if not exist "Frontend\node_modules" (
    echo [INFO] Installing Frontend dependencies, this may take a minute...
    cd Frontend
    call npm install
    cd ..
) else (
    echo [INFO] Frontend dependencies already installed.
)
echo.

:: Start Backend
echo [STEP 3/4] Starting Backend server in a new window...
start cmd /k "title NexaBank - Backend Server && cd Backend && npm run dev"

:: Start Frontend
echo [STEP 4/4] Starting Frontend dev server...
echo [INFO] Frontend will be available at http://localhost:3000
timeout /t 3 /nobreak >nul
cd Frontend
call npm run dev
cd ..

pause
