import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.gz': 'application/octet-stream', '.css': 'text/css', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' }
export function sirve (raices, puerto = 0) { // raices: carpetas en orden de búsqueda
  return new Promise(ok => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); for (const b of raices) { let p = path.join(b, u); if (p.endsWith('/')) p += 'index.html'; if (fs.existsSync(p) && fs.statSync(p).isFile()) { r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); return fs.createReadStream(p).pipe(r) } } r.writeHead(404); r.end() }); s.listen(puerto, () => ok({ s, url: `http://localhost:${s.address().port}/` })) })
}
