@echo off
:: ============================================================
:: AgroSmartHub 3.0 — Replace Old GitHub Repo & Trigger Actions
:: Double-click this file to remove the old repo contents on
:: GitHub, push this entire project freshly, and run Actions.
:: ============================================================

title AgroSmartHub 3.0 - Fresh Push to GitHub

echo.
echo  ============================================
echo    AgroSmartHub 3.0 - Clean Fresh Push
echo  ============================================
echo.

cd /d "%~dp0"

echo [1/7] Locating Git installation...
set "GIT_BIN=git"
where git >nul 2>&1
if %errorlevel% neq 0 (
    if exist "C:\Program Files\Git\cmd\git.exe" (
        set "GIT_BIN=C:\Program Files\Git\cmd\git.exe"
    ) else if exist "%LOCALAPPDATA%\Programs\Git\cmd\git.exe" (
        set "GIT_BIN=%LOCALAPPDATA%\Programs\Git\cmd\git.exe"
    ) else (
        echo Git is not installed on this PC. Attempting install via winget...
        where winget >nul 2>&1
        if %errorlevel% neq 0 (
            echo ERROR: Neither Git nor winget found. Install Git from https://git-scm.com/download/win
            pause
            exit /b 1
        )
        winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
        if exist "C:\Program Files\Git\cmd\git.exe" (
            set "GIT_BIN=C:\Program Files\Git\cmd\git.exe"
        ) else (
            echo Git installed. Please close and reopen this script to refresh PATH.
            pause
            exit /b 1
        )
    )
)
"%GIT_BIN%" --version

echo.
echo [2/7] Rebuilding mobile bundle before push...
if exist "node-runtime\node.exe" (
    "node-runtime\node.exe" scripts\build_bundle.js
) else (
    node scripts\build_bundle.js
)

echo.
echo [3/7] Configuring remote origin...
"%GIT_BIN%" remote remove origin >nul 2>&1
"%GIT_BIN%" remote add origin https://github.com/SanjayKshatriya/ASH_PROJECT.git
echo Remote set to: https://github.com/SanjayKshatriya/ASH_PROJECT.git

echo.
echo [4/7] Creating clean orphan branch (removes old files & history from remote)...
"%GIT_BIN%" branch -D fresh-main >nul 2>&1
"%GIT_BIN%" checkout --orphan fresh-main
"%GIT_BIN%" rm -r --cached . >nul 2>&1

echo.
echo [5/7] Staging entire clean project...
"%GIT_BIN%" add -A

echo.
echo [6/7] Ensuring Git author identity & creating fresh root commit...
"%GIT_BIN%" config user.name >nul 2>&1 || "%GIT_BIN%" config user.name "SanjayKshatriya"
"%GIT_BIN%" config user.email >nul 2>&1 || "%GIT_BIN%" config user.email "naidusanjay070@gmail.com"
"%GIT_BIN%" commit -m "feat: AgroSmartHub 3.0 full Render & Mobile release (clean replace)"
if %errorlevel% neq 0 (
    echo ERROR: Commit failed. Configure git user.name and user.email first:
    echo   git config user.name "SanjayKshatriya"
    echo   git config user.email "naidusanjay070@gmail.com"
    pause
    exit /b 1
)
"%GIT_BIN%" branch -M main

echo.
echo [7/7] Force-replacing GitHub main branch & triggering Actions...
"%GIT_BIN%" push -u origin main --force
if %errorlevel% neq 0 (
    echo ERROR: Push failed. Make sure you sign in to GitHub when prompted.
    pause
    exit /b 1
)

echo.
echo  ============================================
echo    SUCCESS! Old project removed and replaced.
echo    GitHub Actions workflows are now running!
echo.
echo    Check Actions & APK build:
echo    https://github.com/SanjayKshatriya/ASH_PROJECT/actions
echo.
echo    Live Render Target:
echo    https://agrismarthub.onrender.com/mobile
echo  ============================================
echo.
pause
