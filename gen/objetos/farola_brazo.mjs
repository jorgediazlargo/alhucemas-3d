// Farola de calle: báculo fino de tubo de acero con el pie acampanado, quiebro a unos 6 m y brazo recto que sube hacia la calzada hasta una luminaria larga y estrecha que sigue su misma línea.
// Fotos 124 y 175 (entera: pie, quiebro y luminaria, casi la mitad del brazo), 135 (dos, a contraluz) y 141 (tres; con el Volkswagen y los hombres al lado el quiebro sale a 6 m y la punta a 7,4).
import { tubos, tornillo, cara, mez, recta } from './_luz.mjs'
export const id = 'farola_brazo'
export const instancia = true
const Q = 5.98; const A = 0.62 // alto del quiebro y ángulo del brazo sobre la horizontal
const c = Math.cos(A); const s = Math.sin(A); const en = (l, h = 0) => [0, Q + 0.06 + l * s + h * c, l * c - h * s] // punto a l metros del quiebro, h por encima del eje del brazo
const L0 = 1.36; const L1 = 2.56 // la luminaria, de aquí a aquí
export const PUNTAS = [[0, Q, 0], en(L0), en(L1)]
export const huella = [[-0.17, -0.17], [0.17, -0.17], [0.17, 0.17], [-0.17, 0.17]]
export const luces = [en(L0 + 0.3, -0.3), en(L1 - 0.3, -0.3)].map(p => [...p, 1.18]) // el tubo es largo: dos puntos, que el visor junta en un solo resplandor
export const vistas = [{ desde: [6.2, 1.65, 9], a: [0, 3.7, 0.5], fov: 50, hora: 16, foto: 124 }, { desde: [1.5, 5.4, 3.9], a: [0, 6.75, 1.2], fov: 42, hora: 11 }, { desde: [1.0, 1.3, 1.5], a: [0, 0.62, 0], fov: 46, hora: 17 }, { desde: [-2.2, 1.65, 3.4], a: [0, 6.6, 1], fov: 50, hora: 10, foto: 141 }]
const G = '#8f938e'; const CL = '#989b95'; const SU = '#777166'; const OX = '#7d5236'
export function construye (M) {
  if (M.lod) {
    tubos(M, 'metal', [{ p: [0, -0.3, 0], r: 0.15, c: SU }, { p: [0, 0.3, 0], r: 0.085, c: SU }, { p: [0, Q, 0], r: 0.056, c: G }], 4)
    tubos(M, 'metal', [{ p: [0, Q - 0.02, 0], r: 0.05, c: G }, { p: en(L0), r: 0.042, c: CL }], 4)
    luminaria(M); return
  }
  // el rodal de mortero del pie, mal repasado
  const n = 9; const R = i => 0.25 + 0.045 * Math.sin(i * 2.6 + 1); const m = (i, r, y) => [Math.sin(i / n * 6.28319) * r, y, Math.cos(i / n * 6.28319) * r]; M.mat('hormigon', '#b5ae9f')
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; M.cuad(m(i, R(i) + 0.03, -0.3), m(j, R(j) + 0.03, -0.3), m(j, R(j), 0.012), m(i, R(i), 0.012)); M.cuad(m(i, R(i), 0.012), m(j, R(j), 0.012), m(j, 0.13, 0.034), m(i, 0.13, 0.034), { cs: ['#aaa394', '#aaa394', '#74634f', '#74634f'].map(k => mez(k, k, 0)) }) }
  // placa, tornillos y campana
  M.mat('metal', '#665d50').caja(-0.165, 0, -0.165, 0.165, 0.048, 0.165, 'b')
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) tornillo(M, x * 0.13, 0.048, z * 0.13, 0.021, 0.055, x * z > 0 ? '#6d4c35' : '#7c7468')
  const mancha = (a, b, k) => j => mez(a, b, k * (0.55 + 0.45 * Math.sin(j * 2.1 + 0.6))) // el óxido y el polvo no dan la vuelta por igual
  const roce = k => j => mez(G, (j * 5 + k * 3) % 7 < 2 ? '#6f665a' : '#a4a69f', 0.25 + 0.3 * ((j * 3 + k * 4) % 5) / 4) // donde se apoya la gente, la pintura se va a corros
  const F = [[0.142, 0.048, mancha(SU, OX, 0.9)], [0.136, 0.075, mancha(SU, OX, 0.7)], [0.112, 0.14, mancha(SU, OX, 0.35)], [0.092, 0.24, SU], [0.08, 0.36, mancha('#928e83', OX, 0.15)], [0.077, 0.46, '#97948a'], [0.0758, 0.9, roce(0)], [0.0745, 1.35, roce(1)], [0.0733, 1.8, roce(2)], [0.0718, 2.4, roce(3)], [0.07, 2.92, G]].map(([r, y, c]) => ({ p: [0, y, 0], r, c }))
  tubos(M, 'metal', F, 9)
  // soldadura del segundo tramo, con su cerco de óxido y el chorretón
  tubos(M, 'metal', [{ p: [0, 2.9, 0], r: 0.0715, c: mancha(G, OX, 0.4) }, { p: [0, 2.925, 0], r: 0.076, c: mancha(G, OX, 0.7) }, { p: [0, 2.955, 0], r: 0.06, c: mancha(G, OX, 0.5) }], 9)
  const quiebro = [0, 0.33, 0.67, 1].map(t => { const a = (Math.PI / 2 - A) * t; const r = 0.26; return [0, Q - 0.17 + Math.sin(a) * r, (1 - Math.cos(a)) * r] }); const e0 = quiebro[3]
  tubos(M, 'metal', [{ p: [0, 2.94, 0], r: 0.06, c: mancha(G, SU, 0.5) }, { p: [0, 3.5, 0], r: 0.058, c: G }, { p: [0, 5.2, 0], r: 0.05, c: CL }, ...quiebro.map(p => ({ p, r: 0.0465, c: CL })), { p: recta(e0, en(L0, 0), 0.55), r: 0.041, c: mancha(CL, SU, 0.25) }, { p: en(L0 + 0.1), r: 0.037, c: mancha(CL, OX, 0.3) }], 8)
  // registro: portezuela con su tapajuntas, bisagras y tornillo; ojo del cable por encima
  M.mat('metal', '#5d574e').caja(-0.056, 0.78, 0.05, 0.056, 1.1, 0.079, 'tb'); M.mat('metal', '#a09f96').caja(-0.047, 0.79, 0.07, 0.047, 1.09, 0.0855, 't'); M.mat('metal', OX)
  for (const y of [0.83, 1.02]) M.caja(-0.058, y, 0.074, -0.04, y + 0.045, 0.091, 't'); M.caja(0.026, 0.925, 0.08, 0.038, 0.945, 0.092, 't'); M.mat('metal', OX); for (const [x, y, w] of [[-0.03, 0.66, 0.007], [0.012, 0.58, 0.01]]) M.tri([x + w * 0.2, y, 0.0785], [x + w, 0.785, 0.0785], [x - w, 0.785, 0.0785]) // chorretones
  // número de la compañía, pintado en una chapita
  M.mat('liso', '#d9d3c2').caja(-0.03, 1.72, 0.05, 0.03, 1.8, 0.0765, 't'); M.mat('liso', '#3a3631'); for (const x of [-0.014, 0.004]) M.cuad([x, 1.738, 0.0785], [x + 0.009, 1.738, 0.0785], [x + 0.009, 1.782, 0.0785], [x, 1.782, 0.0785])
  luminaria(M)
}
// Carcasa de chapa doblada, de canto redondeado, con difusor opal, junta oscura, cierres y la caja del equipo por donde entra el brazo.
function luminaria (M) {
  const w = 0.09; const P = (l, x, h) => { const p = en(l, h); return [x, p[1], p[2]] }; const N = (x, h, l = 0) => { const q = Math.hypot(x, h, l) || 1; return [x / q, (h * c + l * s) / q, (l * c - h * s) / q] }
  if (M.lod) { const a = L0; const b = L1; M.mat('metal', '#777a74'); const q = [[-w, -0.03], [w, -0.03], [w * 0.6, 0.085], [-w * 0.6, 0.085]]; for (const i of [1, 2, 3]) { const [x0, h0] = q[i]; const [x1, h1] = q[(i + 1) % 4]; cara(M, [P(a, x0, h0), P(b, x0, h0), P(b, x1, h1), P(a, x1, h1)], N(x0 + x1, h0 + h1 - 0.05)) } cara(M, q.map(([x, h]) => P(b, x, h)), N(0, 0, 1)); cara(M, q.map(([x, h]) => P(a, x, h)), N(0, 0, -1)); M.mat('liso', '#e9e5d6'); cara(M, [P(b, -w, -0.03), P(b, w, -0.03), P(a, w, -0.03), P(a, -w, -0.03)], N(0, -1)); return }
  const S = [[w, -0.012], [w + 0.004, 0.022], [w * 0.8, 0.066], [w * 0.34, 0.09], [-w * 0.34, 0.09], [-w * 0.8, 0.066], [-w - 0.004, 0.022], [-w, -0.012]] // sección de la carcasa, de derecha a izquierda
  const tr = [[L0 - 0.02, 0.62], [L0 + 0.05, 0.96], [L0 + 0.3, 1], [L1 - 0.07, 1], [L1, 0.8]]; const K = ['#565954', '#646862', '#6d716b', '#696d67', '#575a55']; const co = (k, h) => mez(K[k], '#8f897c', h > 0.06 ? 0.45 : 0) // el polvo se queda arriba
  M.mat('metal', '#ffffff')
  for (let i = 0; i < tr.length - 1; i++) for (let j = 0; j < S.length - 1; j++) { const [l0, e0] = tr[i]; const [l1, e1] = tr[i + 1]; const [x0, h0] = S[j]; const [x1, h1] = S[j + 1]; const n0 = N(x0, h0 + 0.012); const n1 = N(x1, h1 + 0.012); cara(M, [P(l0, x0 * e0, h0 * e0), P(l1, x0 * e1, h0 * e1), P(l1, x1 * e1, h1 * e1), P(l0, x1 * e0, h1 * e0)], N(x0 + x1, h0 + h1), { ns: [n0, n0, n1, n1], cs: [co(i, h0), co(i + 1, h0), co(i + 1, h1), co(i, h1)] }) }
  for (const [k, g] of [[0, -1], [4, 1]]) { const [l, e] = tr[k]; M.mat('metal', K[k]); cara(M, S.map(([x, h]) => P(l, x * e, h * e)), N(0, 0, g)) } // testeros
  // por debajo: pestaña, tapa del equipo y difusor abombado
  const a = L0; const b = L1 - 0.02; const d0 = a + 0.3; const bajo = (l0, l1, x0, x1, h0, h1, k, m = 'metal') => { M.mat(m, k); cara(M, [P(l1, x0, h0), P(l1, x1, h1), P(l0, x1, h1), P(l0, x0, h0)], N(0, -1)) }
  for (const g of [-1, 1]) bajo(a, b + 0.01, g * w, g * (w - 0.018), -0.012, -0.012, '#55534c'); bajo(a, d0, -w + 0.018, w - 0.018, -0.012, -0.012, '#63655f')
  const V = [[-w + 0.018, -0.012], [-w + 0.024, -0.034], [-0.03, -0.052], [0.03, -0.052], [w - 0.024, -0.034], [w - 0.018, -0.012]]
  for (let j = 0; j < 5; j++) bajo(d0, b, V[j][0], V[j + 1][0], V[j][1], V[j + 1][1], j === 0 || j === 4 ? '#cfc8b2' : '#f6f1e2', 'liso')
  M.mat('liso', '#5b574f'); cara(M, V.map(([x, h]) => P(d0, x, h)), N(0, -0.2, -1)); cara(M, V.map(([x, h]) => P(b, x, h)), N(0, -0.2, 1))
  M.mat('metal', '#4a4740'); for (const l of [d0 + 0.12, b - 0.14]) for (const g of [-1, 1]) { const x = g * (w + 0.009); cara(M, [P(l, x, -0.03), P(l + 0.035, x, -0.03), P(l + 0.035, x, 0.03), P(l, x, 0.03)], [g, 0, 0]) } // cierres
}
