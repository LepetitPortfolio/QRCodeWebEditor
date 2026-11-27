#!/bin/bash
# ============================================
#  QRCodeWebEditor - Build WASM + lancement web
#  Adapte EMSDK_PATH si emsdk est ailleurs
# ============================================

EMSDK_PATH="$HOME/emsdk"

echo "[1/4] Activation de l'environnement Emscripten..."
source "$EMSDK_PATH/emsdk_env.sh" > /dev/null

echo "[2/4] Configuration CMake..."
cmake -B build -S . \
  -DCMAKE_TOOLCHAIN_FILE="$EMSDK_PATH/upstream/emscripten/cmake/Modules/Platform/Emscripten.cmake" || exit 1

echo "[3/4] Compilation..."
cmake --build build || exit 1

echo "[4/4] Copie des fichiers dans web/..."
cp build/qrcode.js build/qrcode.wasm web/

echo ""
echo "============================================"
echo " Build termine ! Lancement du serveur..."
echo " -> http://localhost:8080"
echo "============================================"
cd web
python3 -m http.server 8080