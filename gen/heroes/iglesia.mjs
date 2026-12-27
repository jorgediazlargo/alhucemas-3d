// Iglesia de San José (1930) y convento franciscano a su izquierda. Manda la foto 155 (años 50); detalle de 27, 14 y 70.
// Origen: centro de la puerta de la iglesia, a ras de acera.
import { orejas } from '../malla.mjs'
export const id = 'iglesia'
export const huella = [[-42.4, -12], [-9.4, -12], [-9.4, -10], [-5.4, -10], [-5.4, -30.2], [6.3, -30.2], [6.3, -24], [5.6, -24], [5.6, 0.8], [-5.6, 0.8], [-5.6, 0.1], [-42.4, 0.1]]
export const vistas = [
  { desde: [-1.6, 1.7, 15.5], a: [-1.6, 7.6, 0], fov: 52, hora: 10.5, foto: 27 },
  { desde: [15, 1.7, 14.5], a: [-7, 5.6, -3], fov: 56, hora: 10.5, foto: 14 },
  { desde: [8, 13.5, 58], a: [-9, 5.5, 0], fov: 40, hora: 10.5, foto: 70 },
  { desde: [3.6, 1.7, 7], a: [-0.4, 2.7, 0], fov: 60, hora: 10.5 },
  { desde: [16, 15, -46], a: [-6, 5, -14], fov: 52, hora: 15 },
  { desde: [-34, 24, -44], a: [-12, 4, -8], fov: 50, hora: 15 }
]
export const luces = [[0, 4.4, 1.15, 2]]

const CAL = '#f7f4ec'; const ZOC = '#b3b0a6'; const PERS = '#a8aba6'; const PUERTA = '#97a3a6'
const YS = 7.1; const R = 4.6 // arranque y radio exterior del arco del hastial

// ---- utilidades (también las usa el grupo escolar) ----
export function barre (M, pts, camino, cerrado = false) { // perfil [[saliente,y]...] de abajo arriba, por un camino que deja la calle a su derecha (visto de frente: de izquierda a derecha)
  const n = camino.length; const nor = i => { const a = camino[(i + n) % n]; const b = camino[(i + 1 + n) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  const q = camino.map((p, i) => { const a = cerrado || i > 0 ? nor(i - 1) : nor(i); const b = cerrado || i < n - 1 ? nor(i) : nor(i - 1); const s = [a[0] + b[0], a[1] + b[1]]; const k = 2 / Math.max(0.3, s[0] * s[0] + s[1] * s[1]); return [p, [s[0] * k, s[1] * k]] })
  const A = ([p, m], s, y) => [p[0] + m[0] * s, y, p[1] + m[1] * s]
  for (let i = 0; i < (cerrado ? n : n - 1); i++) { const a = q[i]; const b = q[(i + 1) % n]; for (let j = 0; j < pts.length - 1; j++) { const [s0, y0] = pts[j]; const [s1, y1] = pts[j + 1]; M.cuad(A(a, s0, y0), A(b, s0, y0), A(b, s1, y1), A(a, s1, y1)) } }
  if (!cerrado) for (const [e, s] of [[q[0], 1], [q[n - 1], 0]]) { const v = pts.map(p => A(e, ...p)); const t = orejas(pts); for (let i = 0; i < t.length; i += 3) s ? M.tri(v[t[i]], v[t[i + 1]], v[t[i + 2]]) : M.tri(v[t[i]], v[t[i + 2]], v[t[i + 1]]) }
}
export function rosca (M, perfil, cx, cy, { a0 = 0, a1 = Math.PI, n = 24, pie = null } = {}) { // perfil [[radio,z]...] de fuera-atrás a delante y a dentro-atrás, girado por un arco; pie: baja recto hasta esa y
  if (M.lod) n = Math.max(6, n >> 2)
  const s = []; const f = (c, e, y) => ({ p: (r, z) => [cx + c * r, y === undefined ? cy + e * r : y, z], c, e })
  if (pie !== null) s.push(f(1, 0, pie)); for (let i = 0; i <= n; i++) { const t = a0 + (a1 - a0) * i / n; s.push(f(Math.cos(t), Math.sin(t))) } if (pie !== null) s.push(f(-1, 0, pie))
  for (let i = 0; i < s.length - 1; i++) { const A = s[i]; const B = s[i + 1]; for (let j = 0; j < perfil.length - 1; j++) { const [r0, z0] = perfil[j]; const [r1, z1] = perfil[j + 1]; const l = Math.hypot(r1 - r0, z1 - z0) || 1; const nr = (z1 - z0) / l; const nz = -(r1 - r0) / l; const N = S => [S.c * nr, S.e * nr, nz]; M.cuad(A.p(r0, z0), B.p(r0, z0), B.p(r1, z1), A.p(r1, z1), { ns: [N(A), N(B), N(B), N(A)] }) } }
}
export function plano (M, pts, z = 0) { const t = orejas(pts); const V = p => [p[0], p[1], z]; for (let i = 0; i < t.length; i += 3) M.tri(V(pts[t[i]]), V(pts[t[i + 1]]), V(pts[t[i + 2]]), { n: [0, 0, 1] }) }
// muro con cortes de más junto a huecos, suelo y molduras: la sombra de contacto queda pegada a su sitio y el paño, limpio
export function pared (M, x0, y0, x1, y1, huecos = [], { prof = 0.22, lx = [], ly = [], m = 0.3, paso = 5 } = {}) {
  if (M.lod) { const l = y1 - y0 < 4 ? [y0, y1] : [y0, 1.8, y1 - 0.9, y1]; for (let i = 0; i < l.length - 1; i++) M.cuad([x0, l[i], 0], [x1, l[i], 0], [x1, l[i + 1], 0], [x0, l[i + 1], 0]); return }
  const corta = (a, b, fijos, libres) => { const l = [...new Set([a, b, ...fijos].filter(v => v >= a && v <= b).map(v => +v.toFixed(4)))]; for (const v of libres) if (v > a && v < b && l.every(q => Math.abs(q - v) > 0.12)) l.push(+v.toFixed(4)); l.sort((p, q) => p - q); const o = [l[0]]; for (let i = 1; i < l.length; i++) { const n = Math.ceil((l[i] - l[i - 1]) / paso); for (let j = 1; j <= n; j++) o.push(l[i - 1] + (l[i] - l[i - 1]) * j / n) } return o }
  const X = corta(x0, x1, huecos.flatMap(h => [h.x, h.x + h.w]), [...lx, x0 + m, x1 - m, ...huecos.flatMap(h => [h.x - m, h.x + h.w + m])])
  const Y = corta(y0, y1, huecos.flatMap(h => [h.y, h.y + h.h]), [...(y0 < 0 ? [0.03, 0.4] : [y0 + m]), y1 - m, ...ly, ...huecos.flatMap(h => [h.y - m, h.y + h.h + m])])
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) { const cx = (X[i] + X[i + 1]) / 2; const cy = (Y[j] + Y[j + 1]) / 2; if (huecos.some(h => cx > h.x && cx < h.x + h.w && cy > h.y && cy < h.y + h.h)) continue; M.cuad([X[i], Y[j], 0], [X[i + 1], Y[j], 0], [X[i + 1], Y[j + 1], 0], [X[i], Y[j + 1], 0]) }
  for (const h of huecos) if (!h.liso) M.muro(h.x, h.y, h.x + h.w, h.y + h.h, [h], { prof })
}
export function zocalo (M, a, b, alto, z = 0.045, lx = []) { M.en(0, 0, z, 0, () => pared(M, a, -1, b, alto, [], { lx })); M.cuad([a, alto, z], [b, alto, z], [b, alto, 0], [a, alto, 0]); if (!M.lod) { M.cuad([b, -1, z], [b, -1, 0], [b, alto, 0], [b, alto, z]); M.cuad([a, -1, 0], [a, -1, z], [a, alto, z], [a, alto, 0]) } }
export const arcoP = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (a1 - a0) * i / n; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r] })
export function cresteria (M, x0, x1, y, { g = 0.28, paso = 0.95, bajo = 0.38, alto = 0.78 } = {}) { // pretil con ranuras finas; frente en z=0, crece hacia dentro
  M.mat('cal', CAL); if (M.lod) { M.caja(x0, y, -g, x1, y + alto, 0, 'b'); return }
  M.caja(x0, y, -g, x1, y + bajo, 0, 'b'); const n = Math.max(1, Math.round((x1 - x0) / paso)); const w = (x1 - x0) / n
  for (let i = 0; i < n; i++) M.caja(x0 + w * i + (i ? 0.06 : 0), y + bajo, -g, x0 + w * (i + 1) - (i < n - 1 ? 0.06 : 0), y + alto, 0, 'b')
}
export const lejosArco = (M, h, capa, color) => { M.mat(capa, color); const r = h.w / 2; plano(M, [[h.x, h.y], [h.x + h.w, h.y], ...arcoP(h.x + r, h.y + h.h - r, r, 0, Math.PI, 3)], 0.03) }

