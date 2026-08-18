@echo off
REM ---------------------------------------------------------------------------
REM Pushes this project to https://github.com/Aekayy/spotify-alter
REM
REM Everything is already committed and the remote is already set. This only
REM sends it. Git will open a browser window for you to sign in to GitHub the
REM first time; that sign in happens in GitHub's own page, so no password is
REM typed anywhere else.
REM ---------------------------------------------------------------------------

cd /d "%~dp0"

if not exist ".git" (
  echo This needs to run from inside the project folder.
  echo Keep this file next to the src folder and package.json.
  pause
  exit /b 1
)

where git >nul 2>nul
if not %errorlevel%==0 (
  echo Git is not installed. Get it from https://git-scm.com/download/win
  echo Or open this folder in GitHub Desktop and publish from there instead.
  pause
  exit /b 1
)

echo Pushing to https://github.com/Aekayy/spotify-alter
echo.
git log --oneline -1
echo.

git push -u origin main
if %errorlevel%==0 (
  echo.
  echo Done. Open https://github.com/Aekayy/spotify-alter to see it.
  echo.
  echo To put it online, go to https://vercel.com/new, import the repo and
  echo press Deploy. The build settings are already in vercel.json.
) else (
  echo.
  echo The push did not complete. The two usual reasons:
  echo.
  echo   1. Sign in was cancelled. Run this again and complete the browser step.
  echo   2. The repo on GitHub already has commits in it. In that case run:
  echo        git pull --rebase origin main
  echo      and then run this file again.
)
echo.
pause
