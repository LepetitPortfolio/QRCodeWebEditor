# 🎨 QRCodeWebEditor

Éditeur graphique de QR codes, directement dans le navigateur.
Le moteur de génération est du **C++17 compilé en WebAssembly** via Emscripten, et s'appuie sur la bibliothèque [QRCodeGenerator](https://github.com/LepetitPortfolio/QRCodeGenerator).

---

## ✨ Fonctionnalités

- Génération de QR code en temps réel pendant la saisie
- Niveau de correction d'erreur : L (7 %) / M (15 %) / Q (25 %) / H (30 %)
- Couleurs personnalisables : modules, fond, dégradé optionnel
- Styles de modules : carrés, points, arrondis
- Échelle et marge réglables
- Mode sombre 🌙 (mémorisé dans `localStorage`)
- Export **PNG** et **SVG**

---

## 🏗️ Architecture

```
Navigateur                         WebAssembly
──────────                         ───────────
index.html
 ├─ js/main.js        orchestration UI, dark mode, événements
 ├─ js/qr-service.js  pont vers le module WASM (createQRCodeModule)
 ├─ js/renderer.js    dessin Canvas 2D (styles, dégradé)
 ├─ js/exporters.js   export PNG / SVG
 └─ qrcode.js/qrcode.wasm   ← bindings Emscripten (embind)
                                   wasm/bindings.cpp (C++)
                                   └─ QRCodeGenerator (FetchContent)
```

- Le C++ expose une seule fonction `generateQR(text, level, colors...)` qui renvoie la matrice aplatie du QR code (`matrix[y * size + x]`) plus les couleurs, via des `value_object` embind.
- Tout le rendu (styles de modules, dégradé, marges) est fait côté JavaScript en Canvas 2D : le WASM ne fait que le calcul de la matrice.

---

## 📁 Structure du projet

```
QRCodeWebEditor/
├── CMakeLists.txt                 # Build WASM (Emscripten, C++17)
├── Start.bat                      # Build + serveur local (Windows)
├── Start.sh                       # Build + serveur local (Linux/macOS)
├── cmake/
│   └── FetchQRCodeGenerator.cmake # Récupère QRCodeGenerator (FetchContent)
├── wasm/
│   └── bindings.cpp               # Bindings embind (C++ → JS)
├── external/qrcodegen/            # Cloné par Start.bat (hors git)
└── web/
    ├── index.html
    ├── css/style.css
    ├── js/                        # main.js, qr-service.js, renderer.js, exporters.js
    ├── qrcode.js                  # Généré (glue Emscripten)
    └── qrcode.wasm                # Généré (module WASM)
```

---

## 🛠️ Prérequis

- [Emscripten SDK (emsdk)](https://emscripten.org/docs/getting_started/downloads.html)
- **CMake** (≥ 3.10) et **Ninja**
- **Git**
- **Python 3** (pour le serveur local)

> **Windows** : adapte `EMSDK_PATH` et `CMAKE_BIN` en haut de `Start.bat`.
> **Linux/macOS** : adapte `EMSDK_PATH` en haut de `Start.sh` (par défaut `~/emsdk`).

---

## 🚀 Lancer le projet

### Windows

```bat
Start.bat
```

### Linux / macOS

```bash
chmod +x Start.sh
./Start.sh
```

Les scripts enchaînent : récupération de QRCodeGenerator → configuration CMake avec le toolchain Emscripten → compilation de la cible `qrcode` → copie de `qrcode.js` / `qrcode.wasm` dans `web/` → serveur local.

Ouvre ensuite : **http://localhost:8080**

---

## 🔧 Build manuel

```bash
# 1. Récupérer la bibliothèque
git clone https://github.com/LepetitPortfolio/QRCodeGenerator.git external/qrcodegen

# 2. Activer Emscripten
source $EMSDK/emsdk_env.sh        # ou emsdk_env.bat sous Windows

# 3. Configurer + compiler
emcmake cmake -B build -S . -G Ninja \
  -DFETCHCONTENT_SOURCE_DIR_QRCODEGEN=$PWD/external/qrcodegen \
  -DCMAKE_HAVE_LIBC_PTHREAD=TRUE
cmake --build build --target qrcode

# 4. Copier les artefacts et servir
cp build/qrcode.js build/qrcode.wasm web/
cd web && python3 -m http.server 8080
```

---

## 📜 Licence

Projet personnel. Voir le dépôt [QRCodeGenerator](https://github.com/LepetitPortfolio/QRCodeGenerator) pour la licence du moteur.