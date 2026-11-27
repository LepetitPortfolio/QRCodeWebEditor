source ~/emsdk/emsdk_env.sh
cmake -B build -S . -DCMAKE_TOOLCHAIN_FILE=$EMSDK/upstream/emscripten/cmake/Modules/Platform/Emscripten.cmake
cmake --build build
# puis servir web/ + copier qrcode.js/qrcode.wasm générés
python3 -m http.server 8080