#include <emscripten/bind.h>
#include "QRCodeGenerator.h"

using namespace emscripten;

struct ColorJS { int r, g, b, a; };

struct QRResult {
    std::vector<int> matrix;   // aplatie : matrix[y * size + x]
    int size;
    ColorJS bit1, bit0, font;
};

static QRResult generateQR(const std::string& text, int level,
                           ColorJS c1, ColorJS c0, ColorJS cf) {
    QRCodeData data = QRCodeGenerator::GenerateQRMatrix(
        text, static_cast<CorrectionLevel>(level));

    QRResult r;
    r.size = (int)data.MatrixQR.size();
    r.matrix.reserve((size_t)r.size * r.size);
    for (const auto& row : data.MatrixQR)
        for (int v : row)
            r.matrix.push_back(v);

    r.bit1 = { c1.r, c1.g, c1.b, c1.a };
    r.bit0 = { c0.r, c0.g, c0.b, c0.a };
    r.font = { cf.r, cf.g, cf.b, cf.a };
    return r;
}

EMSCRIPTEN_BINDINGS(qrcode) {
    value_object<ColorJS>("ColorJS")
        .field("r", &ColorJS::r).field("g", &ColorJS::g)
        .field("b", &ColorJS::b).field("a", &ColorJS::a);

    value_object<QRResult>("QRResult")
        .field("matrix", &QRResult::matrix)
        .field("size",   &QRResult::size)
        .field("bit1",   &QRResult::bit1)
        .field("bit0",   &QRResult::bit0)
        .field("font",   &QRResult::font);

    function("generateQR", &generateQR);
}