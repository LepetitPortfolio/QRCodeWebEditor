# QRCodeWebEditor

Éditeur graphique de QR codes exécuté dans le navigateur. Le calcul de la matrice QR est réalisé par un moteur C++17 compilé en WebAssembly avec Emscripten ; l’interface, la mise en forme et les exports sont pris en charge en JavaScript.

**Version en ligne :** [QR Code Web Editor](https://simon-lepetit.pages-perso.free.fr/QRCodeWebEditor/)

## Fonctionnalités

- Génération d’un QR code à partir du contenu saisi et mise à jour de l’aperçu lors des changements.
- Choix du niveau de correction d’erreur : **L (7 %), M (15 %), Q (25 %) ou H (30 %)**.
- Nom du QR (`qrName`) utilisé pour nommer les téléchargements. Les noms sont nettoyés pour retirer les caractères interdits dans les noms de fichiers ; les espaces sont remplacés par des tirets.
- Personnalisation de l’apparence : modules carrés, points, arrondis ou style **Metaballs**, taille, marge, couleurs des modules et du fond, avec option de dégradé.
- Mode sombre/clair. Le choix effectué depuis le bouton est conservé dans le stockage local du navigateur.
- Textes personnalisables autour du QR : ajout et suppression dynamiques, activation individuelle, contenu, police, taille, couleur et décalages X/Y.
- **Huit points d’accroche** pour les textes : haut-gauche, haut, haut-droite, gauche, droite, bas-gauche, bas et bas-droite.
- Icônes ou emojis attachés aux textes, affichables avant, après ou des deux côtés ; l’échelle relative de l’icône est réglable et conservée à deux décimales dans le panneau.
- Export de l’image en **PNG** ou **SVG**, avec un nom de fichier dérivé de `qrName`.
- Export et import de configuration **JSON**, comprenant notamment le nom et le contenu du QR, son niveau de correction, le style et les dimensions, les couleurs, l’option de dégradé, le mode sombre et la liste complète des textes (dont les icônes et leurs paramètres).
- Interface adaptative : `index.html` détecte PC ou mobile via `matchMedia` et l’agent utilisateur pour charger la feuille de style correspondante.

> Le PNG est une capture fidèle du canevas. Le SVG est construit à partir d’éléments SVG ; selon l’implémentation de l’exporteur, certains traitements de rendu du canevas (par exemple le style Metaballs ou le dégradé) peuvent ne pas y être reproduits à l’identique.

## Architecture

Le navigateur orchestre l’interface et le rendu, tandis que le module WebAssembly ne calcule que les données du QR. Le rendu et les options visuelles restent côté JavaScript.

| Module | Rôle |
| --- | --- |
| `index.html` | Structure de l’interface : nom et contenu du QR, commandes d’apparence et de couleur, panneau de textes, aperçu et boutons d’export/import. Détecte PC/mobile et charge la feuille de style adaptée. Charge le glue Emscripten avant le module JavaScript. |
| `js/main.js` | Orchestration de l’interface : mode sombre, génération, synchronisation de l’aperçu, édition dynamique des textes, icônes, commandes d’import/export JSON et nommage des exports. L’échelle des icônes est arrondie à deux décimales. |
| `js/renderer.js` | Dessin Canvas 2D : styles `square`, `dots`, `rounded` et `metaballs`, couleurs et dégradé, dimensions, positions des textes et rendu de leurs icônes. |
| `js/texts.js` | Modèle des textes et définition des huit points d’accroche. Stocke le contenu, l’état actif, la police, les offsets, l’icône, `iconPos` et `iconScale`. |
| `js/config.js` | Sérialisation et restauration de la configuration JSON, y compris `qrName`, `darkMode` et les textes. |
| `js/exporters.js` | Téléchargements PNG et SVG ; assainit le nom de fichier dérivé de `qrName` (`safeName`). |
| `js/qr-service.js` | Pont JavaScript vers le module généré par Emscripten : initialise le module et lui transmet le contenu, le niveau de correction et les couleurs. |
| `wasm/bindings.cpp` | Interface C++/JavaScript via embind : expose `generateQR`, enregistre `std::vector<int>` avec `register_vector`, et convertit les exceptions en erreurs de console avec un résultat vide en cas d’échec. |
| `tools/qrcode.js`, `tools/qrcode.wasm` | Glue JavaScript et binaire WebAssembly produits par la compilation. |

`bindings.cpp` aplatit la matrice QR dans un vecteur d’entiers, indexé par `matrix[y * size + x]`. Le résultat expose également sa taille et les couleurs. Les exceptions standard et inconnues sont interceptées côté C++ ; une taille nulle et une matrice vide signalent un échec au client.

## Structure du projet

```text
QRCodeWebEditor/
├── CMakeLists.txt
├── Start.bat                       # Compilation et serveur local sous Windows
├── Start.sh                        # Compilation et serveur local sous Linux/macOS
├── cmake/
│   └── FetchQRCodeGenerator.cmake  # Récupération de la dépendance C++
├── wasm/
│   └── bindings.cpp                # Bindings C++ / WebAssembly
├── external/
│   └── qrcodegen/                  # Dépendance récupérée au build (hors dépôt)
└── web/
    ├── index.html
    ├── css/
    │   ├── style-pc.css
    │   └── style-mobile.css
    ├── js/
    │   ├── main.js
    │   ├── qr-service.js
    │   ├── renderer.js
    │   ├── exporters.js
    │   ├── config.js
    │   └── texts.js
    └── tools/
        ├── qrcode.js               # Généré par Emscripten
        └── qrcode.wasm             # Généré par Emscripten
```

## Prérequis

- **Emscripten SDK (emsdk)**, avec son environnement activé pour compiler en WebAssembly.
- **CMake 3.10 ou supérieur** et **Ninja**.
- **Git**, pour récupérer `QRCodeGenerator`.
- **Python 3**, utilisé par le serveur HTTP local dans la commande de build manuel.

Les scripts de lancement peuvent nécessiter d’adapter les chemins d’Emscripten (et, sous Windows, de CMake) à l’installation locale. Sous Linux/macOS, le chemin par défaut d’emsdk est généralement `~/emsdk`.

## Lancement

Depuis la racine du projet, le script prépare la dépendance, configure et compile la cible WebAssembly, copie les artefacts dans `web/tools/` et démarre un serveur local.

### Windows

```bat
Start.bat
```

### Linux / macOS

```bash
chmod +x Start.sh
./Start.sh
```

Ouvrez ensuite [http://localhost:8080](http://localhost:8080). Utilisez un serveur HTTP local plutôt que d’ouvrir `index.html` directement : le chargement des modules JavaScript et WebAssembly requiert un contexte servi par HTTP.

## Build manuel

Depuis la racine du dépôt (les exemples ci-dessous sont pour un shell Linux/macOS) :

```bash
# 1. Récupérer le moteur QR si ce n’est pas déjà fait
git clone https://github.com/LepetitPortfolio/QRCodeGenerator.git external/qrcodegen

# 2. Activer l’environnement Emscripten
source "$EMSDK/emsdk_env.sh"

# 3. Configurer puis compiler la cible WebAssembly
emcmake cmake -B build -S . -G Ninja \
  -DFETCHCONTENT_SOURCE_DIR_QRCODEGEN="$PWD/external/qrcodegen" \
  -DCMAKE_HAVE_LIBC_PTHREAD=TRUE
cmake --build build --target qrcode

# 4. Installer les artefacts générés et servir l’application
cp build/qrcode.js build/qrcode.wasm web/tools/
cd web
python3 -m http.server 8080
```

Sous Windows, activez l’environnement avec `emsdk_env.bat` (ou le script équivalent de votre installation) et adaptez les commandes de copie à votre terminal. L’application est alors disponible sur `http://localhost:8080`.

## Licence

Projet personnel. Les fichiers fournis ne précisent pas de licence distincte pour l’application. Le moteur de génération est fourni par [QRCodeGenerator](https://github.com/LepetitPortfolio/QRCodeGenerator) : consultez son dépôt pour connaître sa licence et ses conditions d’utilisation.
