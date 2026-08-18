@echo off
REM Double-click to push this project to github.com/Aekayy/spotify-alter
REM Needs Git for Windows: https://git-scm.com/download/win
title Push to GitHub
cd /d "%~dp0"
where git >nul 2>nul
if errorlevel 1 (
  echo Git is not installed.
  echo.
  echo Two options:
  echo   1. Install Git for Windows from https://git-scm.com/download/win
  echo      then double-click this file again.
  echo   2. Or use GitHub Desktop from https://desktop.github.com
  echo      File, Add local repository, choose this folder, then Publish.
  echo.
  pause
  exit /b 1
)
git config user.name  >nul 2>nul || git config user.name "Aekayy"
git config user.email >nul 2>nul || git config user.email "abhinav.ak07@gmail.com"
echo Pushing to https://github.com/Aekayy/spotify-alter
echo A browser window may open asking you to sign in to GitHub. That is expected.
echo.
git push -u origin main
if errorlevel 1 (
  echo.
  echo Push failed. If it mentioned authentication, sign in when the browser opens and run this again.
) else (
  echo.
  echo Done. Your code is at https://github.com/Aekayy/spotify-alter
  echo Next: import that repository at https://vercel.com/new
)
echo.
pause
