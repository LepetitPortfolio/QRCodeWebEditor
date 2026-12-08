# QRCodeWebEditor

Éditeur graphique de QR codes exécuté dans le navigateur. Le calcul de la matrice QR est réalisé par un moteur C++17 compilé en WebAssembly avec Emscripten ; l'interface, la mise en forme et les exports sont pris en charge en JavaScript.

**Version en ligne :** [QR Code Web Editor](https://simon-lepetit.pages-perso.free.fr/QRCodeWebEditor/)

## Fonctionnalités

- Génération d'un QR code à partir du contenu saisi, avec aperçu mis à jour à chaque changement.
- Niveau de correction d'erreur : **L (7 %), M (15 %), Q (25 %) ou H (30 %)**.
- Nom du QR (`qrName`) utilisé pour nommer tous les téléchargements (PNG, SVG, JSON) ; caractères interdits retirés, espaces remplacés par des tirets.
- **Quatre styles de rendu** : carrés, points, arrondis (flaque metaballs lisse en deux couches superposées : les bits 0 sont dessinés explicitement en couleur de fond puis les bits 1 par-dessus, garantissant un contraste net et un QR toujours lisible) et metaballs (seuillage sec, bords nets).
- Taille (échelle), marge, couleurs des modules et du fond, avec option de dégradé.
- Mode sombre/clair, conservé dans le stockage local du navigateur.
- Textes personnalisables autour du QR : ajout/suppression dynamiques, activation individuelle, contenu, police, taille, couleur, décalages X/Y.
- **Huit points d'accroche** : haut-gauche, haut, haut-droite, gauche, droite, bas-gauche, bas, bas-droite. Le canvas s'agrandit automatiquement pour laisser la place aux textes.
- Icônes/emojis attachés aux textes, affichables avant, après ou des deux côtés ; échelle relative réglable, conservée à deux décimales.
- Export **PNG** (capture fidèle du canvas) ou **SVG** (reconstruit en éléments vectoriels), nommé d'après `qrName`.
- Export/import de configuration **JSON** : nom, contenu, niveau de correction, style, échelle, marge, couleurs, dégradé, mode sombre et liste complète des textes avec icônes.
- Interface adaptative : détection PC/smartphone en JavaScript chargeant une feuille de style dédiée (`style-pc.css` / `style-mobile.css`).

> Le PNG reproduit fidèlement le canvas. Le SVG étant reconstruit à partir d'éléments SVG, certains effets du canvas (styles metaballs/arrondis, dégradé) n'y sont pas reproduits à l'identique.

## Architecture

| Module | Rôle |
| --- | --- |
| `web/index.html` | Structure de l'interface, détection PC/mobile, chargement du glue Emscripten avant les modules JS. |
| `web/js/main.js` | Orchestration : mode sombre, génération, aperçu, édition des textes, import/export JSON. |
| `web/js/renderer.js` | Dessin Canvas 2D : 4 styles, couleurs/dégradé, bandes de textes, positions et icônes. |
| `web/js/texts.js` | Modèle des textes et les 8 points d'accroche. |
| `web/js/config.js` | Sérialisation/restauration JSON de toute la configuration. |
| `web/js/exporters.js` | Téléchargements PNG/SVG avec nom assaini (`safeName`). |
| `web/js/qr-service.js` | Pont vers le module WASM (`createQRCodeModule`, `generateQR`). |
| `wasm/bindings.cpp` | Bindings embind : `generateQR`, `register_vector<int>`, exceptions C++ converties en erreurs console. |
| `web/tools/qrcode.js` / `qrcode.wasm` | Artefacts générés par Emscripten. |

La matrice est aplatie en `matrix[y * size + x]` ; `size == 0` signale un échec.

## Structure du projet

```text
QRCodeWebEditor/
├── CMakeLists.txt
├── Start.bat / Start.sh        # Build WASM + serveur local
├── cmake/FetchQRCodeGenerator.cmake
├── wasm/bindings.cpp
├── external/qrcodegen/         # dépendance (hors dépôt)
└── web/
    ├── index.html
    ├── css/style-pc.css, style-mobile.css
    ├── js/{main,renderer,texts,config,exporters,qr-service}.js
    └── tools/qrcode.js, qrcode.wasm   # générés
```

## Prérequis

- **Emscripten SDK (emsdk) activé, **CMake ≥ 3.10**, **Ninja**, **Git**, **Python 3** (serveur local).

## Lancement

```bat
Start.bat        # Windows
./Start.sh       # Linux / macOS
```

Puis ouvrir http://localhost:8080 (un serveur HTTP est requis pour charger le WASM).

### Build manuel

```bash
git clone https://github.com/LepetitPortfolio/QRCodeGenerator.git external/qrcodegen
source "$EMSDK/emsdk_env.sh"
emcmake cmake -B build -S . -G Ninja \
  -DFETCHCONTENT_SOURCE_DIR_QRCODEGEN="$PWD/external/qrcodegen" \
  -DCMAKE_HAVE_LIBC_PTHREAD=TRUE
cmake --build build --target qrcode
cp build/qrcode.js build/qrcode.wasm web/tools/
cd web && python3 -m http.server 8080
```

## Licence

Projet personnel. Le moteur de génération est fourni par [QRCodeGenerator](https://github.com/LepetitPortfolio/QRCodeGenerator) — consultez son dépôt pour sa licence.
