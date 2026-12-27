// Hotel Mohamed V (1960-62), asomado a la cala del Quemado. +z = mar. Fotos 8, 50, 51, 115 (mar) y 148 (calle).
// Dos alas en ángulo de 20°: la larga (oeste) y la corta (este), medio piso más alta; entre ambas, torre de escalera de ladrillo.
// OJO: la calle de atrás queda a y = CALLE (el hotel cuelga de la ladera: por el mar tres plantas y media, por la calle poco más de una).
import { areaCon } from '../malla.mjs'
const tapa = (M, p, y, abajo) => M.poligono(areaCon(p) > 0 ? p : [...p].reverse(), y, abajo) // Malla.poligono sólo orienta bien las plantas de área positiva
export const id = 'hotel_mohamed_v'
export const CALLE = 5.9
const J = [11, 1.5]; const A1 = 0.05; const A2 = -0.3 // quiebro: punto y giro de cada ala
const B1 = 3; const N1 = 15; const N2 = 8; const T = 1.7 // módulo de habitación, habitaciones por planta y media anchura de la torre
const X1 = -T - B1 * N1; const X2 = T + B1 * N2; const FO = 12; const SUBE = 1.4
const W = (g, x, z) => [J[0] + Math.cos(g) * x + Math.sin(g) * z, J[1] - Math.sin(g) * x + Math.cos(g) * z] // de coordenadas de ala a las de la pieza
const VEST = { x0: 13.5, x1: 24.5, z: -21 } // vestíbulo, en el ala corta
export const huella = [W(A1, X1 - 0.3, 3.2), W(A1, T, 3.2), W(A2, 11, 8.4), W(A2, X2 + 1.5, 8.4), W(A2, X2 + 1.5, -FO), W(A2, 25, -26.5), W(A2, 12, -26.5), W(A2, 12, -16), W(A1, 3, -FO - 3.6), W(A1, X1 - 0.3, -FO - 3.6)]
export const vistas = [
  { desde: [52, -15, 58], a: [2, 3.5, 0], fov: 46, hora: 10, foto: 8 },
  { desde: [-30, 19, -52], a: [6, 5, -4], fov: 44, hora: 17.5, foto: 148 },
  { desde: [30, 9, 34], a: [14, 5, 4], fov: 55, hora: 11 },
  { desde: [6, 8.2, -36], a: [17, 7.6, -12], fov: 62, hora: 16 }
]
export const luces = [[...W(A2, 14.5, -24)].flatMap((v, i) => i ? [9.3, v] : [v]), ...[4, 10, 16, 22].map(x => { const p = W(A2, x, -2); return [p[0], 3.6, p[1]] })]
export const arboles = [['palmera', ...W(A2, 6, -17.5), 0.45], ['pino', ...W(A1, -40, 9), 0.7], ['pino', ...W(A1, -31, 11), 0.8], ['pino', ...W(A1, -22, 10), 0.7], ['adelfa', ...W(A2, 25.2, -17), 1]]

const BLANCO = '#f8f6f0'; const LAD = '#6b4a40'; const CARP = '#e9e6dc'; const OSC = '#20292c'
// Vano corrido de carpintería: n hojas de vidrio entre montantes. Dibuja en z=0, mirando a +z
function vidriera (M, x, y, w, h, n, { color = CARP, zoc = 0 } = {}) {
  M.mat('vidrio').cuad([x, y, 0.02], [x + w, y, 0.02], [x + w, y + h, 0.02], [x, y + h, 0.02]); if (M.lod) return
  M.mat('madera', color); const g = 0.035
  M.caja(x, y, 0, x + w, y + 0.07 + zoc, 0.07, 'tidb'); M.caja(x, y + h - 0.07, 0, x + w, y + h, 0.07, 'tida')
  for (let i = 0; i <= n; i++) { const c = x + g + (w - 2 * g) * i / n; M.caja(c - g, y + 0.07 + zoc, 0, c + g, y + h - 0.07, 0.07, 'tab') }
}
const suelo = (M, x0, z0, x1, z1, y, n = 1) => { for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n; const b = x0 + (x1 - x0) * (i + 1) / n; M.cuad([a, y, z1], [b, y, z1], [b, y, z0], [a, y, z0]) } }
const techo = (M, x0, z0, x1, z1, y) => M.cuad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1])