function ventanaArco (M, h, { abre = 0, fina = true } = {}) { // medio punto: montante de cristal y dos hojas de persiana. abre: 0 cerrada, 1 hoja derecha fuera, 2 izquierda entornada, 3 las dos fuera
  if (M.lod) return lejosArco(M, h, 'vidrio')
  const { x, y, w, h: a } = h; const s = a - w / 2 // altura de la línea de impostas
  M.en(x, y, 0, 0, () => {
    M.mat('vidrio').cuad([0, 0, -0.2], [w, 0, -0.2], [w, a, -0.2], [0, a, -0.2])
    M.mat('madera', '#dfdccf'); M.caja(0, s - 0.03, -0.2, w, s + 0.05, -0.12, 'tid'); M.caja(w / 2 - 0.025, s + 0.05, -0.2, w / 2 + 0.025, a, -0.15, 'tab')
    if (fina) { M.caja(0, 0, -0.2, 0.05, s - 0.03, -0.13, 'tiba'); M.caja(w - 0.05, 0, -0.2, w, s - 0.03, -0.13, 'tdba'); M.caja(w / 2 - 0.04, 0, -0.2, w / 2 + 0.04, s - 0.03, -0.14, 'tba') }
    M.mat('persiana', PERS); const q = w / 2; const t = s - 0.03
    if (!(abre & 2)) M.caja(0.012, 0.02, -0.12, q - 0.006, t, -0.08, 't'); if (!(abre & 1)) M.caja(q + 0.006, 0.02, -0.12, w - 0.012, t, -0.08, 't')
    if (abre & 1) M.en(w - 0.02, 0, 0.0, 0.5, () => M.caja(0, 0.02, 0, 0.04, t, q)); if (abre & 2) M.en(0.02, 0, 0.0, -0.3, () => M.caja(-0.04, 0.02, 0, 0, t, q))
    M.mat('cal', '#e6e0d2').caja(-0.1, -0.09, -0.2, w + 0.1, 0, 0.09, 't')
  })
}
function capitel (M, x, y, z, r = 0.24, alto = 0.62) { // corintio esquemático: cesta, dos filas de hojas y volutas
  if (M.lod) { M.cilindro(x, y, z, r, y + alto, r * 1.5, 6, { tapa: false }); return }
  M.en(x, y, z, 0, () => {
    M.torno([[r, 0], [r + 0.05, 0.02], [r + 0.05, 0.07], [r, 0.09], [r * 1.02, 0.3], [r * 1.25, alto - 0.08], [r * 1.42, alto]], 12)
    for (const [k, y0, h, f, sal] of [[8, 0.09, 0.2, 0, 0.1], [8, 0.2, 0.25, Math.PI / 8, 0.13]]) for (let i = 0; i < k; i++) M.en(0, 0, 0, f + i / k * Math.PI * 2, () => { const b = r * 1.03; const w = 0.075; M.cuad([-w, y0, b], [w, y0, b], [w * 1.1, y0 + h * 0.75, b + 0.05], [-w * 1.1, y0 + h * 0.75, b + 0.05]); M.cuad([-w * 1.1, y0 + h * 0.75, b + 0.05], [w * 1.1, y0 + h * 0.75, b + 0.05], [w * 0.5, y0 + h, b + sal], [-w * 0.5, y0 + h, b + sal]); M.cuad([-w * 0.5, y0 + h, b + sal], [w * 0.5, y0 + h, b + sal], [w * 0.4, y0 + h * 0.8, b + sal], [-w * 0.4, y0 + h * 0.8, b + sal]) })
    for (let i = 0; i < 4; i++) M.en(0, alto - 0.1, 0, Math.PI / 4 + i * Math.PI / 2, () => M.gira('z', Math.PI / 2, () => M.cilindro(0, -0.05, 0, 0.07, 0.05, 0.07, 7, { suelo: true }), [0, 0, r * 1.5]))
  })
}
function fuste (M, x, z, y0, y1, r = 0.25) {
  M.mat('cal', CAL); const p = r * 1.42; const c = y1 - 0.62
  M.caja(x - p, -1, z - p, x + p, y0 - 0.12, z + p, 'b'); if (!M.lod) M.caja(x - p * 0.93, y0 - 0.12, z - p * 0.93, x + p * 0.93, y0, z + p * 0.93, 'b')
  M.en(x, 0, z, 0, () => { if (!M.lod) M.torno([[p * 0.9, y0], [p * 0.93, y0 + 0.05], [p * 0.88, y0 + 0.1], [r * 1.1, y0 + 0.13], [r * 1.18, y0 + 0.18], [r * 1.08, y0 + 0.23], [r, y0 + 0.26]], 14); M.torno(M.lod ? [[r, y0], [r * 0.9, c]] : [[r, y0 + 0.26], [r * 1.02, y0 + 1.8], [r * 0.9, c]], M.lod ? 8 : 14) })
  capitel(M, x, c, z, r * 0.92)
}

