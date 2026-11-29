@echo off
setlocal EnableDelayedExpansion

REM ============================================
REM  CONFIGURATION
REM ============================================
set "EMSDK_PATH=D:\Logiciels\emsdk"
set "CMAKE_BIN=D:\Logiciels\CMake\bin"
set "NINJA_BIN=%CMAKE_BIN%\ninja.exe"
set "QRCODEGEN_DIR=%CD%\external\qrcodegen"
REM ============================================

chcp 65001 >nul
echo [0/5] Pret a builder...

if not exist "%CMAKE_BIN%\cmake.exe" (
    echo ERREUR : cmake.exe introuvable dans %CMAKE_BIN%
    pause & exit /b 1
)
if not exist "%NINJA_BIN%" (
    echo ERREUR : ninja.exe introuvable dans %CMAKE_BIN%
    pause & exit /b 1
)

echo [1/5] Recuperation de QRCodeGenerator...
if not exist "%QRCODEGEN_DIR%\.git" (
    if exist external rmdir /s /q external
    git clone https://github.com/LepetitPortfolio/QRCodeGenerator.git "%QRCODEGEN_DIR%"
    if errorlevel 1 (
        echo ERREUR : clone de QRCodeGenerator impossible
        pause & exit /b 1
    )
) else (
    git -C "%QRCODEGEN_DIR%" pull
)

echo [2/5] Activation de l'environnement Emscripten...
call "%EMSDK_PATH%\emsdk_env.bat" >nul

REM >>> Ninja natif Windows (CMake\bin) en PRIORITE dans le PATH <<<
set "PATH=%CMAKE_BIN%;%EMSDK_PATH%\upstream\emscripten;C:\Windows\System32;%PATH%"

echo [3/5] Nettoyage + Configuration CMake (emcmake)...
if exist build rmdir /s /q build
emcmake cmake -B build -S . -G Ninja -DFETCHCONTENT_SOURCE_DIR_QRCODEGEN="%QRCODEGEN_DIR%" -DCMAKE_HAVE_LIBC_PTHREAD=TRUE
if errorlevel 1 goto :error

echo [4/5] Compilation (cible qrcode uniquement)...
"%CMAKE_BIN%\cmake.exe" --build build --target qrcode
if errorlevel 1 goto :error

echo [5/5] Copie des fichiers dans web\...
if not exist web mkdir web
copy /Y build\qrcode.js web\tools\ >nul
copy /Y build\qrcode.wasm web\tools\ >nul

echo Build OK ! http://localhost:8080
cd web
python -m http.server 8080
exit /b 0

:error
echo ERREUR : le build a echoue.
pause
exit /b 1