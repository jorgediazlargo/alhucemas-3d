// Chapa pintada o esmaltada: dibuja a base de recortar polígonos (nada superpuesto, así no parpadea) y los levanta sobre una superficie curva. No es una pieza.
import pc from 'polygon-clipping'
import earcut from 'earcut'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { GlobalFonts } from '@napi-rs/canvas'
import { rgb } from '../malla.mjs'
const TAU = Math.PI * 2
export const mezcla = (a, b, t) => { const A = rgb(a); const B = rgb(b); return A.map((v, i) => v + (B[i] - v) * t) }
export const circ = (x, y, r, n = 26, a0 = 0) => [Array.from({ length: n }, (_, i) => [x + Math.sin(a0 + i / n * TAU) * r, y + Math.cos(a0 + i / n * TAU) * r])]
export const rect = (x0, y0, x1, y1) => [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]]
export const pildora = (a, h, n = 6) => [[...Array.from({ length: n + 1 }, (_, i) => { const t = -Math.PI / 2 + i / n * Math.PI; return [a - h + Math.cos(t) * h, Math.sin(t) * h] }), ...Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI / 2 + i / n * Math.PI; return [-a + h + Math.cos(t) * h, Math.sin(t) * h] })]]
export function redondo (p, r, n = 3) { // polígono convexo antihorario con las esquinas redondeadas
  const o = []; p.forEach((b, i) => { const a = p[(i + p.length - 1) % p.length]; const c = p[(i + 1) % p.length]; const u = uni(a, b); const v = uni(b, c); const g = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))); const d = r * Math.tan(g / 2); const s = [b[0] - u[0] * d, b[1] - u[1] * d]; const k = [s[0] - u[1] * r, s[1] + u[0] * r]; const a0 = Math.atan2(s[1] - k[1], s[0] - k[0]); for (let j = 0; j <= n; j++) { const t = a0 + g * j / n; o.push([k[0] + Math.cos(t) * r, k[1] + Math.sin(t) * r]) } }); return [o]
}
const uni = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }
export function trazo (q, s, cerrado) { // raya de ancho 2s por una lista de puntos
  const n = q.length; const N = q.map((p, i) => { const a = cerrado || i ? uni(q[(i + n - 1) % n], p) : uni(p, q[1]); const b = cerrado || i < n - 1 ? uni(p, q[(i + 1) % n]) : a; const m = [-(a[1] + b[1]), a[0] + b[0]]; const k = 2 * s / Math.max(0.6, m[0] * m[0] + m[1] * m[1]); return [m[0] * k, m[1] * k] })
  const I = q.map((p, i) => [p[0] + N[i][0], p[1] + N[i][1]]); const D = q.map((p, i) => [p[0] - N[i][0], p[1] - N[i][1]]); return cerrado ? opera('difference', [I], [D]).length ? opera('xor', [I], [D]) : opera('xor', [D], [I]) : [D.concat(I.reverse())]
}
const redondea = m => (typeof m[0][0][0] === 'number' ? [m] : m).map(p => p.map(a => { const r = a.map(v => [Math.round(v[0] * 1e5) / 1e5, Math.round(v[1] * 1e5) / 1e5]); const [u, w] = [r[0], r[r.length - 1]]; if (u[0] !== w[0] || u[1] !== w[1]) r.push([...u]); return r })) // siempre cerrados
export function opera (que, a, ...b) { a = a.length ? redondea(a) : a; b = b.filter(x => x.length).map(redondea); if (!a.length) return que === 'union' && b.length ? pc.union(...b) : []; try { return pc[que](a, ...b) } catch { try { return pc[que](a, ...b.map(m => m.map(p => p.map(r => r.map(v => [v[0] + 1.3e-5, v[1] - 0.7e-5]))))) } catch { return que === 'intersection' ? [] : a } } }
export const mueve = (m, x, y, e = 1) => (typeof m[0][0][0] === 'number' ? [m] : m).map(p => p.map(a => a.map(v => [x + v[0] * e, y + v[1] * e])))
// Letra de rotulista, a trazo: caja de 0,56 x 1
const O = [[0.1, 0.25], [0.18, 0.11], [0.38, 0.11], [0.46, 0.25], [0.46, 0.75], [0.38, 0.89], [0.18, 0.89], [0.1, 0.75]]
const LETRA = { O: [[O, 1]], 0: [[O, 1]], S: [[[[0.46, 0.75], [0.38, 0.89], [0.18, 0.89], [0.1, 0.74], [0.15, 0.59], [0.41, 0.42], [0.46, 0.26], [0.38, 0.11], [0.18, 0.11], [0.1, 0.25]]]], T: [[[[0, 0.9], [0.56, 0.9]]], [[[0.28, 0.85], [0.28, 0]]]], P: [[[[0.1, 0], [0.1, 1]]], [[[0.1, 0.9], [0.34, 0.9], [0.46, 0.8], [0.46, 0.57], [0.34, 0.47], [0.1, 0.47]]]], 3: [[[[0.1, 0.76], [0.15, 0.87], [0.28, 0.9], [0.41, 0.86], [0.45, 0.73], [0.4, 0.58], [0.24, 0.53], [0.41, 0.46], [0.46, 0.28], [0.41, 0.14], [0.28, 0.1], [0.15, 0.14], [0.1, 0.25]]]], 4: [[[[0.4, 0], [0.4, 1]]], [[[0.4, 0.92], [0.08, 0.3], [0.56, 0.3]]]], 9: [[[[0.12, 0.2], [0.18, 0.12], [0.3, 0.1], [0.42, 0.15], [0.46, 0.3], [0.46, 0.72], [0.41, 0.86], [0.28, 0.9], [0.15, 0.86], [0.1, 0.72], [0.12, 0.54], [0.24, 0.46], [0.4, 0.5]]]], ' ': [] }
export function palabra (t, x, y, h, { ancho = 1, s = 0.095, sep = 0.12 } = {}) { const p = (0.56 + sep) * h * ancho; const x0 = x - (t.length * p - sep * h * ancho) / 2; let m = []; [...t].forEach((c, i) => { let l = []; for (const [q, cer] of LETRA[c]) l = opera('union', trazo(q, s, cer), l); if (l.length) m.push(...l.map(P => P.map(r => r.map(v => [x0 + i * p + v[0] * h * ancho, y - h / 2 + v[1] * h])))) }); return m }
// Lienzo: lista de trozos {m: multipolígono, c: color o función(x,y)->[r,g,b]}
export const color = (c, x, y) => typeof c === 'function' ? c(x, y) : rgb(c)
export class Lienzo {
  constructor (forma, c) { this.t = [{ m: redondea(forma), c }] }
  encima (m, c) { if (!m.length) return this; const o = []; let hay = []; for (const t of this.t) { hay.push(...opera('intersection', t.m, m)); const r = opera('difference', t.m, m); if (r.length) o.push({ ...t, m: r }) } if (hay.length) { hay = hay.length > 1 ? opera('union', [hay[0]], ...hay.slice(1).map(p => [p])) : hay; o.push({ m: hay, c }) } this.t = o; return this }
  velo (m, c, a) { const o = []; for (const t of this.t) { const i = opera('intersection', t.m, m); if (!i.length) { o.push(t); continue } const r = opera('difference', t.m, m); if (r.length) o.push({ ...t, m: r }); o.push({ m: i, c: (x, y) => mezcla(color(t.c, x, y), c, a(x, y)) }) } this.t = o; return this } // a(x,y): cuánto tapa. No deja costura si vale 0 en el borde
  quita (m) { this.t = this.t.map(t => ({ ...t, m: opera('difference', t.m, m) })).filter(t => t.m.length); return this }
  cose () { // mete en cada borde los vértices de los vecinos que caen encima: sin uniones en T no se abren rendijas al redondear posiciones (1/256 m)
    const V = [...new Map(this.t.flatMap(t => t.m.flat(2)).map(v => [v.join(), v])).values()]; for (const t of this.t) t.m = t.m.map(p => p.map(r => { const o = []; for (let i = 0; i < r.length - 1; i++) { const a = r[i]; const b = r[i + 1]; o.push(a); const dx = b[0] - a[0]; const dy = b[1] - a[1]; const l = dx * dx + dy * dy; if (l < 1e-9) continue; const en = []; for (const v of V) { const k = ((v[0] - a[0]) * dx + (v[1] - a[1]) * dy) / l; if (k <= 1e-3 || k >= 1 - 1e-3) continue; if (Math.abs((v[0] - a[0]) * dy - (v[1] - a[1]) * dx) < 4e-5 * Math.sqrt(l)) en.push([k, v]) } en.sort((p, q) => p[0] - q[0]); for (const [, v] of en) o.push(v) } o.push(r[r.length - 1]); return o })); return this
  }

