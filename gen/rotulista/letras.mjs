// Letreros hechos con geometría: la letra es una plancha recortada con su contorno de verdad, así que se lee igual de limpia a un palmo que desde la otra acera.
// Pintada sobre la pared (plana, con la cal alrededor) o de bulto (con canto: da sombra de verdad, como SINGER en la foto 39 o HISPANIA en la 176).
import * as fontkit from 'fontkit'
import earcut from 'earcut'
import { Path2D } from '@napi-rs/canvas'
import fs from 'node:fs'
import { fichero, ARABE } from './tipos.mjs'
import { mezcla } from '../piezas.mjs'
const G = new Map(); const fuente = k => { if (!G.has(k)) G.set(k, { f: fontkit.create(fs.readFileSync(fichero(k))), c: new Map() }); return G.get(k) }
const area = p => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return a / 2 }
const dentro = (q, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > q[1]) !== (p[j][1] > q[1]) && q[0] < (p[j][0] - p[i][0]) * (q[1] - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c }
const AIRE = { bloque: 0.05, grotesca: 0.03, negra: 0.03, estrecha: 0.05, angulo: 0.03, fina: 0.05 } // el rotulista separaba las letras de palo
const FINO = { pincel: 0.005, inglesa: 0.0045, redondilla: 0.0045, cursiva: 0.006, pluma: 0.005, ruqa: 0.0035, cartel: 0.0045, naskh: 0.004, arabe: 0.004, gruesa: 0.006 }
function aligera (p, e) { // quita los puntos que se apartan menos de e del trazo de verdad (Douglas-Peucker en los dos medios lazos)
  if (p.length < 5) return p; const n = p.length; let k = 0; let d = -1; for (let i = 1; i < n; i++) { const q = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]); if (q > d) { d = q; k = i } }
  const deja = new Set([0, k]); const parte = (a, b) => { let m = 0; let c = -1; const [A, B] = [p[a], p[b % n]]; const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1e-9; for (let i = a + 1; i < b; i++) { const q = Math.abs((B[0] - A[0]) * (p[i][1] - A[1]) - (B[1] - A[1]) * (p[i][0] - A[0])) / l; if (q > m) { m = q; c = i } } if (m > e) { deja.add(c); parte(a, c); parte(c, b) } }
  parte(0, k); parte(k, n); return p.filter((_, i) => deja.has(i))
}
const ORDEN = { M: 'moveTo', L: 'lineTo', Q: 'quadraticCurveTo', C: 'bezierCurveTo', Z: 'closePath' }
const limpia = p => { const t = new Path2D(p.toSVG()).simplify().toSVGString(); return [...t.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)].reduce((o, [, q, n]) => { const a = (n.match(/-?[\d.]+(?:e-?\d+)?/g) || []).map(Number); const u = o.at(-1)?.args.slice(-2) || [0, 0]; if (q === 'H') o.push({ command: 'lineTo', args: [a[0], u[1]] }); else if (q === 'V') o.push({ command: 'lineTo', args: [u[0], a[0]] }); else o.push({ command: ORDEN[q], args: a }); return o }, []) } // Josefin trae contornos que se cruzan consigo mismos: sin esto la M, la N y la Z salen con triángulos de más
function glifo (k, g) { // contornos y triángulos de una letra, en cuerpo 1
  const F = fuente(k); if (F.c.has(g.id)) return F.c.get(g.id); const u = F.f.unitsPerEm; const C = []; let p = []; let x = 0; let y = 0
  const cur = f => { const n = 6; for (let i = 1; i <= n; i++) p.push(f(i / n)) }
  for (const { command: q, args: a } of k === 'fina' ? limpia(g.path) : g.path.commands) {
    if (q === 'moveTo') { if (p.length > 2) C.push(p); p = [[a[0], a[1]]] } else if (q === 'lineTo') p.push([a[0], a[1]]); else if (q === 'quadraticCurveTo') { const [X, Y] = [x, y]; cur(t => [(1 - t) ** 2 * X + 2 * t * (1 - t) * a[0] + t * t * a[2], (1 - t) ** 2 * Y + 2 * t * (1 - t) * a[1] + t * t * a[3]]) } else if (q === 'bezierCurveTo') { const [X, Y] = [x, y]; cur(t => [(1 - t) ** 3 * X + 3 * t * (1 - t) ** 2 * a[0] + 3 * t * t * (1 - t) * a[2] + t ** 3 * a[4], (1 - t) ** 3 * Y + 3 * t * (1 - t) ** 2 * a[1] + 3 * t * t * (1 - t) * a[3] + t ** 3 * a[5]]) } else { if (p.length > 2) C.push(p); p = [] }
    if (a.length) { x = a[a.length - 2]; y = a[a.length - 1] }
  } if (p.length > 2) C.push(p)
  const L = C.map(c => aligera(c.map(q => [q[0] / u, q[1] / u]), FINO[k] || 0.007)).filter(c => c.length > 2 && Math.abs(area(c)) > 2e-5); const mayor = L.reduce((m, c) => Math.abs(area(c)) > Math.abs(m) ? area(c) : m, 0)
  const fuera = L.filter(c => area(c) * mayor > 0); const hoyos = L.filter(c => area(c) * mayor < 0); const T = []
  for (const c of fuera) { const H = hoyos.filter(h => dentro(h[0], c)); const pts = [...c, ...H.flat()]; let n = c.length; const ih = H.map(h => { const i = n; n += h.length; return i }); T.push({ pts, tri: earcut(pts.flat(), ih), bordes: [c, ...H] }) }
  const r = T; F.c.set(g.id, r); return r
}
export function compone (k, texto, aire = 0) { // coloca las letras; devuelve piezas y caja en cuerpo 1
  const F = fuente(k).f; const u = F.unitsPerEm; const r = F.layout(texto); let x = 0; let y = 0; const P = []; let [x0, y0, x1, y1] = [9, 9, -9, -9]
  r.glyphs.forEach((g, i) => { const q = r.positions[i]; const o = [x + q.xOffset / u, y + q.yOffset / u]; for (const t of glifo(k, g)) { P.push({ t, o, i }); for (const p of t.pts) { x0 = Math.min(x0, p[0] + o[0]); x1 = Math.max(x1, p[0] + o[0]); y0 = Math.min(y0, p[1] + o[1]); y1 = Math.max(y1, p[1] + o[1]) } } x += q.xAdvance / u + (ARABE.has(k) ? 0 : aire); y += (q.yAdvance || 0) / u })
  return { P, caja: [x0, y0, x1, y1] }
}
// Texto centrado en (x,y) que cabe en w × h. fondo: color de la pared (la pintura gastada tira a él). bulto: canto en metros. aire: separación entre letras. sombra: color de la sombra pintada, corrida s·h. arco: flecha en metros. ancha: cuánto se puede estirar la letra (el rotulista llenaba el hueco)
export function letras (M, texto, x, y, w, h, { letra = 'bloque', tinta = '#2b2a28', fondo = '#f3eee2', z = 0.016, bulto = 0, sombra, s = 0.09, dir = 1, arco = 0, ancha = 1.35, gasta = 0.16, capa = 'liso', azar = () => 0.5, contorno, aire = AIRE[letra] || 0 } = {}) {
  const { P, caja: [x0, y0, x1, y1] } = compone(letra, texto, aire); if (!P.length) return 0
  let ky = h / (y1 - y0); let kx = w / (x1 - x0); if (kx > ky * ancha) kx = ky * ancha; else if (kx < ky * 0.72) ky = kx / 0.72
  const W = (x1 - x0) * kx; const H = (y1 - y0) * ky; const cx = (x0 + x1) / 2; const cy = (y0 + y1) / 2
  if (M.lod) { M.mat(capa, mezcla(tinta, fondo, 0.55)); const q = 0.32 * H; const Z = Math.max(0.03, z + bulto); M.cuad([x - W / 2, y - q, Z], [x + W / 2, y - q, Z], [x + W / 2, y + q, Z], [x - W / 2, y + q, Z]); return W }
  const ar = ARABE.has(letra); const suelta = new Map(); const pon = (p, o, i, dx, dy, Z) => { if (!suelta.has(i)) suelta.set(i, ar ? [0, 0] : [(azar() - 0.5) * 0.012 * h, (azar() - 0.5) * 0.02 * h]); const j = suelta.get(i); const X = (p[0] + o[0] - cx) * kx; const a = arco ? arco * (1 - (2 * X / W) ** 2) - arco * 0.5 : 0; return [x + X + j[0] + dx, y + (p[1] + o[1] - cy) * ky + j[1] + a + dy, Z] }
  const de = ar ? azar() : 0; const pinta = (color, dx, dy, Z) => { M.mat(capa, color); for (const { t, o, i } of P) { const q = t.pts.map(p => pon(p, o, i, dx, dy, Z)); const g = gasta * (0.4 + 1.2 * (ar ? de : azar())); const ids = q.map(p => M.v(p, [0, 0, 1], [p[0], p[1]], mezcla(color, fondo, Math.min(0.75, Math.max(0, g + gasta * 0.9 * (p[1] - y) / h))))); for (let j = 0; j < t.tri.length; j += 3) { const [a, b, d] = [t.tri[j], t.tri[j + 1], t.tri[j + 2]]; const s = (q[b][0] - q[a][0]) * (q[d][1] - q[a][1]) - (q[b][1] - q[a][1]) * (q[d][0] - q[a][0]); if (Math.abs(s) > 1e-9) M.ind.push(ids[a], ids[s > 0 ? b : d], ids[s > 0 ? d : b]) } } }
  if (contorno) { M.mat(capa, mezcla(contorno, fondo, gasta)); const e = 0.028 * h; for (const { t, o, i } of P) for (const b of t.bordes) { const q = b.map(p => pon(p, o, i, 0, 0, z - 0.01)); for (let j = 0; j < q.length; j++) { const [a, c] = [q[j], q[(j + 1) % q.length]]; const l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < 1e-4) continue; const u = [(c[0] - a[0]) / l * e, (c[1] - a[1]) / l * e]; M.cuad([a[0] - u[0] + u[1], a[1] - u[1] - u[0], a[2]], [c[0] + u[0] + u[1], c[1] + u[1] - u[0], a[2]], [c[0] + u[0] - u[1], c[1] + u[1] + u[0], a[2]], [a[0] - u[0] - u[1], a[1] - u[1] + u[0], a[2]]) } } }
  if (sombra) pinta(sombra, dir * s * h, -s * h, z - 0.009)
  if (bulto) { M.mat(capa, mezcla(tinta, '#000000', 0.25)); for (const { t, o, i } of P) t.bordes.forEach((b, n) => { const s = area(b) > 0 === !n ? 1 : -1; const q = b.map(p => pon(p, o, i, 0, 0, 0)); for (let j = 0; j < q.length; j++) { const [a, c] = s > 0 ? [q[j], q[(j + 1) % q.length]] : [q[(j + 1) % q.length], q[j]]; M.cuad([a[0], a[1], z], [c[0], c[1], z], [c[0], c[1], z + bulto], [a[0], a[1], z + bulto]) } }) }
  pinta(tinta, 0, 0, z + bulto); return W
}
