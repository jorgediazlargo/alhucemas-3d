// Residencia Militar: tapia con pilastras, escalinata y mesas en la acera alta; detrás, edificio largo con galería de arcos. Fotos 124 y 175.
// z=0 es el murete que da a la acera. La calle sube hacia −x un 5 %: aquí va en llano (los muros bajan hasta y=−2,5 para absorberlo).
import { pon } from '../bob.mjs'
import { alero } from './junta.mjs'
export const id = 'residencia_militar'
export const huella = [[-30, -21], [26, -21], [26, 0], [-30, 0]]
export const vistas = [
  { desde: [31, 1.75, 8.6], a: [17.4, 2.6, 1.2], fov: 42, hora: 16, foto: 124 },
  { desde: [6, 1.7, 13], a: [6, 3.6, -6], fov: 60, hora: 11 },
  { desde: [32, 13, 18], a: [2, 2, -10], fov: 50, hora: 17 },
  { desde: [-26, 12, -38], a: [0, 3, -12], fov: 50, hora: 8 },
  { desde: [19.5, 1.75, 4.4], a: [13.2, 2.1, -3], fov: 50, hora: 11, foto: 124 }
]
export const luces = [[-25, 4.6, -10.4, 7], [-12, 4.6, -10.4, 7], [2, 4.6, -10.4, 7], [15.6, 3.6, -3.4, 7]]
export const arboles = [['palmera', 20.6, -7.2, 0.62], ['palmera', 23.6, -9, 0.5], ['palmera', 17.2, -7.3, 0.4], ['eucalipto', -26, 1.6, 1], ['eucalipto', -19, 1.8, 0.85], ['pino', 25, -20, 0.9], ['adelfa', 12.5, -6.2, 0.9], ['adelfa', 8, -5.8, 0.8], ['adelfa', 3.5, -6, 0.9], ['adelfa', -2, -5.8, 0.8], ['adelfa', -8, -6, 0.9], ['adelfa', -14, -5.9, 0.8], ['adelfa', -20, -6, 0.9]]
const BL = '#f8f6ef'; const PL = 0.62; const JA = 1.95; const ZT = -3.1 // acera alta, jardín y línea de la tapia
const E = { x0: -30, x1: 11.4, z1: -9, z0: -20.5, y1: 5.4, al: 8.55 } // edificio: extremos, fachada, suelo de la planta alta y alero

