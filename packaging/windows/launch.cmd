@echo off
setlocal enabledelayedexpansion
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

set "NODE_BIN=%APP_DIR%bin\node.exe"
if not exist "%NODE_BIN%" set "NODE_BIN=node"

REM If Fellowship is already healthy on 8790, just open the browser without spawning a duplicate server.
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 1 http://127.0.0.1:8790/api/health; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
  start "" "http://127.0.0.1:8790/"
  exit /b 0
)

REM If 8790 is occupied by a non-Fellowship process, fall back cleanly to 8791.
netstat -ano | findstr ":8790 " | findstr "LISTENING" >nul 2>&1
if %ERRORLEVEL% EQU 0 set "PORT=8791"

set "ALLOWED_ORIGINS=http://127.0.0.1:%PORT%,http://localhost:%PORT%"
start /B "" "%NODE_BIN%" "%APP_DIR%fellowship-server\server.js" >> "%DATA_DIR%\fellowship.log" 2>&1

REM Wait up to 8 seconds for /api/health to report ready before opening the UI.
for /L %%I in (1,1,8) do (
  powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 1 http://127.0.0.1:%PORT%/api/health; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }" >nul 2>&1
  if !ERRORLEVEL! EQU 0 goto :open_ui
  timeout /t 1 /nobreak >nul
)
:open_ui
start "" "http://127.0.0.1:%PORT%/"
