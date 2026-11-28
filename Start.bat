@echo off
setlocal EnableDelayedExpansion

REM --- Garde anti-Git Bash (shell Unix) ---
echo %CD% | findstr /r /b /c:"[A-Za-z]:\\\\" >nul
if errorlevel 1 (
    echo ERREUR : lance ce script depuis cmd.exe, pas depuis Git Bash/MSYS !
    pause
    exit /b 1
)

REM --- Nettoyage du PATH : supprimer les chemins MSYS (/...) herites de Git Bash ---
set "CLEANPATH="
for %%A in ("%PATH:;=" "%") do (
    set "p=%%~A"
    if not "!p:~0,1!"=="/" set "CLEANPATH=!CLEANPATH!;!p!"
)
set "PATH=%SystemRoot%\System32;%SystemRoot%;%SystemRoot%\System32\Wbem!CLEANPATH!"
set "MSYSTEM="

echo [0/4] Pret a builder...

chcp 65001 >nul

REM Chemin vers emsdk (modifie si besoin)
set EMSDK_PATH=D:\Logiciels\emsdk

echo [1/4] Activation de l'environnement Emscripten...
if not exist "%EMSDK_PATH%\emsdk_env.bat" (
    echo ERREUR : emsdk_env.bat introuvable dans %EMSDK_PATH%
    pause
    exit /b 1
)
call "%EMSDK_PATH%\emsdk_env.bat"
if errorlevel 1 (
    echo ERREUR : activation emsdk echouee dans %EMSDK_PATH%
    pause
    exit /b 1
)

echo [2/4] Configuration CMake...
cmake -B build -S . -DCMAKE_TOOLCHAIN_FILE="%EMSDK_PATH%\upstream\emscripten\cmake\Modules\Platform\Emscripten.cmake"
if errorlevel 1 goto :error

echo [3/4] Compilation...
cmake --build build
if errorlevel 1 goto :error

echo [4/4] Copie des fichiers dans web\...
if not exist web mkdir web
copy /Y build\qrcode.js web\ >nul
copy /Y build\qrcode.wasm web\ >nul

echo.
echo ============================================
echo  Build OK ! Serveur sur http://localhost:8080
echo ============================================
cd web
python -m http.server 8080
exit /b 0

:error
echo.
echo ERREUR : le build a echoue.
pause
exit /b 1