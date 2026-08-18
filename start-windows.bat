@echo off
REM Double-click this to run the site properly on a local web server.
REM Needs Node.js installed: https://nodejs.org
title Spotify Alter
echo Starting Spotify Alter...
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get it from https://nodejs.org then run this again.
  echo In the meantime, open spotify-alter-standalone.html directly in Chrome.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing dependencies, this happens once and takes a minute...
  call npm install
)
echo.
echo Opening http://localhost:5173 in your browser.
start "" http://localhost:5173
call npm run dev
pause
