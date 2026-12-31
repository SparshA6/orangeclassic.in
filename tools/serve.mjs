// Local preview: npm run serve, then http://localhost:4173
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.join(import.meta.dirname, '..'), T = {html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2', glb: 'model/gltf-binary', xml: 'text/xml'};
http.createServer((q, s) => {
  let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!f.startsWith(root) || !fs.existsSync(f)) { s.writeHead(404); return s.end('Not found'); }
  s.writeHead(200, {'content-type': T[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache'}); fs.createReadStream(f).pipe(s);
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
