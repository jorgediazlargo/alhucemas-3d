// Oficina blanca del puerto, el «barco»: puente de una planta sobre un bajo, terraza redonda a modo de proa con barandilla, ojos de buey,
// casetón con puerta a la azotea de la derecha y tubo de chimenea. Foto 147 (primer término); de ahí salen las medidas, por perspectiva.
import { caras, pared, azotea, farolillo, puerta } from './puerto_nave.mjs'
export const id = 'puerto_oficina'
export const huella = [[-5.3, -6], [6.5, -6], [6.5, 0.6], [-5.3, 0.6]]
export const vistas = [
  { desde: [20, 27, 47], a: [0, 3.6, -2.6], fov: 17, hora: 9.5, foto: 147 },
  { desde: [-11, 1.7, 9], a: [-0.5, 3, -2], fov: 58, hora: 11 },
  { desde: [4, 1.7, 8.5], a: [0.5, 2.6, 0], fov: 60, hora: 16 },
  { desde: [-13, 9, -16], a: [0, 3, -3], fov: 44, hora: 15 }
]
export const luces = [[4.3, 2.5, 0.6, 0.9], [-4.4, 5.4, -2.9, 0.8]]
const CAL = '#faf7f0'; const PIE = '#c9c5bb'; const HIERRO = '#30363a'; const CARP = '#8b9a9c'

const ojoHueco = (cx, cy, r) => ({ x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, ojo: r })
export function ojo (M, h, { color = CAL, marco = CARP, prof = 0.2 } = {}) { // ojo de buey: rellena las esquinas del hueco cuadrado y pone aro y cristal
  const r = h.ojo; const N = M.lod ? 8 : 24
  M.en(h.x + r, h.y + r, 0, 0, () => {
    const c = (i, q, z) => { const a = i / N * Math.PI * 2; return [Math.cos(a) * q, Math.sin(a) * q, z] }
    if (M.lod) { M.mat('vidrio'); for (let i = 1; i < N - 1; i++) M.tri(c(0, r, 0.03), c(i, r, 0.03), c(i + 1, r, 0.03)); return }
    M.mat('cal', color)
    for (let k = 0; k < 4; k++) { const e = [[r, r], [-r, r], [-r, -r], [r, -r]][k]; for (let i = 0; i < N / 4; i++) M.tri([e[0], e[1], 0], c(k * N / 4 + i + 1, r, 0), c(k * N / 4 + i, r, 0), { n: [0, 0, 1] }) }
    for (let i = 0; i < N; i++) { const a = c(i, r, 0); const b = c(i + 1, r, 0); const n = [-(a[0] + b[0]), -(a[1] + b[1]), 0]; M.cuad(a, b, [b[0], b[1], -prof], [a[0], a[1], -prof], { n }) }
    M.mat('vidrio'); for (let i = 0; i < N; i++) M.tri([0, 0, -prof + 0.02], c(i, r, -prof + 0.02), c(i + 1, r, -prof + 0.02))
    M.mat('metal', marco); const g = 0.045; for (let i = 0; i < N; i++) { M.cuad(c(i, r - g, -prof + 0.06), c(i, r, -prof + 0.06), c(i + 1, r, -prof + 0.06), c(i + 1, r - g, -prof + 0.06), { n: [0, 0, 1] }); const n = c(i + 0.5, -1, 0); M.cuad(c(i, r - g, -prof + 0.06), c(i + 1, r - g, -prof + 0.06), c(i + 1, r - g, -prof + 0.02), c(i, r - g, -prof + 0.02), { n }) }
    M.caja(-0.018, -r + g, -prof + 0.02, 0.018, r - g, -prof + 0.055, 'tab')
  })
}

