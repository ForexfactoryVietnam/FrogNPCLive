@echo off
title Chua Ech Online - FROG Live Engine
cd /d "%~dp0"
echo ==========================================
echo    CHUA ECH ONLINE - FROG LIVE ENGINE
echo ==========================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo [LOI] Khong tim thay Node.js trong PATH.
  echo Cai Node.js tai https://nodejs.org roi chay lai file nay.
  pause
  exit /b 1
)
if not exist "node_modules\express\package.json" (
  echo Dang cai dat cac goi can thiet, vui long cho mot lat...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo [LOI] npm install that bai. Kiem tra ket noi mang roi chay lai.
    pause
    exit /b 1
  )
)
echo.
echo Dang khoi dong server. GIU CUA SO NAY MO suot phien Live.
echo URL cho TikTok Live Studio: http://localhost:3000/?autostart=1
echo.
node server.js
echo.
echo Server da dung.
pause