function hastial (M) {
  const cor = 0.35; const oc = [0, 7.45]; const ro = 1.05
  const puerta = { x: -1.23, y: 0, w: 2.46, h: 3.33, arco: 'medio', pasos: 20 }
  // paño del fondo: abajo, muro con la puerta; arriba, anillos alrededor del óculo hasta esconderse tras el arco
  M.mat('cal', CAL); const rc = 4.25; const yb = 4.9
  if (M.lod) { const b = [[4.85, 0], [4.85, YS], ...arcoP(0, YS, rc, 0, Math.PI, 8), [-4.85, YS], [-4.85, 0]]; const d = b.map(p => [p[0] * 0.8, p[1] < 1 ? 2.2 : 2 + (p[1] - 2) * 0.86]); plano(M, d); b.forEach((p, i) => { const j = (i + 1) % b.length; M.cuad([...p, 0], [...b[j], 0], [...d[j], 0], [...d[i], 0], { n: [0, 0, 1] }) }) } else {
    pared(M, -4.85, -1, 4.85, yb, [puerta], { prof: 0.3, lx: [-3.8, -2.25, -1.8, 1.8, 2.25, 3.8], ly: [2.05, 2.4, 3.9, 4.3] }); M.cuad([-4.8, yb - 0.3, -0.02], [4.8, yb - 0.3, -0.02], [4.8, yb + 0.3, -0.02], [-4.8, yb + 0.3, -0.02])
    const borde = t => { const c = Math.cos(t); const e = Math.sin(t); let k = Math.min(Math.abs(c) > 1e-6 ? 4.85 / Math.abs(c) : 99, e < -1e-6 ? (yb - oc[1]) / e : 99); if (oc[1] + e * k > YS) { const d = oc[1] - YS; const q = e * d; k = Math.min(k, -q + Math.sqrt(q * q - d * d + rc * rc)) } return k }
    const e0 = Math.atan2(yb - oc[1], 4.85); const e1 = Math.atan2(YS - oc[1], 4.85); const A = [...Array.from({ length: 48 }, (_, i) => i / 48 * Math.PI * 2 - Math.PI), e0, -Math.PI - e0, e1, -Math.PI - e1].sort((p, q) => p - q); A.push(A[0] + Math.PI * 2)
    const P = (t, k) => [oc[0] + Math.cos(t) * k, oc[1] + Math.sin(t) * k, 0]; const an = [0, 1, 2, 3, 4]; const f = (k, u) => [1.5, 1.76, 2.15, 2.15 + (k - 2.15) * 0.62, k][u]
    for (let i = 0; i < A.length - 1; i++) { const k0 = borde(A[i]); const k1 = borde(A[i + 1]); for (let j = 0; j < 4; j++) M.cuad(P(A[i], f(k0, an[j])), P(A[i], f(k0, an[j + 1])), P(A[i + 1], f(k1, an[j + 1])), P(A[i + 1], f(k1, an[j])), { n: [0, 0, 1] }) }
  }
  // zócalo gris a los lados de la puerta
  M.mat('revoco', ZOC); for (const [a, b] of [[-4.15, -1.8], [1.8, 4.15]]) zocalo(M, a, b, 2.05, 0.05)
  M.mat('cal', CAL)
  // óculo: aro ancho moldurado, derrame, cristales radiales de color y tela de hierro
  rosca(M, M.lod ? [[1.56, 0], [1.56, 0.12], [ro, 0.1]] : [[1.58, 0], [1.58, 0.07], [1.5, 0.13], [1.46, 0.09], [1.13, 0.09], [1.1, 0.14], [ro, 0.14], [ro, -0.3]], ...oc, { a1: Math.PI * 2, n: 32 })
  const vz = M.lod ? 0.06 : -0.24; const tinte = ['#41304a', '#2c4a5c', '#5a4a26', '#2f4a38', '#54302e', '#2c3f5e', '#5a4a26', '#3b3a52']
  M.en(...oc, vz, 0, () => {
    for (let i = 0; i < 8; i++) { M.mat('vidrio', tinte[i]); const a = i / 8 * Math.PI * 2 + Math.PI / 8; const p = arcoP(0, 0, ro, a, a + Math.PI / 4, M.lod ? 1 : 4); plano(M, [[0, 0], ...p]) }
    if (M.lod) return
    M.mat('cal', '#d8d3c6'); for (let i = 0; i < 8; i++) M.gira('z', i / 8 * Math.PI * 2 + Math.PI / 8, () => M.caja(0.2, -0.022, 0, ro, 0.022, 0.06, 'tid'))
    rosca(M, [[0.24, 0], [0.24, 0.08], [0.17, 0.08], [0.17, 0]], 0, 0, { a1: Math.PI * 2, n: 14 }); M.caja(-0.16, -0.025, 0, 0.16, 0.025, 0.06, 't'); M.caja(-0.025, -0.16, 0, 0.025, 0.16, 0.06, 't')
  })
  // portada abocinada: arquivolta con guardapolvo, segundo arco retranqueado, impostas, plintos y puerta
  M.mat('cal', CAL); const yp = 2.1
  rosca(M, M.lod ? [[1.8, 0], [1.8, 0.16], [1.23, 0.16]] : [[1.82, 0], [1.82, 0.16], [1.74, 0.22], [1.68, 0.15], [1.3, 0.13], [1.23, 0.13], [1.23, -0.05]], 0, yp, { n: 24, pie: -1 })
  if (!M.lod) {
    M.en(0, 0, -0.3, 0, () => { M.muro(-1.4, -0.2, 1.4, 3.5, [{ x: -0.83, y: 0, w: 1.66, h: 2.93, arco: 'medio', pasos: 16 }], { prof: 0.35 }) })
    for (const s of [-1, 1]) { const c = (a, b) => s > 0 ? [a, b] : [-b, -a]; let [a, b] = c(0.79, 1.24); M.caja(a, yp - 0.12, -0.3, b, yp + 0.06, -0.1, 't'); [a, b] = c(0.8, 1.24); M.caja(a, -0.2, -0.3, b, 0.62, -0.16, 'tb'); [a, b] = c(1.2, 1.88); M.caja(a, -1, 0, b, 0.78, 0.36, 'tb'); M.caja(a + 0.03, 0.78, 0, b - 0.03, 0.86, 0.3, 'tb') }
    M.mat('sillar', '#c9c1b0'); M.caja(-1.22, -1, -0.65, 1.22, 0.02, 0.05, 't'); M.caja(-1.3, -1, 0.05, 1.3, -0.12, 0.42, 't')
    // hojas de tablero gris azulado y montante de medio punto con cristal claro
    M.en(0, 0, -0.62, 0, () => {
      M.mat('madera', PUERTA); for (const s of [0, 1]) { const x0 = s ? 0.006 : -0.83; const x1 = s ? 0.83 : -0.006; M.cuad([x0, 0.03, 0], [x1, 0.03, 0], [x1, yp, 0], [x0, yp, 0]); for (const [y0, y1] of [[0.14, 0.72], [0.82, 1.4], [1.5, 2.02]]) M.caja(x0 + 0.1, y0, 0, x1 - 0.1, y1, 0.03, 't') }
      M.caja(-0.83, yp - 0.03, 0, 0.83, yp + 0.07, 0.08, 't'); M.caja(-0.03, 0.03, 0, 0.03, yp, 0.045, 'tba')
      M.mat('vidrio').cuad([-0.83, yp, 0], [0.83, yp, 0], [0.83, 2.95, 0], [-0.83, 2.95, 0]); M.mat('madera', PUERTA); for (const t of [45, 90, 135]) M.gira('z', t * Math.PI / 180, () => M.caja(0, -0.02, 0, 0.85, 0.02, 0.05, 'tid'), [0, yp, 0])
      M.mat('cromo', '#8d7440').esfera(0.09, 1.05, 0.06, 0.03, 6)
    })
    // brazo con farol sobre la puerta (se ve en la 155 y la 70)
    M.mat('metal', '#2b2f30').tubo([[0, 4.75, 0], [0, 4.95, 0.35], [0, 4.92, 0.8], [0, 4.72, 1.0]], 0.02, 5); M.en(0, 0, 1.0, 0, () => M.torno([[0.02, 4.74], [0.06, 4.7], [0.17, 4.58], [0.18, 4.55]].reverse(), 10)); M.mat('cal', '#fff6dc').esfera(0, 4.53, 1.0, 0.07, 8)
  } else { M.mat('madera', PUERTA); plano(M, [[-0.83, 0], [0.83, 0], ...arcoP(0, yp, 0.83, 0, Math.PI, 5)], 0.17) }
  // retorno lateral del cuerpo de la fachada y columnas
  M.mat('cal', CAL); for (const s of [1, -1]) M.en(s * 4.85, 0, s > 0 ? 0 : -0.9, s * Math.PI / 2, () => M.cuad([0, -1, 0], [0.9, -1, 0], [0.9, 6.75, 0], [0, 6.75, 0]))
  for (const s of [-1, 1]) {
    fuste(M, s * 4.45, cor, 0.85, 6.62, 0.26); fuste(M, s * 5.12, -0.45, 0.85, 6.42, 0.24)
    const c = (a, b) => s > 0 ? [a, b] : [-b, -a]; let [a, b] = c(3.98, 4.93); M.mat('cal', CAL)
    M.caja(a, 6.62, 0, b, 6.74, 0.8, 't'); M.caja(a - 0.09, 6.74, 0, b + 0.09, 7.02, 0.9, 't'); M.caja(a, 7.02, 0, b, YS, 0.8, 'tb') // ábaco e imposta
    ;[a, b] = c(4.2, 5.5); const e = s > 0 // machón volado que descansa en la segunda columna, con la panza achaflanada
    M.caja(a, 6.8, -1.3, b, 8.75, 0.12, 'b'); const i0 = e ? a : a + 0.22; const i1 = e ? b - 0.22 : b
    M.cuad([i0, 6.42, -0.1], [i1, 6.42, -0.1], [b, 6.8, 0.12], [a, 6.8, 0.12]); M.cuad([i1, 6.42, -1.1], [i0, 6.42, -1.1], [a, 6.8, -1.3], [b, 6.8, -1.3]); M.cuad([i0, 6.42, -1.1], [i1, 6.42, -1.1], [i1, 6.42, -0.1], [i0, 6.42, -0.1])
    if (e) M.cuad([i1, 6.42, -0.1], [i1, 6.42, -1.1], [b, 6.8, -1.3], [b, 6.8, 0.12]); else M.cuad([i0, 6.42, -1.1], [i0, 6.42, -0.1], [a, 6.8, 0.12], [a, 6.8, -1.3])
    M.caja(a - (e ? 0 : 0.04), 8.75, -1.34, b + (e ? 0.04 : 0), 8.84, 0.16, 'b')
  }
  // escalones detrás del arco
  const esc = [[4.45, 10.3], [3.75, 11.25], [2.75, 11.72], [1.85, 11.97]]; const der = []; esc.forEach(([x, y], i) => { der.push([x, i ? esc[i - 1][1] : 6.9], [x, y]) })
  for (const [y0, z0, z1] of [[8.7, -0.7, -0.12], [6.9, -1.25, -0.7]]) { der[0][1] = y0; M.perfil([[-4.45, y0], ...der, ...der.slice(1).reverse().map(p => [-p[0], p[1]])], z0, z1) }
  if (!M.lod) esc.forEach(([x, y], i) => { const d = i < 3 ? esc[i + 1][0] : 0; if (d) { M.caja(d, y, -1.29, x + 0.04, y + 0.07, -0.08, 'i'); M.caja(-x - 0.04, y, -1.29, -d, y + 0.07, -0.08, 'd') } else M.caja(-x - 0.04, y, -1.29, x + 0.04, y + 0.07, -0.08, '') })
  // gran arco de medio punto: rosca moldurada que vuela sobre el paño
  M.mat('cal', CAL); rosca(M, M.lod ? [[R, -0.12], [R, 0.72], [4.12, 0.3], [4.12, 0]] : [[R - 0.05, -0.13], [R, 0.02], [R, 0.66], [R - 0.05, 0.72], [R - 0.17, 0.72], [R - 0.19, 0.64], [R - 0.3, 0.62], [R - 0.42, 0.44], [R - 0.46, 0.3], [R - 0.7, 0.28], [R - 0.76, 0.2], [R - 0.78, 0]], 0, YS, { n: 40 })
}

