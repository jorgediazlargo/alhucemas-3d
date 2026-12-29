// El plano que se ve en la web: dibujado por nosotros con las calles, las manzanas y la costa. Un metro, un punto.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import fs from 'node:fs'
import { T, altura, json } from './fuentes.mjs'
import { rotulos } from './rotulos_calles.mjs'
export async function mapa (D, teselas) {
  for (const [d, n, w] of [['josefin-sans', 'Josefin', 600], ['oleo-script', 'Oleo', 400]]) GlobalFonts.registerFromPath(`node_modules/@fontsource/${d}/files/${d}-latin-${w}-normal.woff2`, n)
  const calles = json('datos/calles.json', []); const { man, rot = [] } = json('datos/manzanas.json', { man: [] }); const casas = json('datos/casas.json', []); const lug = json('datos/lugares.json', [])
  const X = teselas.map(t => t.x); const Z = teselas.map(t => t.z); const x0 = Math.max(-1300, Math.min(...X) * T); const z0 = Math.max(-1000, Math.min(...Z) * T); const x1 = Math.min(1700, (Math.max(...X) + 1) * T); const z1 = Math.min(1200, (Math.max(...Z) + 1) * T); const W = x1 - x0; const H = z1 - z0
  const c = createCanvas(W, H); const g = c.getContext('2d'); const im = g.createImageData(W, H); const p = im.data
  const a = new Float32Array((W + 1) * (H + 1)); for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) a[j * (W + 1) + i] = altura(x0 + i, z0 + j)
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * (W + 1) + i; const h = a[k]; const q = (j * W + i) * 4; let r; if (h <= 0.05) { const f = Math.max(0, 1 + h / 14); r = [150 + 40 * f, 192 + 24 * f, 205 + 12 * f] } else { const s = Math.max(-1, Math.min(1, ((a[k + 1] - h) + (a[k + W + 1] - h)) * 0.55)); r = h < 3 ? [240, 226, 188] : [232 + s * 26, 220 + s * 26, 192 + s * 26] } p[q] = r[0]; p[q + 1] = r[1]; p[q + 2] = r[2]; p[q + 3] = 255 }
  g.putImageData(im, 0, 0); g.translate(-x0, -z0); g.lineJoin = g.lineCap = 'round'
  g.strokeStyle = '#6d8f9a'; g.lineWidth = 1.6; g.beginPath(); for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) { const k = j * (W + 1) + i; const A = a[k] > 0.05; if (i + 2 <= W && A !== a[k + 2] > 0.05) { g.moveTo(x0 + i + 1, z0 + j - 1); g.lineTo(x0 + i + 1, z0 + j + 1) } if (j + 2 <= H && A !== a[k + 2 * (W + 1)] > 0.05) { g.moveTo(x0 + i - 1, z0 + j + 1); g.lineTo(x0 + i + 1, z0 + j + 1) } } g.stroke()
  const traza = P => { g.beginPath(); P.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])) }
  for (const [e, col] of [[3, '#b9a57e'], [0, '#fffaf0']]) for (const q of calles) { g.strokeStyle = col; g.lineWidth = Math.max(3, (q.c || q.w)) + e; traza(q.p); g.stroke() }
  g.fillStyle = '#e3c9a4'; g.strokeStyle = '#b08d62'; g.lineWidth = 1; for (const m of man) if (m.z) { traza(m.p); g.closePath(); g.fill(); g.stroke() }
  const L = casas.casas || casas; g.fillStyle = '#d3ab7c'; if (Array.isArray(L)) for (const q of L) { const P = q.p || q.planta || q.huella; if (Array.isArray(P) && Array.isArray(P[0])) { traza(P); g.closePath(); g.fill() } }
  g.fillStyle = '#a4553a'; for (const l of lug) if (!l.pendiente && fs.existsSync(`gen/heroes/${l.id}.mjs`)) { const m = await import(`./heroes/${l.id}.mjs`); if (!m.huella || l.id === 'parque') continue; const s = Math.sin(l.g); const k = Math.cos(l.g); const e = l.e || 1; traza(m.huella.map(q => [l.x + (q[0] * k + q[1] * s) * e, l.z + (-q[0] * s + q[1] * k) * e])); g.closePath(); g.fill() }
  g.textAlign = 'center'; g.textBaseline = 'middle' // los nombres de las calles los escribe la web (web/src/mapa.js)
  g.font = '34px Oleo'; g.fillStyle = '#4d7986'; for (const [t, x, z] of json('datos/mar.json', [['Bahía de Alhucemas', 1080, 330], ['Cala del Quemado', 720, 200]])) if (x > x0 && x < x1) g.fillText(t, x, z)
  const s = (await import('sharp')).default; const b = await s(c.toBuffer('image/png')).webp({ quality: 74 }).toBuffer(); fs.writeFileSync(D + 'mapa.webp', b)
  const red = calles.map(q => ({ n: q.n, w: q.w, c: q.c, t: q.t, p: q.p.map(v => v.map(k => Math.round(k * 10) / 10)) })); fs.writeFileSync(D + 'mapa.json', JSON.stringify({ x0, z0, w: W, h: H, calles: red, rot: rot.map(q => q.slice(0, 4)), nom: rotulos(calles) }))
  return { b: b.length, j: fs.statSync(D + 'mapa.json').size }
}

