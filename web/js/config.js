// Sauvegarde / import de la configuration complète en JSON
import { texts, addText, removeText, updateText } from './texts.js';

const $ = id => document.getElementById(id);

export function exportConfig() {
  const config = {
    version: 1,
    qrName: $('qrName').value,
    qrText: $('qrText').value,
    qrLevel: +$('qrLevel').value,
    qrStyle: $('qrStyle').value,
    qrScale: +$('qrScale').value,
    qrMarge: +$('qrMarge').value,
    cDark: $('cDark').value,
    cBg: $('cBg').value,
    gradient: $('gradient').checked,
    cGrad: $('cGrad').value,
    darkMode: document.body.classList.contains('dark'),
    texts: texts.map(t => ({ ...t })),
  };

  // 👈 le fichier JSON téléchargé porte aussi le nom du QR
  const safe = (config.qrName || '').trim().replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '-') || 'qr-config';
  const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safe + '.json';
  a.click();
  URL.revokeObjectURL(url);
}

export function importConfig(file, onDone) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const cfg = JSON.parse(reader.result);

      // --- Champs QR ---
      $('qrName').value = cfg.qrName ?? 'MonQRCode';
      $('qrText').value = cfg.qrText ?? '';
      $('qrLevel').value = cfg.qrLevel ?? 1;
      $('qrStyle').value = cfg.qrStyle ?? 'square';
      $('qrScale').value = cfg.qrScale ?? 8;
      $('qrMarge').value = cfg.qrMarge ?? 4;
      $('cDark').value = cfg.cDark ?? '#000000';
      $('cBg').value = cfg.cBg ?? '#ffffff';
      $('gradient').checked = !!cfg.gradient;
      $('cGrad').value = cfg.cGrad ?? '#ff0080';

      // --- Mode sombre ---
      if (cfg.darkMode) document.body.classList.add('dark');
      else document.body.classList.remove('dark');
      $('darkToggle').textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';

      // --- Textes ---
      texts.length = 0;
      (cfg.texts || []).forEach(t => addText(t));

      onDone();
    } catch (e) {
      alert('⚠️ Fichier JSON invalide : ' + e.message);
    }
  };
  reader.readAsText(file);
}