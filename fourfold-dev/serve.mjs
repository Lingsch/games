// tiny static server for the repo root, no caching
import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve(process.argv[2] || '..'), port = +process.argv[3] || 8765;
const T = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', webp: 'image/webp', svg: 'image/svg+xml', m4a: 'audio/mp4', glb: 'model/gltf-binary', wasm: 'application/wasm' };
http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); let f = p; try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch { }
  if (!f.startsWith(root)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end('no'); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(b); }); }).listen(port, '127.0.0.1', () => console.log('serving', root, port));