function espadana (M) {
  const y0 = 12.02; const z0 = -1.12; const z1 = -0.14; M.mat('cal', CAL)
  const n = M.lod ? 3 : 12
  const arco = (cx, w, top, hw, htop) => { const ro = w / 2; const ri = hw / 2; const yo = top - ro; const yi = htop - ri; M.perfil([[cx - ro, y0], [cx - ri, y0], ...arcoP(cx, yi, ri, Math.PI, 0, n), [cx + ri, y0], [cx + ro, y0], ...arcoP(cx, yo, ro, 0, Math.PI, n)], z0, z1); if (!M.lod) rosca(M, [[ro + 0.02, z1 - 0.12], [ro + 0.05, z1 - 0.1], [ro + 0.05, z1 + 0.05], [ro - 0.05, z1 + 0.05], [ro - 0.07, z1]], cx, yo, { n: 14, pie: y0 }) }
  arco(-1.17, 0.96, 14.05, 0.52, 13.67); arco(1.17, 0.96, 14.05, 0.52, 13.67)
  M.en(0, 0, 0.06, 0, () => arco(0, 1.56, 14.9, 0.92, 14.53))
  M.en(0, -0.15, 0, 0, () => {
  M.caja(-0.13, 15.0, -0.7, 0.13, 15.12, -0.44, 'b'); M.caja(-0.07, 15.12, -0.65, 0.07, 16.12, -0.49, 'b'); M.caja(-0.36, 15.66, -0.65, 0.36, 15.8, -0.49, '')
  if (M.lod) return
  // campana con yugo de hierro
  M.mat('metal', '#4a3428'); M.caja(-0.46, 13.62, -0.62, 0.46, 13.72, -0.5); M.caja(-0.2, 13.72, -0.6, 0.2, 13.9, -0.52); M.caja(-0.05, 13.9, -0.59, 0.05, 14.05, -0.53); for (const s of [-1, 1]) M.tubo([[s * 0.2, 13.86, -0.56], [s * 0.33, 13.8, -0.56], [s * 0.34, 13.4, -0.56]], 0.025, 5)
  M.mat('metal', '#6d6a45').en(0, 0, -0.56, 0, () => { M.torno([[0.31, 12.98], [0.3, 13.03], [0.235, 13.12], [0.19, 13.3], [0.175, 13.45], [0.12, 13.55], [0, 13.6]], 14); M.torno([[0.02, 13.3], [0.2, 13.1], [0.29, 12.98]], 14) }); M.cilindro(0, 12.86, -0.56, 0.035, 13.2, 0.02, 6)
  })
}

