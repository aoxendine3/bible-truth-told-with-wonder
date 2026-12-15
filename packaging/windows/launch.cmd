@echo off
setlocal
set "APP_DIR=%~dp0"
set "HTTP_PROXY="
set "HTTPS_PROXY="
set "http_proxy="
set "https_proxy="
set "ALL_PROXY="
set "all_proxy="
set "PORT=8790"
set "STATIC_DIR=%APP_DIR%app-dist"
set "DATA_DIR=%LOCALAPPDATA%\Bible Truth Told With Wonder"
if not exist "%DATA_DIR%" mkdir "%DATA_DIR%"
set "ALLOWED_ORIGINS=http://127.0.0.1:%PORT%,http://localhost:%PORT%"

set "NODE_BIN=%APP_DIR%bin\node.exe"
if not exist "%NODE_BIN%" set "NODE_BIN=node"

start /B "" "%NODE_BIN%" "%APP_DIR%fellowship-server\server.js" >> "%DATA_DIR%\fellowship.log" 2>&1
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:%PORT%/"
