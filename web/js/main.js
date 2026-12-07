import { exportConfig, importConfig } from './config.js';
import { initQRService, generate } from './qr-service.js';
import { drawQR } from './renderer.js';
import { downloadPNG, downloadSVG } from './exporters.js';
import { texts, addText, removeText, updateText, anchorPoints } from './texts.js';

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

/* --- Textes dynamiques (points d'accroche) --- */
const textList = $('textList');
const FONTS = [
  // Classiques sans-serif
  'Arial', 'Helvetica', 'Verdana', 'Tahoma', 'Trebuchet MS', 'Segoe UI',
  // Classiques serif
  'Georgia', 'Times New Roman', 'Palatino', 'Garamond',
  // Monospace
  'Courier New', 'Consolas', 'Lucida Console',
  // Affichage / impact
  'Impact', 'Arial Black', 'Comic Sans MS', 'Brush Script MT'
];
const ANCHOR_LABELS = {
  'top-left': '↖️ Haut-gauche', 'top': '⬆️ Haut', 'top-right': '↗️ Haut-droite',
  'left': '⬅️ Gauche', 'right': '➡️ Droite',
  'bottom-left': '↙️ Bas-gauche', 'bottom': '⬇️ Bas', 'bottom-right': '↘️ Bas-droite',
};

function renderTextList() {
  textList.innerHTML = '';
  for (const t of texts) {
    const div = document.createElement('div');
    div.className = 'text-item';
    div.innerHTML = `
  <div class="slot-head">
    <label class="chk"><input type="checkbox" class="t-enable" ${t.enabled !== false ? 'checked' : ''} title="Activer"></label>
    <input type="text" class="t-value" placeholder="Votre texte…" value="${t.content.replace(/"/g, '"')}">
    <button type="button" class="btn-del" title="Supprimer">🗑️</button>
  </div>
  <div class="txt-opts">
    <select class="t-font">
      ${FONTS.map(f => `<option value="${f}" ${t.font === f ? 'selected' : ''}>${f}</option>`).join('')}
    </select>
    <input type="number" class="t-size" value="${t.size}" min="8" max="80" title="Taille (px)">
    <input type="color" class="t-color" value="${t.color}">
  </div>
  <div class="txt-pos">
    <select class="t-anchor" title="Point d'accroche">
      ${Object.keys(anchorPoints).map(k =>
        `<option value="${k}" ${k === t.anchor ? 'selected' : ''}>${ANCHOR_LABELS[k] || k}</option>`).join('')}
    </select>
    <input type="number" class="t-ox" value="${t.offsetX}" title="Décalage X (px)">
    <input type="number" class="t-oy" value="${t.offsetY}" title="Décalage Y (px)">
  </div>
  <div class="txt-icon">
    <input type="text" class="t-icon" value="${t.icon}" placeholder="➡️" maxlength="4" title="Icône (emoji ou caractère)">
    <select class="t-iconpos" title="Position de l'icône">
      <option value="none"   ${t.iconPos === 'none'   ? 'selected' : ''}>🚫 Sans icône</option>
      <option value="before" ${t.iconPos === 'before' ? 'selected' : ''}>⬅️ Avant</option>
      <option value="after"  ${t.iconPos === 'after'  ? 'selected' : ''}>➡️ Après</option>
      <option value="both"   ${t.iconPos === 'both'   ? 'selected' : ''}>↔️ Des deux côtés</option>
    </select>
    <input type="number" class="t-iconscale" value="${(t.iconScale ?? 1).toFixed(2)}" min="0.50" max="3.00" step="0.01" title="Taille de l'icône (relative)">

  </div>`;
    const bind = (sel, field, parse = v => v) => {
      div.querySelector(sel).addEventListener('input', e => {
        updateText(t.id, { [field]: parse(e.target.value) });
        update();
      });
    };
    bind('.t-enable', 'enabled', () => div.querySelector('.t-enable').checked);
    bind('.t-anchor', 'anchor');
    bind('.t-value', 'content');
    bind('.t-font', 'font');
    bind('.t-size', 'size', v => parseInt(v) || 16);
    bind('.t-ox', 'offsetX', v => parseInt(v) || 0);
    bind('.t-oy', 'offsetY', v => parseInt(v) || 0);
    bind('.t-color', 'color');
    bind('.t-icon', 'icon');
    bind('.t-iconpos', 'iconPos');
    bind('.t-iconscale', 'iconScale', v => Math.round((parseFloat(v) || 1) * 100) / 100);
    
    div.querySelector('.btn-del').addEventListener('click', () => {
      removeText(t.id);
      renderTextList();
      update();
    });
    textList.appendChild(div);
  }
}

$('btnAddText').addEventListener('click', () => {
  addText();
  renderTextList();
  update();
});

// deux textes par défaut
if (texts.length === 0) {
  addText({ content: 'Scannez-moi !', anchor: 'top', offsetY: -10 });
  addText({ content: 'www.monsite.fr', anchor: 'bottom', offsetY: 10 });
}
renderTextList();

/* --- Génération --- */
let lastResult = null;
let lastOpts = null;

function update() {
  try {
    const r = generate($('qrText').value, +$('qrLevel').value, $('cDark').value, $('cBg').value);
    const opts = {
      scale: +$('qrScale').value,
      marge: +$('qrMarge').value,
      style: $('qrStyle').value,
      gradient: gradChk.checked,
      cGrad: $('cGrad').value,
    };
    lastResult = r;
    lastOpts = opts;
    drawQR(canvas, r, opts);
  } catch (e) {
    console.error('Erreur génération QR :', e);
  }
}

initQRService()
  .then(() => {
    document.querySelectorAll('#qrText,#qrLevel,#qrStyle,#qrScale,#qrMarge,#cDark,#cBg,#cGrad').forEach(el => el.addEventListener('input', update));
    $('btnPNG').addEventListener('click', () => downloadPNG(canvas, $('qrName').value));
    $('btnSVG').addEventListener('click', () => downloadSVG(canvas, lastResult, lastOpts, $('qrName').value));
    update();
    $('btnExport').addEventListener('click', exportConfig);
    $('btnImport').addEventListener('click', () => $('fileImport').click());
    $('fileImport').addEventListener('change', e => {
      if (e.target.files[0]) {
        importConfig(e.target.files[0], () => {
          syncGradRow();
          renderTextList();
          update();
        });
      }
      e.target.value = ''; // permet de réimporter le même fichier
    });
  })
  .catch(err => {
    console.error("Échec de l'initialisation WASM :", err);
    document.querySelector('.preview').innerHTML =
      '<p style="color:red;padding:1rem">⚠️ Impossible de charger le module QR (qrcode.js).</p>';
  });