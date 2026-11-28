// Toute la logique de dessin canvas, isolée
export function drawQR(canvas, r, opts) {
  const { scale, marge, style, gradient, cGrad } = opts;
  const size = (r.size + marge * 2) * scale;

  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = `rgb(${r.font.r},${r.font.g},${r.font.b})`;
  ctx.fillRect(0, 0, size, size);

  const grad = hexToRgba(cGrad);
  for (let y = 0; y < r.size; y++) {
    for (let x = 0; x < r.size; x++) {
      if (!r.matrix.get(y * r.size + x)) continue;   // matrice aplatie
      const px = (x + marge) * scale;
      const py = (y + marge) * scale;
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
}

function hexToRgba(h) {
  return `rgb(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)})`;
}

function lerp(c1, c2, t) {
  const p = h => [parseInt(h.slice(4,6),16), parseInt(h.slice(6,8),16), parseInt(h.slice(8,10),16)];
  // simplifié : parse "rgb(r,g,b)"
  const a = c1.match(/\d+/g).map(Number), b = c2.match(/\d+/g).map(Number);
  return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`;
}