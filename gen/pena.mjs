// La peña: da forma de roca a las paredes del monte sin tocar las cotas. Todo es función de la posición en el mundo, y cada arista se parte
// mirando sólo sus dos puntas, así que dos triángulos vecinos (o dos teselas) siempre coinciden.
import fs from 'node:fs'; import { altura, clase, SALIDA } from './altura.mjs'; import { objetos } from './objs.mjs'
const s3 = t => t * t * (3 - 2 * t); const pr = (a, b, x) => s3(Math.max(0, Math.min(1, (x - a) / (b - a))))
const h3 = (i, j, k) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1440662683) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
export function r3 (x, y, z) { const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z); const a = s3(x - i); const b = s3(y - j); const c = s3(z - k); const f = q => { const u = h3(i, j, q); const v = h3(i, j + 1, q); return (u + (h3(i + 1, j, q) - u) * a) * (1 - b) + (v + (h3(i + 1, j + 1, q) - v) * a) * b }; const p = f(k); return p + (f(k + 1) - p) * c }
// bloques: cada celda es una cara plana con su propia inclinación y manda la que más sobresale; donde se cruzan dos queda una arista o una junta, siempre continua (sin dientes de la malla)
function bloques (x, y, z, sem, incl, cae) {
  const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z); let v = -9
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (let c = k - 1; c <= k + 1; c++) { const m = a + sem * 57; const dx = x - a - 0.1 - 0.8 * h3(m, b, c); const dy = y - b - 0.1 - 0.8 * h3(m, b + 911, c); const dz = z - c - 0.1 - 0.8 * h3(m, b, c + 733); const X = Math.abs(dx); const Y = Math.abs(dy); const Z = Math.abs(dz); const d = Math.max(X, Y, Z) * 0.55 + Math.sqrt(X * X + Y * Y + Z * Z) * 0.45
    const h = (h3(m + 31, b, c) - 0.5) + incl * (dx * (h3(m, b + 5, c) - 0.5) + dy * (h3(m, b, c + 5) - 0.5) * 0.6 + dz * (h3(m + 5, b, c) - 0.5)) - cae * Math.max(0, d - 0.3); if (h > v) v = h }
  return v
}
// --- dónde se puede mover la peña
let EST; const VERDE = /^(matorral|mancha|chumbera|pita|hierba|pino|acacia|laurel|adelfa|eucalipto|palm|cipres|geranio|buganvilla|gaviota)/
const estorbos = () => { if (EST) return EST; EST = new Map(); const J = JSON.parse(fs.readFileSync(SALIDA + '/suelo.json')); const mete = (x, z, r) => { const k = Math.floor(x / 16) + ',' + Math.floor(z / 16); if (!EST.has(k)) EST.set(k, []); EST.get(k).push([x, z, r]) }
  const di = console.log; console.log = () => {}; try { for (const o of objetos()) if (!VERDE.test(o.id)) mete(o.x, o.z, /casa|bungalow/.test(o.id) ? 9 : 2.5) } finally { console.log = di }
  const linea = (L, r) => { for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]]; const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let k = 0; k <= n; k++) mete(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, r) } }
  for (const L of [...J.muros, ...J.bancales]) linea(L, 2.6); linea(J.escalera, 4); linea(J.carretera, 6); return EST }
