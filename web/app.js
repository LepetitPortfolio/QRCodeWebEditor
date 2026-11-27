let Module;
createQRCodeModule().then(m => { Module = m; update(); });

function update() 
{
  const r = Module.generateQR
  (
    document.getElementById('qrText').value,
    +document.getElementById('qrLevel').value,
    hex(document.getElementById('cDark').value),
    hex(document.getElementById('cLight').value),
    hex(document.getElementById('cBg').value)
  );
  // rendu sur <canvas> + toDataURL() pour le téléchargement PNG
}