const DARSENA = [[752, -321], [769, -356], [916, -442], [986, -483], [1036, -461], [1098, -436], [1140, -424], [1175, -392], [1216, -347], [1246, -300], [1262, -272], [1274, -240], [1279, -205], [1115, -205], [1020, -160], [940, -164], [870, -124], [806, -88], [780, -240]] // agua abrigada: muelle, dique, islotes y espigón
function abrigo (x, z) { let d = 1e9; let r = false; for (let i = 0, j = DARSENA.length - 1; i < DARSENA.length; j = i++) { const [a, b] = DARSENA[i]; const [c, e] = DARSENA[j]; if (b > z !== e > z && x < (c - a) * (z - b) / (e - b) + a) r = !r; const u = c - a; const v = e - b; const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); d = Math.min(d, Math.hypot(x - a - u * t, z - b - v * t)) } const t = r ? 1 : Math.max(0, 1 - d / 15); return t * t * (3 - 2 * t) }
export async function fondo (D) { // profundidad del mar y distancia a la orilla, para el color del agua y la espuma
  const x0 = -1340; const z0 = -1340; const W = 3060; const H = 2860; const a = new Float32Array(W * H); const d = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const h = altura(x0 + i + 0.5, z0 + j + 0.5); a[j * W + i] = h; d[j * W + i] = h > -0.05 ? 0 : 1e6 }
  const p = (k, q, c) => { if (d[q] + c < d[k]) d[k] = d[q] + c }; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; if (i) p(k, k - 1, 1); if (j) { p(k, k - W, 1); if (i) p(k, k - W - 1, 1.414); if (i < W - 1) p(k, k - W + 1, 1.414) } } for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) { const k = j * W + i; if (i < W - 1) p(k, k + 1, 1); if (j < H - 1) { p(k, k + W, 1); if (i) p(k, k + W - 1, 1.414); if (i < W - 1) p(k, k + W + 1, 1.414) } }
  const w = W >> 1; const h = H >> 1; const o = Buffer.alloc(w * h * 3); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let y = 0; let e = 0; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = (j * 2 + v) * W + i * 2 + u; y += Math.max(0, -a[k]) / 4; e += Math.min(60, d[k]) / 4 } const k = (j * w + i) * 3; o[k] = Math.round(Math.min(1, Math.sqrt(y / 40)) * 255); o[k + 1] = Math.round(e / 60 * 255); const X = x0 + i * 2 + 1; const Z = z0 + j * 2 + 1; o[k + 2] = X > 730 && X < 1300 && Z > -505 && Z < -60 ? Math.round(abrigo(X, Z) * 255) : 0 }
  const s = (await import('sharp')).default; const b = await s(o, { raw: { width: w, height: h, channels: 3 } }).webp({ nearLossless: true, quality: 60 }).toBuffer(); fs.writeFileSync(D + 'fondo.webp', b); return { b: b.length, caja: [x0, z0, x0 + W, z0 + H] }
}
