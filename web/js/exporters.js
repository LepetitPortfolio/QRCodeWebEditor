import { texts, anchorPoints } from './texts.js';
import { lastQRRect } from './renderer.js';

/* Nettoie le nom pour un nom de fichier valide */
function safeName(name) {
  const clean = (name || '').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-');
  return clean || 'qrcode';
}

export function downloadPNG(canvas, name = 'qrcode') {
  trigger(canvas.toDataURL('image/png'), safeName(name) + '.png');
}

export function downloadSVG(canvas, r, opts, name = 'qrcode') {
  const { scale, marge } = opts;
  const qrRect = lastQRRect;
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
    body += `<text x="${px}" y="${py}" font-size="${t.size}" font-family="${t.font || 'sans-serif'}" fill="${t.color}" text-anchor="${anchor}" dominant-baseline="middle">${escapeXml(t.content)}</text>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}">${body}</svg>`;
  trigger('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), safeName(name) + '.svg');
}

function escapeXml(s) 
{
  return s.replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
}

function trigger(href, filename) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  a.click();
}