import { initQRService, generate } from './qr-service.js';
import { drawQR } from './renderer.js';
import { downloadPNG, downloadSVG } from './exporters.js';

const $ = id => document.getElementById(id);
const canvas = $('qrCanvas');

function update() {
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
}

initQRService().then(() => {
  document.querySelectorAll('.controls input, .controls textarea, .controls select')
    .forEach(el => el.addEventListener('input', update));
  $('btnPNG').addEventListener('click', () => downloadPNG(canvas));
  $('btnSVG').addEventListener('click', () => downloadSVG(canvas));
  update();
});