// Ala: terrazas corridas al mar entre x0 y x1, con nh habitaciones; d = lo que sube
function ala (M, x0, x1, nh, d, azar) {
  const P1 = 3.3 + d; const P2 = 6.3 + d; const R = 9.3 + d; const TOP = R + 0.85; const RE = -1.55; const b = (x1 - x0) / nh; const alto = 1.08; const cae = 0.4
  M.mat('cal', BLANCO)
  for (const [f, t] of [[P1, P1 + alto], [P2, P2 + alto], [R, TOP]]) { // bandas: forjado + antepecho macizo
    if (M.lod) { M.caja(x0, f - cae, RE, x1, t, 0, f === R ? '' : 'tid'); continue }
    for (let i = 0; i < nh; i += 2) { const a = x0 + b * i; const c = Math.min(x1, a + 2 * b); M.cuad([a, f - cae, 0], [c, f - cae, 0], [c, t, 0], [a, t, 0]); M.cuad([a, t, 0], [c, t, 0], [c, t, -0.14], [a, t, -0.14]); M.cuad([c, f, -0.14], [a, f, -0.14], [a, t, -0.14], [c, t, -0.14]) }
  }
  if (M.lod) { M.mat('vidrio', '#3a4346'); for (const f of [P1, P2]) M.cuad([x0, f, RE], [x1, f, RE], [x1, f + 3, RE], [x0, f + 3, RE]) } else {
    for (const f of [P1, P2]) for (let i = 0; i < nh; i++) {
      const a = x0 + b * i; const c = a + b; const v = { x: a + 0.55, y: f + 0.02, w: 2.1, h: 2.3 }
      M.mat('cal', '#efeadf'); M.cuad([a, f, RE], [v.x, f, RE], [v.x, f + 2.6, RE], [a, f + 2.6, RE]); M.cuad([v.x + v.w, f, RE], [c, f, RE], [c, f + 2.6, RE], [v.x + v.w, f + 2.6, RE]); M.cuad([v.x, f + v.h, RE], [v.x + v.w, f + v.h, RE], [v.x + v.w, f + 2.6, RE], [v.x, f + 2.6, RE])
      techo(M, a, RE, c, 0, f + 3 - cae); M.mat('losa', '#c8b9a4'); suelo(M, a, RE, c, -0.14, f)
      if (i) M.mat('cal', BLANCO).caja(a - 0.06, f, RE, a + 0.06, f + 2.6, -0.16, 'tab')
      M.en(0, 0, RE - 0.04, 0, () => { vidriera(M, v.x, v.y, v.w, v.h, 4, { zoc: 0.1 }); const r = azar(); if (r < 0.45) { M.mat('tela', r < 0.2 ? '#e8dfc8' : '#cfd6d4'); const q = r < 0.2 ? 0 : 2; M.cuad([v.x + 0.06 + q * 0.5, f + 0.2, 0.035], [v.x + 0.55 + q * 0.5, f + 0.2, 0.035], [v.x + 0.55 + q * 0.5, f + 2.2, 0.035], [v.x + 0.06 + q * 0.5, f + 2.2, 0.035]) } })
      if (azar() < 0.4) silla(M, a + 1.2 + azar(), f, -0.85, azar() * 6)
    }
  }
  // cubierta y pretil
  M.mat('azotea', '#d9d2c4'); suelo(M, x0, -FO + 0.25, x1, -0.14, R + 0.12, M.lod ? 1 : 6)
  M.mat('cal', BLANCO); M.caja(x0, R, -FO + 0.02, x1, TOP - 0.25, -FO + 0.25, 'tidb')
  return { P1, P2, R, TOP, RE }
}
function silla (M, x, y, z, g) { if (M.lod) return; M.en(x, y, z, g, () => { M.mat('tela', '#c9b78f').cuad([-0.25, 0.38, 0.25], [0.25, 0.38, 0.25], [0.25, 0.34, -0.2], [-0.25, 0.34, -0.2]); M.cuad([-0.25, 0.34, -0.2], [0.25, 0.34, -0.2], [0.25, 0.85, -0.42], [-0.25, 0.85, -0.42]); M.cuad([0.25, 0.34, -0.2], [-0.25, 0.34, -0.2], [-0.25, 0.85, -0.42], [0.25, 0.85, -0.42]); M.mat('metal', '#e6e2d8'); for (const s of [-0.26, 0.26]) M.caja(s - 0.012, 0, -0.22, s + 0.012, 0.4, -0.19, 'ab'), M.caja(s - 0.012, 0, 0.22, s + 0.012, 0.4, 0.25, 'ab') }) }
// Muro de calle con ventanucos a tresbolillo (dos lamas de hormigón en cada uno). Se dibuja mirando a +z local
function ventanucos (M, l) { // l: [x, y, w, h]
  for (const [x, y, w, h] of l) {
    if (M.lod) { M.mat('vidrio').cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + h, 0.03], [x, y + h, 0.03]); continue }
    M.mat('vidrio', '#11181a').cuad([x, y, -0.2], [x + w, y, -0.2], [x + w, y + h, -0.2], [x, y + h, -0.2])
    M.mat('cal', BLANCO).caja(x, y + h * 0.5 - 0.035, -0.18, x + w, y + h * 0.5 + 0.035, -0.02, 'tid'); M.caja(x - 0.05, y - 0.06, 0, x + w + 0.05, y, 0.06, 't')
  }
}
function celosia (M, x, y, w, h, nx, ny) { // ladrillo calado
  if (M.lod) { M.mat('vidrio', '#5a5a55').cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + h, 0.03], [x, y + h, 0.03]); return }
  M.mat('liso', '#2a2a28').cuad([x, y, -0.2], [x + w, y, -0.2], [x + w, y + h, -0.2], [x, y + h, -0.2]); M.mat('cal', BLANCO); const p = w / nx; const q = h / ny
  for (let j = 0; j < ny; j++) { M.caja(x, y + q * j - 0.03, -0.16, x + w, y + q * j + 0.03, 0, 'tid'); for (let i = 0; i <= nx; i++) { const c = x + p * (i + (j % 2 ? 0.5 : 0)); if (c > x + w) continue; M.caja(Math.max(x, c - p * 0.22), y + q * j + 0.03, -0.16, Math.min(x + w, c + p * 0.22), y + q * (j + 1) - 0.03, 0, 'tab') } }
}
function baranda (M, pts) { // la de la calle en la foto 148: pilarillos blancos y dos barras oscuras
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]; const b = pts[i + 1]; const l = Math.hypot(b[0] - a[0], b[2] - a[2]); const n = Math.max(1, Math.round(l / 2.6)); const P = (t, h) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t]
    M.mat('metal', '#3a4143'); for (const h of [0.45, 0.8]) M.tubo([P(0, h), P(1, h)], 0.025, 4); if (M.lod) continue
    M.mat('cal', BLANCO); const g = Math.atan2(b[0] - a[0], b[2] - a[2]); for (let j = 0; j <= n; j++) M.en(...P(j / n, 0), g, () => M.caja(-0.07, 0, -0.07, 0.07, 0.95, 0.07, 'b'))
  }
}