function nave (M) {
  const x = 5.0; const z0 = -0.8; const z1 = -30; const Lg = z0 - z1; const yc = 6.45
  const lado = (s, vent) => M.en(s * x, 0, s > 0 ? z0 : z1, s * Math.PI / 2, () => { // x local 0..Lg; delante es 0 a la derecha y Lg a la izquierda
    const u = v => s > 0 ? v : Lg - v; const h = vent.map(([v, y]) => ({ x: u(v) - 0.45, y, w: 0.9, h: 1.7, arco: 'medio', pasos: 8 }))
    M.mat('cal', CAL); pared(M, 0, -1, Lg, 6.95, h, { lx: [0.8, 9.3, 10.4, 18.8, 19.9, Lg - 0.8] }); for (const q of h) { if (M.lod) lejosArco(M, q, 'vidrio'); else { M.mat('vidrio').cuad([q.x, q.y, -0.2], [q.x + 0.9, q.y, -0.2], [q.x + 0.9, q.y + 1.7, -0.2], [q.x, q.y + 1.7, -0.2]); M.mat('metal', '#3a3a36'); for (const t of [0.3, 0.6]) M.caja(q.x + t - 0.015, q.y, -0.18, q.x + t + 0.015, q.y + 1.7, -0.14, 'tab'); for (const t of [0.6, 1.2]) M.caja(q.x, q.y + t, -0.18, q.x + 0.9, q.y + t + 0.03, -0.14, 'tid') } }
    M.mat('cal', CAL)
    if (!M.lod) { for (const v of [0.35, 9.9, 19.4, Lg - 0.35]) { const c = u(v); M.caja(c - 0.35, -1, 0, c + 0.35, 5.6, 0.09, 'tb') } M.caja(0, 5.6, 0, Lg, yc, 0.09, 'tid'); for (let i = 0; i < Lg / 0.62 - 1; i++) M.caja(0.3 + i * 0.62, yc - 0.03, 0.09, 0.52 + i * 0.62, yc + 0.12, 0.22, 'ta') } // paños rehundidos y dentellones
    barre(M, M.lod ? [[0, yc], [0.34, yc + 0.3], [0.34, 6.95], [0, 6.95]] : [[0, yc + 0.1], [0.24, yc + 0.12], [0.26, yc + 0.24], [0.36, yc + 0.34], [0.36, 6.95], [0, 6.97]], [[s > 0 ? 0.45 : 0, 0], [s > 0 ? Lg : Lg - 0.45, 0]])
    M.en(0, 0, 0.12, 0, () => cresteria(M, s > 0 ? 0.4 : 0, s > 0 ? Lg : Lg - 0.4, 6.95))
  })
  lado(1, [[24.6 - 5, 3.2]]); lado(-1, [[14.6, 4.4], [23.5, 4.4]])
  M.en(0, 0, z1, Math.PI, () => { // testero
    const h = { x: -0.6, y: 4, w: 1.2, h: 2, arco: 'medio', pasos: 8 }; M.mat('cal', CAL); pared(M, -x, -1, x, 6.95, [h]); if (M.lod) lejosArco(M, h, 'vidrio'); else { M.mat('vidrio').cuad([-0.6, 4, -0.2], [0.6, 4, -0.2], [0.6, 6, -0.2], [-0.6, 6, -0.2]); M.mat('metal', '#3a3a36').caja(-0.02, 4, -0.19, 0.02, 6, -0.14, 'tab') }
    M.mat('cal', CAL); barre(M, [[0, yc], [0.24, yc + 0.12], [0.36, yc + 0.34], [0.36, 6.95], [0, 6.97]], [[-x, 0], [x, 0]]); M.en(0, 0, 0.12, 0, () => cresteria(M, -x, x, 6.95))
  })
  // tejado de teja a dos aguas con faldón al fondo
  const xe = 4.86; const ye = 7.05; const yr = 10.25; const zr = z1 + 5; M.mat('teja'); const n = [3.2, 4.86]
  const T = (a, b, c, d, nor, u) => M.cuad(a, b, c, d, { n: nor, uv: [a, b, c, d].map(u) }); const k = Math.hypot(...n) / n[1]
  T([xe, ye, -1.2], [xe, ye, z1 + 0.1], [0, yr, zr], [0, yr, -1.2], [n[0], n[1], 0], p => [-p[2], (xe - p[0]) * k]); T([-xe, ye, z1 + 0.1], [-xe, ye, -1.2], [0, yr, -1.2], [0, yr, zr], [-n[0], n[1], 0], p => [p[2], (xe + p[0]) * k])
  const kz = Math.hypot(3.2, 4.9) / 4.9; const V = [[xe, ye, z1 + 0.1], [-xe, ye, z1 + 0.1], [0, yr, zr]]; M.tri(...V, { uv: V.map(p => [-p[0], (p[2] - z1) * kz]) })
  if (!M.lod) { M.mat('teja', '#a3664c'); for (const l of [[[0, yr, -1.25], [0, yr, zr]], [[0, yr, zr], [xe, ye, z1 + 0.1]], [[0, yr, zr], [-xe, ye, z1 + 0.1]]]) M.tubo(l, 0.11, 6) }
  // sacristía saliente al fondo, a la derecha
  M.mat('cal', CAL); M.caja(5.0, -1, -30, 6.1, 5.4, -24.4, 'ib'); if (!M.lod) M.caja(5.0, 5.4, -30.06, 6.18, 5.55, -24.32, 'i')
}

