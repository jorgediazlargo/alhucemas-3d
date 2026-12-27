// Café Bar Oriente, Plaza del Rif: casa estrecha con ventanas en tríos, frontón con mascarón en el pretil y gran toldo a rayas (fotos 145, 191, 52, 189).
import { moldea, zocalo, losa } from './oriente.mjs'
export const id = 'bar_oriente'
export const ROTULO = 'NUEVO ORIENTE' // así en la 145, de 1963; en la 52, de los años 40, «CAFÉ BAR ORIENTE»
const L = 4.5; const F = 11
export const huella = [[-L, -F], [L, -F], [L, 0], [-L, 0]]
export const vistas = [
  { desde: [-14, 6.2, 27], a: [0, 4.7, 0], fov: 24, hora: 15.2, foto: 145 },
  { desde: [-6.5, 1.65, 11], a: [0.3, 4.2, 0], fov: 60, hora: 12, foto: 52 },
  { desde: [6.5, 1.65, 5], a: [-0.5, 1.3, 1], fov: 60, hora: 11 },
  { desde: [-13, 15, -20], a: [0, 5, -5], fov: 42, hora: 10 }
]
export const luces = [[-2.2, 2.75, 1.1, 1.5], [1.4, 2.75, 1.1, 1.5]]
const CAL = '#f1ead9'; const OCRE = '#e6dcc6'; const BLANCO = '#f8f4e9'
const Y = { cornisa: 8.05, friso: 7.35, dintel: 7.05, alf: 5.4, repisa: 4.37 }
const VX = [[-3.27, 1.24], [-1.1, 1.72], [1.55, 1.47]] // las tres ventanas, desiguales como en la foto
const PX = [[-3.45, -1.92], [-1.28, 0.72], [1.36, 3.1]] // entrepaños rehundidos que las contienen

