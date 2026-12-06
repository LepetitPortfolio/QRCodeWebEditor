import { texts, anchorPoints } from './texts.js';
import { lastQRRect } from './renderer.js';

export function downloadPNG(canvas) {
  trigger(canvas.toDataURL('image/png'), 'qrcode.png');
}

export function downloadSVG(canvas, r, opts) {
  const { scale, marge } = opts;
  const qrRect = lastQRRect;
  const qrSize = qrRect.size;
  let body = `<rect width="${canvas.width}" height="${canvas.height}" fill="rgb(${r.font.r},${r.font.g},${r.font.b})"/>`;

  // --- modules du QR ---
  for (let y = 0; y < r.size; y++) {
    for (let x = 0; x < r.size; x++) {
      if (!r.matrix.get(y * r.size + x)) continue;
      const px = qrRect.x + (x + marge) * scale;
      const py = qrRect.y + (y + marge) * scale;
      body += `<rect x="${px}" y="${py}" width="${scale}" height="${scale}" fill="rgb(${r.bit1.r},${r.bit1.g},${r.bit1.b})"/>`;
    }
  }

  // --- textes avec points d'accroche + icônes ---
  for (const t of texts) {
    if (!t.enabled || !t.content.trim()) continue;
    const a = anchorPoints[t.anchor] || anchorPoints['bottom'];
    const px = qrRect.x + a.x * qrRect.size + (t.offsetX || 0);
    const py = qrRect.y + a.y * qrRect.size + (t.offsetY || 0);
    const anchor = a.ha === 'left' ? 'start' : a.ha === 'right' ? 'end' : 'middle';

    if (t.icon && t.iconPos !== 'none') {
      const iconSize = Math.round(t.size * (t.iconScale || 1));
      // espace à gauche de l'icône "avant", plus grand à droite du texte
      const gapL = Math.round(t.size * 0.35);  // côté gauche / avant
      const gapR = Math.round(t.size * 0.60);  // côté droit / après  ← espace ajouté
      const textW = t.content.length * t.size * 0.55;
      const both = t.iconPos === 'both';
      const shift = both ? gapL + iconSize + gapR
                         : (t.iconPos === 'after' ? gapR + iconSize / 2 : (gapL + iconSize) / 2);
      let tx = px;
      if (a.ha === 'left')       tx = px + ((t.iconPos === 'before' || both) ? shift : 0);
      else if (a.ha === 'right') tx = px - ((t.iconPos === 'after'  || both) ? shift : 0);
      else if (t.iconPos === 'before') tx = px - shift;
      else if (t.iconPos === 'after')  tx = px + shift;

      const icon = (ix) =>
        `<text x="${ix}" y="${py}" font-size="${iconSize}" text-anchor="${anchor}" dominant-baseline="middle">${escapeXml(t.icon)}</text>`;

      // icône avant le texte (espace gapL)
      if (t.iconPos === 'before' || both) {
        let ix = a.ha === 'left'  ? px - gapL - iconSize
               : a.ha === 'right' ? tx + textW + gapL
               : tx - textW / 2 - gapL - iconSize;
        body += icon(ix);
      }
      // icône après le texte (espace gapR élargi)
      if (t.iconPos === 'after' || both) {
        let ix = a.ha === 'left'  ? tx + textW + gapR
               : a.ha === 'right' ? px + gapR
               : tx + textW / 2 + gapR;
        body += icon(ix);
      }
      body += `<text x="${tx}" y="${py}" font-size="${t.size}" font-family="${t.font || 'sans-serif'}" fill="${t.color}" text-anchor="${anchor}" dominant-baseline="middle">${escapeXml(t.content)}</text>`;
    } else {
      body += `<text x="${px}" y="${py}" font-size="${t.size}" font-family="${t.font || 'sans-serif'}" fill="${t.color}" text-anchor="${anchor}" dominant-baseline="middle">${escapeXml(t.content)}</text>`;
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}">${body}</svg>`;
  trigger('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), 'qrcode.svg');
}

function escapeXml(s) 
{
  return s.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
}

function trigger(href, name) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}