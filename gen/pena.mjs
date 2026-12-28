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
  if (w > 0 && x > 590 && x < 870 && z < 90) { let m = 0; for (const [a, b] of GI) m += altura(x + a * 6, z + b * 6); w *= 1 - 0.5 * pr(0.8, 2.6, altura(x, z) - m / 12) } // la cumbre del morro es roma: sin esto quedaba una sierra de picos sueltos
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
  const [a, b, c] = T; const larga = (p, q) => { const orilla = p.a * q.a < 0; const X = (p.p[0] + q.p[0]) / 2; const Z = (p.p[2] + q.p[2]) / 2; const pe = p.w + q.w >= 0.02 || orilla; const ti = !lej && (p.t || 0) + (q.t || 0) >= 0.02; if (!pe && !ti) return false; const L = Math.min(pe ? largo(X, Z, lej) : 99, ti ? largoT(X, Z) : 99) * 1.45; return Math.hypot(p.p[0] - q.p[0], p.p[1] - q.p[1], p.p[2] - q.p[2]) > L }
  const ab = hondo < 14 && larga(a, b); const bc = hondo < 14 && larga(b, c); const ca = hondo < 14 && larga(c, a); const n = ab + bc + ca; if (!n) return pone(a, b, c); const k = hondo + 1; const f = (...t) => parte(t, lej, pone, medio, k)
  const A = ab && medio(a, b); const B = bc && medio(b, c); const D = ca && medio(c, a)
  if (n === 3) { f(a, A, D); f(A, b, B); f(D, B, c); f(A, B, D); return }
  if (n === 1) { if (ab) { f(a, A, c); f(A, b, c) } else if (bc) { f(a, b, B); f(a, B, c) } else { f(a, b, D); f(D, b, c) } return }
  const dos = (p, q, r, M, N) => { const d1 = Math.hypot(p.p[0] - N.p[0], p.p[1] - N.p[1], p.p[2] - N.p[2]); const d2 = Math.hypot(M.p[0] - r.p[0], M.p[1] - r.p[1], M.p[2] - r.p[2]); f(M, q, N); if (d1 < d2) { f(p, M, N); f(p, N, r) } else { f(p, M, r); f(M, N, r) } } // parte p-q (M) y q-r (N)
  if (ab && bc) dos(a, b, c, A, B); else if (bc && ca) dos(b, c, a, B, D); else dos(c, a, b, D, A)
}

// --- la tierra: regueros, lomos y asomos de roca. El agua se hace correr de verdad sobre las cotas (con un poco de desorden) y donde se junta, muerde.
const RE = { x0: -760, z0: -900, p: 1.5, w: 1394, h: 1354 }
const regueros = () => { if (RE.f) return RE.f; const { x0, z0, p, w, h } = RE; const n = w * h; const Y = new Float32Array(n); let lo = 1e9; let hi = -1e9
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = x0 + i * p; const z = z0 + j * p; const y = altura(x, z) + (r3(x / 7, 3.3, z / 7) - 0.5) * 1.3 + (r3(x / 2.6, 8.1, z / 2.6) - 0.5) * 0.45; Y[j * w + i] = y; if (y < lo) lo = y; if (y > hi) hi = y }
  const K = 65535; const k = K / (hi - lo); const c = new Uint32Array(K + 2); for (let i = 0; i < n; i++) c[K - ((Y[i] - lo) * k | 0) + 1]++; for (let i = 0; i <= K; i++) c[i + 1] += c[i]; const O = new Uint32Array(n); for (let i = 0; i < n; i++) O[c[K - ((Y[i] - lo) * k | 0)]++] = i // de lo más alto a lo más bajo
  const A = new Float32Array(n).fill(1); const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]
  for (const q of O) { const i = q % w; const j = (q - i) / w; if (!i || !j || i === w - 1 || j === h - 1) continue; let m = 0; let v = -1; for (const [a, b, l] of D) { const t = q + a + b * w; const d = (Y[q] - Y[t]) / l; if (d > m) { m = d; v = t } } if (v >= 0) A[v] += A[q] }
  let F = new Float32Array(n); for (let i = 0; i < n; i++) F[i] = pr(4.2, 10.5, Math.log2(A[i])); for (let v = 0; v < 2; v++) { const G = new Float32Array(n); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const q = j * w + i; G[q] = Math.max(F[q] * 0.8, F[q] * 0.36 + (F[q - 1] + F[q + 1] + F[q - w] + F[q + w]) * 0.12 + (F[q - w - 1] + F[q - w + 1] + F[q + w - 1] + F[q + w + 1]) * 0.04) } F = G }
  return (RE.f = F) }
