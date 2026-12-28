// Luces que no van en serie (piezas fijas: se cuecen en su tesela). Las coloca herramientas/luz.mjs en datos/fijos/luz.json. op.tipo:
//  'cable'     campana colgada de un cable de acero tendido de fachada a fachada, en medio de la calle (174; de noche, 139). op.a y op.b: anclajes [x,y,z] en metros de la pieza; op.na y op.nb: hacia dónde mira cada muro [x,z]; op.h: alto de la boca
//  'palomilla' brazo de hierro con pantalla esmaltada, abrazado a un poste. op.r: radio del poste a esa altura; op.cuadrado: poste de hormigón; op.h: alto
//  'baculo'    báculo de curva suave con cabeza ovalada (81, junto a la mezquita)
//  'dos'       poste de hierro con dos brazos y dos campanas (88, el puerto)
//  'bastidor'  poste con un bastidor de cinco travesaños llenos de aisladores (176, junto al Club Deportivo); no alumbra
import { tubos, tornillo, pantalla, campana, cara, mez, recta } from './_luz.mjs'
import { barra } from './_mueble.mjs'
export const id = 'farola_colgante'
export const huella = [[-0.2, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2]]
const HILO = '#77736b' // el color que el visor sabe que no cabe en el mapa de sombras
const Y81 = 7.35; const Z81 = 2.1; const Y88 = 5.35; const X88 = 1.12
export const lucesDe = ({ tipo = 'cable', h } = {}) => ({ cable: [[0, (h || 5.6) - 0.16, 0, 1.3]], palomilla: [[0, (h || 5.1) - 0.13, 0.8, 0.8]], baculo: [[0, Y81 - 0.32, Z81, 1.36], [0, Y81 - 0.32, Z81 - 0.3, 0.9]], dos: [-1, 1].map(s => [s * X88, Y88 - 0.2, 0, 1.0]), bastidor: [] })[tipo]
export const luces = lucesDe()
const F = '#3c4540'; const OX = '#6d4a33'
export const vistas = [{ desde: [2.5, 1.65, 11], a: [0, 5, 0], fov: 50, hora: 16, foto: 174 }, { desde: [0.9, 5.2, 1.7], a: [0, 5.8, 0], fov: 45, hora: 16 }]
export function construye (M, { op = {} }) { ({ cable: colgada, palomilla, baculo, dos, bastidor })[op.tipo || 'cable'](M, op) }

