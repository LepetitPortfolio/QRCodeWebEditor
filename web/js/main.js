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

/* --- Dégradé --- */
const gradChk = $('gradient');
const gradRow = $('gradRow');
function syncGradRow() { gradRow.classList.toggle('hidden', !gradChk.checked); }
gradChk.addEventListener('change', () => { syncGradRow(); update(); });
syncGradRow();

/* --- Textes dynamiques --- */
const textList = $('textList');
const FONTS = ['Arial', 'Georgia', 'Courier New', 'Verdana', 'Impact', 'Trebuchet MS'];
const POSITIONS = [['top','⬆️ Haut'], ['bottom','⬇️ Bas'], ['left','⬅️ Gauche'], ['right','➡️ Droite']];

function addTextSlot(data = {}) {
  const slot = document.createElement('div');
  slot.className = 'text-slot';
  slot.innerHTML = `
    <div class="slot-head">
      <label class="chk"><input type="checkbox" class="t-enable" ${data.enabled !== false ? 'checked' : ''}></label>
      <select class="t-pos">
        ${POSITIONS.map(([v,l]) => `<option value="${v}" ${data.pos === v ? 'selected' : ''}>${l}</option>`).join('')}
      </select>
      <button type="button" class="btn-del" title="Supprimer">🗑️</button>
    </div>
    <input type="text" class="t-value" placeholder="Votre texte…" value="${(data.value ?? '').replace(/"/g,'"')}">
    <div class="txt-opts">
      <select class="t-font">
        ${FONTS.map(f => `<option value="${f}" ${data.font === f ? 'selected' : ''}>${f}</option>`).join('')}
      </select>
      <input type="number" class="t-size" value="${data.size ?? 24}" min="8" max="80" title="Taille (px)">
      <input type="color" class="t-color" value="${data.color ?? '#1d3557'}">
    </div>`;
  slot.querySelector('.btn-del').addEventListener('click', () => { slot.remove(); update(); });
  slot.querySelectorAll('input, select').forEach(el => el.addEventListener('input', update));
  textList.appendChild(slot);
}

$('btnAddText').addEventListener('click', () => addTextSlot());

import { texts, addText, removeText, updateText, anchorPoints } from './texts.js';

function renderTextList() {
  const list = document.getElementById('textList');
  list.innerHTML = '';
  for (const t of texts) {
    const div = document.createElement('div');
    div.className = 'text-item';
    div.innerHTML = `
      <input type="text" value="${t.content}" data-f="content">
      <select data-f="anchor">
        ${Object.keys(anchorPoints).map(k => `<option value="${k}" ${k===t.anchor?'selected':''}>${k}</option>`).join('')}
      </select>
      <input type="number" value="${t.offsetX}" data-f="offsetX" title="Décalage X" style="width:60px">
      <input type="number" value="${t.offsetY}" data-f="offsetY" title="Décalage Y" style="width:60px">
      <input type="color" value="${t.color}" data-f="color">
      <button class="btn-del">🗑</button>`;
    div.querySelectorAll('[data-f]').forEach(el => {
      el.addEventListener('input', () => {
        const f = el.dataset.f;
        const v = (f==='offsetX'||f==='offsetY') ? parseInt(el.value)||0 : el.value;
        updateText(t.id, { [f]: v });
        update(); // re-render preview
      });
    });
    div.querySelector('.btn-del').addEventListener('click', () => { removeText(t.id); renderTextList(); update(); });
    list.appendChild(div);
  }
}
document.getElementById('btnAddText').addEventListener('click', () => { addText(); renderTextList(); update(); });
renderTextList();

// deux textes par défaut
addTextSlot({ pos: 'top', value: 'Scannez-moi !' });
addTextSlot({ pos: 'bottom', value: 'www.monsite.fr' });

function collectTexts() {
  return [...textList.querySelectorAll('.text-slot')].map(s => ({
    pos: s.querySelector('.t-pos').value,
    enabled: s.querySelector('.t-enable').checked,
    value: s.querySelector('.t-value').value,
    font: s.querySelector('.t-font').value,
    size: +s.querySelector('.t-size').value,
    color: s.querySelector('.t-color').value
  }));
}

/* --- Génération --- */
function update() {
  try {
    const r = generate($('qrText').value, +$('qrLevel').value, $('cDark').value, $('cBg').value);
    drawQR(canvas, r, {
      scale: +$('qrScale').value,
      marge: +$('qrMarge').value,
      style: $('qrStyle').value,
      gradient: gradChk.checked,
      cGrad: $('cGrad').value,
      texts: collectTexts()
    });
  } catch (e) {
    console.error('Erreur génération QR :', e);
  }
}

initQRService()
  .then(() => {
    document.querySelectorAll('#qrText,#qrLevel,#qrStyle,#qrScale,#qrMarge,#cDark,#cBg,#cGrad')
      .forEach(el => el.addEventListener('input', update));
    $('btnPNG').addEventListener('click', () => downloadPNG(canvas));
    $('btnSVG').addEventListener('click', () => downloadSVG(canvas, lastResult, lastOpts));
    update();
  })
  .catch(err => {
    console.error("Échec de l'initialisation WASM :", err);
    document.querySelector('.preview').innerHTML =
      '<p style="color:red;padding:1rem">⚠️ Impossible de charger le module QR (qrcode.js).</p>';
  });