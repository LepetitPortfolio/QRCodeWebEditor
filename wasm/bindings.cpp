#include <emscripten/bind.h>
#include "QRCodeGenerator.h"

using namespace emscripten;

struct ColorJS { int r, g, b, a; };

struct QRResult 
{
    std::vector<std::vector<int>> matrix;
    int size;
    ColorJS bit1, bit0, font;
};

static QRResult generateQR(const std::string& _Text, int _Level, ColorJS _C1, ColorJS _C0, ColorJS _CF)
{
    QRCodeData data = QRCodeGenerator::GenerateQRMatrix(_Text, static_cast<CorrectionLevel>(_Level));

    QRResult r;
    r.matrix = data.MatrixQR;
    r.size   = (int)data.MatrixQR.size();
    r.bit1   = { _C1.r, _C1.g, _C1.b, _C1.a };
    r.bit0   = { _C0.r, _C0.g, _C0.b, _C0.a };
    r.font   = { _CF.r, _CF.g, _CF.b, _CF.a };
    return r;
}

EMSCRIPTEN_BINDINGS(qrcode) 
{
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