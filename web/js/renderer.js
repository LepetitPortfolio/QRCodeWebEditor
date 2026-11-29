// Toute la logique de dessin canvas, isolée
export function drawQR(canvas, r, opts) {
  const { scale, marge, style, gradient, cGrad, texts = [] } = opts;

  const qrSize = (r.size + marge * 2) * scale;
  const pad = 10; // espace autour d'un texte

  // hauteur/largeur des bandes selon les textes actifs
  const bands = { top: 0, bottom: 0, left: 0, right: 0 };
  for (const t of texts) {
    if (!t.enabled || !t.value.trim()) continue;
    const h = t.size + pad * 2;
    bands[t.pos] = Math.max(bands[t.pos], h);
  }

  const W = qrSize + bands.left + bands.right;
  const H = qrSize + bands.top + bands.bottom;

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // fond
  ctx.fillStyle = `rgb(${r.font.r},${r.font.g},${r.font.b})`;
  ctx.fillRect(0, 0, W, H);

  // --- QR code ---
  const ox = bands.left, oy = bands.top;
  const grad = hexToRgba(cGrad);
  for (let y = 0; y < r.size; y++) {
    for (let x = 0; x < r.size; x++) {
      if (!r.matrix.get(y * r.size + x)) continue;
      const px = ox + (x + marge) * scale;
      const py = oy + (y + marge) * scale;
      ctx.fillStyle = gradient
        ? lerp(`rgb(${r.bit1.r},${r.bit1.g},${r.bit1.b})`, grad, (x + y) / (2 * r.size))
        : `rgb(${r.bit1.r},${r.bit1.g},${r.bit1.b})`;

      if (style === 'dots') {
        ctx.beginPath();
        ctx.arc(px + scale / 2, py + scale / 2, scale / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (style === 'rounded') {
        ctx.beginPath();
        ctx.roundRect(px, py, scale, scale, scale * 0.3);
        ctx.fill();
      } else {
        ctx.fillRect(px, py, scale, scale);
      }
    }
  }

  // --- Textes ---
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const t of texts) {
    if (!t.enabled || !t.value.trim()) continue;
    ctx.fillStyle = t.color;
    ctx.font = `${t.size}px ${t.font}`;

    if (t.pos === 'top') {
      ctx.fillText(t.value, W / 2, bands.top / 2);
    } else if (t.pos === 'bottom') {
      ctx.fillText(t.value, W / 2, H - bands.bottom / 2);
    } else if (t.pos === 'left') {
      ctx.save();
      ctx.translate(bands.left / 2, H / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(t.value, 0, 0);
      ctx.restore();
    } else if (t.pos === 'right') {
      ctx.save();
      ctx.translate(W - bands.right / 2, H / 2);
      ctx.rotate(Math.PI / 2);
      ctx.fillText(t.value, 0, 0);
      ctx.restore();
    }
  }
}

function hexToRgba(h) {
  return `rgb(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)})`;
}

function lerp(c1, c2, t) {
  const a = c1.match(/\d+/g).map(Number), b = c2.match(/\d+/g).map(Number);
  return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`;
}