const cinta = (M, a, b, g) => { // hilo de tres caras: se ve desde cualquier lado y sale a seis triángulos por tramo
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; const u = [-(b[2] - a[2]) / l, (b[0] - a[0]) / l]; const Q = [[0, 1.15], [1, -0.58], [-1, -0.58]]; const p = (o, [x, y]) => [o[0] + u[0] * x * g, o[1] + y * g, o[2] + u[1] * x * g]
  for (let k = 0; k < 3; k++) { const q = Q[k]; const r = Q[(k + 1) % 3]; cara(M, [p(a, q), p(b, q), p(b, r), p(a, r)], [u[0] * (q[0] + r[0]), q[1] + r[1], u[1] * (q[0] + r[0])]) }
}
// Campana grande de alumbrado: sombrerete, cuello con el portalámparas, y falda abierta.
function gran (M, y) {
  M.en(0, y, 0, 0, () => {
    pantalla(M, { n: 10, fuera: F, h: 0.3, foco: 0.075, perfil: [[0.235, 0], [0.228, 0.016], [0.185, 0.05], [0.12, 0.13], [0.085, 0.24], [0.078, 0.29]] }); if (M.lod) return
    tubos(M, 'metal', [{ p: [0, 0.285, 0], r: 0.088, c: '#2d3431' }, { p: [0, 0.32, 0], r: 0.092, c: '#4c544e' }, { p: [0, 0.4, 0], r: 0.062, c: F }, { p: [0, 0.47, 0], r: 0.05, c: mez(F, OX, 0.5) }, { p: [0, 0.5, 0], r: 0.02, c: OX }], 8, { tapa: true })
  })
}
function colgada (M, { a = [-4, 6.8, 0], b = [4, 6.8, 0], na = [1, 0], nb = [-1, 0], h = 5.6 }) {
  const n = [0, h + 0.78, 0]; M.mat('liso', HILO); const T = M.lod ? 1 : 3; const g = M.lod ? 0.012 : 0.008; const arco = (p, q, f) => { let o = p; for (let i = 1; i <= T; i++) { const t = i / T; const e = recta(p, q, t); e[1] -= f * 4 * t * (1 - t); cinta(M, o, e, g); o = e } }
  if (M.lod) { arco(a, n, 0); arco(n, b, 0); gran(M, h); return }
  arco(a, n, 0.05); arco(n, b, 0.05); arco([a[0], a[1] - 0.28, a[2]], [0, h + 0.5, 0.03], 0.2) // el de acero, y el de la corriente por debajo, más flojo
  for (const [p, q] of [[a, na], [b, nb]]) M.en(p[0], p[1], p[2], Math.atan2(q[0], q[1]), () => { M.mat('metal', '#5a4636').caja(-0.05, -0.08, -0.05, 0.05, 0.08, -0.028, 't'); M.tubo([[-0.018, 0, -0.03], [-0.012, 0.004, 0.022], [0.012, 0.004, 0.022], [0.018, 0, -0.03]], 0.007, 3); for (const y of [-0.055, 0.055]) M.caja(-0.012, y - 0.012, -0.03, 0.012, y + 0.012, -0.016, 't') })
  M.en(a[0], a[1] - 0.31, a[2], Math.atan2(na[0], na[1]), () => { M.mat('metal', '#4b3a2e'); barra(M, [0, -0.03, -0.05], [0, -0.03, 0.005], 0.008, 0.008); campana(M, '#c9c2b2', 5) })
  M.mat('metal', '#3a3530').tubo([[0, h + 0.8, 0], [0, h + 0.7, 0.02], [0, h + 0.6, 0], [0, h + 0.49, 0]], 0.011, 4); M.caja(-0.035, h + 0.76, -0.014, 0.035, h + 0.81, 0.014); gran(M, h)
}

function palomilla (M, { r = 0.12, cuadrado, h = 5.1, medio = 0.12 }) {
  const c = '#4d534d'; const z = 0.8
  if (M.lod) { M.mat('metal', c); barra(M, [0, h + 0.3, r], [0, h + 0.34, z], 0.02, 0.02, 't'); M.en(0, h, z, 0, () => pantalla(M, { r: 0.21, h: 0.17, fuera: '#d6d3c4', n: 10 })); return }
  M.mat('metal', '#53463a'); for (const y of [h - 0.13, h + 0.24]) if (cuadrado) M.caja(-medio - 0.012, y, -r - 0.012, medio + 0.012, y + 0.045, r + 0.012, 'ab'); else { const q = (k, d) => [Math.sin(k / 7 * 6.28319) * (r + 0.013), y + d, Math.cos(k / 7 * 6.28319) * (r + 0.013)]; for (let k = 0; k < 7; k++) M.cuad(q(k, 0), q(k + 1, 0), q(k + 1, 0.045), q(k, 0.045)) }
  M.mat('metal', c).tubo([[0, h + 0.26, r], [0, h + 0.31, r + 0.22], [0, h + 0.3, z - 0.1], [0, h + 0.15, z]], 0.016, 4); M.tubo([[0, h - 0.11, r], [0, h + 0.04, r + 0.16], [0, h + 0.29, r + 0.36]], 0.009, 3)
  M.en(0, h, z, 0, () => pantalla(M, { r: 0.205, h: 0.17, fuera: '#cbc8b9', n: 8, pobre: true, perfil: [[0.21, -0.004], [0.095, 0.1], [0.036, 0.17]] }))
  M.mat('goma', '#25231f').tubo([[0.02, h + 0.9, r + 0.01], [0.03, h + 0.5, r + 0.03], [0.02, h + 0.31, r + 0.2]], 0.006, 3)
}