export const libre = (x, z) => { const E = estorbos(); let m = 1; const i = Math.floor(x / 16); const j = Math.floor(z / 16); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const [p, q, r] of E.get(a + ',' + b) || []) m = Math.min(m, pr(r * 0.6, r * 0.6 + 4, Math.hypot(x - p, z - q))); return m }
const GI = Array.from({ length: 12 }, (_, i) => [Math.cos(i * Math.PI / 6), Math.sin(i * Math.PI / 6)])
export const enMonte = (x, z) => { const c = clase(x, z); return c === null || c === 'monte' }
export function cuesta (x, z, d = 4) { const a = (altura(x + d, z) - altura(x - d, z)) / (2 * d); const b = (altura(x, z + d) - altura(x, z - d)) / (2 * d); return [a, b, Math.hypot(a, b)] }
const memoP = new Map()
export function peso (x, z) { // 0: no se toca · 1: peña viva
  const k = Math.round(x * 100) * 1e7 + Math.round(z * 100); let w = memoP.get(k); if (w !== undefined) return w
  w = Math.max(pr(0.62, 1.05, cuesta(x, z, 3)[2]), pr(0.7, 1.2, cuesta(x, z, 6)[2])); if (w > 0) w *= pr(0.25, 2.2, altura(x, z)); if (w > 0) { if (!enMonte(x, z)) w = 0; else { let d = 4.2; for (const r of [0.5, 1.2, 2, 3, 4]) if (d > 4 && GI.some(([a, b]) => !enMonte(x + a * r, z + b * r))) d = r; w *= d < 0.6 ? 0 : pr(0.6, 4.2, d) } }
  if (w > 0) w *= libre(x, z); if (memoP.size > 4e5) memoP.clear(); memoP.set(k, w); return w
}
// Cuánto se parte: cerca de donde se pasea, caras de poco más de medio metro; en lo que sólo se ve de lejos, grandes
const PASEOS = [[[600, 380], [622, 384], [640, 388], [655, 392]], [[604, 330], [600, 250], [612, 130], [640, 96], [690, 84]], [[752, -330], [769, -356], [916, -442], [1036, -470]], [[760, -300], [812, -190], [804, -95]]]
const dSeg = (x, z, a, b) => { const u = b[0] - a[0]; const v = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t) }
const dPaseo = (x, z) => { let d = 1e9; for (const L of PASEOS) for (let i = 0; i < L.length - 1; i++) d = Math.min(d, dSeg(x, z, L[i], L[i + 1])); return d }
export const largo = (x, z, lej) => lej ? 9 : (d => d < 45 ? 0.8 + d * 0.006 : Math.min(5, 1.07 + (d - 45) * 0.017))(dPaseo(x, z))
const memoD = new Map()
export function mueve (p, w, lej = 0) { // p: punto de la malla de siempre · w: su peso · -> punto movido
  if (w <= 0.004) return p
  const [x, y, z] = p; const [gx, gz, s] = cuesta(x, z, 6); const l = s || 1; const ox = -gx / l; const oz = -gz / l; const cot = 1 / Math.max(s, 0.75)
  // estratos: buzan hacia el mar y hacia el este; cada paquete, su grueso
  const e = y + x * 0.16 - z * 0.10 + (r3(x / 45, y / 80, z / 45) - 0.5) * 7; const cont = (r3(x / 17 + 7, y / 12, z / 17) - 0.5) * 2
  const repisa = (P, k) => { const u = e / P + k; const f = u - Math.floor(u); const c = 0.62 + 0.2 * h3(Math.floor(u), k * 9 | 0, 3); return P * ((f < c ? f / c * 0.16 : 0.16 + (f - c) / (1 - c) * 0.84) - f) * cot } // tajo y repisa: abajo casi a plomo, arriba tendida
  const rota = pr(0.36, 0.66, r3(x / 21 + 50, y / 19, z / 21)) // aquí la pared está entera, allí muy partida
  let h = -(Math.max(-3.4, repisa(11, 0.3) * (0.55 + 0.5 * cont)) + Math.max(-1.2, repisa(3.3, 0.7)) * (0.5 - 0.45 * cont) * (0.3 + 0.7 * rota)) - 1.6 // hacia fuera es positivo
  // contrafuertes altos y, entre ellos, canales de arriba abajo
  h += (r3(x / 26 + 3, y / 60, z / 26) - 0.5) * 2.6 + bloques(x / 6.6, e / 15 + 0.4, z / 6.6, 3, 1.3, 2.1) * 3.5
  const c1 = 1 - Math.abs(2 * r3(x / 7.4, y / 55, z / 7.4 + 11) - 1); h -= 1.5 * Math.max(0, (c1 - 0.78) / 0.22) * (0.4 + r3(x / 23, y / 23, z / 23 + 5))
  h += bloques(x / 3.4, e / 5.2, z / 3.4, 1, 1.1, 1.7) * (1.0 + 1.0 * rota)
  let v = 0
  if (!lej) { const c2 = 1 - Math.abs(2 * r3(x / 2.6 + 40, y / 17, z / 2.6) - 1); h -= 0.4 * Math.max(0, (c2 - 0.8) / 0.2) * (1.3 - rota); const q = bloques(x / 1.5, e / 1.9, z / 1.5, 2, 1.3, 1.5); h += q * (0.32 + 0.7 * rota); v = q * 0.12 }
  h *= w; const n = Math.hypot(1, 0.55 / Math.max(s, 0.6)); const u = h / n
  return [x + ox * u, y + (u * 0.55 / Math.max(s, 0.6) + v) * w * pr(0.4, 3, y), z + oz * u]
}
// Parte un triángulo por las aristas que pasen de largas. T: [[p,w] x3]; pone(a,b,c) recibe los de salida
export function parte (T, lej, pone, medio, hondo = 0) {
  const [a, b, c] = T; const larga = (p, q) => { const orilla = p.a * q.a < 0; if (p.w + q.w < 0.02 && !orilla) return false; const L = largo((p.p[0] + q.p[0]) / 2, (p.p[2] + q.p[2]) / 2, lej) * 1.45; return Math.hypot(p.p[0] - q.p[0], p.p[1] - q.p[1], p.p[2] - q.p[2]) > L }
  const ab = hondo < 14 && larga(a, b); const bc = hondo < 14 && larga(b, c); const ca = hondo < 14 && larga(c, a); const n = ab + bc + ca; if (!n) return pone(a, b, c); const k = hondo + 1; const f = (...t) => parte(t, lej, pone, medio, k)
  const A = ab && medio(a, b); const B = bc && medio(b, c); const D = ca && medio(c, a)
  if (n === 3) { f(a, A, D); f(A, b, B); f(D, B, c); f(A, B, D); return }
  if (n === 1) { if (ab) { f(a, A, c); f(A, b, c) } else if (bc) { f(a, b, B); f(a, B, c) } else { f(a, b, D); f(D, b, c) } return }
  const dos = (p, q, r, M, N) => { const d1 = Math.hypot(p.p[0] - N.p[0], p.p[1] - N.p[1], p.p[2] - N.p[2]); const d2 = Math.hypot(M.p[0] - r.p[0], M.p[1] - r.p[1], M.p[2] - r.p[2]); f(M, q, N); if (d1 < d2) { f(p, M, N); f(p, N, r) } else { f(p, M, r); f(M, N, r) } } // parte p-q (M) y q-r (N)
  if (ab && bc) dos(a, b, c, A, B); else if (bc && ca) dos(b, c, a, B, D); else dos(c, a, b, D, A)
}
