# 🎨 QRCodeWebEditor

Éditeur graphique de QR codes, directement dans le navigateur.
Le moteur de génération est du **C++17 compilé en WebAssembly** via Emscripten, et s'appuie sur la bibliothèque [QRCodeGenerator](https://github.com/LepetitPortfolio/QRCodeGenerator).

> 🌐 **Une version en ligne est disponible ici** : [🎨 QR Code Web Editor](https://simon-lepetit.pages-perso.free.fr/QRCodeWebEditor/) — essayez l'éditeur sans rien installer.

---

## ✨ Fonctionnalités

- Génération de QR code en temps réel pendant la saisie
- Niveau de correction d'erreur : L (7 %) / M (15 %) / Q (25 %) / H (30 %)
- Couleurs personnalisables : modules, fond, dégradé optionnel
- Styles de modules : carrés, points, arrondis
- Échelle et marge réglables
- **Textes personnalisés autour du QR code** : nombre illimité, 8 points d'accroche (coins, côtés, haut, bas), police, taille, couleur et décalage X/Y réglables par texte
- **Export / import de la configuration en JSON** (contenu, couleurs, textes, mode sombre)
- Export **PNG** et **SVG vectoriel** (rects et textes réels, pas une image bitmap)
- Mode sombre 🌙 (mémorisé dans `localStorage`)
- **Affichage adaptatif PC / smartphone** : détection en JavaScript (`matchMedia` + `userAgent`) qui charge `style-pc.css` ou `style-mobile.css` ; en version mobile, la largeur maximale du site s'adapte à 100 % de l'écran

---

## 🏗️ Architecture

The user asks to update with the repo and update the README. Let me fetch the repo structure and README.

Je me mets à jour avec le dépôt et je récupère le README actuel.
MD
README.md
Terminé

The user wants me to update the README based on the current repo state. Let me check the web directory structure to see current files (css files, js files) to make the README accurate.

Je vérifie la structure actuelle du dossier web pour que le README soit exact :
Terminé

The user wants me to update the README based on the current repo state. Key changes: two CSS files (style-pc.css, style-mobile.css) with JS detection instead of single style.css. I should produce the updated README. The user asked to "mettre à jour le Fichier Readme" — but I shouldn't modify the repo without explicit request to push. They said "te mettre à jour avec le dépôt afin de mettre à jour le fichier README" — ambiguous whether to push. Safer: provide the updated README content. Actually "mettre à jour le fichier README stp" could mean update it in the repo. But rules say never modify unless explicitly requested — they did request updating the README. However I don't have a tool to write files to GitHub listed. I only have read tools. So I'll provide the updated README content for them to commit.

Voici le README.md mis à jour selon l'état actuel du dépôt (notamment la détection JS PC/mobile avec deux feuilles de style) :

# 🎨 QRCodeWebEditor

Éditeur graphique de QR codes, directement dans le navigateur.
Le moteur de génération est du **C++17 compilé en WebAssembly** via Emscripten, et s'appuie sur la bibliothèque [QRCodeGenerator](https://github.com/LepetitPortfolio/QRCodeGenerator).

> 🌐 **Une version en ligne est disponible ici** : [🎨 QR Code Web Editor](https://simon-lepetit.pages-perso.free.fr/QRCodeWebEditor/) — essayez l'éditeur sans rien installer.

---

## ✨ Fonctionnalités

- Génération de QR code en temps réel pendant la saisie
- Niveau de correction d'erreur : L (7 %) / M (15 %) / Q (25 %) / H (30 %)
- Couleurs personnalisables : modules, fond, dégradé optionnel
- Styles de modules : carrés, points, arrondis
- Échelle et marge réglables
- **Textes personnalisés autour du QR code** : nombre illimité, 8 points d'accroche (coins, côtés, haut, bas), police, taille, couleur et décalage X/Y réglables par texte
- **Export / import de la configuration en JSON** (contenu, couleurs, textes, mode sombre)
- Export **PNG** et **SVG vectoriel** (rects et textes réels, pas une image bitmap)
- Mode sombre 🌙 (mémorisé dans `localStorage`)
- **Affichage adaptatif PC / smartphone** : détection en JavaScript (`matchMedia` + `userAgent`) qui charge `style-pc.css` ou `style-mobile.css` ; en version mobile, la largeur maximale du site s'adapte à 100 % de l'écran

---

## 🏗️ Architecture

```
Navigateur                              WebAssembly
──────────                              ───────────
index.html  (script de détection PC/mobile dans le <head>)
 ├─ css/style-pc.css      ← chargé sur PC
 ├─ css/style-mobile.css  ← chargé sur smartphone (largeur fluide 100 %)
 ├─ js/main.js        orchestration UI, dark mode, textes, événements
 ├─ js/qr-service.js  pont vers le module WASM (createQRCodeModule)
 ├─ js/renderer.js    dessin Canvas 2D (styles, dégradé, textes)
 ├─ js/texts.js       modèle des textes + 8 points d'accroche
 ├─ js/config.js      export / import de la config JSON
 ├─ js/exporters.js   export PNG / SVG vectoriel
 └─ tools/qrcode.js / qrcode.wasm   ← bindings Emscripten (embind)
                                        wasm/bindings.cpp (C++)
                                        └─ QRCodeGenerator (FetchContent)
```

- Le C++ expose une seule fonction `generateQR(text, level, couleurs)` qui renvoie la matrice aplatie du QR code (`matrix[y * size + x]`) plus les couleurs, via des `value_object` embind. Les erreurs de génération sont interceptées côté C++ (exceptions activées) et journalisées dans la console JS : un résultat vide (`size = 0`) signale l'échec.
- Tout le rendu (styles de modules, dégradé, textes, marges) est fait côté JavaScript en Canvas 2D : le WASM ne fait que le calcul de la matrice.
- **Responsive** : un petit script inline dans `index.html` détecte la largeur de l'écran (`max-width: 820px`) et le type d'appareil, puis injecte dynamiquement la bonne feuille de style. Sur mobile, le layout passe en colonne unique avec la preview en haut.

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
    ├── index.html                 # inclut le script de détection PC/mobile
    ├── css/
    │   ├── style-pc.css           # mise en page desktop (max-width 1100px, 2 colonnes)
    │   └── style-mobile.css       # mise en page smartphone (100 % largeur, colonne unique)
    ├── js/                        # main.js, qr-service.js, renderer.js, texts.js, config.js, exporters.js
    └── tools/
        ├── qrcode.js              # Généré (glue Emscripten)
        └── qrcode.wasm            # Généré (module WASM)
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

Les scripts enchaînent : récupération de QRCodeGenerator → configuration CMake avec le toolchain Emscripten → compilation de la cible qrcode → copie de qrcode.js / qrcode.wasm dans web/tools/ → serveur local.

Ouvre ensuite : http://localhost:8080

---

## 🔧 Build manuel

# 1. Récupérer la bibliothèque
git clone https://github.com/LepetitPortfolio/QRCodeGenerator.git external/qrcodegen

# 2. Activer Emscripten
source  $ EMSDK/emsdk_env.sh        # ou emsdk_env.bat sous Windows

# 3. Configurer + compiler
emcmake cmake -B build -S . -G Ninja \
  -DFETCHCONTENT_SOURCE_DIR_QRCODEGEN= $ PWD/external/qrcodegen \
  -DCMAKE_HAVE_LIBC_PTHREAD=TRUE
cmake --build build --target qrcode

# 4. Copier les artefacts et servir
cp build/qrcode.js build/qrcode.wasm web/tools/
cd web && python3 -m http.server 8080

---

## 📜 Licence

Projet personnel. Voir le dépôt QRCodeGenerator pour la licence du moteur.