export function construye (M, { P }) {
  const D = 5.8; const F = 2.9; const T = 6.3 // fondo, suelo de las terrazas, cubierta del puente
  const X0 = -5.1; const A = -3.4; const B = 2.8; const X1 = 6.4 // bajo: X0..X1; puente: A..B
  const abre = (H) => H.forEach(h => h.ojo ? ojo(M, h) : h.p ? puerta(M, P, h, h.p) : P.ventana(M, h, { color: CARP, alfeizar: true, hojas: 2, ...h.v }))
  // --- bajo ---
  caras([X0, -D, X1, 0], (c, l) => {
    const H = { f: [ojoHueco(1.3, 1.72, 0.27), { x: 2.6, y: 0.85, w: 1.1, h: 1.12 }, { x: 4.5, y: 0.85, w: 1.15, h: 1.12 }, { x: 8.9, y: 0.02, w: 1, h: 2.1, p: { color: CARP, hojas: 1, paneles: 4 } }],
      d: [{ x: 1.5, y: 0.85, w: 1, h: 1.05 }, { x: 4.75, y: 0.7, w: 0.36, h: 1.95, v: { hojas: 1 } }],
      t: [{ x: 1.2, y: 0.85, w: 1.1, h: 1.12 }, { x: 3.6, y: 0.02, w: 1, h: 2.15, p: { color: CARP, hojas: 1, cristal: true } }, { x: 6, y: 0.85, w: 1.1, h: 1.12 }, ojoHueco(9.6, 1.72, 0.27)],
      i: [ojoHueco(1.2, 1.72, 0.27), { x: 2.3, y: 0.85, w: 1.3, h: 1.12 }, ojoHueco(4.7, 1.72, 0.27)] }[c]
    pared(M, 0, l, F, H, { color: CAL, pie: 0.45, colorPie: PIE, paso: 2.4 }); abre(H)
    if (c === 'f') farolillo(M, 9.4, 2.62, { brazo: 0.45 })
  })(M)
  if (!M.lod) M.mat('hormigon', '#bdb7aa').caja(3.6, -0.6, 0, 5, 0.03, 0.6, 'tb')
  // --- azotea de la derecha, con antepecho ---
  const g = 0.16
  M.mat('azotea', '#a9998a').cuad([B, F, 0], [X1, F, 0], [X1, F, -D], [B, F, -D])
  const pre = (f) => { M.mat('cal', CAL); f() }
  pre(() => { M.caja(B, F, -g, X1, F + 0.9, 0, 'bid'); M.caja(B, F, -D, X1, F + 0.9, -D + g, 'bid'); M.caja(X1 - g, F, -D + g, X1, F + 0.9, -g, 'bft'); M.cuad([X1, F, 0], [X1, F, -g], [X1, F + 0.9, -g], [X1, F + 0.9, 0]); M.cuad([X1, F, -D + g], [X1, F, -D], [X1, F + 0.9, -D], [X1, F + 0.9, -D + g]) })
  // --- puente ---
  caras([A, -D, B, 0], (c, l) => {
    const y = -F; const H = { f: [{ x: 0.63, y: 3.62, w: 0.82, h: 1.43 }, ojoHueco(3.35, 4.55, 0.28), ojoHueco(5.05, 4.55, 0.28)], d: [ojoHueco(0.8, 4.7, 0.26)],
      t: [{ x: 1.1, y: 3.75, w: 1.4, h: 1.25, v: { hojas: 3 } }, ojoHueco(4.1, 4.55, 0.28), ojoHueco(5.3, 4.55, 0.28)],
      i: [{ x: 0.55, y: 3.75, w: 1.2, h: 1.25 }, { x: 2.45, y: F + 0.02, w: 0.9, h: 2.1, p: { color: CARP, hojas: 1, cristal: true } }, { x: 4.05, y: 3.75, w: 1.2, h: 1.25 }] }[c]
    M.mat('cal', CAL).muro(0, F, l, T, H, { paso: 2.2 }); abre(H)
    if (c === 'i') farolillo(M, 2.9, 5.62, { brazo: 0.4 })
  })(M)
  // cubierta: losas de cemento con juntas repasadas de alquitrán y cable suelto por el borde
  M.mat('cal', '#ece7dc').caja(A - 0.05, T, -D - 0.05, B + 0.05, T + 0.1, 0.05, 'ba'); M.mat('hormigon', '#c3bcae')
  if (M.lod) M.cuad([A - 0.05, T + 0.1, 0.05], [B + 0.05, T + 0.1, 0.05], [B + 0.05, T + 0.1, -D - 0.05], [A - 0.05, T + 0.1, -D - 0.05])
  else {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = k => A - 0.05 + (B - A + 0.1) * k / 4; const z = k => 0.05 - (D + 0.1) * k / 4; const t = 0.93 + ((i * 7 + j * 5) % 4) * 0.035; M.mat('hormigon', [0.8 * t, 0.775 * t, 0.72 * t]).cuad([x(i), T + 0.1, z(j)], [x(i + 1), T + 0.1, z(j)], [x(i + 1), T + 0.1, z(j + 1)], [x(i), T + 0.1, z(j + 1)]) }
    M.mat('liso', '#3b3835'); const q = (a, b, w = 0.045) => { const d = [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(...d); const n = [-d[1] / l * w / 2, d[0] / l * w / 2]; const y = T + 0.12; M.cuad([a[0] + n[0], y, a[1] + n[1]], [b[0] + n[0], y, b[1] + n[1]], [b[0] - n[0], y, b[1] - n[1]], [a[0] - n[0], y, a[1] - n[1]], { n: [0, 1, 0] }) }
    const z = k => 0.05 - (D + 0.1) * k / 4; const x = k => A - 0.05 + (B - A + 0.1) * k / 4; for (const [a, b] of [[[x(0), z(1)], [x(2.6), z(1.04)]], [[x(0.4), z(2)], [x(4), z(1.97)]], [[x(0), z(3)], [x(3), z(3.05)]], [[x(1), z(0.2)], [x(1.02), z(3.1)]], [[x(2), z(0.9)], [x(1.97), z(4)]], [[x(3), z(0)], [x(3.03), z(2.6)]]]) q(a, b)
    M.mat('metal', '#26282a'); M.tubo([[A + 0.05, T + 0.14, -0.1], [A + 0.12, T + 0.16, -1.4], [A + 0.5, T + 0.3, -2.6], [A + 0.35, T + 0.15, -4], [A + 0.9, T + 0.14, -5.6]], 0.018, 4); M.tubo([[B - 0.05, T + 0.14, -0.1], [B - 0.1, T + 0.15, -2.4], [B - 0.02, T + 0.19, -4], [B - 0.1, T + 0.14, -5.7]], 0.02, 4)
  }
  M.en(-0.1, T + 0.1, -4.7, 0, () => { // tubo de chimenea de chapa
    M.mat('hormigon', '#8f887a').cilindro(0, 0, 0, 0.33, 1.05, 0.33, 14, { tapa: false }); M.mat('liso', '#1e1c1a').poligono(Array.from({ length: 12 }, (_, i) => [Math.sin(i / 6 * Math.PI) * 0.33, Math.cos(i / 6 * Math.PI) * 0.33]), M.lod ? 1.05 : 0.9)
    if (!M.lod) { M.mat('hormigon', '#7b7568').torno([[0.33, 0.98], [0.36, 0.99], [0.36, 1.05], [0.3, 1.05], [0.3, 0.9]], 14); M.torno([[0.42, 0], [0.34, 0.1]], 14); M.mat('metal', '#5b5a54').tubo([[0.42, 0, 0], [0.42, 1.15, 0]], 0.02, 5) }
  })
  // --- casetón de la escalera ---
  const K = [B, -4.05, B + 1.05, -1.6]
  caras(K, (c, l) => { if (c === 'i') return; const H = c === 'd' ? [{ x: 0.95, y: F + 0.02, w: 0.8, h: 1.95 }] : []; M.mat('cal', CAL).muro(0, F, l, F + 2.25, H, { paso: 1.3 }); H.forEach(h => puerta(M, P, h, { color: '#33434c', hojas: 1, paneles: 3 })) })(M)
  M.mat('hormigon', '#b9b2a5').caja(B, F + 2.25, K[1] - 0.05, K[2] + 0.05, F + 2.33, K[3] + 0.05, 'i')
  if (!M.lod) { M.mat('metal', '#cfccc2').tubo([[B + 0.12, F + 2.2, -1.5], [B + 0.12, T + 1.6, -1.5]], 0.045, 7); M.esfera(B + 0.12, T + 1.6, -1.5, 0.05, 6) }
  // --- terraza de proa: media elipse a la izquierda que dobla por delante hasta el cajón de obra ---
  const zc = -D / 2; const rz = D / 2 + 0.55; const rx = 3; const n = M.lod ? 7 : 28; const E = (t, k = 0) => [A - Math.sin(t) * (rx - k), zc + Math.cos(t) * (rz - k)] // t: 0 delante, π detrás
  const arco = k => Array.from({ length: n + 1 }, (_, i) => E(Math.PI * i / n, k)); const losa = [[A + 1.8, 0], [A + 1.8, 0.55], ...arco(0), [A, -D]]
  M.mat('cal', CAL); for (let i = 0; i < losa.length - 1; i++) { const [a, b] = [losa[i], losa[i + 1]]; M.cuad([b[0], F - 0.16, b[1]], [a[0], F - 0.16, a[1]], [a[0], F + 0.05, a[1]], [b[0], F + 0.05, b[1]]) }
  M.mat('cal', '#e3ded3').poligono(losa, F - 0.16, true)
  M.mat('cal', '#ece7dc'); const u = arco(0); const v = arco(0.12); for (let i = 0; i < n; i++) M.cuad([u[i][0], F + 0.05, u[i][1]], [v[i][0], F + 0.05, v[i][1]], [v[i + 1][0], F + 0.05, v[i + 1][1]], [u[i + 1][0], F + 0.05, u[i + 1][1]], { n: [0, 1, 0] })
  M.mat('azotea', '#9c8b7d').poligono([...v, [A, -D], [A, 0]], F + 0.03)
  M.mat('cal', CAL); M.caja(A - 0.15, F - 0.5, 0, A + 1.8, F + 0.76, 0.62, 't') // cajón de obra bajo la ventana
  if (!M.lod) {
    M.mat('metal', HIERRO); const R = 0.16; const m = 24; const L = (k, y) => Array.from({ length: m + 1 }, (_, i) => { const p = E(0.12 + (Math.PI - 0.12) * i / m, k); return [p[0], y, p[1]] })
    for (const [y, r] of [[F + 1, 0.024], [F + 0.7, 0.014], [F + 0.4, 0.014]]) M.tubo(L(R, y), r, 5)
    for (let i = 0; i <= 8; i++) { const p = E(0.12 + (Math.PI - 0.12) * i / 8, R); M.tubo([[p[0], F + 0.03, p[1]], [p[0], F + 1, p[1]]], 0.02, 5) }
    const f = E(1.05, R); M.tubo([[f[0], F + 0.03, f[1]], [f[0], F + 3.1, f[1]]], 0.022, 6); M.esfera(f[0], F + 3.12, f[1], 0.04, 6)
    M.mat('tela', '#a8322c'); const w = (k, y) => [f[0] + 0.03 + k * 0.2, y, f[1] + 0.05 * Math.sin(k * 9)]; for (let i = 0; i < 4; i++) { const a = i / 4; const b = (i + 1) / 4; const p = [w(a, F + 2.15 + a * 0.1), w(b, F + 2.15 + b * 0.1), w(b, F + 2.95 - b * 0.45), w(a, F + 2.95 - a * 0.45)]; M.cuad(...p); M.cuad(p[1], p[0], p[3], p[2]) } // bandera recogida
  }
}