export function construye (M, { azar }) {
  const L = M.lod; const en = (g, f) => M.en(J[0], 0, J[1], g, f)
  // ---------- ALA LARGA ----------
  en(A1, () => {
    const { TOP } = ala(M, X1, -T, N1, 0, azar); const x0 = X1; const x1 = -T
    // planta baja: tira acristalada retranqueada que la ladera va tapando hacia el oeste
    M.en(0, 0, -1.3, 0, () => { if (L) vidriera(M, x0, 0, x1 - x0, 2.9, 1); else { M.mat('cal', '#e6e0d2').cuad([x0, -1, 0], [x1, -1, 0], [x1, 0.9, 0], [x0, 0.9, 0]); for (let i = 0; i < N1; i++) vidriera(M, x0 + B1 * i + 0.1, 0.9, B1 - 0.2, 2, 3, { color: '#7d8a86' }); M.mat('cal', BLANCO); for (let i = 0; i <= N1; i++) M.caja(x0 + B1 * i - 0.12, -1, 0, x0 + B1 * i + 0.12, 2.9, 0.2, 'tab') } })
    if (!L) { M.mat('cal', '#efeadf'); for (let i = 0; i < N1; i++) techo(M, x0 + B1 * i, -1.3, x0 + B1 * (i + 1), 0, 2.9) }
    M.mat('monte', '#9c8f63'); const h = x => 1.05 + 1.65 * Math.max(0, (-6 - x) / (-6 - x0)) // ladera de hierba
    const nt = L ? 3 : 15; for (let i = 0; i < nt; i++) { const a = x0 - 0.2 + (x1 - x0 + 0.2) * i / nt; const b = x0 - 0.2 + (x1 - x0 + 0.2) * (i + 1) / nt; M.cuad([a, 0, 3], [b, 0, 3], [b, h(b), -0.4], [a, h(a), -0.4]); M.cuad([a, h(a), -0.4], [b, h(b), -0.4], [b, h(b) - 0.05, -1.3], [a, h(a) - 0.05, -1.3]) }
    M.cuad([x0 - 0.2, -1, -1.3], [x0 - 0.2, -1, 3], [x0 - 0.2, 0, 3], [x0 - 0.2, h(x0), -0.4]) // canto
    // muro de contención de piedra
    M.mat('piedra', '#a3917b').caja(x0 - 0.3, -3, 2.6, x1 + 1, 0.05, 3.2, L ? 'tb' : 'b'); if (!L) M.mat('sillar', '#c9bda8').caja(x0 - 0.35, 0.05, 2.55, x1 + 1, 0.2, 3.26, 'b')
    // testero oeste: placa de ladrillo que asoma un dedo
    M.mat('ladrillo', LAD).caja(x0 - 0.32, -1, -FO, x0, TOP + 0.04, 0.12, 'b')
    // fachada a la calle
    M.en(0, 0, -FO, Math.PI, () => {
      const v = []; const a = -x1; const b = -x0; for (let i = 0; i < 28; i++) { const x = a + 3.6 + i * 1.5; if (x < b - 1) v.push([x, i % 2 ? 7.9 : 7.15, 0.85, 0.46]) }
      M.mat('cal', BLANCO); const H = v.map(([x, y, w, h]) => ({ x, y, w, h })); M.muro(a, CALLE - 0.2, b, TOP - 0.25, H, { prof: 0.2 }); M.cuad([a, -1, 0], [b, -1, 0], [b, CALLE - 0.2, 0], [a, CALLE - 0.2, 0]); ventanucos(M, v)
      if (!L) { M.mat('cal', '#dcd6c8'); M.caja(a + 1.4, CALLE - 0.2, 0, b, CALLE + 0.25, 0.03, 'tb') }
    })
    // cubierta: chimeneas de ventilación y lucernario pequeño (foto 148)
    if (!L) { for (let i = 0; i < 5; i++) { const x = -9 - i * 8; M.mat('cal', BLANCO).caja(x, 9.4, -FO + 0.5, x + 1, 9.95, -FO + 1, 'b') } M.caja(-34, 9.4, -11.4, -33.6, 9.62, -2, 'b'); M.mat('chapa', '#5b5a56').caja(-6.4, 9.42, -8, -4.4, 10, -7, 'b'); M.caja(-7, 9.42, -10, -5.5, 9.75, -9.2, 'b') }
    // andén de la calle: losa, bordillo y baranda; muro de piedra por debajo
    M.mat('losa', '#cfc8ba'); suelo(M, x0 - 0.3, -FO - 3.6, x1 + 5, -FO, CALLE, L ? 1 : 12)
    M.mat('piedra').caja(x0 - 0.3, -1, -FO - 3.6, x1 + 5, CALLE - 0.004, -FO, 'fabd')
    M.mat('monte', '#8b8a5a'); if (!L) M.caja(x0 + 0.5, CALLE, -FO - 1.1, -T - 3.4, CALLE + 0.12, -FO - 0.02, 'fb')
    baranda(M, [[x0, CALLE, -FO - 1.5], [-T - 2.2, CALLE, -FO - 1.5]])
  })
  // ---------- ALA CORTA ----------
  en(A2, () => {
    const { TOP, R } = ala(M, T, X2, N2, SUBE, azar); const G = 0.5 // nivel del comedor y su terraza
    // comedor acristalado tras pilares
    M.en(0, 0, -3.6, 0, () => { if (L) { vidriera(M, T, G, X2 - T, 3.8, 1) } else for (let i = 0; i < N2; i++) vidriera(M, T + B1 * i + 0.05, G, B1 - 0.1, 3.84, 2, { color: '#d9d4c6', zoc: 0.15 }) })
    M.mat('cal', '#efeadf'); if (!L) for (let i = 0; i < N2; i++) techo(M, T + B1 * i, -3.6, T + B1 * (i + 1), 0, 4.3)
    M.mat('cal', BLANCO); if (!L) for (let i = 0; i < N2; i++) { M.cilindro(T + 0.4 + B1 * i, G, -0.55, 0.17, 4.3, 0.17, 10, { tapa: false }); M.caja(T + B1 * i - 0.1, G, -3.6, T + B1 * i + 0.1, 4.3, -3.4, 'tab') }
    // terraza volada en ángulo (foto 8): losa de canto blanco, vientre inclinado de hormigón y muro
    const p = [[T - 1, 1.6], [6.5, 3.4], [11.5, 7.6], [X2 + 0.6, 8], [X2 + 1.2, 1.5], [X2 + 0.32, -FO + 6]]; const q = [[T - 1, 1], [7.5, 1.6], [13, 3.2], [X2 - 0.6, 3.2], [X2 + 0.6, 0.8], [X2 + 0.32, -FO + 6]]
    M.mat('losa', '#cdbfa8'); tapa(M, [...p.slice(0, 5), [X2 + 0.32, 0.4], [T - 1, 0.4]], G); suelo(M, T - 1, -3.6, X2, 0.4, G, L ? 1 : 8); tapa(M, [[X2 + 0.32, 0.4], p[4], p[5]], G); M.mat('cal', BLANCO)
    for (let i = 0; i < p.length - 1; i++) { const a = p[i]; const b = p[i + 1]; const c = q[i + 1]; const d = q[i]; M.mat('cal', BLANCO).cuad([a[0], G - 0.55, a[1]], [b[0], G - 0.55, b[1]], [b[0], G + 0.02, b[1]], [a[0], G + 0.02, a[1]]); M.mat('hormigon', '#b3ab9b').cuad([d[0], -1.6, d[1]], [c[0], -1.6, c[1]], [b[0], G - 0.55, b[1]], [a[0], G - 0.55, a[1]]); M.mat('piedra', '#a3917b').cuad([d[0], -3, d[1]], [c[0], -3, c[1]], [c[0], -1.6, c[1]], [d[0], -1.6, d[1]]) }
    M.mat('metal', '#eceae2'); for (let i = 0; i < p.length - 1; i++) { const a = p[i]; const b = p[i + 1]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.round(l / 1.6); for (const h of [0.5, 0.95]) M.tubo([[a[0], G + h, a[1]], [b[0], G + h, b[1]]], 0.03, 5); if (!L) for (let j = 0; j < n; j++) { const x = a[0] + (b[0] - a[0]) * j / n; const z = a[1] + (b[1] - a[1]) * j / n; M.caja(x - 0.03, G, z - 0.03, x + 0.03, G + 0.95, z + 0.03, 'ab') } }
    if (!L) for (const [x, z, s] of [[8.5, 1.6, 0], [13, 3.4, 1], [17, 5.6, 0], [21, 3, 1], [23.5, 5.8, 0]]) mesa(M, x, G, z, s)
    // testero este: ladrillo oscuro con tacos claros y dos ventanas corridas
    M.en(X2, 0, 0, Math.PI / 2, () => {
      const v = [{ x: 3.6, y: 2.2, w: 6.5, h: 0.8 }, { x: 2.6, y: 5.3, w: 6, h: 0.8 }]; M.mat('ladrillo', LAD); M.en(0, 0, 0.32, 0, () => {
        M.mat('ladrillo', LAD).muro(-0.12, -1, FO, TOP + 0.04, v, { prof: 0.2, jamba: ['cal', BLANCO] }); for (const h of v) { M.en(0, 0, L ? 0 : -0.16, 0, () => vidriera(M, h.x, h.y, h.w, h.h, 5, { color: BLANCO })); if (!L) { M.mat('cal', BLANCO); M.caja(h.x - 0.12, h.y - 0.12, 0, h.x + h.w + 0.12, h.y, 0.06, 't'); M.caja(h.x - 0.12, h.y + h.h, 0, h.x + h.w + 0.12, h.y + h.h + 0.12, 0.06, 't') } }
        if (!L) { M.mat('cal', '#ddd5c6'); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const y = 3.9 + j * 2.1 + (i % 2) * 0.5; const x = 1.2 + i * 3; if (v.some(h => x > h.x - 0.4 && x < h.x + h.w + 0.3 && y > h.y - 0.4 && y < h.y + h.h + 0.3) || y > TOP - 0.5) continue; M.caja(x, y, 0, x + 0.24, y + 0.16, 0.08, 't') } }
      }); M.mat('ladrillo', LAD); M.cuad([-0.12, -1, 0], [-0.12, -1, 0.32], [-0.12, TOP + 0.04, 0.32], [-0.12, TOP + 0.04, 0]); M.cuad([FO, -1, 0.32], [FO, -1, 0], [FO, TOP + 0.04, 0], [FO, TOP + 0.04, 0.32]); M.cuad([-0.12, TOP + 0.04, 0.32], [FO, TOP + 0.04, 0.32], [FO, TOP + 0.04, 0], [-0.12, TOP + 0.04, 0]); M.cuad([FO, R, 0], [-0.12, R, 0], [-0.12, TOP + 0.04, 0], [FO, TOP + 0.04, 0])
    })
    // fachada a la calle: ventanucos en dos plantas, dos celosías junto a la torre
    M.en(0, 0, -FO, Math.PI, () => {
      const a = -X2; const b = -T; const m = -VEST.x0; const v = []; for (let i = 0; i < 6; i++) { v.push([m + 1.9 + i * 1.02, i % 2 ? 8.75 : 9.5, 0.6, 0.45]); if (i % 2) v.push([m + 1.9 + i * 1.02, 5.75, 0.6, 0.45]) }
      const cel = [[b - 3.4, 8.7, 1.8, 0.95], [b - 3.4, 5.6, 1.8, 0.95]]; M.mat('cal', BLANCO).muro(m, 4.2, b, TOP - 0.25, [...v, ...cel].map(([x, y, w, h]) => ({ x, y, w, h })), { prof: 0.2 }); M.cuad([m, -1, 0], [b, -1, 0], [b, 4.2, 0], [m, 4.2, 0]); M.cuad([a, -1, 0], [m, -1, 0], [m, TOP - 0.25, 0], [a, TOP - 0.25, 0]); ventanucos(M, v); for (const c of cel) celosia(M, ...c, 5, 4)
      // lamas verticales en el rincón del vestíbulo
      if (!L) { M.mat('liso', '#3a3f3e').cuad([m + 0.05, CALLE - 0.4, 0.04], [m + 1.5, CALLE - 0.4, 0.04], [m + 1.5, 9.25, 0.04], [m + 0.05, 9.25, 0.04]) }
    })
    if (!L) for (let i = 0; i < 4; i++) M.mat('cal', BLANCO).caja(4 + i * 5, R + 0.12, -10.6, 4.8 + i * 5, R + 0.6, -10.1, 'b')
    // ---------- VESTÍBULO Y MARQUESINA ----------
    const { x0, x1, z } = VEST; const y0 = CALLE; const yt = 10.2; const S = 0.95
    M.en(x0, 0, -FO, -Math.PI / 2, () => { // costado con ventanales (mira al patio); x local: de 0 (rincón) a −9 no: −z de la pieza = −x local
      const l = z + FO; const v = [{ x: 0.3 - 0 + l + 5.6, y: y0 + 1.15, w: 2.6, h: 1.45 }, { x: l + 2.7, y: y0 + 1.15, w: 2.7, h: 1.45 }, { x: l + 0.35, y: y0 + 0.1, w: 2, h: 2.5 }]
      M.mat('cal', BLANCO).muro(l, y0 - 0.2, 0, yt - S, v, { prof: 0.2 }); M.cuad([l, -1, 0], [0, -1, 0], [0, y0 - 0.2, 0], [l, y0 - 0.2, 0]); for (const h of v) M.en(0, 0, L ? 0.02 : -0.18, 0, () => vidriera(M, h.x, h.y, h.w, h.h, h.w > 2.2 ? 5 : 3, { color: BLANCO }))
    })
    M.mat('cal', BLANCO); if (!L) for (let i = 0; i < 9; i++) { const t = i / 8; M.en(x0 - 0.15 - 1.45 * t, 0, -FO - 1.55 + 1.35 * t, 0.7, () => M.caja(-0.05, 4.3, -0.16, 0.05, yt - 0.9, 0.16, 'ab')) }
    M.mat('cal', BLANCO); M.en(x0, 0, z, Math.PI, () => { const w = -(x1 - x0); const h = [{ x: w + 1, y: y0, w: 2.2, h: 2.5 }, { x: w + 4.2, y: y0 + 0.05, w: 5.6, h: 2.5 }]; M.muro(w, -1, 0, yt - S, h, { prof: 0.2 }); for (const q of h) M.en(0, 0, L ? 0.02 : -0.18, 0, () => vidriera(M, q.x, q.y, q.w, q.h, q.w > 3 ? 4 : 2, { color: '#b9b2a0', zoc: 0.2 })) })
    M.en(x1, 0, -FO, Math.PI / 2, () => { M.mat('ladrillo', LAD).cuad([0, -1, 0], [-z - FO, -1, 0], [-z - FO, yt - S, 0], [0, yt - S, 0]) })
    // losa del vestíbulo que se prolonga en marquesina, con la punta redondeada
    const re = L ? 3 : 8; const giro = (cx, cz, r, a, b) => Array.from({ length: re + 1 }, (_, i) => { const t = a + (b - a) * i / re; return [cx + Math.cos(t) * r, cz + Math.sin(t) * r] })
    const K = [[x0 - 0.35, -FO], ...giro(x0 + 0.95, z - 3.2, 1.3, Math.PI, Math.PI * 1.42), ...giro(x1 - 2, z - 4.6, 0.8, Math.PI * 1.42, Math.PI * 1.95), [x1 + 0.3, z - 0.6], [x1 + 0.3, -FO]]
    const orden = [...K].reverse(); const canto = (y) => { for (let i = 0; i < K.length - 1; i++) { const a = K[i]; const b = K[i + 1]; const f = t => { const s = Math.min(1, Math.max(0, (z + 3 - t) / 4)); return y - S + (S - 0.5) * s }; M.cuad([b[0], f(b[1]), b[1]], [a[0], f(a[1]), a[1]], [a[0], y, a[1]], [b[0], y, b[1]]) } }
    M.mat('cal', BLANCO); canto(yt); const D = K.filter(k => k[1] < z + 0.1); tapa(M, [[x0 - 0.35, z], ...D, [x1 + 0.3, z]], yt - 0.5, true); tapa(M, [[x0 - 0.35, -FO], [x0 - 0.35, z], [x0, z], [x0, -FO]], yt - S, true)
    M.mat('azotea', '#d9d2c4'); tapa(M, orden, yt - 0.12); M.mat('cal', BLANCO)
    if (!L) { // borde alto de la losa, pérgola y jardinera de ladrillo sobre la marquesina
      const c = K.map(([x, zz]) => [x + (19 - x) * 0.02, zz + (-17 - zz) * 0.03]); for (let i = 0; i < K.length - 1; i++) { M.cuad([K[i + 1][0], yt, K[i + 1][1]], [K[i][0], yt, K[i][1]], [c[i][0], yt, c[i][1]], [c[i + 1][0], yt, c[i + 1][1]]); M.cuad([c[i][0], yt - 0.12, c[i][1]], [c[i + 1][0], yt - 0.12, c[i + 1][1]], [c[i + 1][0], yt, c[i + 1][1]], [c[i][0], yt, c[i][1]]) }
      M.caja(x1 - 7, yt - 0.12, z - 0.3, x1 - 0.3, yt + 0.95, z, 'b'); M.mat('ladrillo', LAD).caja(x1 - 0.3, yt - 0.12, z - 2.2, x1, yt + 0.95, z, 'b')
      M.mat('metal', '#6b6a64'); for (const t of [0.35, 0.6]) M.caja(x0 + 0.4, yt + t, z - 1.5, x0 + 0.46, yt + t + 0.05, z + 2.2); for (let i = 0; i < 4; i++) M.caja(x0 + 0.4, yt - 0.1, z - 1.4 + i * 1.15, x0 + 0.46, yt + 0.65, z - 1.34 + i * 1.15, 'ab')
      M.mat('cal', BLANCO).caja(17.5, yt - 0.1, -16.5, 20, yt + 1.9, -14.2, 'b'); M.caja(17.3, yt + 1.9, -16.7, 20.2, yt + 2.05, -14, '') // casetón
    }
    for (const s of [-1, 1]) { const bx = x0 + 1.5; const bz = z - 2.9; const w = 0.14; const X = [0.14, 0.95]; const q = (dx, dz, t) => [bx - s * X[t] * 0.45 + dx * (t ? 1.6 : 1), t ? yt - 0.5 : y0 - 0.1, bz + s * X[t] + dz * (t ? 1.6 : 1)]; const e = [[-w, -w], [-w, w], [w, w], [w, -w]]; M.mat('cal', BLANCO); for (let i = 0; i < 4; i++) { const a = e[i]; const b = e[(i + 1) % 4]; M.cuad(q(...a, 0), q(...b, 0), q(...b, 1), q(...a, 1)) } } // soporte en V
    M.mat('ladrillo', LAD).caja(x1 - 0.32, y0 - 0.1, z - 3.6, x1, yt - 0.5, z, 'ab') // pantalla lateral de la marquesina
    // explanada de entrada y patio hundido
    const E = [[x0 - 1.6, z - 5.5], [x1 + 0.4, z - 5.5], [x1 + 0.4, -FO], [x0, -FO - 0.02], [x0, z + 3.6], [x0 - 1.6, z + 2]]
    M.mat('losa', '#cfc8ba'); tapa(M, E, y0); M.mat('piedra'); const R0 = [...E].reverse(); for (const i of [0, 1, 5]) { const a = E[i]; const b = E[(i + 1) % 6]; if (i === 5) M.cuad([b[0], -1, b[1]], [a[0], -1, a[1]], [a[0], y0, a[1]], [b[0], y0, b[1]]); else M.cuad([b[0], -1, b[1]], [a[0], -1, a[1]], [a[0], y0, a[1]], [b[0], y0, b[1]]) } void R0
  })
  // andén que une la puerta de la torre con el vestíbulo por encima del patio hundido
  const a = W(A1, 0.4, -FO); const b = W(A1, 3, -FO - 3.6); const c = W(A2, VEST.x0 - 1.6, VEST.z - 1.4); const d = W(A2, VEST.x0 - 1.6, VEST.z + 2); const f = W(A2, VEST.x0, VEST.z + 3.6); const g = W(A2, 3, -FO - 1.6); const h0 = W(A2, 3, -FO)
  M.mat('losa', '#cfc8ba'); tapa(M, [a, b, c, d, g, h0], CALLE); M.mat('piedra'); for (const [p, q] of [[c, b]]) M.cuad([p[0], -1, p[1]], [q[0], -1, q[1]], [q[0], CALLE, q[1]], [p[0], CALLE, p[1]])
  M.mat('cal', '#e9e3d6'); for (const [p, q] of [[g, d], [d, f], [h0, g]]) M.cuad([p[0], 4.2, p[1]], [q[0], 4.2, q[1]], [q[0], CALLE, q[1]], [p[0], CALLE, p[1]])
  M.mat('losa', '#b9ae9a'); tapa(M, [h0, g, d, f, W(A2, VEST.x0, -FO)], 4.25); baranda(M, [[g[0], CALLE, g[1]], [d[0], CALLE, d[1]]])
  // ---------- TORRE ----------
  en((A1 + A2) / 2, () => {
    const t = 11.75; M.mat('ladrillo', LAD).caja(-T - 0.25, -1, -4.5, T + 0.25, t, 0.75, 'b'); if (!L) M.mat('cal', '#d8cfbe').caja(-T - 0.3, t, -4.55, T + 0.3, t + 0.09, 0.8, 'b')
    M.mat('piedra', '#a3917b').caja(-T - 2, -3, 0, T + 0.4, 0.05, 3, 'tb')
    if (!L) { M.mat('cal', '#e4dccb'); for (let j = 0; j < 6; j++) { const x = j % 2 ? 0.85 : 1.25; M.caja(x, 1.4 + j * 1.7, 0.75, x + 0.24, 1.6 + j * 1.7, 0.84, 't') } }
    // cuerpo de escalera por la calle, dos metros y medio sobre el ala larga
    const r = 12.4; M.mat('cal', BLANCO).caja(-4.4, -1, -FO - 0.35, 4.3, r, -4.5, L ? 'b' : 'bt'); M.mat('cal', '#e9e3d6').caja(-4.5, r, -FO - 0.45, 4.4, r + 0.12, -4.4, 'b')
    M.en(0, 0, -FO - 0.35, Math.PI, () => { const p = { x: 1.6, y: CALLE, w: 1.05, h: 2.2 }; M.mat('cal', BLANCO).muro(-4.3, -1, 4.4, r, [p], { prof: 0.2 }); M.en(0, 0, L ? 0 : -0.16, 0, () => vidriera(M, p.x, p.y, p.w, p.h, 2, { color: OSC, zoc: 0.7 })) })
    if (!L) M.en(-4.4, 0, 0, -Math.PI / 2, () => { M.mat('madera', '#8d958f').caja(-7.5, 9.45, 0, -6.6, 11.4, 0.04, 't') })
  })
}
function mesa (M, x, y, z, sombrilla) { // velador con cuatro sillas; a veces, sombrilla
  M.mat('metal', '#e9e6dc').cilindro(x, y + 0.7, z, 0.42, y + 0.74, 0.42, 10, { suelo: true }); M.cilindro(x, y, z, 0.03, y + 0.7, 0.03, 5, { tapa: false }); for (let i = 0; i < 3; i++) silla(M, x + Math.sin(i * 2.1) * 0.8, y, z + Math.cos(i * 2.1) * 0.8, i * 2.1 + Math.PI)
  if (sombrilla) { M.cilindro(x, y + 0.7, z, 0.02, y + 2.5, 0.02, 5, { tapa: false }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const b = a + Math.PI / 4; const p = [x + Math.sin(a) * 1.35, y + 2.05, z + Math.cos(a) * 1.35]; const q = [x + Math.sin(b) * 1.35, y + 2.05, z + Math.cos(b) * 1.35]; M.mat('tela', i % 2 ? '#efe9da' : '#b5533c').tri(p, q, [x, y + 2.55, z]); M.tri(q, p, [x, y + 2.5, z]) } }
}
