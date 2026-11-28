@echo off
setlocal EnableDelayedExpansion

REM ============================================
REM  CONFIGURATION
REM ============================================
set "EMSDK_PATH=D:\Logiciels\emsdk"
set "CMAKE_BIN=D:\Logiciels\CMake\bin"
REM ============================================

chcp 65001 >nul
echo [0/4] Pret a builder...

if not exist "%CMAKE_BIN%\cmake.exe" (
    echo ERREUR : cmake.exe introuvable dans %CMAKE_BIN%
    pause & exit /b 1
)

echo [1/4] Activation de l'environnement Emscripten...
call "%EMSDK_PATH%\emsdk_env.bat" >nul

REM >>> FIX : cmake natif prioritaire + cmd.exe comme shell pour Ninja <<<
set "PATH=%CMAKE_BIN%;C:\Windows\System32;%PATH%"
set "SHELL=%COMSPEC%"

echo [2/4] Nettoyage + Configuration CMake (emcmake)...
if exist build rmdir /s /q build
emcmake cmake -B build -S . -G Ninja
if errorlevel 1 goto :error

echo [3/4] Compilation...
"%CMAKE_BIN%\cmake.exe" --build build
if errorlevel 1 goto :error

echo [4/4] Copie des fichiers dans web\...
if not exist web mkdir web
copy /Y build\qrcode.js web\ >nul
copy /Y build\qrcode.wasm web\ >nul

echo Build OK ! http://localhost:8080
cd web
python -m http.server 8080
exit /b 0

:error
echo ERREUR : le build a echoue.
pause
exit /b 1