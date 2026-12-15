@echo off
title Chua Ech Online - PHIEN LIVE THAT
cd /d "%~dp0"
echo ==========================================
echo    CHUA ECH ONLINE - PHIEN LIVE THAT
echo    Cong duc ve 0  -  KHONG chay mo phong
echo ==========================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo [LOI] Khong tim thay Node.js trong PATH.
  pause
  exit /b 1
)
if not exist "node_modules\express\package.json" (
  echo Dang cai dat cac goi can thiet...
  call npm install --no-audit --no-fund
)
if exist "data\state.json" del /q "data\state.json"
set FROG_NO_DEMO=1
echo Dang khoi dong. GIU CUA SO NAY MO suot phien Live.
echo URL nguon: http://127.0.0.1:3000/?autostart=1
echo.
node server.js
echo.
echo Server da dung.
pause
