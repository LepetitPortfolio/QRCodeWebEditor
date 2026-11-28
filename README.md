# 🎨 QRCodeWebEditor

Éditeur graphique de QR codes directement dans le navigateur.
Le moteur de génération est du **C++ compilé en WebAssembly (WASM)** via Emscripten,
s'appuyant sur la bibliothèque [QRCodeGenerator](https://github.com/LepetitPortfolio/QRCodeGenerator).

---

## ✨ Fonctionnalités

- Génération de QR code en temps réel depuis un texte
- Niveau de correction d'erreur : L / M / Q / H
- Personnalisation des couleurs (modules, fond, dégradé optionnel)
- Modes d'affichage : normal, arrondi, points
- Échelle et marge réglables
- Mode sombre 🌙
- Export **PNG** et **SVG**
- Aperçu centré en colonne de droite (25 % de la largeur)

---

## 📁 Structure du projet
The user wants me to sync with the repo and generate a README.md. Let me fetch the repo structure first.

Je me synchronise avec le dépôt pour voir sa structure actuelle avant de rédiger le README :
GitHub·Get File Contents
Arguments
Fields
#1
name
#2
type
#3
path
Owner
LepetitPortfolio
Path
Repo
QRCodeWebEditor
Réponse
Name	Path	Type
.gitattributes
	
.gitattributes
	
file
.gitignore
	
.gitignore
	
file
CMakeLists.txt
	
CMakeLists.txt
	
file
Start.bat
	
Start.bat
	
file
Start.sh
	
Start.sh
	
file
cmake
	
cmake
	
dir
wasm
	
wasm
	
dir
web
	
web
	
dir
TXT
CMakeLists.txt

L'utilisateur veut un README.md. Je devrais vérifier la structure web/ pour documenter correctement, puis générer le README. Je peux lire rapidement la structure web et les scripts Start pour être précis.
GitHub·Get File Contents
Arguments
Fields
#1
name
#2
path
Owner
LepetitPortfolio
Path
web
Repo
QRCodeWebEditor
Réponse
Name	Path
css
	
web/css
index.html
	
web/index.html
js
	
web/js
qrcode.js
	
web/qrcode.js
qrcode.wasm
	
web/qrcode.wasm
BAT
Start.bat
SH
Start.sh
Terminé

L'utilisateur demande un README.md. Je vais le générer et le présenter. Je ne dois pas le pousser sur le dépôt sans demande explicite. Je vais rédiger le README complet basé sur ce que j'ai vu du dépôt.

Voici le README.md complet, rédigé à partir de l'état actuel du dépôt :

# 🎨 QRCodeWebEditor

Éditeur graphique de QR codes directement dans le navigateur.
Le moteur de génération est du **C++ compilé en WebAssembly (WASM)** via Emscripten,
s'appuyant sur la bibliothèque [QRCodeGenerator](https://github.com/LepetitPortfolio/QRCodeGenerator).

---

## ✨ Fonctionnalités

- Génération de QR code en temps réel depuis un texte
- Niveau de correction d'erreur : L / M / Q / H
- Personnalisation des couleurs (modules, fond, dégradé optionnel)
- Modes d'affichage : normal, arrondi, points
- Échelle et marge réglables
- Mode sombre 🌙
- Export **PNG** et **SVG**
- Aperçu centré en colonne de droite (25 % de la largeur)

---

## 📁 Structure du projet

QRCodeWebEditor/
├── CMakeLists.txt          # Build WASM (Emscripten)
├── Start.bat               # Build + serveur (Windows)
├── Start.sh                # Build + serveur (Linux/macOS)
├── cmake/
│   └── FetchQRCodeGenerator.cmake
├── wasm/
│   └── bindings.cpp        # Bindings embind (C++ → JS)
├── external/qrcodegen/     # Cloné automatiquement (QRCodeGenerator)
└── web/
    ├── index.html
    ├── css/style.css
    ├── js/                 # main.js, qr-service.js, renderer.js, exporters.js
    ├── qrcode.js           # Généré (Emscripten)
    └── qrcode.wasm         # Généré (WASM)

---

## 🛠️ Prérequis

- **Emscripten SDK (emsdk)** — [installation](https://emscripten.org/docs/getting_started/downloads.html)
- **CMake** + **Ninja**
- **Git** et **Python 3**

> Windows : adapte `EMSDK_PATH` et `CMAKE_BIN` en haut de `Start.bat`
> Linux/macOS : adapte `EMSDK_PATH` en haut de `Start.sh`

---

## 🚀 Lancer le projet

### Windows
```bat
Start.bat
```

### Linux / macOS

```bat
chmod +x Start.sh
./Start.sh
```

Le script clone/met à jour QRCodeGenerator, compile le WASM, copie qrcode.js / qrcode.wasm dans web/, puis lance un serveur local.

Ouvre ensuite : http://localhost:8080
🔧 Build manuel

# 1. Cloner la bibliothèque
git clone https://github.com/LepetitPortfolio/QRCodeGenerator.git external/qrcodegen

# 2. Activer Emscripten
source  $ EMSDK/emsdk_env.sh   # ou emsdk_env.bat sous Windows

# 3. Configurer + compiler
emcmake cmake -B build -S . -G Ninja \
  -DFETCHCONTENT_SOURCE_DIR_QRCODEGEN= $ PWD/external/qrcodegen \
  -DCMAKE_HAVE_LIBC_PTHREAD=TRUE
cmake --build build --target qrcode

# 4. Copier les artefacts et servir
cp build/qrcode.js build/qrcode.wasm web/
cd web && python3 -m http.server 8080

## 📜 Licence

Projet personnel — voir le dépôt QRCodeGenerator pour la licence du moteur.