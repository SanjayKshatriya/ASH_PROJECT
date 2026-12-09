@echo off
:: ============================================================
:: AgroSmartHub 3.0 — Build Android APK
:: Double-click this file to compile the app into an APK file
:: ============================================================

title AgroSmartHub 3.0 - Building APK

:: Auto-detect local Node runtime if available
if exist "%~dp0node-runtime\node.exe" (
  set "PATH=%~dp0node-runtime;%PATH%"
)

echo.
echo  ============================================
echo    AgroSmartHub 3.0 - Building Android APK
echo  ============================================
echo.

echo [1/3] Bundling Standalone Mobile App & Syncing Web Assets...
call node "%~dp0scripts\build_bundle.js"

:: Change to the android directory
cd /d "%~dp0android"

echo.
echo [2/3] Checking Java installation...
if exist "C:\Program Files\Android\Android Studio4\jbr\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Android\Android Studio4\jbr"
    set "PATH=%JAVA_HOME%\bin;%PATH%"
) else if exist "C:\Program Files\Android\Android Studio\jbr\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
    set "PATH=%JAVA_HOME%\bin;%PATH%"
) else if exist "C:\Users\Hp\Downloads\jdk-17.0.12_windows-x64_bin\jdk-17.0.12\bin\java.exe" (
    set "JAVA_HOME=C:\Users\Hp\Downloads\jdk-17.0.12_windows-x64_bin\jdk-17.0.12"
    set "PATH=%JAVA_HOME%\bin;%PATH%"
) else if exist "%JAVA_HOME%\bin\java.exe" (
    set "PATH=%JAVA_HOME%\bin;%PATH%"
)
java -version
if %errorlevel% neq 0 (
    echo ERROR: Java is not installed or not in PATH.
    echo Please install JDK 17 to build Android apps.
    pause
    exit /b 1
)

echo.
echo [3/3] Compiling and Building the APK (This may take a few minutes)...
call gradlew.bat assembleDebug

if %errorlevel% neq 0 (
    echo.
    echo  ============================================
    echo    BUILD FAILED! Check the errors above.
    echo  ============================================
    pause
    exit /b 1
)

echo.
echo [3/3] Build Successful! Opening the folder...

:: Navigate to the output directory and open File Explorer
cd app\build\outputs\apk\debug
explorer .

echo.
echo  ============================================
echo    SUCCESS! Your APK is ready.
echo    You can now copy app-debug.apk to your phone.
echo  ============================================
echo.
pause
