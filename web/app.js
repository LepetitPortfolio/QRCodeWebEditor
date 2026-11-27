let Module;

createQRCodeModule().then(m => {
  Module = m;
  update();

  // mise à jour en temps réel à chaque changement
  document.querySelectorAll('.controls input, .controls textarea, .controls select')
    .forEach(el => el.addEventListener('input', update));

  document.getElementById('btnDownload').addEventListener('click', downloadPNG);
});

function hex(h) {
  return {
    r: parseInt(h.slice(1, 3), 16),
    g: parseInt(h.slice(3, 5), 16),
    b: parseInt(h.slice(5, 7), 16),
    a: 255
  };
}

function update() {
  if (!Module) return;

  const r = Module.generateQR(
    document.getElementById('qrText').value,
    +document.getElementById('qrLevel').value,
    hex(document.getElementById('cDark').value),
    hex(document.getElementById('cLight').value),
    hex(document.getElementById('cBg').value)
  );

  const scale = +document.getElementById('qrScale').value;
  const marge = +document.getElementById('qrMarge').value;
  const size = (r.size + marge * 2) * scale;

  const canvas = document.getElementById('qrCanvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // fond
  ctx.fillStyle = `rgb(${r.font.r},${r.font.g},${r.font.b})`;
  ctx.fillRect(0, 0, size, size);

  // modules
  for (let y = 0; y < r.size; y++) {
    for (let x = 0; x < r.size; x++) {
      const c = r.matrix.get(y).get(x) ? r.bit1 : r.bit0;
      ctx.fillStyle = `rgb(${c.r},${c.g},${c.b})`;
      ctx.fillRect((x + marge) * scale, (y + marge) * scale, scale, scale);
    }
  }
}

function downloadPNG() {
  const a = document.createElement('a');
  a.download = 'qrcode.png';
  a.href = document.getElementById('qrCanvas').toDataURL('image/png');
  a.click();
}