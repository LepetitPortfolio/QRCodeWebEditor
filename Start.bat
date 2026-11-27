@echo off
REM ============================================
REM  QRCodeWebEditor - Build WASM + lancement web
REM  Adapte EMSDK_PATH si emsdk est ailleurs
REM ============================================

set "EMSDK_PATH=D:\Logiciels\emsdk"

echo [1/4] Activation de l'environnement Emscripten...
call "%EMSDK_PATH%\emsdk_env.bat"

echo [2/4] Configuration CMake...
cmake -B build -S . -DCMAKE_TOOLCHAIN_FILE="%EMSDK_PATH%\upstream\emscripten\cmake\Modules\Platform\Emscripten.cmake"
if errorlevel 1 goto :error

echo [3/4] Compilation...
cmake --build build
if errorlevel 1 goto :error

echo [4/4] Copie des fichiers dans web\...
copy /Y build\qrcode.js web\
copy /Y build\qrcode.wasm web\

echo.
echo ============================================
echo  Build termine ! Lancement du serveur...
echo  -> http://localhost:8080
echo ============================================
cd web
python -m http.server 8080
goto :eof

:error
echo.
echo ERREUR : le build a echoue. Verifie le chemin EMSDK_PATH.
pause