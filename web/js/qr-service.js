// Seul endroit qui connaît le module WASM
let Module = null;

export async function initQRService() {
  Module = await createQRCodeModule();
}

export function hexToColor(h) {
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16),
    a: 255
  };
}

export function generate(text, level, cDark, cLight, cBg) {
  return Module.generateQR(
    text,
    level,
    hexToColor(cDark),
    hexToColor(cLight),
    hexToColor(cBg)
  );
}