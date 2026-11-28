import { initQRService, generate } from './qr-service.js';
import { drawQR } from './renderer.js';
import { downloadPNG, downloadSVG } from './exporters.js';

const $ = id => document.getElementById(id);
const canvas = $('qrCanvas');

/* --- Mode sombre --- */
const darkToggle = $('darkToggle');
darkToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  darkToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
  localStorage.setItem('darkMode', document.body.classList.contains('dark'));
});
if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark');
  darkToggle.textContent = '☀️';
}

/* --- Affichage conditionnel de la couleur Dégradé --- */
const gradChk = $('gradient');
const gradRow = $('gradRow');
function syncGradRow() {
  gradRow.classList.toggle('hidden', !gradChk.checked);
}
gradChk.addEventListener('change', () => { syncGradRow(); update(); });
syncGradRow();

/* --- Génération du QR --- */
function update() {
  try {
    const r = generate(
  $('qrText').value,
  +$('qrLevel').value,
  $('cDark').value,
  $('cBg').value
);
    drawQR(canvas, r, {
      scale: +$('qrScale').value,
      marge: +$('qrMarge').value,
      style: $('qrStyle').value,
      gradient: gradChk.checked,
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