export function construye (M, { P }) {
  const lej = M.lod
  // ---- fachada ----
  const g = [{ x: -3.27, y: 1.05, w: 1.3, h: 2.35 }, { x: -1.15, y: 0, w: 1.85, h: 3.4 }, { x: 1.45, y: 0, w: 1.6, h: 3.4 }]
  M.mat('cal', CAL).muro(-L, -1, L, Y.repisa, g); zocalo(M, -L, L, 1.02, g.filter(o => !o.y), { color: '#8a8276', remate: '#efe8d8' })
  P.ventana(M, g[0], { color: '#5d4a35', hojas: 2, prof: 0.2 }); P.puerta(M, g[1], { cristal: true, color: '#5d4a35', montante: 0.8, hojas: 3 }); P.puerta(M, g[2], { cristal: true, color: '#5d4a35', montante: 0.8 })
  const pano = PX.map(([a, b]) => ({ x: a, y: Y.repisa + 0.1, w: b - a, h: Y.friso - 0.12 - Y.repisa - 0.1 })); const H = 0.14
  if (lej) M.mat('cal', CAL).cuad([-L, Y.repisa, 0], [L, Y.repisa, 0], [L, Y.cornisa, 0], [-L, Y.cornisa, 0])
  else M.mat('cal', CAL).muro(-L, Y.repisa, L, Y.friso, pano, { prof: H })
  M.en(0, 0, lej ? 0 : -H, 0, () => VX.forEach(([x, w], i) => {
    const o = { x, y: Y.alf, w, h: Y.dintel - Y.alf }; const q = pano[i]
    if (!lej) M.mat('cal', CAL).muro(q.x, Y.alf - 0.02, q.x + q.w, q.y + q.h, [o])
    M.mat('revoco', OCRE).cuad([q.x, q.y, 0.02], [q.x + q.w, q.y, 0.02], [q.x + q.w, Y.alf - 0.02, 0.02], [q.x, Y.alf - 0.02, 0.02])
    P.ventana(M, o, { color: '#4d5a4d', hojas: i === 1 ? 3 : 2, prof: 0.18, alfeizar: false })
    if (lej) return
    M.mat('cal', BLANCO).caja(q.x, Y.alf - 0.07, 0, q.x + q.w, Y.alf, 0.1, 'tid')
    ramo(M, q.x + q.w * (i ? 0.62 : 0.55), q.y + 0.1, i ? 0.8 : 1.15)
  }))
  // friso, repisa y cornisa
  const fr = 0.03; M.mat('revoco', OCRE).cuad([-L, Y.friso, fr], [L, Y.friso, fr], [L, Y.cornisa, fr], [-L, Y.cornisa, fr])
  if (!lej) { M.mat('cal', CAL).cuad([-L, Y.friso, 0], [L, Y.friso, 0], [L, Y.friso, fr], [-L, Y.friso, fr], { n: [0, -1, 0] }); M.mat('revoco', '#cdbf9f'); M.caja(-L, Y.friso - 0.02, 0, L, Y.friso + 0.03, 0.05, 't') }
  M.mat('cal', BLANCO); moldea(M, lej ? [[0, Y.cornisa - 0.05], [0.2, Y.cornisa], [0.2, Y.cornisa + 0.08], [-0.25, Y.cornisa + 0.08]] : [[0, Y.cornisa - 0.1], [0.06, Y.cornisa - 0.08], [0.1, Y.cornisa - 0.02], [0.22, Y.cornisa], [0.22, Y.cornisa + 0.08], [-0.25, Y.cornisa + 0.1]], [[-L, -F], [-L, 0], [L, 0]].slice(1))
  M.caja(-3.6, Y.repisa - 0.05, 0, 3.25, Y.repisa + 0.06, 0.17, 't')
  // ---- pretil con frontón (145) ----
  const b = Y.cornisa + 0.05; const e = [-0.27, -0.02] // grueso
  const arco = []; const n = lej ? 5 : 14; for (let i = 0; i <= n; i++) { const t = i / n; arco.push([1.75 - 3.8 * t, 9.72 + 0.27 * Math.sin(Math.PI * t)]) }
  const silueta = [[-3.5, b], [3.35, b], [3.35, 9.17], [2.05, 9.17], [2.05, 9.42], [1.75, 9.42], ...arco, [-2.05, 9.42], [-2.35, 9.42], [-2.35, 9.17], [-3.5, 9.17]]
  M.mat('cal', CAL).perfil(silueta, ...e)
  M.caja(-L, b, -0.42, -3.5, 9.5, 0.06, 'b'); M.caja(3.35, b, -0.42, L, 9.5, 0.06, 'b')
  if (!lej) {
    const banda = silueta.slice(2); M.mat('cal', BLANCO); for (let i = 0; i < banda.length - 1; i++) { const [a, c] = [banda[i], banda[i + 1]]; const l = Math.hypot(c[0] - a[0], c[1] - a[1]); const x = [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; const k = [x[1], -x[0]]; const f = (p, s, z) => [p[0] + k[0] * s, p[1] + k[1] * s, z]; const [o, d] = [0.06, -0.12]; const [z0, z1] = [-0.3, 0.07]
      const A = [a[0] - x[0] * 0.02, a[1] - x[1] * 0.02]; const C = [c[0] + x[0] * 0.02, c[1] + x[1] * 0.02]
      M.cuad(f(C, d, z1), f(A, d, z1), f(A, o, z1), f(C, o, z1), { n: [0, 0, 1] }); M.cuad(f(C, o, z1), f(A, o, z1), f(A, o, z0), f(C, o, z0)); M.cuad(f(A, d, z1), f(C, d, z1), f(C, d, -0.02), f(A, d, -0.02)); M.cuad(f(A, d, z0), f(C, d, z0), f(C, o, z0), f(A, o, z0), { n: [0, 0, -1] }) }
    for (const x of [-4, 3.92]) { M.mat('cal', BLANCO).caja(x - 0.6, 9.46, -0.46, x + 0.6, 9.56, 0.12, ''); mensula(M, x, 9.42) }
    mascaron(M, -0.15, 9.02); for (const x of [-2.95, 2.62]) borla(M, x, 9)
  }
  // ---- rótulo ----
  M.mat('madera', '#59625c').caja(-3.55, 3.86, 0, 3.2, 4.27, 0.09, 't')
  M.rotulo(ROTULO, -0.95, 4.065, 4.9, 0.36, 0.112, { letra: 'deco', fondo: '#6f7a72', tinta: '#f3ecd8', cuerpo: 0.86, sombra: '#2a302d' }); M.rotulo('مقهى الشرق', 2.33, 4.065, 1.55, 0.36, 0.112, { letra: 'naskh', fondo: '#6f7a72', tinta: '#f3ecd8', cuerpo: 0.8 })
  toldoRayas(M, -4.1, 3.55, 3.78, 2.7, 1.28)
  if (!lej) { // manivela del toldo y farolito
    M.mat('metal', '#3b3d3a').tubo([[3.85, 3.7, 0.1], [3.85, 1.6, 0.16], [3.75, 1.5, 0.2], [3.85, 1.38, 0.2]], 0.012, 4); M.caja(3.5, 3.68, 0, 3.95, 3.76, 0.12, 't')
    for (const [x] of luces.slice(0, 2)) { M.mat('metal', '#e8e4d6').torno([[0.17, 2.98], [0.05, 3.06], [0.012, 3.3], [0.012, 3.6]], 8); M.en(x, 0, 1.1, 0, () => { M.mat('metal', '#e8e4d6').torno([[0.17, 2.82], [0.05, 2.9], [0.01, 3.2]], 8); M.mat('liso', '#fff8e4').esfera(0, 2.8, 0, 0.06, 6) }) }
  }
  // ---- costados, trasera y azotea ----
  const vl = [{ x: -8.8, y: 5.3, w: 1, h: 1.5 }, { x: -5.9, y: 5.3, w: 1, h: 1.5 }, { x: -3, y: 5.3, w: 1, h: 1.5 }, { x: -8.8, y: 1.6, w: 1, h: 1.3 }, { x: -4.4, y: 0, w: 1.1, h: 2.5 }]
  M.en(-L, 0, 0, -Math.PI / 2, () => { M.mat('cal', '#efe8d9').muro(-F, -1, 0, Y.cornisa + 0.05, vl); zocalo(M, -F, 0, 1.02, [vl[4]], { color: '#8a8276', remate: '#efe8d8' }); vl.slice(0, 4).forEach((o, i) => P.ventana(M, o, { tipo: 'postigo', postigo: '#5f7a66', abre: i === 1 ? 1 : 0, reja: i === 3 })); P.puerta(M, vl[4], { color: '#4f6a58' }) })
  M.en(L, 0, 0, Math.PI / 2, () => M.mat('cal', '#ebe4d5').muro(0, -1, F, Y.cornisa + 0.05))
  const vt = [{ x: -2.8, y: 5.3, w: 0.9, h: 1.3 }, { x: 1.6, y: 5.3, w: 0.9, h: 1.3 }]
  M.en(0, 0, -F, Math.PI, () => { M.mat('cal', '#ebe4d5').muro(-L, -1, L, Y.cornisa + 0.05, vt); for (const o of vt) P.ventana(M, o, { color: '#7b8b83' }) })
  losa(M.mat('azotea'), [[-L, -F], [L, -F], [L, 0], [-L, 0]], b)
  M.mat('cal', CAL); const pr = 9.05; M.caja(-L, b, -F, -L + 0.22, pr, -0.42, 'bf'); M.caja(-L + 0.22, b, -F, 1.2, pr, -F + 0.22, 'bi')
  // cuarto de la azotea, con teja, y emparrado de cañas (145 y 52)
  const cu = [{ x: 0.55, y: 8.95, w: 0.85, h: 0.8 }, { x: 2.7, y: 8.1, w: 0.8, h: 1.95 }]
  M.en(0, 0, -3.2, 0, () => { M.mat('cal', '#ece4d3').muro(0, b, L, 10.3, cu); P.ventana(M, cu[0], { color: '#6b5a44', hojas: 1 }); P.puerta(M, cu[1], { color: '#5f7a66', hojas: 1, escalon: false }) })
  const zb = -F; const yb = 11.3; M.mat('cal', '#ece4d3'); M.en(0, 0, 0, 0, () => { M.cuad([0, b, zb], [0, b, -3.2], [0, 10.3, -3.2], [0, yb, zb]); M.cuad([L, b, -3.2], [L, b, zb], [L, yb, zb], [L, 10.3, -3.2]); M.cuad([L, b, zb], [0, b, zb], [0, yb, zb], [L, yb, zb]) })
  const K = Math.hypot(8.1, 1); M.mat('teja').cuad([-0.15, 10.24, -2.85], [L + 0.05, 10.24, -2.85], [L + 0.05, yb + 0.1, zb - 0.1], [-0.15, yb + 0.1, zb - 0.1], { uv: [[0, 0], [L, 0], [L, K], [0, K]] }); M.mat('madera', '#6d5a44').cuad([L + 0.05, 10.2, -2.85], [-0.15, 10.2, -2.85], [-0.15, 10.3, -3.2], [L + 0.05, 10.3, -3.2]); if (!lej) M.mat('teja', '#8f543e').cuad([-0.15, 10.18, -2.85], [L + 0.05, 10.18, -2.85], [L + 0.05, 10.24, -2.85], [-0.15, 10.24, -2.85])
  if (!lej) {
    M.mat('madera', '#5a4a38'); for (const x of [-4.1, -0.3]) for (const z of [-1.2, -4.4]) M.caja(x - 0.05, b, z - 0.05, x + 0.05, 10.3, z + 0.05, 'ab'); for (const z of [-1.2, -4.4]) M.caja(-4.4, 10.3, z - 0.05, 0, 10.42, z + 0.05)
    for (let i = 0; i < 22; i++) { const x = -4.35 + i * 0.2; M.mat('madera', i % 3 ? '#a08a62' : '#86714e').caja(x, 10.42, -4.75 + (i * 7 % 5) * 0.07, x + 0.13, 10.46, -0.85 - (i * 3 % 4) * 0.08) }
    M.mat('metal', '#4a4741').cilindro(-0.6, b, -7.2, 0.03, 12, 0.02, 5)
  }
  // ---- terraza (145) ----
  if (lej) return
  const t = [[-3.7, 1.35, 0.1], [-3.1, 3.05, 0.5], [-0.6, 3.2, 0.2], [1.55, 2.2, -0.3], [3.3, 1.25, 0.15], [3.2, 3.1, 0.6]]
  for (const [x, z, a] of t) { mesa(M, x, z, a); const s = (x < -3.5) ? [0, 1.5, 3.14] : [a, a + 1.65, a + 3.25]; for (const q of s) M.en(x + Math.sin(q) * 0.62, 0, z + Math.cos(q) * 0.62, q + Math.PI, () => silla(M)) }
}

function toldoRayas (M, x0, x1, y, vuelo, caida) { // lona a listas con faldón de ondas
  const n = M.lod ? 13 : 38; const w = (x1 - x0) / n; const s = 0.35 // la lona se abre un poco hacia fuera
  const X = i => x0 + w * i; const E = i => X(i) - 0.0 + (i / n - 0.5) * s
  for (let i = 0; i < n; i++) {
    M.mat('tela', i % 2 ? '#7d8f8b' : '#efe8d4'); const a = [E(i), y - caida, vuelo]; const b = [E(i + 1), y - caida, vuelo]; const m = z => [[X(i) * (1 - z) + E(i) * z, y - caida * z - Math.sin(z * Math.PI) * 0.06, 0.1 + (vuelo - 0.1) * z], [X(i + 1) * (1 - z) + E(i + 1) * z, y - caida * z - Math.sin(z * Math.PI) * 0.06, 0.1 + (vuelo - 0.1) * z]]
    const c = M.lod ? [m(1), m(0)] : [m(1), m(0.5), m(0)]; for (let j = 0; j < c.length - 1; j++) { const q = [c[j][0], c[j][1], c[j + 1][1], c[j + 1][0]]; M.cuad(...q); M.cuad(q[1], q[0], q[3], q[2]) }
    const f = 0.3; const p = [[a[0], a[1] - f * 0.72, vuelo + 0.02], [b[0], b[1] - f * 0.72, vuelo + 0.02]]; M.cuad(p[0], p[1], b, a); M.cuad(p[1], p[0], a, b)
    if (!M.lod) { const k = [(a[0] + b[0]) / 2, a[1] - f, vuelo + 0.02]; M.tri(p[0], k, p[1], { n: [0, 0, 1] }); M.tri(p[0], p[1], k, { n: [0, 0, -1] }) }
  }
  if (M.lod) return
  M.mat('metal', '#6d6a62').tubo([[E(0), y - caida, vuelo - 0.03], [E(n), y - caida, vuelo - 0.03]], 0.022, 5); M.tubo([[x0, y + 0.02, 0.1], [x1, y + 0.02, 0.1]], 0.045, 6)
  for (const x of [x0 + 0.05, x1 - 0.05]) M.tubo([[x, y - 1.25, 0.05], [x < 0 ? E(0) + 0.04 : E(n) - 0.04, y - caida, vuelo - 0.04]], 0.016, 5)
}
const bulto = (M, x, y, z, r, s = [1, 1, 0.55]) => M.esfera(x, y, z, r, 6, s)
function ramo (M, x, y, e) { // ramo de estuco bajo cada ventana: hojas en abanico y tres flores
  M.mat('cal', '#ded3bb'); for (let i = 0; i < 9; i++) { const a = -1.25 + i * 0.3125; const l = (0.42 - Math.abs(a) * 0.08) * e; const c = Math.sin(a); const q = Math.cos(a); const p = (t, s, z) => [x + c * l * t + q * s * e, y + 0.03 + q * l * t - c * s * e, z]; M.tri(p(0, 0, 0.025), p(0.6, 0.055, 0.03), p(0.6, 0, 0.075)); M.tri(p(0, 0, 0.025), p(0.6, 0, 0.075), p(0.6, -0.055, 0.03)); M.tri(p(0.6, 0.055, 0.03), p(1, 0, 0.03), p(0.6, 0, 0.075)); M.tri(p(0.6, 0, 0.075), p(1, 0, 0.03), p(0.6, -0.055, 0.03)) }
  M.mat('cal', '#ece3cf'); for (const [a, c, r] of [[0, 0.2, 0.085], [0.17, 0.1, 0.07], [-0.16, 0.12, 0.07], [0.02, 0.52, 0.06], [0.2, 0.42, 0.05]]) bulto(M, x + a * e, y + c * e, 0.05, r * e)
}
function borla (M, x, y) { M.mat('cal', BLANCO); bulto(M, x, y, 0.0, 0.1); for (let i = 1; i < 5; i++) bulto(M, x + (i % 2 ? 0.02 : -0.02), y - i * 0.13, 0, 0.085 - i * 0.012); M.caja(x - 0.03, y - 0.7, -0.02, x + 0.03, y, 0.015, 't') }
function mensula (M, x, y) { // cartela con dos volutas y acanaladuras
  M.mat('cal', '#e6dcc7').perfil([[x - 0.26, y], [x - 0.22, y - 0.26], [x - 0.09, y - 0.56], [x + 0.09, y - 0.56], [x + 0.22, y - 0.26], [x + 0.26, y]], 0.05, 0.12)
  M.mat('cal', BLANCO); for (const s of [-1, 1]) { const p = []; for (let i = 0; i <= 9; i++) { const a = i / 9 * 8.2; const r = 0.12 * (1 - i / 11); p.push([x + s * (0.14 - Math.cos(a) * r), y - 0.15 + Math.sin(a) * r, 0.14]) } M.tubo(p, 0.026, 4) }
  for (const s of [-0.07, 0, 0.07]) M.caja(x + s - 0.018, y - 0.52, 0.12, x + s + 0.018, y - 0.3, 0.155, 't')
}
function mascaron (M, x, y) { // cabeza de león entre roleos y guirnaldas
  M.mat('cal', '#e2d9c5'); M.perfil([[x - 0.36, y + 0.42], [x - 0.42, y + 0.1], [x - 0.3, y - 0.32], [x, y - 0.62], [x + 0.3, y - 0.32], [x + 0.42, y + 0.1], [x + 0.36, y + 0.42], [x, y + 0.56]], -0.02, 0.06)
  M.mat('cal', BLANCO); M.esfera(x, y + 0.08, 0.07, 0.25, 10, [1, 1.12, 0.7]); M.esfera(x, y - 0.05, 0.2, 0.115, 8, [1.1, 0.8, 0.9]); M.esfera(x, y + 0.08, 0.23, 0.05, 6, [0.8, 1.8, 0.8]); for (const s of [-1, 1]) { M.esfera(x + s * 0.1, y + 0.2, 0.2, 0.06, 6, [1.3, 0.6, 0.7]); bulto(M, x + s * 0.24, y + 0.3, 0.09, 0.09) }
  M.mat('cal', '#6b6250'); for (const s of [-1, 1]) M.esfera(x + s * 0.1, y + 0.13, 0.225, 0.028, 5); M.caja(x - 0.09, y - 0.14, 0.2, x + 0.09, y - 0.115, 0.292, 't')
  M.mat('cal', BLANCO); for (let i = 0; i < 11; i++) { const a = -0.55 + i / 10 * 4.24; bulto(M, x + Math.cos(a) * 0.34, y + 0.08 + Math.sin(a) * 0.38, 0.06, 0.13, [1, 1, 0.7]) } // melena
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) bulto(M, x + s * (0.5 + i * 0.035 - (i > 3 ? (i - 3) * 0.05 : 0)), y + 0.3 - i * 0.12, 0.02, 0.105 - i * 0.008); M.tubo([[x + s * 0.3, y + 0.5, 0.03], [x + s * 0.48, y + 0.54, 0.04], [x + s * 0.62, y + 0.44, 0.03]], 0.045, 5) }
  for (let i = 0; i < 4; i++) bulto(M, x + (i % 2 ? 0.05 : -0.05), y - 0.45 - i * 0.09, 0.05, 0.085 - i * 0.012)
}
function mesa (M, x, z, a) { M.en(x, 0, z, a, () => { M.mat('liso', '#e9e6dc').caja(-0.33, 0.72, -0.33, 0.33, 0.75, 0.33); M.mat('madera', '#6a5138').caja(-0.29, 0.65, -0.29, 0.29, 0.72, 0.29, 'ab'); for (const s of [-1, 1]) for (const t of [-1, 1]) M.caja(s * 0.27 - 0.02, 0, t * 0.27 - 0.02, s * 0.27 + 0.02, 0.65, t * 0.27 + 0.02, 'ab') }) }
function silla (M) { // de tijera, asiento y respaldo de tablillas; mira a +z
  M.mat('madera', '#7c6244'); for (let i = 0; i < 4; i++) M.caja(-0.19, 0.44, -0.17 + i * 0.095, 0.19, 0.46, -0.095 + i * 0.095, 't'); for (const y of [0.64, 0.76]) M.caja(-0.18, y, -0.235, 0.18, y + 0.07, -0.215)
  M.mat('metal', '#3a3f3b'); for (const s of [-0.195, 0.195]) { M.tubo([[s, 0, 0.2], [s, 0.44, -0.12], [s, 0.86, -0.24]], 0.011, 4); M.tubo([[s, 0, -0.22], [s, 0.44, 0.17]], 0.011, 4) }
}