function pilastra (M, x, z, y0, y1, a = 0.25, pico = 0.32) { // pilar con capirote de pirámide
  M.mat('cal', BL).caja(x - a, y0, z - a, x + a, y1, z + a, 'ab'); const b = a + (a > 0.2 ? 0.085 : 0.05); M.caja(x - b, y1, z - b, x + b, y1 + 0.08, z + b, 'a')
  const p = [[x - b, y1 + 0.08, z + b], [x + b, y1 + 0.08, z + b], [x + b, y1 + 0.08, z - b], [x - b, y1 + 0.08, z - b]]; for (let i = 0; i < 4; i++) M.tri(p[i], p[(i + 1) % 4], [x, y1 + 0.08 + pico, z])
}
function rombos (M, x0, x1, y0, y1, z) { // celosía de rombos de obra
  if (M.lod) { M.mat('cal', '#d9d4c6'); M.cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); M.cuad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]); return }
  M.mat('cal', BL); M.caja(x0, y1 - 0.08, z - 0.09, x1, y1 + 0.04, z + 0.09, 'id'); const h = y1 - 0.08 - y0; const n = Math.max(1, Math.round((x1 - x0) / h)); const p = (x1 - x0) / n; const g = 0.045; const t = 0.05
  for (let i = 0; i < n; i++) for (const s of [0, 1]) for (const k of [0, 0.5]) { // dos trazos por sentido: rombo entero y medios
    const a = x0 + p * i; const L = k ? [[[0, 0.5], [0.5, 1]], [[0.5, 0], [1, 0.5]]] : [[[0, 0.5], [0.5, 0]], [[0.5, 1], [1, 0.5]]]; const [[u0, v0], [u1, v1]] = L[s]; const A = [a + u0 * p, y0 + v0 * h]; const B = [a + u1 * p, y0 + v1 * h]
    M.cuad([A[0], A[1] - g, z + t], [B[0], B[1] - g, z + t], [B[0], B[1] + g, z + t], [A[0], A[1] + g, z + t]); M.cuad([B[0], B[1] - g, z - t], [A[0], A[1] - g, z - t], [A[0], A[1] + g, z - t], [B[0], B[1] + g, z - t]); M.cuad([A[0], A[1] + g, z + t], [B[0], B[1] + g, z + t], [B[0], B[1] + g, z - t], [A[0], A[1] + g, z - t])
  }
}
function lanzas (M, x0, x1, y, z, azar) { // verja rústica: palos finos y desiguales con un travesaño arriba, algo torcido
  if (M.lod) return; M.mat('metal', '#4a4138'); const n = Math.round((x1 - x0) / 0.125); for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n + (azar() - 0.5) * 0.05; const d = (azar() - 0.5) * 0.09; const h = y + 1.0 + azar() * 0.42; const g = 0.008 + azar() * 0.005; const q = [[x - g, y, z + g], [x + g, y, z + g], [x + g + d, h, z + g], [x - g + d, h, z + g]]; M.cuad(...q); M.cuad(...[q[1], q[0], q[3], q[2]].map(p => [p[0], p[1], z - g])); M.cuad([x + g, y, z + g], [x + g, y, z - g], [x + g + d, h, z - g], [x + g + d, h, z + g]); M.cuad([x - g, y, z - g], [x - g, y, z + g], [x - g + d, h, z + g], [x - g + d, h, z - g]) }
  M.tubo([[x0 - 0.05, y + 0.84, z + 0.03], [x1 + 0.05, y + 0.92 + azar() * 0.08, z + 0.03]], 0.024, 5); M.tubo([[x0 - 0.05, y + 0.3, z + 0.03], [x1 + 0.05, y + 0.27, z + 0.03]], 0.016, 4)
}
const dobla = (x0, x1, y0, y1, r) => [[x0, y0], [x0, y1 - r], [x0 + r * 0.3, y1 - r * 0.3], [x0 + r, y1], [x1 - r, y1], [x1 - r * 0.3, y1 - r * 0.3], [x1, y1 - r], [x1, y0]]
function asiento (M, x, y, z, g) { // silla de tubo curvado con asiento y respaldo de chapa de madera
  M.en(x, y, z, g, () => { M.mat('metal', '#40403c'); for (const a of [-0.18, 0.18]) { M.tubo([[a, 0, 0.2], [a, 0.42, 0.17], [a, 0.43, -0.16]], 0.011, 4); M.tubo([[a, 0, -0.24], [a, 0.45, -0.17], [a, 0.82, -0.25]], 0.011, 4) } M.mat('madera', '#8a6a48').caja(-0.2, 0.43, -0.18, 0.2, 0.45, 0.2, 'b')
    for (let i = 0; i < 4; i++) { const X = u => -0.2 + 0.1 * u; const Z = u => -0.235 - 0.035 * Math.sin(u / 4 * Math.PI); const f = [[X(i), 0.62, Z(i) + 0.035], [X(i + 1), 0.62, Z(i + 1) + 0.035], [X(i + 1), 0.83, Z(i + 1)], [X(i), 0.83, Z(i)]]; M.cuad(...f); M.cuad(...[f[1], f[0], f[3], f[2]].map(p => [p[0], p[1], p[2] - 0.012])) } })
}
function velador (M, x, y, z, azar) { // mesa: dos patas de tubo en U invertida, como en la foto
  M.mat('madera', '#7c5d40').caja(x - 0.42, y + 0.735, z - 0.36, x + 0.42, y + 0.765, z + 0.36); M.mat('metal', '#40403c'); for (const b of [-0.31, 0.31]) M.tubo(dobla(x - 0.38, x + 0.38, y, y + 0.725, 0.09).map(q => [...q, z + b]), 0.014, 5)
  asiento(M, x - 0.72, y, z + azar() * 0.1, Math.PI / 2 + azar() * 0.3); asiento(M, x + 0.72, y, z - azar() * 0.1, -Math.PI / 2 + azar() * 0.3); if (azar() < 0.4) asiento(M, x, y, z + 0.7, Math.PI + azar() * 0.4)
}