function enlace (M) { // cuerpo bajo retranqueado entre convento e iglesia
  const a = -9.4; const b = -4.85; const h = [{ x: a + 0.55, y: 0.1, w: 1.1, h: 2.7, arco: 'medio', pasos: 8 }, { x: a + 2.6, y: 1.6, w: 1.0, h: 1.7, arco: 'medio', pasos: 8 }]
  M.en(0, 0, -1.7, 0, () => {
    M.mat('cal', CAL); pared(M, a, -1, b, 5.1, h); if (M.lod) h.forEach(q => lejosArco(M, q, 'vidrio')); else { ventanaArco(M, h[1], {}); M.mat('madera', PUERTA).cuad([h[0].x, 0.1, -0.2], [h[0].x + 1.1, 0.1, -0.2], [h[0].x + 1.1, 2.8, -0.2], [h[0].x, 2.8, -0.2]); M.caja(h[0].x + 0.52, 0.1, -0.2, h[0].x + 0.58, 2.8, -0.17, 'tab') }
    M.mat('cal', CAL); barre(M, [[0, 4.45], [0.1, 4.52], [0.1, 4.62], [0, 4.66]], [[a, 0], [b, 0]]); M.caja(a, 5.1, -0.25, b, 5.18, 0.05, 'id')
  })
  M.mat('azotea').poligono([[a, -5], [b, -5], [b, -1.95], [a, -1.95]], 4.7); M.mat('cal', CAL).en(0, 0, -1.95, Math.PI, () => M.cuad([-b, 4.7, 0], [-a, 4.7, 0], [-a, 5.1, 0], [-b, 5.1, 0]))
  // piso alto con galería en sombra y tejadillo de una agua
  M.en(0, 0, -5, 0, () => { const g = [{ x: a + 0.5, y: 5.5, w: 1.6, h: 1.8 }, { x: a + 2.5, y: 5.5, w: 1.5, h: 1.8 }]; M.mat('cal', CAL).muro(a, 4.7, b, 7.8, g, { prof: 0.3 }); for (const q of g) { M.mat('vidrio').cuad([q.x, q.y, M.lod ? 0.03 : -0.3], [q.x + q.w, q.y, M.lod ? 0.03 : -0.3], [q.x + q.w, q.y + q.h, M.lod ? 0.03 : -0.3], [q.x, q.y + q.h, M.lod ? 0.03 : -0.3]); if (!M.lod) { M.mat('madera', '#dfdccf'); for (const t of [0, 0.33, 0.66, 1]) { const c = q.x + 0.03 + (q.w - 0.06) * t; M.caja(c - 0.03, q.y, -0.3, c + 0.03, q.y + q.h, -0.24, 'tab') } M.caja(q.x, q.y + 1.2, -0.3, q.x + q.w, q.y + 1.26, -0.24, 'tid') } } })
  M.mat('teja'); const k = Math.hypot(5.4, 1.5) / 5.4; const q = [[a, 7.75, -4.55], [b - 0.1, 7.75, -4.55], [b - 0.1, 9.25, -9.95], [a, 9.25, -9.95]]; M.cuad(...q, { uv: q.map(p => [p[0], -p[2] * k]) }); M.mat('cal', CAL).caja(a, 7.62, -4.55, b - 0.1, 7.74, -4.5, 'idt'); M.cuad([a, 7.62, -5], [b, 7.62, -5], [b, 7.62, -4.55], [a, 7.62, -4.55], { n: [0, -1, 0] })
  M.en(0, 0, -10, Math.PI, () => M.cuad([-b, -1, 0], [-a, -1, 0], [-a, 9.25, 0], [-b, 9.25, 0]))
  // tapia baja a haces con la calle
  M.caja(a, -1, -0.2, -4.9, 1.95, 0.02, 'bi'); M.mat('cal', '#e6e0d2').caja(a, 1.95, -0.25, -4.9, 2.05, 0.07, 'i')
}

