import { initQRService, generate } from './qr-service.js';
import { drawQR } from './renderer.js';
import { downloadPNG, downloadSVG } from './exporters.js';

const $ = id => document.getElementById(id);
const canvas = $('qrCanvas');

function update() {
  try {
    const r = generate(
      $('qrText').value,
      +$('qrLevel').value,
      $('cDark').value, $('cLight').value, $('cBg').value
    );
    drawQR(canvas, r, {
      scale: +$('qrScale').value,
      marge: +$('qrMarge').value,
      style: $('qrStyle').value,
      gradient: $('gradient').checked,
      cGrad: $('cGrad').value
    });
  } catch (e) {
    console.error('Erreur génération QR :', e);
  }
}

initQRService()
  .then(() => {
    document.querySelectorAll('input, textarea, select')
      .forEach(el => el.addEventListener('input', update));
    $('btnPNG').addEventListener('click', () => downloadPNG(canvas));
    $('btnSVG').addEventListener('click', () => downloadSVG(canvas));
    update();
  })
  .catch(err => {
    console.error("Échec de l'initialisation WASM :", err);
    document.querySelector('.preview').innerHTML =
      '<p style="color:red;padding:1rem">⚠️ Impossible de charger le module QR (qrcode.js).</p>';
  });