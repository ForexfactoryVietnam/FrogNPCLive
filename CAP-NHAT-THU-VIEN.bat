@echo off
title Cap nhat thu vien TikTok
cd /d "%~dp0"
echo Dang cap nhat tiktok-live-connector len ban moi nhat...
call npm install tiktok-live-connector@latest --no-audit --no-fund
echo.
echo Xong. Chay lai KHOI-DONG-LIVE.bat.
pause