export function construye (M, { P, azar }) {
  const L = M.lod; const { x0, x1, z1, z0, y1, al } = E
  // ---------- ACERA ALTA Y MURETE ----------
  M.mat('hormigon', '#cbc4b5'); const tr = L ? 1 : 14; for (let i = 0; i < tr; i++) { const a = -30 + 56 * i / tr; const b = -30 + 56 * (i + 1) / tr; M.cuad([a, -2.5, 0], [b, -2.5, 0], [b, PL, 0], [a, PL, 0]); M.mat('losa', '#cfc8ba'); M.cuad([a, PL + 0.02, -0.35], [b, PL + 0.02, -0.35], [b, PL + 0.02, ZT], [a, PL + 0.02, ZT]); M.mat('cal', '#ece7da'); M.cuad([a, PL, 0], [b, PL, 0], [b, PL + 0.02, -0.35], [a, PL + 0.02, -0.35]); M.mat('hormigon', '#cbc4b5') }
  for (const [x, s] of [[26, 1], [-30, -1]]) { const a = s > 0 ? 0 : ZT; const b = s > 0 ? ZT : 0; M.cuad([x, -2.5, a], [x, -2.5, b], [x, PL, b], [x, PL, a]) }
  if (!L) M.mat('hormigon', '#8b857a').caja(-30, PL + 0.02, ZT + 0.02, 26, PL + 0.17, ZT + 0.42, 'tbid') // bordillo-poyete al pie de la tapia
  // ---------- TAPIA ----------
  const ga = 14.6; const gb = 16.7 // hueco de la escalinata
  const tapia = (a, b, y) => { // paño y, encima, lomo de cal redondeado e irregular, hecho a mano
    M.mat('cal', '#f1ecdf'); const n = L ? 1 : Math.round((b - a) / 2.5); for (let i = 0; i < n; i++) { const p = a + (b - a) * i / n; const q = a + (b - a) * (i + 1) / n; M.caja(p, PL - 0.3, ZT - 0.3, q, y - 0.04, ZT, L ? 'bida' : 'bida') }
    if (L) { M.caja(a, y - 0.04, ZT - 0.3, b, y + 0.06, ZT, 'b'); return }
    const m = Math.round((b - a) / 0.55); const T = Array.from({ length: m + 1 }, () => [(azar() - 0.5) * 0.05, (azar() - 0.5) * 0.03]); const F = [[-0.3, -0.04], [-0.32, 0.0], [-0.25, 0.055], [-0.15, 0.075], [-0.05, 0.055], [0.02, 0.0], [0, -0.04]].reverse(); const V = (i, k) => { const [z, h] = F[k]; const o = k > 0 && k < 6; return [a + (b - a) * i / m, y + h + (o ? T[i][0] : 0), ZT + z + (o ? T[i][1] : 0)] }; const N = k => { const A = F[Math.max(0, k - 1)]; const B = F[Math.min(6, k + 1)]; const l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [0, -(B[0] - A[0]) / l, (B[1] - A[1]) / l] }
    M.mat('cal', '#f8f4ea'); for (let i = 0; i < m; i++) for (let k = 0; k < 6; k++) M.cuad(V(i, k), V(i + 1, k), V(i + 1, k + 1), V(i, k + 1), { n: [0, 0.7, k < 3 ? 0.7 : -0.7], ns: [N(k), N(k), N(k + 1), N(k + 1)] })
  }
  tapia(gb, 26, 2.05); tapia(6.2, ga, 1.7); tapia(-30, 6.2, 1.85); const zt = ZT - 0.15
  // derecha: pilares anchos y verja
  const D = [gb + 0.32, 19.9, 22.9, 25.7]; D.forEach((x, i) => pilastra(M, x, zt, i ? 2.1 : PL, i ? 3.15 : 3.45, i ? 0.27 : 0.3)); for (let i = 0; i < 3; i++) lanzas(M, D[i] + 0.3, D[i + 1] - 0.3, 2.08, zt, azar)
  // centro: tres paños de cañizo oscuro entre pilarillos
  pilastra(M, ga - 0.32, zt, PL, 3.35, 0.3); const F = [6.45, 8.6, 10.8, 12.95]; F.forEach((x, i) => pilastra(M, x, zt, 1.75, i ? 2.75 : 3.1, i ? 0.15 : 0.24, i ? 0.2 : 0.3))
  for (let i = 0; i < 4; i++) { const a = F[i] + 0.16; const b = i < 3 ? F[i + 1] - 0.16 : ga - 0.62; M.mat('persiana', '#3a3b34').caja(a, 1.76, zt - 0.03, b, 2.66, zt + 0.03, L ? 'idba' : 'id'); if (!L) { M.mat('madera', '#4c4032'); M.caja(a, 2.62, zt + 0.03, b, 2.69, zt + 0.06, 't') } }
  // izquierda: celosía de rombos entre pilarillos con capirote
  const n = 15; for (let i = 0; i < n; i++) { const a = -29.8 + 36 * i / n; const b = -29.8 + 36 * (i + 1) / n; if (!L || i % 2 === 0) pilastra(M, a, zt, 1.9, 2.72, 0.14, 0.22); rombos(M, a + 0.14, i < n - 1 ? b - 0.14 : b - 0.2, 1.91, 2.55, zt) }
  // escalinata: ocho peldaños, zanca derecha contra la tapia y machón adornado a la izquierda
  const np = 8; const hu = 0.3; const zi = ZT + 1.25; const su = (JA + 0.02 - PL) / np
  M.mat('hormigon', '#b3ab9c'); if (L) M.cuad([ga, PL, zi], [gb, PL, zi], [gb, JA, zi - np * hu], [ga, JA, zi - np * hu]); else for (let i = 0; i < np; i++) { const z = zi - i * hu; const y = PL + su * i; M.cuad([ga, y, z], [gb, y, z], [gb, y + su, z], [ga, y + su, z]); M.cuad([ga, y + su, z], [gb, y + su, z], [gb, y + su, z - hu], [ga, y + su, z - hu]) }
  M.mat('cal', '#f3eee2'); const za = zi + 0.12
  M.caja(ga - 0.28, PL - 0.2, ZT, ga, 1.75, za, 'tb'); M.caja(gb, PL - 0.2, ZT, gb + 0.26, 1.6, zi - 0.35, 'tb'); M.caja(ga - 0.32, 1.75, ZT, ga + 0.04, 1.82, za + 0.04, 't')
  pon(M, 'residencia_militar_entrada', { x: ga - 1.55, y: PL, z: ZT + 1.27, lado: 0.9 }) // machón adornado de la foto
  M.mat('cal', BL).caja(ga - 0.42, JA - 0.3, zt - 1.35, ga - 0.02, 2.62, zt - 0.25, 'fb'); M.cuad([ga - 0.42, 2.62, zt - 0.25], [ga + 0.02, 2.5, zt - 0.25], [ga + 0.02, 2.5, zt - 1.35], [ga - 0.42, 2.62, zt - 1.35]) // pretil bajo tras el pilar izquierdo
  if (!L) { M.mat('liso', '#2a2823'); const xh = gb + 0.32 + 0.302; M.en(xh, 2.45, zt, Math.PI / 2, () => { const c = i => [Math.cos(i / 12 * 6.2832) * 0.1, Math.sin(i / 12 * 6.2832) * 0.1, 0]; for (let i = 1; i < 11; i++) M.tri(c(0), c(i), c(i + 1)); M.cuad([-0.09, 0.42, 0], [0.09, 0.42, 0], [0.09, 0.47, 0], [-0.09, 0.47, 0]) }) } // hueco redondo y ranura del pilar derecho
  // mesas contra la tapia
  if (!L) for (const x of [17.9, 20, 22.1, 24.2]) velador(M, x, PL + 0.02, ZT + 0.98, azar)
  // ---------- JARDÍN ----------
  M.mat('tierra', '#b49a78'); const J = (a, b, c, d) => { const k = L ? 1 : Math.ceil((b - a) / 5); for (let i = 0; i < k; i++) { const p = a + (b - a) * i / k; const q = a + (b - a) * (i + 1) / k; M.cuad([p, JA, d], [q, JA, d], [q, JA, c], [p, JA, c]) } }
  J(-30, ga, z1 + 1.6, ZT - 0.3); J(gb, 26, z1 + 1.6, ZT - 0.3); J(x1, 26, -21, z1 + 1.6); M.mat('losa', '#c4a98c'); J(ga, gb, z1 + 1.6, zi - np * hu); J(x0, x1, z1, z1 + 1.6)
  M.mat('cal_vieja', '#ddd6c7'); M.cuad([26, -2.5, ZT], [26, -2.5, -21], [26, JA, -21], [26, JA, ZT]); M.cuad([-30, -2.5, -21], [-30, -2.5, ZT], [-30, JA, ZT], [-30, JA, -21]); M.cuad([26, -2.5, -21], [-30, -2.5, -21], [-30, JA, -21], [26, JA, -21])
  // ---------- EDIFICIO ----------
  const nv = 9; const p = (x1 - x0) / nv; const arcos = []; const altas = []
  for (let i = 0; i < nv; i++) { const c = x1 - p * (i + 0.5) - (i ? 0 : 0.1); arcos.push({ x: c - 1.4, y: JA + 0.02, w: 2.8, h: 2.8, arco: 'medio', pasos: 14 }); for (const s of i === nv - 1 ? [-1.25, 0, 1.25] : [-0.75, 0.75]) altas.push({ x: c + s - 0.36, y: y1 + 0.85, w: 0.72, h: 1.65 }) }
  const zg = z1 - 2.6 // fondo de la galería
  M.en(0, 0, z1, 0, () => {
    M.mat('cal', BL).muro(x0, JA - 0.4, x1, y1 - 0.25, arcos, { prof: 0.42 }); M.muro(x0, y1 - 0.25, x1, al, altas, { prof: 0.2 }); for (const v of altas) P.ventana(M, v, { tipo: azar() < 0.35 ? 'postigo' : 'vidriera', postigo: '#5d6e60', color: '#8c8a78', hojas: 2, alfeizar: true })
    if (L) { M.mat('liso', '#5e5a52'); for (const a of arcos) { M.cuad([a.x, a.y, 0.03], [a.x + a.w, a.y, 0.03], [a.x + a.w, a.y + 1.9, 0.03], [a.x, a.y + 1.9, 0.03]); M.cuad([a.x, a.y + 1.9, 0.03], [a.x + a.w, a.y + 1.9, 0.03], [a.x + a.w * 0.72, a.y + a.h - 0.15, 0.03], [a.x + a.w * 0.28, a.y + a.h - 0.15, 0.03]) } } else {
      for (const a of arcos) pon(M, 'residencia_militar_arco', { x: a.x + 1.4, y: a.y, z: -0.3 }); M.mat('cal', '#e9e4d8').tubo([[(arcos[0].x + arcos[1].x + 2.8) / 2, JA, 0.05], [(arcos[0].x + arcos[1].x + 2.8) / 2, y1 - 0.15, 0.05]], 0.045, 6)
      M.mat('cal', BL); for (const a of arcos) for (const x of [a.x - 0.1, a.x + a.w - 0.12]) M.caja(x, JA + 1.28, -0.44, x + 0.22, JA + 1.4, 0.05, 'b') // impostas
    }
    // tejadillo de teja entre plantas, con canecillos
    alero(M, x0 - 0.05, x1 + 0.1, y1 - 0.1, { vuelo: 0.55, sube: 0.28, cada: 0.9, teja: '#7f5443', madera: '#54412f' })
  })
  if (!L) { // galería: suelo, techo, pared con puertas vidrieras
    M.mat('losa', '#b58a6d'); for (let i = 0; i < nv; i++) { const a = x0 + p * i; const b = a + p; M.cuad([a, JA + 0.03, z1], [b, JA + 0.03, z1], [b, JA + 0.03, zg], [a, JA + 0.03, zg]); M.mat('cal', '#e9e2d2').cuad([a, y1 - 0.35, zg], [b, y1 - 0.35, zg], [b, y1 - 0.35, z1 - 0.42], [a, y1 - 0.35, z1 - 0.42]); M.mat('losa', '#b58a6d') }
    M.mat('cal', '#f0eadc').cuad([x1, JA - 0.4, z1 - 0.42], [x0, JA - 0.4, z1 - 0.42], [x0, JA + 0.02, z1 - 0.42], [x1, JA + 0.02, z1 - 0.42])
    M.en(0, 0, zg, 0, () => { const v = arcos.map((a, i) => ({ x: a.x + 0.65, y: JA + 0.03, w: 1.6, h: 2.6 })); M.mat('cal', '#efe8d8').muro(x0, JA, x1, y1 - 0.35, v, { prof: 0.12 }); v.forEach((h, i) => P.puerta(M, h, { cristal: i % 3 !== 1, color: '#6d5a44', prof: 0.12, montante: 0.5, escalon: false })) })
    for (const x of [x0 + 0.3, x1 - 0.3]) M.mat('cal', '#e9e2d2').caja(x - 0.3, JA, zg, x + 0.3, y1 - 0.35, z1 - 0.42, x > 0 ? 'abdft' : 'abift')
  }
  // hastiales y cubierta: la parte oeste (dos vanos) es de azotea con pretil escalonado
  const xf = x0 + p * 2; const zc = (z1 + z0) / 2; const cum = al + 2.3; 
  M.en(x1, 0, z1, Math.PI / 2, () => { // hastial este, visto desde las palmeras: x local = −z
    const f = z1 - z0; const v = [1.75, f / 2 - 0.45, f - 2.65].map(x => ({ x, y: y1 + 0.85, w: 0.95, h: 1.75 })); const b = [{ x: 2, y: JA + 1, w: 1, h: 1.6 }, { x: f - 3, y: JA + 1, w: 1, h: 1.6 }]
    M.mat('cal', BL).muro(0, JA - 0.4, f, al, [...v, ...b], { prof: 0.2 }); for (const h of [...v, ...b]) P.ventana(M, h, { color: '#dcd6c4' })
    M.mat('cal', BL).perfil([[0, al], [f, al], [f, al + 0.35], [f - 0.35, al + 0.35], [f / 2, cum + 0.32], [0.35, al + 0.35], [0, al + 0.35]], -0.35, 0)
    if (!L) { M.mat('metal', '#26241f'); M.en(f / 2, al + 1.15, 0.02, 0, () => { const k = 12; const c = Array.from({ length: k }, (_, i) => [Math.cos(i / k * 6.2832) * 0.32, Math.sin(i / k * 6.2832) * 0.32]); for (let i = 1; i < k - 1; i++) M.tri([...c[0], 0], [...c[i], 0], [...c[i + 1], 0]) }); M.mat('cal', BL); M.en(f / 2, al + 1.15, 0.02, 0, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; const b2 = (i + 1) / 12 * 6.2832; const q = (r, t, z) => [Math.cos(t) * r, Math.sin(t) * r, z]; M.cuad(q(0.31, a, 0.05), q(0.43, a, 0.05), q(0.43, b2, 0.05), q(0.31, b2, 0.05)); M.cuad(q(0.43, a, 0.05), q(0.43, a, -0.02), q(0.43, b2, -0.02), q(0.43, b2, 0.05)) } }) }
  })
  M.en(xf, 0, 0, -Math.PI / 2, () => M.mat('cal', BL).perfil([[z0, al], [z1, al], [zc, cum + 0.02]], -0.02, 0)) // hastial oeste, sobre la azotea
  const nt = L ? 1 : 7; for (let i = 0; i < nt; i++) { const a = xf + (x1 - 0.35 - xf) * i / nt; const b = xf + (x1 - 0.35 - xf) * (i + 1) / nt; const w = [Math.hypot(zc - z1, cum - al)]; for (const s of [1, -1]) { const za2 = s > 0 ? z1 + 0.38 : z0 - 0.38; const ya = al - 0.09; M.mat('teja', '#a9705a'); const A = [[a, ya, za2], [b, ya, za2], [b, cum, zc], [a, cum, zc]]; const uv = [[a, 0], [b, 0], [b, w[0] + 0.4], [a, w[0] + 0.4]]; if (s > 0) M.cuad(...A, { uv }); else M.cuad(A[1], A[0], A[3], A[2], { uv: [uv[1], uv[0], uv[3], uv[2]] }) } }
  if (!L) { M.mat('teja', '#96604b').tubo([[xf, cum + 0.02, zc], [(xf + x1) / 2, cum + 0.02, zc], [x1 - 0.35, cum + 0.02, zc]], 0.12, 6); M.mat('cal', BL); M.caja(xf, al - 0.3, z1, x1, al - 0.1, z1 + 0.3, 't'); M.caja(xf, al - 0.3, z0 - 0.3, x1, al - 0.1, z0, 'f') }
  M.mat('azotea').cuad([x0, al - 0.1, z1], [xf, al - 0.1, z1], [xf, al - 0.1, z0], [x0, al - 0.1, z0]); M.mat('cal', BL)
  M.caja(x0, al, z1 - 0.25, x0 + p, al + 0.35, z1, 'b'); M.caja(x0 + p, al, z1 - 0.25, xf, al + 0.7, z1, 'b'); M.caja(x0, al - 0.1, z0, x0 + 0.25, al + 0.35, z1 - 0.25, 'b'); M.caja(x0 + 0.25, al - 0.1, z0, xf, al + 0.35, z0 + 0.25, 'b')
  M.cuad([x0, JA - 0.4, z0], [x0, JA - 0.4, z1], [x0, al, z1], [x0, al, z0])
  M.en(0, 0, z0, Math.PI, () => { const v = []; for (let i = 0; i < nv; i++) { const c = -x1 + p * (i + 0.5); v.push({ x: c - 0.5, y: y1 + 0.85, w: 1, h: 1.5 }); if (i !== 4) v.push({ x: c - 0.5, y: JA + 1, w: 1, h: 1.5 }); else v.push({ x: c - 0.6, y: JA, w: 1.2, h: 2.3, pu: 1 }) } M.mat('cal', BL).muro(-x1, JA - 0.4, -x0, al, v, { prof: 0.2 }); for (const h of v) h.pu ? P.puerta(M, h, { color: '#5d6e60' }) : P.ventana(M, h, { tipo: azar() < 0.6 ? 'postigo' : 'vidriera', postigo: '#5d6e60', color: '#8c8a78' }) })
  // ---------- PABELLÓN BAJO DE LA DERECHA ----------
  M.en(20.6, 0, -13.5, 0, () => { const v = [{ x: -3.4, y: JA + 1.1, w: 0.7, h: 1 }, { x: -0.6, y: JA + 1.1, w: 0.7, h: 1 }, { x: 2.2, y: JA + 1.1, w: 0.7, h: 1 }]; M.mat('cal', '#f0ebdf').muro(-4.4, JA, 5.4, 5.2, v, { prof: 0.2 }); for (const h of v) P.ventana(M, h, { color: '#8c8a78', reja: true }); M.mat('cal', '#f0ebdf').caja(-4.4, JA, -7, 5.4, 5.2, 0, 'fab'); M.mat('teja', '#a9705a').cuad([-4.6, 5.15, 0.3], [5.4, 5.15, 0.3], [5.4, 6.1, -7], [-4.6, 6.1, -7]); M.mat('cal', BL); M.tri([5.4, 5.2, 0], [5.4, 5.2, -7], [5.4, 6.08, -7]); M.tri([-4.4, 5.2, -7], [-4.4, 5.2, 0], [-4.4, 6.08, -7]); M.cuad([5.4, 5.2, -7], [-4.4, 5.2, -7], [-4.4, 6.08, -7], [5.4, 6.08, -7]) })
}