export function reguero (x, z) { const F = regueros(); const u = (x - RE.x0) / RE.p; const v = (z - RE.z0) / RE.p; const i = Math.floor(u); const j = Math.floor(v); if (i < 0 || j < 0 || i >= RE.w - 1 || j >= RE.h - 1) return 0; const a = u - i; const b = v - j; const q = j * RE.w + i; return (F[q] * (1 - a) + F[q + 1] * a) * (1 - b) + (F[q + RE.w] * (1 - a) + F[q + RE.w + 1] * a) * b } // 0: lomo · 1: donde se junta el agua
const memoR = new Map()
export function roma (x, z) { // cuánto se rebaja en la malla un pico suelto de la cumbre del morro (la cota no se toca)
  if (x < 590 || x > 870 || z > 90 || z < -260) return 0; const k = Math.round(x * 100) * 1e7 + Math.round(z * 100); let r = memoR.get(k); if (r !== undefined) return r; let m = 0; for (const [a, b] of GI) m += altura(x + a * 5, z + b * 5) + altura(x + a * 9, z + b * 9); r = altura(x, z) - m / 24; r = r > 1 ? 0.75 * (r - 1) * libre(x, z) * (enMonte(x, z) ? 1 : 0) : 0; if (memoR.size > 4e5) memoR.clear(); memoR.set(k, r); return r }
export const asomo = (x, z) => pr(0.50, 0.64, r3(x / 4.6, 21, z / 4.6) * 0.55 + r3(x / 1.9, 33, z / 1.9) * 0.45) // dónde asoma la roca en lo tendido
const ANDA = [...PASEOS, [[590, 480], [640, 470], [700, 462]], [[560, 450], [520, 420]], [[572, 338], [580, 268]]] // por donde se anda o se pasea la cámara cerca del monte
export const dAnda = (x, z) => { let d = 1e9; for (const L of ANDA) for (let i = 0; i < L.length - 1; i++) d = Math.min(d, dSeg(x, z, L[i], L[i + 1])); return d }
export const largoT = (x, z) => { const d = dAnda(x, z); return d < 12 ? 0.85 : Math.min(5, 0.85 + (d - 12) * 0.028) }
let CASAS; export const junto = (x, z, d) => { // a menos de d metros de la caja de una casa
  if (!CASAS) { CASAS = new Map(); const lee = f => fs.existsSync(f) ? Object.values(JSON.parse(fs.readFileSync(f))) : []; for (const h of [...lee(SALIDA + '/huellas.json'), ...lee('datos/casas.json')]) { const X = h.p.map(q => q[0]); const Z = h.p.map(q => q[1]); const c = [Math.min(...X), Math.min(...Z), Math.max(...X), Math.max(...Z)]; for (let i = Math.floor((c[0] - 4) / 24); i <= Math.floor((c[2] + 4) / 24); i++) for (let j = Math.floor((c[1] - 4) / 24); j <= Math.floor((c[3] + 4) / 24); j++) { const k = i * 4096 + j; if (!CASAS.has(k)) CASAS.set(k, []); CASAS.get(k).push(c) } } }
  let m = 99; for (const [a, b, c, e] of CASAS.get(Math.floor(x / 24) * 4096 + Math.floor(z / 24)) || []) m = Math.min(m, Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - e))); return m < d ? m / d : 1 }
const memoT = new Map()
export function pesoT (x, z) { // cuánto se mueve la tierra: nada en lo llano del todo, junto a otra clase, junto a una casa ni donde ya es peña
  const k = Math.round(x * 100) * 1e7 + Math.round(z * 100); let t = memoT.get(k); if (t !== undefined) return t
  const s = cuesta(x, z, 3)[2]; t = pr(0.05, 0.2, s) * (1 - pr(0.02, 0.3, peso(x, z))) * (1 - pr(170, 215, dAnda(x, z))) * pr(1.2, 3, altura(x, z))
  if (t > 0) { if (!enMonte(x, z)) t = 0; else { let d = 4; for (const r of [0.5, 1.2, 2, 3]) if (d > 3.9 && GI.some(([a, b]) => !enMonte(x + a * r, z + b * r))) d = r; t *= d < 0.6 ? 0 : pr(0.4, 4, d) } } if (t > 0) t *= libre(x, z) * junto(x, z, 3.5); if (memoT.size > 4e5) memoT.clear(); memoT.set(k, t); return t }
export function relieve (x, z, t = pesoT(x, z)) { // metros que sube o baja
  if (t < 0.01) return 0; const s = cuesta(x, z, 4)[2]; const g = reguero(x, z); const a = asomo(x, z) * pr(0.3, 0.7, s)
  return t * (-(0.25 + 0.75 * pr(0.1, 0.5, s)) * g * 1.0 + (r3(x / 6, 11, z / 6) - 0.5) * 0.55 + (r3(x / 2.3, 14, z / 2.3) - 0.5) * 0.26 + a * (0.05 + 0.75 * Math.max(-0.1, bloques(x / 2.4, 0.5, z / 2.4, 5, 1.2, 1.4) + 0.15))) }
