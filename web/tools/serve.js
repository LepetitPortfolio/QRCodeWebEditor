// serve.js
const http = require('http'), fs = require('fs'), path = require('path');
http.createServer((req, res) => {
  let f = path.join(__dirname, 'web', req.url === '/' ? 'index.html' : req.url);
  const mime = { '.js':'text/javascript', '.wasm':'application/wasm', '.html':'text/html', '.css':'text/css' };
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' });
    res.end(d);
  });
}).listen(8080);