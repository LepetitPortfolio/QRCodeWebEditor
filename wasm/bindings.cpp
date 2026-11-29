#include <emscripten/bind.h>
#include <emscripten/val.h>
#include <string>
#include <vector>
#include <exception>
#include "QRCodeGenerator.h"

using namespace emscripten;

struct ColorJS { int r, g, b, a; };

struct QRResult
{
    std::vector<int> matrix;   // aplatie : matrix[y * size + x]
    int size = 0;
    ColorJS bit1{0,0,0,255}, bit0{255,255,255,255}, font{255,255,255,255};
};

// Envoie l'erreur dans la console JS (au lieu d'un Aborted(undefined))
static void logError(const std::string& _Msg)
{
    val::global("console").call<void>("error", std::string("[QR C++] ") + _Msg);
}

static QRResult generateQR(const std::string& _Text, int _Level, ColorJS _C1, ColorJS _C0, ColorJS _CF)
{
    QRResult r;   // r.size == 0 et matrix vide = signal d'échec côté JS

    try
    {
        QRCodeData data = QRCodeGenerator::GenerateSimpleQR(_Text, static_cast<CorrectionLevel>(_Level));

        r.size = (int)data.MatrixQR.size();
        r.matrix.reserve((size_t)r.size * r.size);
        for (const auto& row : data.MatrixQR)
            for (int v : row)
                r.matrix.push_back(v);

        r.bit1 = { _C1.r, _C1.g, _C1.b, _C1.a };
        r.bit0 = { _C0.r, _C0.g, _C0.b, _C0.a };
        r.font = { _CF.r, _CF.g, _CF.b, _CF.a };
    }
    catch (const std::exception& e)
    {
        logError(e.what());
        r.size = 0;
        r.matrix.clear();
    }
    catch (...)
    {
        logError("exception inconnue");
        r.size = 0;
        r.matrix.clear();
    }
    return r;
}

EMSCRIPTEN_BINDINGS(qrcode)
{
    register_vector<int>("VectorInt");   // indispensable pour vector<int>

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