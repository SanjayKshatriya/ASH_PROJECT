@echo off
title AgroSmartHub - Mobile APK Builder

:: Auto-detect local Node runtime if available
if exist "%~dp0node-runtime\node.exe" (
  set "PATH=%~dp0node-runtime;%PATH%"
)

echo ==============================================
echo Building AgroSmartHub APK for Android...
echo ==============================================
echo.

:: Set JAVA_HOME to JDK 17 / Android Studio JBR
if exist "C:\Program Files\Android\Android Studio4\jbr\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Android\Android Studio4\jbr"
) else if exist "C:\Program Files\Android\Android Studio\jbr\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
) else if exist "C:\Users\Hp\Downloads\jdk-17.0.12_windows-x64_bin\jdk-17.0.12\bin\java.exe" (
    set "JAVA_HOME=C:\Users\Hp\Downloads\jdk-17.0.12_windows-x64_bin\jdk-17.0.12"
)
set "PATH=%JAVA_HOME%\bin;%PATH%"

echo Bundling Standalone Mobile App & Syncing Assets...
call node scripts\build_bundle.js

cd android
call gradlew.bat assembleDebug

if %errorlevel% neq 0 (
    echo.
    echo ==============================================
    echo BUILD FAILED! Please check the errors above.
    echo ==============================================
    pause
    exit /b 1
)

echo.
echo ==============================================
echo SUCCESS! Your APK has been built successfully.
echo ==============================================
echo.
echo Opening the folder containing the APK...
cd app\build\outputs\apk\debug
explorer .

echo.
echo You can now transfer "app-debug.apk" to your Android mobile and install it.
pause
