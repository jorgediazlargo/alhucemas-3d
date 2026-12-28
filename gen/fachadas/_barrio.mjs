// Lo común de las casas de barrio, pabellones y chalets (no es una fachada: no exporta `fachada`): zócalo pintado a mano y gastado, cal salpicada de tierra, desconches, y los muros, porches y verjas de las casas sueltas.
import * as B from '../ligero.mjs'
import * as V from './_vivienda.mjs'
import { rgb } from '../malla.mjs'

const onda = s => x => (Math.sin(x * 1.7 + s) + Math.sin(x * 4.1 + s * 2.7) * 0.6 + Math.sin(x * 9.3 + s * 1.3) * 0.35) / 1.95 // -1..1, siempre la misma para la misma casa
const barro0 = '#dbc79f'
const lim = (v, a, b) => Math.max(a, Math.min(b, v))
export const deR = (R, k = 'al') => { let n = 0; return () => R(k, n++) } // un dado de _vivienda como si fuera azar()

// Quita al muro el aire de regla, sin gastar triángulos: tuerce el borde del zócalo (hz: recta de recta[0] en x0 a recta[1] en x1, para que no se abran grietas entre paños) y tiñe los vértices de abajo de tierra. suelo: por debajo de esa cota, salpicado; hondo: cota de los que se dejan limpios.
export function gasta (M, v0, { hz = null, s = 0, k = 0.45, suelo = 0.05, hondo = -0.9, barro = '#dbc79f', recta = null, top = null } = {}) {
  if (M.lod) return; const m = M.m; const o = onda(s); const q = onda(s * 1.7 + 2); const b = rgb(barro)
  for (let i = v0; i < M.nv; i++) {
    const j = i * 3; const d = [M.pos[j] - m[9], M.pos[j + 1] - m[10], M.pos[j + 2] - m[11]]; if (Math.abs(m[2] * d[0] + m[5] * d[1] + m[8] * d[2]) > 0.004) continue
    if (m[2] * M.nor[j] + m[5] * M.nor[j + 1] + m[8] * M.nor[j + 2] < 0.9) continue; const x = m[0] * d[0] + m[3] * d[1] + m[6] * d[2]; const y = m[1] * d[0] + m[4] * d[1] + m[7] * d[2]
    let t = 0; if (hz !== null && Math.abs(y - hz) < 0.012) { if (recta) { const [x0, x1, a, b] = recta; const e = a + (b - a) * (x - x0) / (x1 - x0); M.pos[j + 1] += e; M.uv[i * 2 + 1] += e } t = 0.05 + 0.05 * q(x) } else if (y < suelo + 0.6 && y > hondo) t = k * (0.75 + 0.45 * q(x)) * Math.min(1, 1 - (y - suelo) / 0.6); else if (top !== null && y > top) t = 0.07 + 0.06 * o(x * 1.6)
    if (t > 0) for (let c = 0; c < 3; c++) M.col[j + c] += (b[c] - M.col[j + c]) * t
  }
}
// Desconche de borde quebrado. al(): azar. y mínima: no baja de `pie`.
export function desconche (M, al, x, y, a, b, [capa, color], pie = -9, n = 11) {
  if (M.lod) return; const g = al() * 6; const p = Array.from({ length: n }, (_, i) => { const t = (i + (al() - 0.5) * 0.7) / n * 6.2832; const q = 0.45 + al() * 0.6; return [x + Math.cos(t + g) * a * q, Math.max(pie, y + Math.sin(t + g) * b * q), 0.02] })
  M.mat(capa, color); const c = [x, Math.max(pie, y), 0.02]; for (let i = 0; i < n; i++) { const u = p[i]; const v = p[(i + 1) % n]; if ((u[0] - c[0]) * (v[1] - c[1]) - (u[1] - c[1]) * (v[0] - c[0]) > 1e-4) M.tri(c, u, v) }
}
export const conCerco = (H, g = 0.19) => H.map(h => h.p || h.t === 'p' ? { x: h.x - g, w: h.w + 2 * g, y: h.y - 1, h: h.h + 1 } : h) // para no pintar encima del cerco de la puerta
// Chorretón bajo una gárgola o un pretil: sucio arriba y en el centro, se borra en los bordes y hacia abajo
export function chorro (M, x, y, a, l, pared, sucio = '#c3b599') {
  if (M.lod) return; const c = rgb(pared); const d = rgb(sucio); const m = d.map((v, i) => v + (c[i] - v) * 0.45); M.mat('cal', pared); M.cuad([x - a, y - l, 0.02], [x, y - l, 0.02], [x, y, 0.02], [x - a, y, 0.02], { cs: [c, c, d, m] }); M.cuad([x, y - l, 0.02], [x + a, y - l, 0.02], [x + a, y, 0.02], [x, y, 0.02], { cs: [c, c, m, d] })
}
const libre = (H, x, y, a, b) => !H.some(h => x + a > h.x - 0.12 && x - a < h.x + h.w + 0.12 && y + b > h.y - 0.1 && y - b < h.y + h.h + 0.1)
// Zócalo gastado (foto 150): corros donde la pintura se ha comido, a ras de suelo, que se funden con lo que tienen alrededor. fondo: color del zócalo; k: cuánta tierra le ha echado gasta() encima.
export function salta (M, al, x0, x1, hz, H, n, fondo, { g = 0, k = 0.45, claro = '#d9cfba', suelo = g + 0.05 } = {}) {
  if (M.lod) return; const f = rgb(fondo); const t = rgb(barro0); const c = f.map((v, i) => v + (rgb(claro)[i] - v) * 0.5); const borde = y => { const q = k * 0.75 * lim(1 - (y - suelo) / 0.6, 0, 1); return f.map((v, i) => v + (t[i] - v) * q) }
  for (let i = 0; i < n; i++) {
    const a = Math.min(0.3 + al() * 0.5, (x1 - x0) * 0.3); const b = Math.min(0.12 + al() * 0.16, (hz - g) * 0.4); const x = x0 + a + 0.05 + al() * (x1 - x0 - 2 * a - 0.1); const y = g + b * 0.5 + al() * Math.max(0, hz - g - b * 1.6 - 0.06); const s = al() * 6
    if (b < 0.06 || x1 - x0 < 2 * a + 0.2 || !libre(H, x, y, a, b)) continue; M.mat('cal', fondo); const o = M.v([x, y, 0.02], [0, 0, 1], [x, y], c); const I = Array.from({ length: 10 }, (_, j) => { const u = j / 10 * 6.2832; const r = 0.78 + 0.13 * Math.sin(2 * u + s) + 0.09 * Math.sin(5 * u + s * 2); const X = x + Math.cos(u) * a * r; const Y = Math.max(g - 0.04, y + Math.sin(u) * b * r); return M.v([X, Y, 0.02], [0, 0, 1], [X, Y], borde(Y)) }); I.forEach((v, j) => M.ind.push(o, v, I[(j + 1) % 10]))
  }
}
// Borde de brocha: tira de quebradas que monta sobre la cal y borra la línea recta del zócalo. Salta los huecos H que cruzan hz.
export function brocha (M, al, x0, x1, hz, H, color, { paso = 0.55, alto = 0.05, s = null, mano = 0.03 } = {}) {
  if (M.lod) return; M.mat('cal', color); let a = x0; const o = s === null ? () => 0 : x => onda(s)(x) * mano
  for (const h of [...H.filter(h => h.y < hz - 0.04 && h.y + h.h > hz && h.x < x1 && h.x + h.w > x0).sort((p, q) => p.x - q.x), { x: x1, w: 0 }]) {
    const l = h.x - a; if (l > 0.1) { const n = Math.max(1, Math.round(l / paso)); const X = Array.from({ length: n + 1 }, (_, i) => a + l * (i && i < n ? i + (al() - 0.5) * 0.6 : i) / n); const Y = X.map(x => hz + o(x) * 0.6 + 0.008 + al() * alto); for (let i = 0; i < n; i++) M.cuad([X[i], hz - 0.045, 0.02], [X[i + 1], hz - 0.045, 0.02], [X[i + 1], Y[i + 1], 0.02], [X[i], Y[i], 0.02]) } a = h.x + h.w
  }
}
export function poyete (M, l) { M.mat('cal', '#f1ece0').caja(-l / 2, -0.35, -0.21, l / 2, 0.42, 0.21, 'tb') } // banco de obra encalado, arrimado al muro

