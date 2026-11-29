cmake_minimum_required(VERSION 3.10)
project(QRCodeWebEditor)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# importe la bibliothèque QRCodeGenerator depuis GitHub
include(cmake/FetchQRCodeGenerator.cmake)

add_executable(qrcode wasm/bindings.cpp)

target_link_libraries(qrcode PRIVATE QRCodeGenerator)
target_include_directories(qrcode PRIVATE ${qrcodegen_SOURCE_DIR}/src/QRCodeGenerator)

target_compile_options(qrcode PRIVATE -fexceptions)

set_target_properties(qrcode PROPERTIES
  SUFFIX ".js"
  LINK_FLAGS "\
    -fexceptions \
    -s WASM=1 \
    -s MODULARIZE=1 \
    -s EXPORT_NAME='createQRCodeModule' \
    -s ALLOW_MEMORY_GROWTH=1 \
    -s FILESYSTEM=0 \
    -s ASSERTIONS=1 \
    --bind \
    -O3"
)
