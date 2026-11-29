let Module = null;
let initPromise = null;

export function initQRService() 
{
  if (initPromise) return initPromise;          // ← évite les appels parallèles qui abortent
  if (typeof createQRCodeModule !== 'function') 
  {
    throw new Error("qrcode.js non chargé");
  }
  initPromise = createQRCodeModule({
    locateFile: (path) => path.endsWith('.wasm') ? 'qrcode.wasm' : path
  }).then(m => { Module = m; return m; });
  return initPromise;
}

export function hexToColor(h) {
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16),
    a: 255
  };
}

const WHITE = { r: 255, g: 255, b: 255, a: 255 };

export function generate(text, level, cDark, cBg) {
  if (!Module) throw new Error("Module QR non initialisé (initQRService pas appelé ?)");
  return Module.generateQR(
    text,
    level,
    hexToColor(cDark),   // C1 = modules
    WHITE,               // C0 = blanc fixe
    hexToColor(cBg)      // CF = fond
  );
}