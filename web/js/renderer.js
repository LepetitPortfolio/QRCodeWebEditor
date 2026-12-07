// Toute la logique de dessin canvas, isolée
import { texts, anchorPoints } from './texts.js';

export let lastQRRect = { x: 0, y: 0, size: 0 };

export function drawQR(canvas, r, opts) {
  const { scale, marge, style, gradient, cGrad } = opts;

  const qrSize = (r.size + marge * 2) * scale;
  const pad = 10;

  // bandes selon le point d'accroche (anchor)
  const bands = { top: 0, bottom: 0, left: 0, right: 0 };
  for (const t of texts) 
  {
    if (!t.enabled || !t.content?.trim()) continue;
    
    const iconCount = !t.icon || t.iconPos === 'none' ? 0 : (t.iconPos === 'both' ? 2 : 1);
    const gapL = Math.round(t.size * 0.35);
    const gapR = Math.round(t.size * 0.60);
    const iconW = iconCount * (Math.round(t.size * (t.iconScale || 1)) + (t.iconPos === 'after' ? gapR : gapL));
    const h = t.size + pad * 2 + Math.abs(t.offsetY || 0);
    const w = h + iconW;
    const a = t.anchor || 'bottom';
    if (a.startsWith('top'))    bands.top    = Math.max(bands.top, h);
    if (a.startsWith('bottom')) bands.bottom = Math.max(bands.bottom, h);
    if (a.includes('left'))     bands.left   = Math.max(bands.left, w);
    if (a.includes('right'))    bands.right  = Math.max(bands.right, w);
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
  lastQRRect = { x: ox, y: oy, size: qrSize };
  const grad = hexToRgba(cGrad);

  if (style === 'rounded') 
  {
    drawSmoothMetaballs(ctx, r, ox, oy, scale, marge, gradient, grad);
  } 
  else if (style === 'metaballs') 
  {
    drawMetaballs(ctx, r, ox, oy, scale, marge, gradient, grad, false);
  }
  else 
  {
    for (let y = 0; y < r.size; y++) 
    {
      for (let x = 0; x < r.size; x++) 
      {
        if (!r.matrix.get(y * r.size + x)) continue;
        const px = ox + (x + marge) * scale;
        const py = oy + (y + marge) * scale;
        ctx.fillStyle = gradient ? lerp(`rgb(${r.bit1.r},${r.bit1.g},${r.bit1.b})`, grad, (x + y) / (2 * r.size)) : `rgb(${r.bit1.r},${r.bit1.g},${r.bit1.b})`;

        if (style === 'dots') 
        {
          ctx.beginPath();
          ctx.arc(px + scale / 2, py + scale / 2, scale / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        else 
        {
          ctx.fillRect(px, py, scale, scale);
        }
      }
    }
  }

  // --- Textes positionnés par point d'accroche ---
  drawTexts(ctx, lastQRRect);
}

/* 🫧 Metaballs classique : seuillage sec, bords nets */
function drawMetaballs(ctx, r, ox, oy, scale, marge, gradient, grad, smooth = false) 
{
  const tmp = document.createElement('canvas');
  tmp.width = ctx.canvas.width;
  tmp.height = ctx.canvas.height;
  const tctx = tmp.getContext('2d');

  const radius = smooth ? scale * 0.72 : scale * 0.75;
  for (let y = 0; y < r.size; y++) 
  {
    for (let x = 0; x < r.size; x++) 
    {
      if (!r.matrix.get(y * r.size + x)) continue;
      const cx = ox + (x + marge) * scale + scale / 2;
      const cy = oy + (y + marge) * scale + scale / 2;
      tctx.fillStyle = gradient
        ? lerp(`rgb(${r.bit1.r},${r.bit1.g},${r.bit1.b})`, grad, (x + y) / (2 * r.size))
        : `rgb(${r.bit1.r},${r.bit1.g},${r.bit1.b})`;
      tctx.beginPath();
      tctx.arc(cx, cy, radius, 0, Math.PI * 2);
      tctx.fill();
    }
  }

  if (smooth) 
  {
    tctx.filter = `blur(${Math.max(2, scale * 0.22)}px)`;
    tctx.drawImage(tmp, 0, 0);
    tctx.filter = 'none';
  }

  const img = tctx.getImageData(0, 0, tmp.width, tmp.height);
  const d = img.data;
  const threshold = smooth ? 90 : 110;
  for (let i = 3; i < d.length; i += 4) {
    d[i] = d[i] > threshold ? 255 : 0;
  }
  tctx.putImageData(img, 0, 0);
  ctx.drawImage(tmp, 0, 0);
}

/* 🌊 Flaque lisse 2 couches :
   - couche du dessous : bits 0 en couleur de fond (bien visibles)
   - couche du dessus   : bits 1 en couleur de premier plan */
function drawSmoothMetaballs(ctx, r, ox, oy, scale, marge, gradient, grad) 
{
  const W = ctx.canvas.width, H = ctx.canvas.height;

  function metaballLayer(mask, colorFn, coefRadius) 
  {
    const tmp = document.createElement('canvas');
    tmp.width = W; tmp.height = H;
    const tctx = tmp.getContext('2d');

    const radius = scale * coefRadius;
    for (let y = 0; y < r.size; y++) 
    {
      for (let x = 0; x < r.size; x++) 
      {
        if (!mask[y * r.size + x]) continue;
        const cx = ox + (x + marge) * scale + scale / 2;
        const cy = oy + (y + marge) * scale + scale / 2;
        tctx.fillStyle = colorFn(x, y);
        tctx.beginPath();
        tctx.arc(cx, cy, radius, 0, Math.PI * 2);
        tctx.fill();
      }
    }

    // flou léger : jonctions liquides entre voisins
    tctx.filter = `blur(${Math.max(2, scale * 0.22)}px)`;
    tctx.drawImage(tmp, 0, 0);
    tctx.filter = 'none';

    // seuillage : on garde uniquement les zones bien remplies
    const img = tctx.getImageData(0, 0, W, H);
    const d = img.data;
    for (let i = 3; i < d.length; i += 4) 
    {
      d[i] = d[i] > 90 ? 255 : 0;
    }
    tctx.putImageData(img, 0, 0);
    return tmp;
  }

  // couche 1 (fond) : bits 0
  const m0 = new Array(r.size * r.size);
  for (let i = 0; i < m0.length; i++) m0[i] = !r.matrix.get(i);
  const bgColor = `rgb(${r.bit0.r},${r.bit0.g},${r.bit0.b})`;
  const layer0 = metaballLayer(m0, () => bgColor, 0.75);

  // couche 2 (dessus) : bits 1
  const m1 = new Array(r.size * r.size);
  for (let i = 0; i < m1.length; i++) m1[i] = !!r.matrix.get(i);
  const layer1 = metaballLayer(m1, (x, y) => gradient ? lerp(`rgb(${r.bit1.r},${r.bit1.g},${r.bit1.b})`, grad, (x + y) / (2 * r.size)): `rgb(${r.bit1.r},${r.bit1.g},${r.bit1.b})`, 0.5);

  // superposition : fond d'abord, bits 1 par-dessus
  ctx.drawImage(layer0, 0, 0);
  ctx.drawImage(layer1, 0, 0);
}

export function drawTexts(ctx, qrRect) 
{
  for (const t of texts) {
    if (!t.enabled || !t.content?.trim()) continue;
    const a = anchorPoints[t.anchor] || anchorPoints['bottom'];
    const px = qrRect.x + a.x * qrRect.size + (t.offsetX || 0);
    const py = qrRect.y + a.y * qrRect.size + (t.offsetY || 0);

    ctx.save();
    ctx.font = `${t.size}px ${t.font || 'sans-serif'}`;
    ctx.fillStyle = t.color || '#000';
    ctx.textAlign = a.ha;
    ctx.textBaseline = a.va;

    const hasIcon = t.icon && t.iconPos !== 'none';
    const iconSize = Math.round(t.size * (t.iconScale || 1));
    const gapL = hasIcon ? Math.round(t.size * 0.35) : 0;
    const gapR = hasIcon ? Math.round(t.size * 0.60) : 0;

    if (hasIcon) {
      const textW = ctx.measureText(t.content).width;
      ctx.font = `${iconSize}px sans-serif`;
      const shift = t.iconPos === 'both' ? gapL + iconSize + gapR
                    : (t.iconPos === 'after' ? gapR + iconSize / 2 : (gapL + iconSize) / 2);
      let tx = px;
      if (a.ha === 'left')        tx = px + (t.iconPos === 'before' || t.iconPos === 'both' ? shift : 0);
      else if (a.ha === 'right')  tx = px - (t.iconPos === 'after'  || t.iconPos === 'both' ? shift : 0);
      else                        tx = px;
      if (a.ha === 'center') {
        if (t.iconPos === 'before') tx = px - shift;
        else if (t.iconPos === 'after') tx = px + shift;
      }

      const drawIcon = (ix) => ctx.fillText(t.icon, ix, py);
      if (t.iconPos === 'before' || t.iconPos === 'both') {
        let ix = tx;
        if (a.ha === 'left')   ix = px - gapL - iconSize;
        if (a.ha === 'right')  ix = tx + textW + gapL;
        if (a.ha === 'center') ix = tx - textW / 2 - gapL - iconSize;
        drawIcon(ix);
      }
      if (t.iconPos === 'after' || t.iconPos === 'both') {
        let ix = tx;
        if (a.ha === 'left')   ix = tx + textW + gapR;
        if (a.ha === 'right')  ix = px + gapR;
        if (a.ha === 'center') ix = tx + textW / 2 + gapR;
        drawIcon(ix);
      }
      ctx.font = `${t.size}px ${t.font || 'sans-serif'}`;
      ctx.fillText(t.content, tx, py);
    } else {
      ctx.fillText(t.content, px, py);
    }
    ctx.restore();
  }
}

function hexToRgba(h) {
  return `rgb(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)})`;
}

function lerp(c1, c2, t) {
  const a = c1.match(/\d+/g).map(Number), b = c2.match(/\d+/g).map(Number);
  return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')})`;
}