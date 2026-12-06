// Modèle de données des textes autour du QR
export const anchorPoints = {
  'top-left':     { x: 0.0, y: 0.0, ha: 'left',  va: 'bottom' },
  'top':          { x: 0.5, y: 0.0, ha: 'center', va: 'bottom' },
  'top-right':    { x: 1.0, y: 0.0, ha: 'right', va: 'bottom' },
  'right':        { x: 1.0, y: 0.5, ha: 'left',  va: 'middle' },
  'bottom-right': { x: 1.0, y: 1.0, ha: 'right', va: 'top' },
  'bottom':       { x: 0.5, y: 1.0, ha: 'center', va: 'top' },
  'bottom-left':  { x: 0.0, y: 1.0, ha: 'left',  va: 'top' },
  'left':         { x: 0.0, y: 0.5, ha: 'right', va: 'middle' },
};

export const texts = []; // { id, enabled, content, anchor, offsetX, offsetY, size, font, color }

let nextId = 1;
export function addText(data = {}) {
  const t = {
    id: nextId++,
    enabled: data.enabled ?? true,
    content: data.content ?? 'Nouveau texte',
    anchor: data.anchor ?? 'bottom',
    offsetX: data.offsetX ?? 0,
    offsetY: data.offsetY ?? 10,
    size: data.size ?? 16,
    font: data.font ?? 'Arial',
    color: data.color ?? '#000000',
    icon: data.icon ?? '',            // ex : '➡️', '🔗', '⭐'
    iconPos: data.iconPos ?? 'none',  // 'none' | 'before' | 'after' | 'both'
    iconScale: data.iconScale ?? 1,   // taille relative à la police du texte
  };
  texts.push(t);
  return t;
}

export function removeText(id) {
  const i = texts.findIndex(t => t.id === id);
  if (i >= 0) texts.splice(i, 1);
}
export function updateText(id, patch) {
  const t = texts.find(t => t.id === id);
  if (t) Object.assign(t, patch);
}