function convento (M) {
  const x1 = -9.4; const x0 = -42.4; const D = 12; const top = 12
  const ejes = [1.35, 4.75, 8.4, 12.75, 16.5, 20.2, 24.0, 27.8, 31.45].map(v => x1 - v); const W = 1.24
  const alto = ejes.map((c, i) => ({ x: c - W / 2, y: 8.95, w: W, h: 2.0, arco: 'medio', pasos: 10, abre: [1, 0, 1, 2, 0, 0, 3, 0, 1][i] }))
  const bajo = ejes.map((c, i) => i === 1 ? { x: c - 0.65, y: 0.72, w: 1.3, h: 3.33, arco: 'medio', pasos: 10, puerta: 1 } : { x: c - W / 2, y: 2.05, w: W, h: 2.0, arco: 'medio', pasos: 10, abre: [0, 0, 0, 0, 1, 0, 0, 2, 0][i] })
  M.mat('cal', CAL); const ojos = ejes.slice(0, 3); const lo = 0.55; const yo = 5.95
  pared(M, x0, -1, x1, top, [...alto, ...bajo, ...ojos.map(c => ({ x: c - lo, y: yo - lo, w: 2 * lo, h: 2 * lo, liso: 1 }))], { prof: 0.24, ly: [1.5, 7.9, 8.6, 11.6] })
  for (const c of ojos) {
    const r = 0.36; const n = 16
    if (M.lod) { M.mat('vidrio'); plano(M, arcoP(c, yo, 0.4, 0, Math.PI * 7 / 4, 7), 0.03); continue }
    M.mat('cal', CAL); const P = i => { const t = i / n * Math.PI * 2; const a = Math.cos(t); const e = Math.sin(t); const k = lo / Math.max(Math.abs(a), Math.abs(e)); return [[c + a * k, yo + e * k, 0], [c + a * r, yo + e * r, 0]] }
    for (let i = 0; i < n; i++) { const [a, b] = P(i); const [p, q] = P(i + 1); M.cuad(b, a, p, q, { n: [0, 0, 1] }) }
    rosca(M, [[0.5, 0], [0.5, 0.05], [0.38, 0.05], [r, 0], [r, -0.24]], c, yo, { a1: Math.PI * 2, n }); M.mat('vidrio').cuad([c - r, yo - r, -0.2], [c + r, yo - r, -0.2], [c + r, yo + r, -0.2], [c - r, yo + r, -0.2]); M.mat('madera', '#dfdccf').caja(c - 0.02, yo - r, -0.2, c + 0.02, yo + r, -0.16, 'tab')
  }
  for (const h of [...alto, ...bajo]) if (!h.puerta) ventanaArco(M, h, { abre: h.abre })
  // puerta del convento: guardapolvo de arco y escalones
  const p = bajo[1]; const cp = p.x + 0.65
  if (M.lod) lejosArco(M, p, 'madera', '#5e6f73'); else {
    M.en(p.x, p.y, -0.24, 0, () => { const s = 2.68; M.mat('vidrio').cuad([0, s, 0], [1.3, s, 0], [1.3, 3.35, 0], [0, 3.35, 0]); M.mat('madera', PUERTA); M.caja(0, s - 0.04, 0, 1.3, s + 0.05, 0.07, 't'); M.caja(0.63, s, 0, 0.67, 3.35, 0.05, 'tab'); for (const a of [0.006, 0.656]) { M.cuad([a, 0, 0], [a + 0.638, 0, 0], [a + 0.638, s, 0], [a, s, 0]); for (const [u, v] of [[0.12, 0.8], [0.92, 1.7], [1.82, 2.52]]) M.caja(a + 0.1, u, 0, a + 0.54, v, 0.03, 't') } M.mat('cromo', '#8d7440').esfera(0.73, 1.1, 0.05, 0.03, 6) })
    M.mat('cal', CAL); rosca(M, [[1.0, 0], [1.0, 0.09], [0.9, 0.06], [0.88, 0]], cp, 3.4, { n: 14, a0: 0.12, a1: Math.PI - 0.12 })
  }
  M.mat('sillar', '#c9c1b0'); for (let i = 0; i < (M.lod ? 1 : 4); i++) M.caja(cp - 0.85, -1, 0, cp + 0.85, 0.7 - i * 0.18, 0.3 + i * 0.28, 'tb')
  // zócalo gris, impostas y azotea
  M.mat('revoco', ZOC); for (const [a, b] of [[x0, cp - 0.86], [cp + 0.86, x1]]) zocalo(M, a, b, 1.5)
  const giro = [[x0, -D], [x0, 0], [x1, 0], [x1, -D]]
  M.mat('cal', '#ddd6c6'); for (const y of [8.25, 11.95]) barre(M, M.lod ? [[0, y], [0.12, y + 0.05], [0.12, y + 0.15], [0, y + 0.18]] : [[0, y - 0.03], [0.05, y], [0.06, y + 0.05], [0.13, y + 0.09], [0.13, y + 0.16], [0, y + 0.2]], giro)
  M.mat('azotea').poligono([[x0 + 0.2, 0.2 - D], [x1 - 0.2, 0.2 - D], [x1 - 0.2, -0.2], [x0 + 0.2, -0.2]], top)
  M.mat('cal', CAL); const g = 0.25; const yt = 12.85; for (const [a, b, c, d, s] of [[x0, -g, x1, 0, 'b'], [x0, -D, x1, g - D, 'b'], [x0, g - D, x0 + g, -g, 'bft'], [x1 - g, g - D, x1, -g, 'bft']]) M.caja(a, top, b, c, yt, d, s)
  if (!M.lod) { M.mat('cal', '#ddd6c6'); barre(M, [[0, yt], [0.05, yt], [0.05, yt + 0.07], [-0.3, yt + 0.07]], [...giro, [x0, -D]].slice(0, 4)) }
  // costados y trasera
  M.en(x1, 0, 0, Math.PI / 2, () => { const h = { x: 3.4, y: 8.7, w: 0.8, h: 1.9, arco: 'medio', pasos: 8 }; M.mat('cal', CAL); pared(M, 0, -1, D, top, [h]); ventanaArco(M, h, { fina: false }) })
  M.en(x0, 0, -D, -Math.PI / 2, () => { const h = [2.4, 6, 9.6].flatMap((c, i) => [{ x: c - W / 2, y: 8.95, w: W, h: 2, arco: 'medio', pasos: 8, abre: i & 1 }, { x: c - W / 2, y: 2.05, w: W, h: 2, arco: 'medio', pasos: 8 }]); M.mat('cal', CAL); pared(M, 0, -1, D, top, h, { prof: 0.24 }); h.forEach(q => ventanaArco(M, q, { abre: q.abre, fina: false })); M.mat('revoco', ZOC); zocalo(M, 0, D, 1.5) })
  M.en(0, 0, -D, Math.PI, () => { const h = ejes.filter((_, i) => i !== 1).flatMap((c, i) => [{ x: -c - 0.55, y: 9, w: 1.1, h: 1.7, arco: 'medio', pasos: 6, abre: i % 3 === 1 ? 2 : 0 }, { x: -c - 0.55, y: 2.1, w: 1.1, h: 1.7, arco: 'medio', pasos: 6 }]); M.mat('cal', CAL); pared(M, -x1, -1, -x0, top, h); h.forEach((q, i) => { if (!M.lod || i % 2 === 0) ventanaArco(M, q, { abre: q.abre, fina: false }) }) })
  // casetón de la escalera con la espalda curva (155 y 70) y chimenea
  M.en(x1 - 5.3, 0, 0, 0, () => { M.mat('cal', CAL).perfil([[0, top], [3.1, top], [2.95, 13.3], [2.6, 14], [2.1, 14.3], [0, 14.3]], -6.4, -3.4); if (!M.lod) M.mat('madera', PUERTA).en(0, 0, -6.4, -Math.PI / 2, () => M.cuad([0.9, top, 0.02], [1.8, top, 0.02], [1.8, top + 1.95, 0.02], [0.9, top + 1.95, 0.02])) })
  M.mat('cal', CAL).caja(x0 + 8, top, -9.6, x0 + 8.7, 13.7, -9, 'b')
}

export function construye (M) { hastial(M); espadana(M); nave(M); enlace(M); convento(M) }
