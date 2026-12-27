// Láminas de hojas recortadas: 4x4 huecos de 256 px. HUECO da las uv (0..128) de cada una.
import { createCanvas } from '@napi-rs/canvas'
import fs from 'node:fs'
import { azar } from './malla.mjs'
export const NOMBRES = ['palma', 'abanico', 'eucalipto', 'pino', 'laurel', 'adelfa', 'buganvilla', 'geranio', 'hierba', 'parra', 'olivo', 'acacia', 'cipres', 'retama', 'esparto', 'flor']
export const HUECO = Object.fromEntries(NOMBRES.map((n, i) => { const x = i % 4; const y = Math.floor(i / 4); const e = 0.004; return [n, [(x / 4 + e) * 128, (1 - (y + 1) / 4 + e) * 128, ((x + 1) / 4 - e) * 128, (1 - y / 4 - e) * 128]] })) // [u0,v0,u1,v1]
export async function hojas (salida, dibujos = {}) {
  for (const n of NOMBRES) if (!dibujos[n] && fs.existsSync(`gen/laminas/${n}.mjs`)) dibujos[n] = (await import(`./laminas/${n}.mjs`)).default
  const c = createCanvas(1024, 1024); const g = c.getContext('2d')
  NOMBRES.forEach((n, i) => { const f = dibujos[n] || racimo; g.save(); g.translate(i % 4 * 256, Math.floor(i / 4) * 256); g.beginPath(); g.rect(2, 2, 252, 252); g.clip(); f(g, azar(n)); g.restore() })
  const d = g.getImageData(0, 0, 1024, 1024); const p = d.data; for (let k = 0; k < 24; k++) { const o = new Uint8ClampedArray(p); for (let y = 1; y < 1023; y++) for (let x = 1; x < 1023; x++) { const q = (y * 1024 + x) * 4; if (o[q + 3] > 8 || o[q] + o[q + 1] + o[q + 2] > 0) continue; for (const e of [-4, 4, -4096, 4096]) if (o[q + e] + o[q + e + 1] + o[q + e + 2] > 0) { p[q] = o[q + e]; p[q + 1] = o[q + e + 1]; p[q + 2] = o[q + e + 2]; break } } } // el color se extiende por fuera del recorte: sin halos
  const im = (await import('sharp')).default(Buffer.from(p.buffer, p.byteOffset, p.length), { raw: { width: 1024, height: 1024, channels: 4 } }) // en crudo: el lienzo borraría el color de lo transparente
  fs.writeFileSync(salida, await (/webp$/.test(salida) ? im.webp({ quality: 86, alphaQuality: 90, exact: true }) : im.png()).toBuffer()); return 1
}
function racimo (g, r) { for (let i = 0; i < 90; i++) { const a = r() * 6.28; const d = Math.sqrt(r()) * 108; const x = 128 + Math.cos(a) * d; const y = 128 + Math.sin(a) * d; g.save(); g.translate(x, y); g.rotate(r() * 6.28); const l = 90 + r() * 80; g.fillStyle = `rgb(${l * 0.75 | 0},${l | 0},${l * 0.55 | 0})`; g.beginPath(); g.ellipse(0, 0, 17, 6.5, 0, 0, 6.28); g.fill(); g.restore() } }