  pon (M, mapa, tono = c => c, reves = false) { // reves: caras hacia el otro lado
    this.cose(); for (const t of this.t) for (const p of t.m) { const R = p.map(r => r.slice(0, -1)); const f = R.flat(); if (f.length < 3) continue; const h = []; let k = 0; for (const r of R.slice(0, -1)) h.push(k += r.length); const e = earcut(f.flat(), h, 2); const id = f.map(([x, y]) => { const q = mapa(x, y); return M.v(q[0], q[1], q[2] || [x, y], tono(color(t.c, x, y), x, y)) }); for (let i = 0; i < e.length; i += 3) { const [a, b, c] = [f[e[i]], f[e[i + 1]], f[e[i + 2]]]; const s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); const g = s > 0 !== reves; M.ind.push(id[e[i]], id[e[i + (g ? 1 : 2)]], id[e[i + (g ? 2 : 1)]]) } } return this }
}
export function mancha (az, x, y, r, n = 8, irr = 0.45, sy = 1, giro) { const g = az() * 6; const [c, s] = [Math.cos(giro || 0), Math.sin(giro || 0)]; return [Array.from({ length: n }, (_, i) => { const a = g + (i + (az() - 0.5) * 0.7) / n * TAU; const k = r * (1 - irr * (i % 2 ? 1 : 0.15) * (0.5 + az() * 0.7)); const u = Math.cos(a) * k; const v = Math.sin(a) * k * sy; return [x + u * c - v * s, y + u * s + v * c] })] } // contorno roto, con entrantes
export const HIERRO = '#2b211c'; export const OXIDO = '#74432a'
export function saltado (L, az, x, y, r, n = 9, giro, sy = 0.6) { const g = az() * 9; if (r > 0.026) L.velo(mancha(az, x, y - r * 0.15, r * 1.35, 7, 0.4, sy * 1.15, giro), '#a88a68', () => 0.5); L.encima(mancha(az, x, y, r, n, 0.5, sy, giro), (X, Y) => mezcla(HIERRO, OXIDO, Math.abs(Math.sin(X * 311 + Y * 173 + g)) * 0.75)) } // esmalte saltado: hierro oscuro con óxido, y a veces la imprimación al aire
export function chorro (L, az, x, y, w, l, a = 0.55, c = OXIDO) { const k = (az() - 0.5) * 0.012; const p = [[[x - w, y], [x - w * 0.55, y - l * 0.6], [x + k, y - l], [x + w * 0.65, y - l * 0.5], [x + w, y], [x, y + 0.001]]]; L.velo(p, c, (X, Y) => a * Math.max(0, Math.min(1, 1 + (Y - y) / l)) ** 0.8 * (Math.abs(X - x) > w * 0.5 ? 0.35 : 1)) } // chorretón
// Tubo de pie en el origen, de y0 a y1. bandas: [[hasta, color]...]; saltados: cuántos desconchones de pintura; tapa: caperuza
export function poste (M, az, { r = 0.027, y0 = -0.12, y1 = 2.4, n = 8, bandas, golpes = 5, pie = OXIDO, tapa = true, capa = 'metal' } = {}) {
  const c = y => { let k = bandas.length - 1; for (let i = 0; i < bandas.length; i++) if (y < bandas[i][0]) { k = i; break } return bandas[k][1] }
  if (M.lod) { const T = bandas.length > 2 ? bandas : [[y1, bandas[0][1]]]; let a = y0; const med = T.length > 1 ? mezcla(T[0][1], T[1][1], 0.45) : T[0][1]; M.mat(capa, med); for (let i = 0; i < 3; i++) { const p = i / 3 * TAU; const q = (i + 1) / 3 * TAU; const A = (t, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; M.cuad(A(p, a), A(q, a), A(q, y1), A(p, y1)) } return }
  const w = TAU * r / n; const D = Array.from({ length: golpes }, () => { const y = az() < 0.45 ? 0.05 + az() * 0.5 : 0.3 + az() * (y1 - 0.4); return [Math.floor(az() * n), y, 0.007 + az() * 0.012, 0.8 + az() * 2.2] }); M.mat(capa, '#ffffff')
  const mapa = i => (x, y) => { const a = (i + x / w) / n * TAU; const k = Math.cos(Math.PI / n); const b = (i + 0.5) / n * TAU; const f = x / w - 0.5; const R = r * k; return [[Math.sin(b) * R + Math.cos(b) * f * 2 * r * Math.sin(Math.PI / n), y, Math.cos(b) * R - Math.sin(b) * f * 2 * r * Math.sin(Math.PI / n)], [Math.sin(a), 0, Math.cos(a)], [a * r, y]] }
  const cortes = [y0, 0.3, ...bandas.map(b => b[0]).filter(y => y > 0.33 && y < y1 - 0.05), y1]
  const sucio = (q, y) => { const k = Math.max(0, 1 - Math.max(0, y) / 0.3); return mezcla(q, pie, k * k * 0.75) }
  for (let i = 0; i < n; i++) { const L = new Lienzo(rect(0, y0, w, cortes[1]), (x, y) => sucio(rgb(c(0.2)), y)); L.t = cortes.slice(1).map((y, k) => ({ m: redondea(rect(0, cortes[k], w, y)), c: (X, Y) => sucio(rgb(c((cortes[k] + y) / 2)), Y) })); for (const [j, y, a, s] of D) if (j === i) { const q = mancha(az, w / 2, y, Math.min(a, w * 0.46), 6, 0.35, s); L.encima(q, (X, Y) => mezcla(HIERRO, OXIDO, ((Y * 173) % 1 + 1) % 1 * 0.9)) } L.pon(M, mapa(i)) }
  if (tapa) M.en(0, y1, 0, 0, () => { M.mat(capa, mezcla(c(y1), '#6b665c', 0.35)).torno([[r + 0.003, -0.018], [r + 0.003, 0.003], [0, 0.017]], n) })
}
// Entrada en la acera: mortero echado a mano, o dado de hormigón, algo roto. suelo(x,z): lo que sube o baja la acera
export function pie (M, az, { r = 0.13, alto = 0.035, suelo = () => 0, tono = '#8f887b', dado = false, r0 = 0.027 } = {}) {
  if (M.lod) return; const n = dado ? 8 : 9; const A = Array.from({ length: n }, (_, i) => { const a = (i + (dado ? 0 : 0.5)) / n * TAU; const k = dado ? 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) : 1; return [Math.sin(a), Math.cos(a), k * r * (dado ? 0.94 + az() * 0.08 : 0.72 + az() * 0.5)] }); const F = [[1, dado ? -0.1 : -0.02, 0], [dado ? 0.95 : 0.6, dado ? alto : alto * 0.62, 0.25], [0, alto + 0.012, 1]]
  const p = (i, j) => { const [s, c, q] = A[(i + n) % n]; const R = j === 2 ? r0 * 0.9 : q * F[j][0]; const x = s * R; const z = c * R; return [x, F[j][1] + suelo(x, z) + (j === 1 ? Math.sin(i * 7.3) * 0.005 : 0), z] }; M.mat('hormigon', tono)
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) M.cuad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), { cs: [j, j, j + 1, j + 1].map(k => mezcla(tono, k === 2 ? '#7c5a40' : k ? tono : '#7d756a', k === 1 ? 0 : 0.55)) })
}
// (La b de la clave: la caché de teselas no mira este fichero; si cambian letras o desgaste, se cambia.) Letrero pintado en la lámina común de rótulos, sobre un rectángulo de la pieza: q = 4 puntos (abajo-izq, abajo-der, arriba-der, arriba-izq). clave: la misma da la misma lámina. ancho: proporción ancho/alto
export function letrero (M, q, clave, ancho, pinta, tono = '#ffffff') { // se declara de 1 m de alto para que salga a toda la nitidez que da la lámina, mida lo que mida
  M.mat('rotulo', tono); M.rotulos.push({ texto: clave + ' b', w: ancho, h: 1, estilo: { fondo: '#888888', pinta }, v0: M.nv }); M.cuad(...q, { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] })
}
for (const [d, n, k] of [['bebas-neue', 'SenalPalo', 'latin-400'], ['josefin-sans', 'SenalFina', 'latin-600'], ['noto-kufi-arabic', 'SenalKufi', 'arabic-600'], ['amiri', 'SenalNaskh', 'arabic-700']]) { const p = fileURLToPath(new URL(`../../node_modules/@fontsource/${d}/files/${d}-${k}-normal.woff2`, import.meta.url)); if (!GlobalFonts.has(n) && fs.existsSync(p)) GlobalFonts.registerFromPath(p, n) } // en los obreros nadie las ha cargado; con nombre propio para no cambiar los letreros de los demás
const FAM = { palo: '400 #px SenalPalo', fina: '600 #px SenalFina', kufi: '600 #px SenalKufi', naskh: '700 #px SenalNaskh' }
export function texto (g, t, x, y, w, h, letra, c) { // encaja el texto en la caja, centrado por lo que ocupa de verdad la tinta
  const pon = k => { g.font = FAM[letra].replace('#', k.toFixed(2)) }; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; pon(100); let m = g.measureText(t); const mide = m => [m.actualBoundingBoxLeft + m.actualBoundingBoxRight, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent]; const [a, b] = mide(m); const k = 100 * Math.min(w / a, h / b); pon(k); m = g.measureText(t); const [A, B] = mide(m); g.fillStyle = c; g.fillText(t, x + (w - A) / 2 + m.actualBoundingBoxLeft, y + (h - B) / 2 + m.actualBoundingBoxAscent)
}
export function vejez (g, w, h, az, { n = 4, sucio = '#6b5a42', claro = '#d8ceb8' } = {}) { // sol, roña, rayas y algún saltado, ya dentro de la lámina
  for (let i = 0; i < 26; i++) { const x = az() * w; const y = az() * h; const r = h * (0.08 + az() * 0.3); const q = g.createRadialGradient(x, y, 0, x, y, r); const c = az() < 0.5 ? sucio : claro; q.addColorStop(0, c + '1c'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2) }
  for (let i = 0; i < 7; i++) { const x = az() * w; const l = h * (0.2 + az() * 0.6); const y = az() * (h - l); g.fillStyle = sucio + '16'; g.fillRect(x, y, 1 + az() * h * 0.03, l) }
  for (let i = 0; i < n; i++) { const x = az() * w; const y = az() < 0.6 ? (az() < 0.5 ? h * 0.03 : h * 0.97) : az() * h; const r = h * (0.012 + az() * 0.028); for (const [k, c] of [[1.7, '#8a5a3880'], [1, '#2f231c']]) { g.fillStyle = c; g.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; const R = r * k * (0.6 + az() * 0.7); g.lineTo(x + Math.cos(a) * R * 1.3, y + Math.sin(a) * R) } g.fill() } g.fillStyle = '#7a452655'; g.fillRect(x - r * 0.4, y, r * 0.8, r * (2 + az() * 5)) }
}
export function cabeza (M, x, y, z, r = 0.0085, c = '#3a3029') { M.mat('metal', c); const p = i => [x + Math.sin(i / 6 * TAU) * r, y + Math.cos(i / 6 * TAU) * r]; for (let i = 0; i < 6; i++) { const [a, b] = [p(i + 1), p(i)]; M.tri([...a, z - 0.001], [...b, z - 0.001], [x, y, z + r * 0.8], { ns: [[a[0] - x, a[1] - y, 0.004], [b[0] - x, b[1] - y, 0.004], [0, 0, 1]] }) } } // tornillo
export function plancha (M, L, borde, z, { canto = 0.02, tono = c => c, uv = (x, y) => [x, y], atras = '#8b8c86', filo = '#cfc8b8', capa = 'metal' } = {}) { // chapa plana con su canto: L ya pintado, borde antihorario
  M.mat(capa, '#ffffff'); L.pon(M, (x, y) => [[x, y, z], [0, 0, 1], uv(x, y)], tono); const n = borde.length; M.mat(capa, filo)
  for (let i = 0; i < n; i++) { const a = borde[i]; const b = borde[(i + 1) % n]; M.cuad([a[0], a[1], z - canto], [b[0], b[1], z - canto], [b[0], b[1], z], [a[0], a[1], z]) }
  if (atras) { M.mat(capa, atras); new Lienzo([borde], atras).pon(M, (x, y) => [[x, y, z - canto], [0, 0, -1], uv(x, y)], (c, x, y) => c, true) }
}
