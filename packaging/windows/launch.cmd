@echo off
setlocal
set "APP_DIR=%~dp0"
set "PORT=8790"
set "STATIC_DIR=%APP_DIR%app-dist"
set "DATA_DIR=%LOCALAPPDATA%\Bible Truth Told With Wonder"
if not exist "%DATA_DIR%" mkdir "%DATA_DIR%"
set "ALLOWED_ORIGINS=http://127.0.0.1:%PORT%,http://localhost:%PORT%"
start /B "" node "%APP_DIR%fellowship-server\server.js" > "%DATA_DIR%\fellowship.log" 2>&1
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:%PORT%/"