function pie (M) { // placa y campana de fundición
  M.mat('metal', '#665d50').caja(-0.18, -0.02, -0.18, 0.18, 0.05, 0.18, 'b'); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) tornillo(M, x * 0.142, 0.05, z * 0.142, 0.022, 0.055, '#6b5142')
  M.mat('hormigon', '#a9a292').caja(-0.26, -0.4, -0.26, 0.26, 0.012, 0.26, 'b');
}
function baculo (M) {
  const G = '#8d918b'; const r = 1.15; const y0 = Y81 - 0.2 - r; const e = 0.2; const co = j => mez(G, (j * 5) % 7 < 2 ? '#6f665a' : '#a4a69f', 0.4) // sube recto, hace un cuarto de vuelta largo y acaba subiendo un poco
  const k = M.lod ? 4 : 8; const arco = Array.from({ length: k + 1 }, (_, i) => { const a = (Math.PI / 2 - e) * i / k; return [0, y0 + Math.sin(a) * r * 1.05, r * (1 - Math.cos(a))] }); const u = arco[arco.length - 1]; const f = [0, u[1] + Math.sin(e) * 0.5, u[2] + Math.cos(e) * 0.5]
  if (M.lod) { tubos(M, 'metal', [{ p: [0, -0.3, 0], r: 0.1, c: '#777166' }, { p: [0, 1, 0], r: 0.075, c: G }, ...arco.map(p => ({ p, r: 0.045, c: G })), { p: f, r: 0.04, c: G }], 4) } else {
    pie(M); tubos(M, 'metal', [{ p: [0, 0.05, 0], r: 0.145, c: j => mez('#777166', OX, 0.3 + 0.12 * (j % 4)) }, { p: [0, 0.16, 0], r: 0.115, c: '#777166' }, { p: [0, 0.34, 0], r: 0.092, c: '#827e74' }, { p: [0, 0.9, 0], r: 0.084, c: co }, { p: [0, 1.9, 0], r: 0.08, c: G }, { p: [0, 1.93, 0], r: 0.088, c: OX }, { p: [0, 1.98, 0], r: 0.062, c: G }, { p: [0, 4, 0], r: 0.055, c: co }, ...arco.map(p => ({ p, r: 0.043, c: G })), { p: f, r: 0.036, c: '#80847e' }], 9)
    M.mat('metal', '#5d574e').caja(-0.056, 0.84, 0.06, 0.056, 1.16, 0.092, 'tb') }
  // cabeza ovalada: tapa de chapa y cubeta de vidrio
  M.gira('x', -e, () => { const n = M.lod ? 6 : 12; const h = M.lod ? 2 : 4; const [A, B] = [0.36, 0.145]; const q = (i, j, s) => { const a = i / n * 6.28319; const b = j / h * Math.PI / 2; return [[Math.sin(a) * Math.cos(b) * B, Math.sin(b) * s, Math.cos(a) * Math.cos(b) * A], [Math.sin(a) * Math.cos(b) / B, Math.sin(b) / s, Math.cos(a) * Math.cos(b) / A]] }
    for (const [s, m, k] of [[0.1, 'metal', '#60645f'], [-0.085, 'liso', '#efe9d6']]) for (let i = 0; i < n; i++) for (let j = 0; j < h; j++) { const v = [q(i, j, s), q(i + 1, j, s), q(i + 1, j + 1, s), q(i, j + 1, s)]; if (j === h - 1) v.splice(2, 1); M.mat(m, k); const w = v[0][1]; const N = [w[0] + v[1][1][0], w[1] + v[2][1][1], w[2] + v[1][1][2]]; cara(M, v.map(t => t[0]), N, { ns: v.map(t => s < 0 ? [t[1][0] * 0.05, -1, t[1][2] * 0.05] : t[1]) }) } }, [0, f[1] + 0.02, f[2] + 0.3])
}
function dos (M) {
  const H = 5.9; const V = '#39423d'
  if (M.lod) { tubos(M, 'metal', [{ p: [0, -0.3, 0], r: 0.13, c: V }, { p: [0, 1, 0], r: 0.075, c: V }, { p: [0, H, 0], r: 0.045, c: V }], 4); M.mat('metal', V); barra(M, [-X88, Y88 + 0.42, 0], [X88, Y88 + 0.42, 0], 0.025, 0.025, 't') } else {
    pie(M); const co = j => mez(V, (j * 5) % 8 < 2 ? OX : '#59625b', 0.45); tubos(M, 'metal', [[0.05, 0.15, '#5c4a3c'], [0.14, 0.15, co], [0.17, 0.115, V], [0.75, 0.095, co], [0.79, 0.115, OX], [0.84, 0.115, V], [0.88, 0.068, V], [2.6, 0.062, co], [2.62, 0.072, V], [2.68, 0.072, V], [2.7, 0.055, V], [5.5, 0.044, co], [5.52, 0.062, V], [5.6, 0.062, V], [5.62, 0.03, V], [H - 0.08, 0.026, V], [H, 0.05, co], [H + 0.07, 0.045, V], [H + 0.17, 0.004, V]].map(([y, r, c]) => ({ p: [0, y, 0], r, c })), 9)
    for (const s of [-1, 1]) { M.mat('metal', V).tubo([[s * 0.03, 5.42, 0], [s * 0.3, 5.74, 0], [s * 0.7, 5.9, 0], [s * 0.98, 5.88, 0], [s * X88, 5.76, 0], [s * X88, Y88 + 0.46, 0]], 0.02, 5); M.tubo([[s * 0.04, 5.02, 0], [s * 0.34, 5.24, 0], [s * 0.5, 5.52, 0], [s * 0.42, 5.72, 0], [s * 0.3, 5.66, 0], [s * 0.33, 5.56, 0]], 0.012, 4) } }
  for (const s of [-1, 1]) M.en(s * X88, 0, 0, 0, () => gran(M, Y88))
}
function bastidor (M) { // el de la 176: palo de madera con un bastidor de hierro lleno de porcelanas
  const H = 8.1; tubos(M, 'madera', [{ p: [0, -0.3, 0], r: 0.14, c: '#332c25' }, { p: [0, 0.7, 0], r: 0.135, c: '#4b4035' }, { p: [0, 3, 0], r: 0.122, c: '#7a6a55' }, { p: [0.02, H, 0.01], r: 0.092, c: '#8c7f6c' }], M.lod ? 4 : 9, { tapa: true })
  const x = 0.36; const y0 = 6.62; M.mat('metal', '#4a423a'); for (const s of [-1, 1]) M.caja(s * x - 0.022, y0, 0.1, s * x + 0.022, y0 + 1.36, 0.135, M.lod ? 'ab' : '')
  for (let i = 0; i < 5; i++) { const y = y0 + 0.1 + i * 0.28; M.mat('metal', '#4a423a').caja(-x - 0.1, y, 0.135, x + 0.1, y + 0.045, 0.165, M.lod ? 'abid' : ''); if (M.lod) continue; for (const u of [-0.42, -0.2, 0.2, 0.42]) { M.cilindro(u, y + 0.045, 0.15, 0.008, y + 0.08, 0.008, 3, { tapa: false }); M.en(u, y + 0.075, 0.15, u * 9, () => campana(M, i % 2 ? '#c9c2b2' : undefined, 5)) } }
  if (!M.lod) { for (const y of [6.8, 7.8]) M.mat('metal', '#53463a').torno([[0.09, y], [0.118, y + 0.002], [0.118, y + 0.05], [0.09, y + 0.05]], 8); M.mat('goma', '#25231f').tubo([[0.05, 6.6, 0.12], [0.06, 5.6, 0.12], [0.06, 3.2, 0.135]], 0.012, 4) }
}
