export function downloadPNG(canvas) {
  trigger(canvas.toDataURL('image/png'), 'qrcode.png');
}

export function downloadSVG(canvas) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}">` +
    `<image href="${canvas.toDataURL('image/png')}" width="${canvas.width}" height="${canvas.height}"/></svg>`;
  trigger('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), 'qrcode.svg');
}

function trigger(href, name) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}