// Repite los primeros sorteos de _base.mjs (mismo orden): así una fachada de reserva redibujada conserva altura y sitio de la puerta.
export const CAL = ['#faf8f2', '#f8f5ec', '#f6f1e6', '#faf9f5', '#f4f2ec']
export function prefijo (r, w, np, e) {
  const de = l => l[Math.floor(r() * l.length)]; const en = (a, b) => a + (b - a) * r(); const si = p => r() < p
  const pared = si(e.pastel) ? de(e.past) : ['cal', de(CAL)]; const zoc = de(e.zoc); const car = de(V.CARP); const hz = en(...(e.hz || [0.7, 1.1])); const cen = si(e.cenefa ?? 0.2); const H0 = en(...e.h0); const H1 = en(3.15, 3.35); const pre = en(...e.pre)
  const n = Math.max(1, Math.round(w / e.paso)); const arco = si(e.arco ?? 0.1) ? de(e.arcos || ['medio', 'rebajado']) : undefined; const ip = Math.floor(r() * n)
  return { pared, zoc, car, hz, cen, H0, H1, pre, n, arco, ip, alto: H0 + (np - 1) * H1 + 0.25, eje: i => (i + 0.5) * w / n }
}

// Puerta pintada con su umbral y sus peldaños hasta el terreno
export function hoja (M, h, o, suelo) { V.puerta(M, h, { z: -0.13, ...o }); if (M.lod) return; M.mat('revoco', '#bdb5a6').caja(h.x, h.y - 0.05, -0.13, h.x + h.w, h.y, 0.02, 'tbid'); B.peldanos(M, h.x, h.x + h.w, h.y, suelo) }
// --- casas sueltas ---
// Muro de chalet o casilla: huecos a eje con recerco y contraventanas, puerta en su sitio, zócalo gastado. S(x): terreno fuera, respecto al suelo de la casa.
export function muro (M, w, { alto, top = alto, pl = 1, pared, zoc, S, base, car, al, s = 0, puerta = false, px = null, paso = 3, contra = true, marco = '#fbf9f2', vw = 1, vh = 1.42, esquina = null, tipo = 'vidriera', fino = true }) {
  const n = Math.max(1, Math.round(w / paso)); const a = w / n; const W = Math.min(vw, w - 0.8); const g = [0.02, 0.25, 0.5, 0.75, 0.98].map(t => S(w * t)); const g1 = Math.max(...g); const g0 = Math.min(...g); const H = []; let ip = -1
  if (puerta) { const X = px ?? w / 2; ip = lim(Math.floor(X / a), 0, n - 1); const x = px ?? (ip + 0.5) * a; const y = Math.max(S(x - 0.5), S(x + 0.5)) + 0.1; if (y < 0.7) H.push({ x: x - 0.55, y, w: 1.1, h: Math.max(2.1, Math.min(2.5, alto - 0.5 - y)), p: 1 }); else ip = -1 }
  for (let k = 0; k < pl; k++) for (let i = 0; i < n; i++) { if (!k && i === ip) continue; const x = (i + 0.5) * a; const t = 2.45 + k * 3.15; const y = Math.max(t - vh, Math.max(S(x - W / 2), S(x + W / 2)) + 0.45); if (t - y < 0.6 || H.some(h => h.p && !k && Math.abs(h.x + 0.55 - x) < 0.75 + W / 2)) continue; H.push({ x: x - W / 2, y, w: W, h: t - y, k }) }
  const zt = lim(zoc[2] + Math.max(0, g1), base + 0.2, alto - 0.4); const v0 = M.nv; V.pano(M, 0, w, [[base, zt, zoc[0], zoc[1]], [zt, top, ...pared]], H, { prof: 0.18, corte: g0 > -0.35, ys: alto < top || !M.lod ? [alto - 0.2, ...(pl > 1 ? [2.98, 3.2] : [])] : [] })
  if (zoc[0] === 'cal') { gasta(M, v0, { hz: zt, s, suelo: g1 + 0.1, hondo: -99, k: 0.45 }); const Q = conCerco(H, 0.14); if (fino) brocha(M, al, 0, w, zt, Q, zoc[1], { s }); salta(M, al, 0, w, zt, Q, al() < 0.5 ? 1 : 0, zoc[1], { g: Math.max(0, g1) }) }
  if (esquina && !M.lod) { M.mat(...esquina); for (const x of [0, w - 0.34]) V.rect(M, x, zt + 0.04, x + 0.34, alto - 0.2, 0.02) }
  for (const h of H) {
    if (h.p) { hoja(M, h, { color: car, paneles: 2, montante: h.h > 2.3 ? 0.35 : 0 }, Math.min(S(h.x), S(h.x + h.w))); if (marco) V.recerco(M, h, { color: marco, g: 0.13 }); continue }
    B.ventana(M, h, { tipo, postigo: car, color: '#ebe6d9', bajada: 0.25 + al() * 0.5, prof: 0.14, alfeizar: false }); if (M.lod) continue; M.mat('cal', '#e9e2d3'); V.rect(M, h.x - 0.05, h.y - 0.05, h.x + h.w + 0.05, h.y, 0.055); M.cuad([h.x - 0.05, h.y, 0.055], [h.x + h.w + 0.05, h.y, 0.055], [h.x + h.w + 0.05, h.y, 0], [h.x - 0.05, h.y, 0]); if (marco) V.recerco(M, h, { color: marco, g: 0.11 })
    if (contra && h.h > 1.1) { const l = W / 2; M.mat('persiana', car); for (const x of [h.x - l - 0.02, h.x + h.w + 0.02]) if (x > 0.02 && x + l < w - 0.02 && !H.some(q => q !== h && x < q.x + q.w && x + l > q.x && h.y < q.y + q.h && h.y + h.h > q.y)) M.caja(x, h.y, 0.025, x + l, h.y + h.h, 0.055, 'tb') }
  }
  if (pl > 1 && !M.lod) { M.mat('cal', marco || pared[1]); M.caja(0, 3.02, 0, w, 3.16, 0.06, 'tid') }
  return H
}
// Porche delante de la puerta: arcos o pilares, y encima tejadillo de teja o terraza con pretil. Va de x0 a x1, sale v; y0: suelo del porche.
export function porche (M, x0, x1, v, { pared, zoc, base, y0, h = 2.85, teja, arcos, car, S }) {
  const a = x1 - x0; const t = h + 0.32; if (M.lod) { M.mat(...pared).caja(x0, h - 0.2, 0, x1, t, v, 't'); for (const x of [x0, x1 - 0.3]) M.caja(x, base, v - 0.3, x + 0.3, h, v, 'abt'); if (teja) M.mat(...teja).cuad([x0, t, v], [x1, t, v], [x1, t + 0.5, 0], [x0, t + 0.5, 0]); return }
  M.mat('losa', '#c8bba6').caja(x0 - 0.05, base, 0, x1 + 0.05, y0, v + 0.1, 'tb'); if (S) B.peldanos(M, x0 + a / 2 - 0.7, x0 + a / 2 + 0.7, y0 + 0.02, Math.min(S(x0 + a / 2, v + 0.4), y0), { z0: v + 0.1 })
  const g = 0.3; const n = a > 3.4 ? 3 : 2
  if (arcos) {
    const c = (a - g) / (n - 1); const H = Array.from({ length: n - 1 }, (_, i) => ({ x: x0 + g + c * i, y: y0, w: c - g, h: h - 0.12 - y0, arco: 'medio', pasos: 8 })).map(q => q.w > 2.1 ? { ...q, arco: 'rebajado' } : q)
    const cara = (H, f) => { V.pano(M, 0, a, [[y0 - 0.02, t, ...pared]], H, { prof: g, corte: false }); f?.() }; M.en(x0, 0, v, 0, () => cara(H.map(q => ({ ...q, x: q.x - x0 })))); const L = [{ x: g, y: y0, w: v - g * 1.6, h: h - 0.12 - y0, arco: 'rebajado', pasos: 6 }]
    M.en(x1, 0, v, Math.PI / 2, () => V.pano(M, 0, v, [[y0 - 0.02, t, ...pared]], L, { prof: g, corte: false })); M.en(x0, 0, 0, -Math.PI / 2, () => V.pano(M, 0, v, [[y0 - 0.02, t, ...pared]], [{ ...L[0], x: v - g - L[0].w }], { prof: g, corte: false })); M.mat(...pared).cuad([x0 + g, h, 0], [x1 - g, h, 0], [x1 - g, h, v - g], [x0 + g, h, v - g])
    M.cuad([x1, y0, v - g], [x0, y0, v - g], [x0, y0 + 0.01, v - g], [x1, y0 + 0.01, v - g])
  } else {
    M.mat(...pared).caja(x0, h, 0, x1, t, v, 't'); for (let i = 0; i < n; i++) { const x = x0 + (a - g) * i / (n - 1); M.mat(...pared).caja(x, y0, v - g, x + g, h - 0.12, v, 'ab'); M.caja(x - 0.05, h - 0.14, v - g - 0.05, x + g + 0.05, h, v + 0.05, 'a'); M.mat('cal', zoc).caja(x - 0.03, y0, v - g - 0.03, x + g + 0.03, y0 + 0.55, v + 0.03, 'b') }
  }
  if (teja) { const s = Math.hypot(v + 0.25, 0.62); const y = t + 0.62; const d = 0.2; M.mat(...teja).cuad([x0 - d, t + 0.02, v + 0.25], [x1 + d, t + 0.02, v + 0.25], [x1 + d, y, 0], [x0 - d, y, 0], { uv: [[0, 0], [a, 0], [a, s], [0, s]] }); M.mat(...pared); M.tri([x1, t, v], [x1, t, 0], [x1, y - 0.03, 0]); M.tri([x0, t, 0], [x0, t, v], [x0, y - 0.03, 0]); M.mat('madera', '#8a7760').cuad([x1 + d, t, v + 0.25], [x0 - d, t, v + 0.25], [x0 - d, t, v], [x1 + d, t, v]); M.cuad([x0 - d, t - 0.05, v + 0.25], [x1 + d, t - 0.05, v + 0.25], [x1 + d, t + 0.03, v + 0.25], [x0 - d, t + 0.03, v + 0.25]) } else { M.mat('cal', '#efeade').caja(x0 - 0.08, t, 0, x1 + 0.08, t + 0.09, v + 0.08, 't'); B.reja(M, x0 + 0.02, t + 0.09, a - 0.04, 0.62, v - 0.05, { cada: 0.16, color: car, doble: true }) }
}
// Un paño de cerca de jardín con su pilar (foto 36): murete oscuro, pilar blanco con caperuza a cuatro aguas y empalizada blanca o hierro.
export function cerca (M, x0, x1, { frente, puerta, pared, zoc, car, blanca, fin }) {
  const h = frente ? 0.8 : 1.7; const pil = (x, t) => { M.mat(...pared).caja(x, -1, -0.29, x + 0.34, t, 0.05, 'ab'); const y = t + 0.2; const c = [x + 0.17, y, -0.12]; const p = [[x - 0.03, t, 0.08], [x + 0.37, t, 0.08], [x + 0.37, t, -0.32], [x - 0.03, t, -0.32]]; for (let i = 0; i < 4; i++) M.tri(p[i], p[(i + 1) % 4], c) }
  pil(x0, frente ? 1.5 : 1.8); if (fin) pil(x1 - 0.34, frente ? 1.5 : 1.8); const a = x0 + 0.34; const b = fin ? x1 - 0.34 : x1; if (b - a < 0.2) return
  if (!puerta) { M.mat('cal', zoc).caja(a, 0, -0.2, b, frente ? h : 0.7, -0.03, frente ? 'bid' : 'abid'); V.rect(M, a, -1, b, 0, -0.03); if (!frente) M.mat(...pared).caja(a, 0.7, -0.2, b, h, -0.03, 'bid') }
  if (!frente) return
  const hoja = (p, q, y, f, col) => { if (!blanca) M.mat('metal', col); else M.mat('liso', '#efece2'); const n = Math.max(2, Math.round((q - p) / 0.26)); const e = blanca ? 0.03 : puerta ? 0.02 : 0.012; const Q = (u0, v0, u1, v1, z) => { V.rect(M, u0, v0, u1, v1, z); M.cuad([u1, v0, z], [u0, v0, z], [u0, v1, z], [u1, v1, z]) }; for (let i = 0; i < n; i++) { const x = p + (q - p) * (i + 0.5) / n; Q(x - e, y, x + e, f((i + 0.5) / n), -0.12) } Q(p, y + 0.1, q, y + 0.15, -0.105); Q(p, f(0) - 0.16, q, f(0) - 0.11, -0.105) }
  if (puerta) hoja(a + 0.05, b - 0.05, 0.1, t => 1.32 - Math.sin(t * Math.PI) * 0.3, car); else hoja(a, b, h, () => h + 0.6, '#262b2d')
}
