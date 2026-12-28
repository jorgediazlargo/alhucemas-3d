// Instituto Español Melchor de Jovellanos (antes Capitanía / Comandancia). Fachada en z=0, jardín hacia +z.
// Medidas sacadas de la foto 73 (59 px/m) y los detalles de la 18 y la 28. Siete arcos, 3,40 m entre ejes.
import { HUECO } from '../hojas.mjs'
import { pon } from '../bob.mjs'
export const id = 'instituto'
const L = 12.9 // media fachada
const F = 18 // fondo
const J = 17 // jardín delante
const B = 0.85 // altura del basamento
const PASO = 3.4
const PISO = 5.67; const ALERO = 11.15 // sobre el basamento
export const huella = [[-L, -F], [L, -F], [L, J], [-L, J]]
export const vistas = [
  { desde: [0.3, 1.7, 33], a: [0, 6.1, 0], fov: 41, hora: 16, foto: 73 },
  { desde: [-0.8, 3, 9.5], a: [0.2, 9.9, 0], fov: 60, hora: 15, foto: 18 },
  { desde: [-1.5, 1.7, 22], a: [4.6, 5.4, 0], fov: 46, hora: 15.5, foto: 28 },
  { desde: [27, 15, 30], a: [0, 4, -3], fov: 52, hora: 16 },
  { desde: [-26, 13, -36], a: [0, 5, -9], fov: 50, hora: 9 },
  { desde: [2.4, 2.5, -1.9], a: [13, 3, -2.1], fov: 70, hora: 16 },
  { desde: [6.6, 1.7, 6.2], a: [2.4, 3.6, 0], fov: 66, hora: 11 },
  { desde: [-3.6, 1.7, 13.5], a: [-1.2, 9.6, 0], fov: 37, hora: 14, foto: 18 }]
export const luces = [[-6.8, B + 3.9, -2, 0.9], [0, B + 3.9, -2, 1.1], [6.8, B + 3.9, -2, 0.9], [-4.6, 3.3, 7, 1], [4.6, 3.3, 7, 1]]
export const arboles = [['eucalipto', -7.6, 13.2, 1.05], ['eucalipto', -7, 8.6, 0.85], ['eucalipto', -11, 10, 1.1], ['eucalipto', -11.2, 5.4, 0.9], ['eucalipto', 7.4, 8.4, 0.85], ['eucalipto', 8.2, 13.4, 1.1], ['eucalipto', 11.2, 9.8, 1.05], ['eucalipto', 11.3, 5.2, 0.85]]

const CREMA = '#fdf0cc'; const PILAR = '#fbf3de'; const LAD = '#987962'; const AZUL = '#5270bb'; const LOZA = '#dde4f2'; const OSCURO = '#3b2a20'; const HIERRO = '#1f2426'
const TAU = Math.PI * 2

// ---------- útiles (también los usa intervenciones.mjs) ----------
export const lado = (M, x0, z0, x1, z1, k, f) => { // cara k de una planta rectangular: 0 frente, 1 derecha, 2 detrás, 3 izquierda. f(largo) dibuja con x de 0 a largo, de izquierda a derecha vista desde fuera
  const w = x1 - x0; const d = z1 - z0
  if (k === 0) M.en(x0, 0, z1, 0, () => f(w)); if (k === 1) M.en(x1, 0, z1, Math.PI / 2, () => f(d)); if (k === 2) M.en(x1, 0, z0, Math.PI, () => f(w)); if (k === 3) M.en(x0, 0, z0, -Math.PI / 2, () => f(d))
}
export function arcos (M, x0, x1, lista, yS, yT, zf, zb, { pasos = 14, dorso = true } = {}) { // muro con arcos de medio punto que apoyan en algo de debajo. lista: [{c,r}] de izquierda a derecha
  const n = M.lod ? 4 : pasos; let x = x0
  const plano = (a, b) => { M.cuad([a, yS, zf], [b, yS, zf], [b, yT, zf], [a, yT, zf]); if (dorso) M.cuad([b, yS, zb], [a, yS, zb], [a, yT, zb], [b, yT, zb]); if (!M.lod) M.cuad([a, yS, zb], [b, yS, zb], [b, yS, zf], [a, yS, zf]) }
  for (const { c, r } of lista) {
    if (c - r > x + 0.001) plano(x, c - r)
    const P = i => [c - Math.cos(i / n * Math.PI) * r, yS + Math.sin(i / n * Math.PI) * r]
    for (let i = 0; i < n; i++) { const a = P(i); const b = P(i + 1); M.cuad([a[0], a[1], zf], [b[0], b[1], zf], [b[0], yT, zf], [a[0], yT, zf]); if (dorso) M.cuad([b[0], b[1], zb], [a[0], a[1], zb], [a[0], yT, zb], [b[0], yT, zb]); if (!M.lod) M.cuad([a[0], a[1], zb], [b[0], b[1], zb], [b[0], b[1], zf], [a[0], a[1], zf]) }
    x = c + r
  }
  if (x1 > x + 0.001) plano(x, x1)
}
export function arquivolta (M, c, y, r, g, z, sale = 0.05, n = 16, canto = true) { // moldura que sigue el arco
  if (M.lod) return
  for (let i = 0; i < n; i++) { const p = (t, q) => [c - Math.cos(t / n * Math.PI) * q, y + Math.sin(t / n * Math.PI) * q]; const a = p(i, r); const b = p(i + 1, r); const e = p(i + 1, r + g); const d = p(i, r + g); const Z = z + sale; M.cuad([...a, Z], [...b, Z], [...e, Z], [...d, Z], { n: [0, 0, 1] }); M.cuad([...d, Z], [...e, Z], [...e, z], [...d, z]); if (canto) M.cuad([...a, z], [...b, z], [...b, Z], [...a, Z]) }
}
export function cinta (M, pts, g, z, { doble = false } = {}) { // trazo plano sobre z por una lista [[x,y]...]: dibujo de azulejo o pletina de hierro
  const q = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)]; const b = pts[Math.min(pts.length - 1, i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const w = (typeof g === 'function' ? g(i / (pts.length - 1)) : g) / 2; return [p, -(b[1] - a[1]) / l * w, (b[0] - a[0]) / l * w] })
  for (let i = 0; i < q.length - 1; i++) { const [a, ax, ay] = q[i]; const [b, bx, by] = q[i + 1]; const A = [a[0] - ax, a[1] - ay, z]; const C = [b[0] - bx, b[1] - by, z]; const D = [b[0] + bx, b[1] + by, z]; const E = [a[0] + ax, a[1] + ay, z]; M.cuad(A, C, D, E, { n: [0, 0, 1] }); if (doble) M.cuad(C, A, E, D, { n: [0, 0, -1] }) }
}
export const roleo = (x, y, r, t0, vueltas, n = 12, s = 1) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; const a = t0 + s * t * vueltas * TAU; const q = r * (1 - t * 0.82); return [x + Math.cos(a) * q, y + Math.sin(a) * q] })
export const disco = (M, x, y, r, z, n = 10) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; const b = (i + 1) / n * TAU; M.tri([x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z]) } }
export function seto (M, H, x0, z0, x1, z1, h, azar, { hueco, color = '#54733c', tam = 0.55, dens = 5, y = 0 } = {}) { // seto recortado: bulto oscuro y hojas por fuera
  M.mat('liso', '#26351b').caja(x0 + 0.06, y, z0 + 0.06, x1 - 0.06, y + h - 0.08, z1 - 0.06, 'b')
  if (M.lod) return
  const c = color.match(/\w\w/g).map(v => parseInt(v, 16) / 255); const w = x1 - x0; const d = z1 - z0
  const pon = (px, py, pz, n) => { const e = tam * (0.75 + azar() * 0.5) / 2; const g = azar() * TAU; const k = 0.75 + azar() * 0.45; H.mat('liso', c.map(v => Math.min(1, v * k))); const u = Math.abs(n[1]) > 0.5 ? [1, 0, 0] : [n[2], 0, -n[0]]; const v = Math.abs(n[1]) > 0.5 ? [0, 0, -1] : [0, 1, 0]; const a = u.map((q, i) => (q * Math.cos(g) + v[i] * Math.sin(g)) * e); const b = u.map((q, i) => (-q * Math.sin(g) + v[i] * Math.cos(g)) * e); const t = [0, 1, 2].map(() => (azar() - 0.5) * 0.16); const p = [px, py, pz]; const q = (s, r) => p.map((o, i) => o + a[i] * s + b[i] * r + n[i] * (s * t[0] + r * t[1])); const [u0, v0, u1, v1] = hueco; H.cuad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), { uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], n: [n[0] + t[0], n[1] + 0.35, n[2] + t[1]] }) }
  const cara = (A, f) => { const m = Math.ceil(A * dens); for (let i = 0; i < m; i++) f((i + azar()) / m, azar()) }
  cara(w * d, (a, b) => pon(x0 + w * a, y + h - 0.03, z0 + d * b, [0, 1, 0])); cara(w * h, (a, b) => pon(x0 + w * a, y + h * b * 0.95, z1 - 0.03, [0, 0, 1])); cara(w * h, (a, b) => pon(x0 + w * a, y + h * b * 0.95, z0 + 0.03, [0, 0, -1])); cara(d * h, (a, b) => pon(x1 - 0.03, y + h * b * 0.95, z0 + d * a, [1, 0, 0])); cara(d * h, (a, b) => pon(x0 + 0.03, y + h * b * 0.95, z0 + d * a, [-1, 0, 0]))
}
export function farolJardin (M, x, z, alto = 3.1) { // farol clásico de jardín, de fundición
  M.en(x, 0, z, 0, () => {
    M.mat('metal', '#2b3a33').torno([[0.17, 0], [0.17, 0.12], [0.1, 0.2], [0.085, 0.7], [0.05, 0.8], [0.038, alto - 0.5], [0.07, alto - 0.42], [0.03, alto - 0.34]], 8)
    M.mat('liso', '#efe6c8').torno([[0.07, alto - 0.32], [0.14, alto + 0.02]], 6); M.mat('metal', '#2b3a33').torno([[0.17, alto + 0.02], [0.05, alto + 0.16], [0, alto + 0.24]], 6)
  })
}

export const corte = (h, ...ys) => [...h, ...ys.map(y => ({ x: h[0].x, y, w: 0, h: 0 }))] // añade filas de vértices a un muro sin abrir hueco: la sombra se queda en su franja
export const corteX = (hs, de, m) => [...hs, ...de.flatMap(h => [h.x - m, h.x + h.w + m].map(x => ({ x, y: h.y, w: 0, h: 0 })))] // lo mismo en vertical, a m metros de cada hueco: la sombra de cercos y pilastras no se corre por el paño
export function cerrada (M, q, color) { // contraventana de lamas cerrada, sin nada detrás
  if (M.lod) { M.mat('persiana', color).cuad([q.x, q.y, 0.03], [q.x + q.w, q.y, 0.03], [q.x + q.w, q.y + q.h, 0.03], [q.x, q.y + q.h, 0.03]); return }
  const m = q.x + q.w / 2; for (const [a, b] of [[q.x, m - 0.006], [m + 0.006, q.x + q.w]]) { M.mat('madera', color).cuad([a, q.y, -0.09], [b, q.y, -0.09], [b, q.y + q.h, -0.09], [a, q.y + q.h, -0.09]); M.mat('persiana', color); const y = q.y + q.h * 0.44; for (const [u, v] of [[q.y + 0.12, y], [y + 0.1, q.y + q.h - 0.1]]) M.cuad([a + 0.08, u, -0.07], [b - 0.08, u, -0.07], [b - 0.08, v, -0.07], [a + 0.08, v, -0.07]) }
  M.mat('sillar', '#e6dcc4').caja(q.x - 0.06, q.y - 0.06, -0.2, q.x + q.w + 0.06, q.y, 0.06, 't')
}

// ---------- piezas del Instituto ----------
function balaustre (M, x, y, w, alto, z) { // paño de forja con volutas entre barrotes
  M.mat('metal', HIERRO); const n = Math.max(2, Math.round(w / 0.42)); const p = w / n; const r = 0.008
  M.caja(x, y + alto - 0.02, z - 0.02, x + w, y + alto + 0.015, z + 0.02); M.caja(x, y + 0.05, z - 0.012, x + w, y + 0.075, z + 0.012); M.caja(x, y + alto - 0.15, z - 0.008, x + w, y + alto - 0.135, z + 0.008, 'id')
  for (let i = 0; i <= n; i++) M.caja(x + p * i - r, y, z - r, x + p * i + r, y + alto, z + r, 'ab')
  for (let i = 0; i < n; i++) {
    const c = x + p * (i + 0.5); const o = {}; const m = y + (alto - 0.08) / 2
    const k = p / 0.42; for (const s of [-1, 1]) for (const t of [[[0, 0.47], [0.03, 0.66], [0.08, 0.78], [0.14, 0.8], [0.175, 0.73], [0.14, 0.67], [0.1, 0.71]], [[0, 0.42], [0.04, 0.28], [0.09, 0.17], [0.15, 0.15], [0.175, 0.23], [0.13, 0.29], [0.1, 0.24]]]) cinta(M, t.map(([u, v]) => [c + s * u * k, y + v * alto]), 0.018, z, o) // palmeta de la foto 18
    M.caja(c - 0.005, y + 0.07, z - 0.005, c + 0.005, y + alto - 0.14, z + 0.005, 'ab'); M.cuad([c - 0.035, m - 0.03, z + 0.012], [c + 0.035, m - 0.03, z + 0.012], [c + 0.035, m + 0.03, z + 0.012], [c - 0.035, m + 0.03, z + 0.012])
  }
}
function azulejos (M, x, y, w, h, z, { fondo = '#8ea3d2', paso = 0.3, orla = true } = {}) { // paño de loza con dibujo azul; si es muy alargado, el roleo sigue el lado largo
  M.mat('azulejo', fondo).cuad([x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z]); if (M.lod) return
  M.mat('azulejo', '#e6ebf4'); const vert = h > w; const l = vert ? h : w; const g = vert ? w : h; const n = Math.max(1, Math.round(l / paso)); const T = (a, b) => vert ? [x + g / 2 + b, y + a] : [x + a, y + g / 2 + b]; const r = g * 0.3
  for (let i = 0; i < n; i++) { const c = (i + 0.5) * l / n; const s = i % 2 ? 1 : -1; cinta(M, roleo(0, 0, r, 0, 0.95, 4, s).map(p => T(c + p[0] * (vert ? s : 1), p[1] * 0.9 + s * g * 0.04)), g * 0.12, z + 0.006) }
  if (orla) { M.mat('azulejo', AZUL); const e = Math.min(0.025, g * 0.1); cinta(M, [[x, y + e / 2], [x + w, y + e / 2]], e, z + 0.005); cinta(M, [[x, y + h - e / 2], [x + w, y + h - e / 2]], e, z + 0.005); cinta(M, [[x + e / 2, y], [x + e / 2, y + h]], e, z + 0.005); cinta(M, [[x + w - e / 2, y], [x + w - e / 2, y + h]], e, z + 0.005) }
}
function repisa (M, x0, x1, y, h, sale) { M.mat('ladrillo', LAD); const n = 2; for (let i = 0; i < n; i++) { const s = sale * (i + 1) / n; M.caja(x0 - s, y + h * i / n, 0, x1 + s, y + h * (i + 1) / n + 0.001, s + 0.04, 't' + (i < n - 1 ? 'a' : '')) } }
function jarron (M, x, y, z) { // jarrón de loza agallonado: gajos blancos y azules (foto 18)
  M.en(x, y, z, 0, () => {
    M.mat('ladrillo', LAD).caja(-0.16, 0, -0.13, 0.16, 0.04, 0.13, 'tb'); M.caja(-0.11, 0.04, -0.1, 0.11, 0.09, 0.1, 'tb'); M.mat('azulejo', AZUL).torno([[0.085, 0.09], [0.035, 0.15]], 6)
    for (let i = 0; i < 10; i++) M.mat('azulejo', i % 2 ? '#6d83c4' : '#eef1f8').torno([[0.035, 0.15], [0.115, 0.26], [0.115, 0.39]], 1, { arco: TAU / 10, desde: i * TAU / 10 })
    M.mat('azulejo', '#eef1f8').torno([[0.1, 0.39], [0, 0.53]], 6)
  })
}
function cresteria (M, x, y, z) { // roleos de loza (Bob) con su escudete
  pon(M, 'instituto_guarda', { x, y, z, partes: /^(placa|roleo)/ }); M.mat('azulejo', '#3d57a6'); M.en(x, y + 0.38, z, 0, () => M.gira('x', Math.PI / 2, () => M.cilindro(0, 0, 0, 0.165, 0.035, 0.165, 10, { tapa: false }))); disco(M, x, y + 0.38, z + 0.035, 0.165, 10); M.mat('azulejo', '#a9bae2').cuad([x - 0.075, y + 0.29, z + 0.042], [x + 0.075, y + 0.29, z + 0.042], [x + 0.085, y + 0.47, z + 0.042], [x - 0.085, y + 0.47, z + 0.042])
}
function balconada (M, P, c, abre, { rico = true, base = PISO } = {}) { // puerta-balcón de la planta alta con su recerco. abre: ángulo de las contraventanas (0 = cerradas)
  const w = 1.3; const h = 3.04; const x = c - w / 2; const y = base
  if (M.lod) { M.mat('vidrio').cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + h, 0.03], [x, y + h, 0.03]); M.mat('azulejo', '#7e93c6'); for (const s of [-1, 1]) { const a = c + s * 0.87; M.cuad([a - 0.17, y, 0.03], [a + 0.17, y, 0.03], [a + 0.17, y + h, 0.03], [a - 0.17, y + h, 0.03]) } M.mat('ladrillo', LAD).caja(c - 1.1, y + h + 0.45, 0, c + 1.1, y + h + 0.75, 0.25, 't'); return }
  if (abre > 0.05) P.ventana(M, { x, y, w, h }, { color: '#4a3527', alfeizar: false, prof: 0.2 })
  else { M.mat('madera', OSCURO).cuad([x, y, -0.12], [x + w, y, -0.12], [x + w, y + h, -0.12], [x, y + h, -0.12]) }
  for (const s of [-1, 1]) { // contraventanas de lamas
    M.en(c + s * (w / 2 - 0.01), y + 0.03, -0.02, 0, () => { const g = w / 2 - 0.03; const t = s * abre; M.gira('y', t, () => { const a = s > 0 ? -g : 0; const b = s > 0 ? 0 : g; M.mat('madera', OSCURO); const e = 0.07; const H = h - 0.05; M.caja(a, 0, -0.045, a + e, H, 0, 'ab'); M.caja(b - e, 0, -0.045, b, H, 0, 'ab'); for (const q of [0, H * 0.42, H - 0.1]) M.caja(a + e, q, -0.045, b - e, q + 0.1, 0, 'id'); M.mat('persiana', '#46342a'); for (const [p, q] of [[0.1, H * 0.42], [H * 0.42 + 0.1, H - 0.1]]) { M.cuad([a + e, p, -0.012], [b - e, p, -0.012], [b - e, q, -0.012], [a + e, q, -0.012]); M.cuad([b - e, p, -0.033], [a + e, p, -0.033], [a + e, q, -0.033], [b - e, q, -0.033]) } }) })
  }
  const yt = y + h + 0.04
  for (const s of [-1, 1]) { // pilastras de azulejo
    const a = c + s * 0.9 - 0.19; const b = a + 0.38
    M.mat('ladrillo', LAD).caja(a, y - 0.02, 0, b, y + 0.3, 0.1, 't'); M.caja(a + 0.02, y + 0.3, 0, b - 0.02, yt, 0.05, 't')
    if (rico) { azulejos(M, a + 0.055, y + 0.34, 0.27, h - 0.85, 0.062, { paso: 0.29 }); pon(M, 'instituto_guarda', { x: c + s * 0.9, y: yt, partes: /^capitel/ }); M.en(c + s * 0.9, yt - 0.46, 0.085, 0, () => M.gira('x', 0.2, () => { M.mat('azulejo', '#4a66b4'); for (const q of [-1, 1]) cinta(M, [[q * 0.03, 0.05], [q * 0.12, 0.2], [q * 0.18, 0.4], [q * 0.06, 0.36]], 0.035, 0.012); M.mat('azulejo', '#eef1f8').cuad([-0.06, 0.14, 0.014], [0.06, 0.14, 0.014], [0.075, 0.31, 0.014], [-0.075, 0.31, 0.014]) })) }
  }
  pon(M, 'instituto_guarda', { x: c, y: yt, partes: /^(baqueta|cornisa)/ }); M.mat('ladrillo', LAD).caja(c - 1.1, yt + 0.09, 0, c + 1.1, yt + 0.42, 0.06, 't')
  if (rico) { azulejos(M, c - 0.74, yt + 0.13, 1.48, 0.25, 0.072, { paso: 0.22 }); for (const s of [-1, 1]) azulejos(M, c + s * 0.93 - 0.14, yt + 0.13, 0.28, 0.25, 0.072, { paso: 0.28, orla: false }) }
  if (rico) { const yc = yt + 0.76; cresteria(M, c, yc, 0.14); jarron(M, c - 0.95, yc, 0.14); jarron(M, c + 0.95, yc, 0.14) }
}
function peineta (M) { // remate central escalonado: loza blanca con roleos azules y el escudo en medio
  const p = [[3.2, 0], [3.2, 1.3], [1.9, 1.3], [1.9, 1.44], [1.62, 1.44], [1.62, 1.57], [1.34, 1.57], [1.34, 1.7], [0.96, 1.7], [0.96, 2.3], [0.4, 2.3], [0.4, 2.42]]
  const pts = [...p, ...p.map(([x, y]) => [-x, y]).reverse()].map(([x, y]) => [x, y + ALERO + 0.02]); const zb = -0.5; const zf = -0.08
  M.mat('cal', CREMA).perfil(pts, zb, zf)
  if (M.lod) { M.mat('azulejo', '#a9b7dc').cuad([-3.1, ALERO + 0.1, zf + 0.03], [3.1, ALERO + 0.1, zf + 0.03], [3.1, ALERO + 1.2, zf + 0.03], [-3.1, ALERO + 1.2, zf + 0.03]); return }
  M.mat('azulejo', '#2e2b3d'); const c = pts.slice(1, -1) // remate vidriado oscuro que dibuja los escalones
  for (let i = 0; i < c.length - 1; i++) { const [a, b] = [c[i], c[i + 1]]; if (Math.abs(a[1] - b[1]) < 1e-6) M.caja(Math.min(a[0], b[0]) - 0.04, a[1], zb - 0.04, Math.max(a[0], b[0]) + 0.04, a[1] + 0.055, zf + 0.06, 'b'); else { const s = Math.sign(a[0]); M.caja(Math.min(a[0], a[0] + s * 0.04), Math.min(a[1], b[1]), zb - 0.04, Math.max(a[0], a[0] + s * 0.04), Math.max(a[1], b[1]), zf + 0.06, 'ab') } }
  for (const s of [-1, 1]) M.caja(s * 3.2 - 0.04, ALERO, zb - 0.04, s * 3.2 + 0.04, ALERO + 1.33, zf + 0.06, 'ab')
  const y0 = ALERO + 0.1; const z = zf + 0.02; M.mat('azulejo', LOZA)
  for (const [a, b, u, v] of [[-3.12, 3.12, 0, 1.18], [-1.82, 1.82, 1.18, 1.32], [-1.54, 1.54, 1.32, 1.45], [-1.26, 1.26, 1.45, 1.58], [-0.88, 0.88, 1.58, 2.18]]) M.cuad([a, y0 + u, z], [b, y0 + u, z], [b, y0 + v, z], [a, y0 + v, z])
  M.mat('azulejo', '#4a66b4'); const Z = z + 0.008; const g = t => 0.075 * (1 - t * 0.55)
  for (const s of [-1, 1]) {
    for (const [x, y, r, d] of [[1.22, 0.56, 0.36, 1], [2.02, 0.6, 0.36, -1], [2.76, 0.54, 0.31, 1]]) { cinta(M, roleo(s * x, y0 + y, r, d > 0 ? -0.6 : 0.6, 1.6, 20, s * d), t => 0.1 * (1 - t * 0.5), Z); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; cinta(M, roleo(s * x + Math.cos(a) * (r + 0.1), y0 + y + Math.sin(a) * (r + 0.09), 0.095, a + 2, 0.6, 3, k % 2 ? 1 : -1), t => 0.075 - t * 0.05, Z) } disco(M, s * x, y0 + y, 0.09, Z, 7) }
    for (const [x, y, a] of [[1.62, 0.12, 0.3], [1.62, 1.02, -0.3], [2.4, 0.12, 0.3], [2.4, 1.02, -0.3], [0.82, 0.14, 0.2], [2.98, 0.98, 0]]) for (const q of [-1, 0, 1]) cinta(M, [[s * x, y0 + y - 0.05], [s * (x + q * 0.09), y0 + y + 0.02 + a * 0.1], [s * (x + q * 0.13), y0 + y + 0.1]], t => 0.07 * (1 - t * 0.7), Z)
    cinta(M, roleo(s * 1.35, y0 + 1.24, 0.13, 0, 1.3, 12, s), 0.04, Z)
    cinta(M, [[s * 3.05, y0 + 0.05], [s * 3.05, y0 + 1.12], [s * 1.75, y0 + 1.12]], 0.03, Z)
  }
  cinta(M, [[-3.05, y0 + 0.05], [3.05, y0 + 0.05]], 0.03, Z)
  aguila(M, y0, Z)
}
function aguila (M, y0, z) { // escudo de loza con el águila: está en la foto 73 (años 50) y seguía en 1997 (foto 18). Sin letras en la cinta
  const plano = (pts, d, capa, col, s = 1) => { M.mat(capa, col); const p = pts.map(([x, y]) => [x * s, y0 + y, z + d]); if (p.reduce((a, q, i) => { const k = p[(i + 1) % p.length]; return a + q[0] * k[1] - k[0] * q[1] }, 0) < 0) p.reverse(); const c = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length, q[2]], [0, 0, 0]); p.forEach((q, i) => M.tri(c, q, p[(i + 1) % p.length], { n: [0, 0, 1] })) }
  const AG = '#1c2440'; const ORO = '#c4a550'; const BL = '#eef0f2'
  plano([[-0.92, 0.32], [0.92, 0.32], [0.92, 1.28], [0.84, 1.4], [0.84, 2.12], [-0.84, 2.12], [-0.84, 1.4], [-0.92, 1.28]], 0.004, 'azulejo', '#e9e7dc')
  M.mat('azulejo', ORO); disco(M, 0.02, y0 + 1.84, 0.25, z + 0.008, 14)
  for (const s of [-1, 1]) {
    plano([[0.1, 1.36], [0.3, 1.52], [0.44, 1.78], [0.6, 1.86], [0.68, 1.7], [0.56, 1.4], [0.4, 1.3]], 0.012, 'azulejo', AG, s) // ala: hombro y plumas largas
    for (const [a, b, y] of [[0.62, 0.7, 0.62], [0.7, 0.79, 0.52], [0.79, 0.88, 0.66]]) plano([[a - 0.17, 1.56], [b - 0.18, 1.72], [b - 0.014, 1.1], [b - 0.014, y + 0.06], [(a + b) / 2, y], [a, y + 0.06]], 0.011, 'azulejo', AG, s)
    M.mat('azulejo', BL).caja(s * 0.47 - 0.05, y0 + 0.62, z + 0.012, s * 0.47 + 0.05, y0 + 1.22, z + 0.03, 't'); M.mat('azulejo', ORO); for (const y of [0.58, 1.2]) M.caja(s * 0.47 - 0.075, y0 + y, z + 0.012, s * 0.47 + 0.075, y0 + y + 0.05, z + 0.036, 't')
    M.mat('azulejo', '#cfd6e6'); cinta(M, [[s * 0.28, y0 + 1.9], [s * 0.48, y0 + 2.0], [s * 0.78, y0 + 1.95]], 0.09, z + 0.013)
  }
  plano([[-0.12, 1.34], [0.13, 1.34], [0.1, 1.6], [0.1, 1.86], [0.02, 1.98], [-0.08, 1.95], [-0.2, 1.83], [-0.09, 1.82], [-0.07, 1.66]], 0.014, 'azulejo', AG)
  plano([[-0.08, 0.5], [-0.2, 0.2], [-0.1, 0.24], [0, 0.14], [0.1, 0.24], [0.2, 0.2], [0.08, 0.5]], 0.012, 'azulejo', AG)
  plano([[-0.66, 0.62], [-0.6, 0.44], [-0.48, 0.3], [-0.3, 0.2], [-0.26, 0.26], [-0.34, 0.36], [-0.3, 0.42], [-0.44, 0.44], [-0.56, 0.56]], 0.012, 'azulejo', AG); // yugo
  M.mat('azulejo', AG); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; const u = Math.cos(a) * 0.17; const v = Math.sin(a) * 0.17; cinta(M, [[0.46 - u, y0 + 0.34 - v], [0.46 + u, y0 + 0.34 + v]], 0.02, z + 0.012) }
  // escudo cuartelado y corona
  plano([[-0.37, 0.62], [-0.2, 0.5], [0.2, 0.5], [0.37, 0.62], [0.37, 1.24], [-0.37, 1.24]], 0.02, 'azulejo', ORO); const Q = ['clao', 'lcoa', 'aocl', 'oalc'] // c castillo, l león, a barras, o cadenas
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = -0.34 + 0.17 * i; const y = y0 + 1.05 - 0.165 * j; const t = Q[j][i]; const R = (a, b, c, d, col) => M.mat('azulejo', col).cuad([x + a, y + b, z + 0.026], [x + c, y + b, z + 0.026], [x + c, y + d, z + 0.026], [x + a, y + d, z + 0.026]); if (t === 'l') { R(0.005, 0, 0.165, 0.16, BL); M.mat('azulejo', '#23243a'); cinta(M, [[x + 0.04, y + 0.03], [x + 0.08, y + 0.1], [x + 0.13, y + 0.13]], 0.045, z + 0.03) } else if (t === 'c') R(0.045, 0.03, 0.125, 0.12, '#7b5a2a'); else if (t === 'o') R(0.012, 0.008, 0.158, 0.152, BL), M.mat('azulejo', '#23243a'), [0.05, 0.12].forEach(a => [0.03, 0.08, 0.13].forEach(b => disco(M, x + a, y + b, 0.022, z + 0.03, 6))); else for (const k of [0.03, 0.085, 0.14]) R(k - 0.012, 0, k + 0.012, 0.16, '#8a6a2c') }
  plano([[-0.36, 1.25], [0.36, 1.25], [0.45, 1.46], [0.33, 1.38], [0.26, 1.5], [0.15, 1.39], [0, 1.52], [-0.15, 1.39], [-0.26, 1.5], [-0.33, 1.38], [-0.45, 1.46]], 0.022, 'azulejo', '#ad8d3a')
}

export function construye (M, { P, azar, hojas: H, op }) {
  const lejos = M.lod; const muro = (...a) => M.muro(...a)
  // --- basamento y escalinata ---
  M.mat('cal', '#e9e0cb').caja(-L - 0.12, -1, -F - 0.12, L + 0.12, B - (lejos ? 0 : 0.1), 0.5, 'b')
  if (!lejos) M.mat('cal', '#f1ead9').caja(-L - 0.16, B - 0.1, -F - 0.16, L + 0.16, B, 0.55, '')
  const N = 5; for (let i = 0; i < N; i++) M.mat('cal', '#ece4d2').caja(-4.9, -0.3, 0.5, 4.9, B * (N - i) / (N + 0.01) - B / N * 0.02, 0.5 + 0.34 * (i + 1), 'tb')
  M.en(0, B, 0, 0, () => {
    const zg = -3.6 // pared del fondo de la galería
    // --- arquería ---
    const arc = Array.from({ length: 7 }, (_, i) => ({ c: (i - 3) * PASO, r: 1.33 })); const yS = 3.25; const yT = 4.86
    M.mat('cal', CREMA); arcos(M, -L, L, arc, yS, yT, 0, -0.55, { pasos: 15 })
    if (!lejos) for (const a of arc) pon(M, 'instituto_arqueria', { x: a.c, y: yS, partes: /^rosca/ })
    for (let i = 0; i < 8; i++) {
      const extremo = i === 0 || i === 7; pon(M, 'instituto_arqueria', { x: extremo ? (i ? 1 : -1) * (L - 0.69) : (i - 3.5) * PASO, partes: extremo ? /^esquina/ : /^pilar$/ })
    }
    // --- galería ---
    M.mat('losa', '#c7b79c').cuad([-L, 0.015, 0.5], [L, 0.015, 0.5], [L, 0.015, zg], [-L, 0.015, zg])
    if (!lejos) { M.mat('cal', '#ece3cc').cuad([-L, yT, zg], [L, yT, zg], [L, yT, -0.55], [-L, yT, -0.55]) }
    M.en(0, 0, zg, 0, () => {
      const h = arc.map((a, i) => i === 3 ? { x: -0.98, y: 0.02, w: 1.96, h: 3.65 } : i === 6 ? { x: a.c - 0.7, y: 0.02, w: 1.4, h: 3.55 } : { x: a.c - 0.62, y: 1.1, w: 1.24, h: 2.55 })
      const jamba = ['cal', CREMA]; const o = { prof: 0.25, jamba, paso: 3 }
      if (lejos) { M.mat('azulejo', '#3b434b').caja(-L, 0, 0, L, 1.5, 0.02, 'tbid'); M.mat('cal', CREMA).cuad([-L, 1.5, 0], [L, 1.5, 0], [L, yT, 0], [-L, yT, 0]) } else {
        M.mat('azulejo', '#34373a'); muro(-L, 0, L, 1.46, h, o); M.mat('cal', CREMA); muro(-L, 1.46, L, yT, corteX(corte(h, 3.76), h, 0.1), o)
        let x = -L; for (const q of [...h, { x: L + 0.07, w: 0 }]) { const b = q.x - 0.07; for (const [y0, y1, c, g] of [[1.46, 1.52, '#8397bd', 0.03], [1.52, 1.6, '#262f3b', 0.045], [1.2, 1.25, '#7d92b8', 0.012], [0.3, 0.35, '#7d92b8', 0.012]]) M.mat('azulejo', c).caja(x, y0, 0, b, y1, g, 'tbid'); x = q.x + q.w + 0.07 }
      }
      h.forEach((q, i) => { if (q.y < 0.5) P.puerta(M, q, { color: '#54331f', montante: 0.75, paneles: 4, escalon: false }); else P.ventana(M, q, { tipo: 'vidriera', color: '#4a3527', prof: 0.2 }); if (!lejos) { M.mat('madera', '#3f2c20'); for (const [a, b, c, d] of [[q.x - 0.07, q.y, q.x, q.y + q.h + 0.07], [q.x + q.w, q.y, q.x + q.w + 0.07, q.y + q.h + 0.07], [q.x, q.y + q.h, q.x + q.w, q.y + q.h + 0.07]]) M.caja(a, b, 0, c, d, 0.05, 't') } })
      if (!lejos) for (const i of [1, 3, 5]) { const c = arc[i].c; M.mat('metal', HIERRO).caja(c - 0.01, yT - 0.7, 1.55, c + 0.01, yT, 1.57, 'ab'); M.en(c, yT - 1.05, 1.56, 0, () => { M.mat('liso', '#efe3bd').torno([[0.06, 0], [0.13, 0.28]], 6); M.mat('metal', HIERRO).torno([[0.16, 0.28], [0.03, 0.42]], 6) }) }
    })
    for (const s of [-1, 1]) { // testeros de la galería: cuatro arcos apuntados y peraltados sobre pilarillos (fotos 28 y 73)
      M.en(s * L, 0, s > 0 ? -0.55 : zg, s * Math.PI / 2, () => { pon(M, 'instituto_arqueria', { partes: /^testero/, lado: 1.6, capas: { cal: ['cal', CREMA] } }); for (let k = 0; k < 5; k++) pon(M, 'instituto_arqueria', { x: (-zg - 0.55) * k / 4, partes: /^pilarillo/ }) })
    }
    // --- planta alta y costados ---
    const alta = arc.map(a => ({ x: a.c - 0.65, y: PISO, w: 1.3, h: 3.04 }))
    const yR = PISO + 3.9; M.mat('cal', CREMA); if (lejos) muro(-L, yT, L, ALERO); else { muro(-L, yT, L, ALERO, corteX(corte(alta, yT + 0.22, yR, ALERO - 0.72), alta, 0.5), { prof: 0.26 }) }
    const giro = [1.2, 0, 1.25, 1.12, 1.2, 0, 1.25]
    arc.forEach((a, i) => balconada(M, P, a.c, lejos ? 0 : giro[i]))
    for (const k of [1, 2, 3]) {
      lado(M, -L, -F, L, 0, k, w => {
        const g = k === 2 ? 0 : 3.6; const n = k === 2 ? 7 : 4; const x0 = k === 1 ? g : 0; const x1 = k === 3 ? w - g : w; const cs = k === 2 ? Array.from({ length: n }, (_, i) => w / 2 + (i - 3) * PASO) : Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + 0.5) / n)
        const baja = cs.map((c, i) => k === 2 && i === 3 ? { x: c - 0.8, y: 0.02, w: 1.6, h: 3.2 } : { x: c - 0.6, y: 1.1, w: 1.2, h: 2.3 }); const ca = k === 1 ? [1.8, ...cs] : k === 3 ? [...cs, w - 1.8] : cs; const arr = ca.map(c => ({ x: c - 0.6, y: PISO + 0.55, w: 1.2, h: 2.4 }))
        M.mat('cal', CREMA); if (lejos) { muro(x0, 0, x1, yT); muro(0, yT, w, ALERO) } else { const o = { prof: 0.24, paso: 2.6 }; muro(x0, 0, x1, yT, corte(baja, 3.65), o); muro(0, yT, w, ALERO, corte(arr, yT + 0.22, PISO + 0.2, PISO + 3.4, ALERO - 0.72), o) }
        baja.forEach((q, i) => { if (q.y < 0.5) { P.puerta(M, q, { color: '#54331f', montante: 0.7 }) } else if (i % 3) cerrada(M, q, '#46342a'); else P.ventana(M, q, { tipo: 'vidriera', color: '#4a3527' }), P.rejaPlana(M, q.x - 0.02, q.y, q.w + 0.04, q.h, 0.03, { cada: 0.3 }) })
        arr.forEach((q, i) => (i + 3) % 4 ? cerrada(M, q, '#46342a') : P.ventana(M, q, { tipo: 'postigo', postigo: '#46342a', color: '#4a3527', abre: 1 }))
        if (!lejos) for (const q of arr) { repisa(M, q.x - 0.1, q.x + q.w + 0.1, q.y + q.h + 0.08, 0.2, 0.16) }

        M.mat('ladrillo', LAD); for (const q of baja) if (!lejos) M.caja(q.x - 0.1, q.y + q.h + 0.05, 0, q.x + q.w + 0.1, q.y + q.h + 0.17, 0.06, 't')
      })
    }
    // --- impostas y cornisa de ladrillo, por todo el contorno ---
    const vuelta = [[-L, 0], [L, 0], [L, -F], [-L, -F]]; const banda = (y, h, s, c = '#b39076') => M.mat('ladrillo', c).moldura([[0, y], [s, y], [s, y + h], [0, y + h]], vuelta, { cerrado: true })
    if (!lejos) { banda(yT - 0.03, 0.09, 0.06); banda(PISO - 0.22, 0.1, 0.08); banda(ALERO - 0.95, 0.07, 0.05) }
    M.mat('ladrillo', '#b39076').moldura(lejos ? [[0, ALERO - 0.42], [0.36, ALERO - 0.1], [0.36, ALERO + 0.06], [-0.3, ALERO + 0.06]] : [[0, ALERO - 0.5], [0.09, ALERO - 0.46], [0.09, ALERO - 0.33], [0.22, ALERO - 0.24], [0.22, ALERO - 0.13], [0.38, ALERO - 0.05], [0.38, ALERO + 0.06], [-0.5, ALERO + 0.06]], vuelta, { cerrado: true })
    // --- balcón corrido y balconcillos ---
    const X = 5.1; const V = 0.95
    // losa delgada y lisa por debajo, sin ménsulas (foto 18, vista desde abajo; fotos 28 y 73)
    if (lejos) M.mat('cal', PILAR).caja(-X, PISO - 0.16, 0, X, PISO, V, 't'); else for (let i = 0; i < 6; i++) { const a = -X + X * i / 3; const b = a + X / 3; M.mat('cal', PILAR).caja(a, PISO - 0.15, 0, b, PISO, V, 'tb' + (i ? 'i' : '') + (i < 5 ? 'd' : '')); M.mat('cal', CREMA).cuad([a, PISO - 0.15, 0], [b, PISO - 0.15, 0], [b, PISO - 0.15, V], [a, PISO - 0.15, V]) }
    if (lejos) M.mat('metal', '#4a4a44').caja(-X, PISO + 0.9, V - 0.06, X, PISO + 0.98, V - 0.03, 't')
    else {
      balaustre(M, -X + 0.05, PISO, 2 * X - 0.1, 1.05, V - 0.06)
      for (const s of [-1, 1]) M.en(s * (X - 0.05), 0, s > 0 ? V - 0.06 : 0, s * Math.PI / 2, () => balaustre(M, 0, PISO, V - 0.06, 1.05, 0))
      for (const i of [0, 1, 5, 6]) { const c = arc[i].c; balaustre(M, c - 0.7, PISO, 1.4, 1.02, 0.17); for (const s of [-1, 1]) { M.caja(c + s * 0.7 - 0.012, PISO + 0.99, 0, c + s * 0.7 + 0.012, PISO + 1.02, 0.17, 't'); M.caja(c + s * 0.7 - 0.012, PISO + 0.05, 0, c + s * 0.7 + 0.012, PISO + 0.07, 0.17, 't') } }
    }
    // --- azotea, pretil, casetón y peineta ---
    M.mat('azotea', '#b98a6c').cuad([-L, ALERO + 0.02, 0], [L, ALERO + 0.02, 0], [L, ALERO + 0.02, -F], [-L, ALERO + 0.02, -F])
    const yA = ALERO + 0.05; const pret = (a, b) => { // paño de pretil entre machones de ladrillo
      M.mat('cal', CREMA).caja(a, yA, -0.32, b, yA + 0.82, -0.04, 'b'); if (lejos) return
      M.mat('ladrillo', LAD).caja(a - 0.07, yA + 0.82, -0.4, b + 0.07, yA + 0.9, 0.04); M.caja(a - 0.04, yA + 0.9, -0.36, b + 0.04, yA + 0.97, 0, 'b')
      for (const x of [a + 0.02, a + 0.32, b - 0.44, b - 0.14]) M.caja(x, yA, -0.05, x + 0.12, yA + 0.82, -0.005, 'tab'); for (const x of [a + 0.23, b - 0.23]) M.en(x, yA + 0.97, -0.18, 0, () => M.mat('azulejo', '#dfe5f0').torno([[0.07, 0], [0.05, 0.05], [0.12, 0.15], [0, 0.32]], 6)); M.mat('ladrillo', LAD)
    }
    pret(4.85, 9.2); pret(-9.2, -4.85)
    const tubos = (a, b, z = -0.18) => { if (lejos) return; M.mat('metal', '#5a5148'); for (const y of [0.32, 0.6]) M.tubo([[a, yA + y, z], [b, yA + y, z]], 0.02, 4) }; tubos(3.2, 4.85); tubos(-4.85, -3.2); tubos(9.2, L - 0.1); tubos(-L + 0.1, -9.2)
    P.pretil(M, [[-L, -F], [L, -F], [L, -F + 0.24], [-L, -F + 0.24]], yA, 0.8, { grueso: 0.11, color: CREMA })
    for (const s of [-1, 1]) { const a = s > 0 ? L - 0.26 : -L; M.mat('cal', CREMA).caja(a, yA, -F + 0.24, a + 0.26, yA + 0.8, -0.32, 'b'); if (!lejos) M.mat('ladrillo', LAD).caja(a - 0.05, yA + 0.8, -F + 0.24, a + 0.31, yA + 0.88, -0.27) }
    M.mat('cal', CREMA).caja(5.9, yA, -11, 11.6, yA + 2.6, -4.2, 'ba'); M.mat('azotea').cuad([5.9, yA + 2.6, -4.2], [11.6, yA + 2.6, -4.2], [11.6, yA + 2.6, -11], [5.9, yA + 2.6, -11])
    { const c = [[5.9, -4.2], [11.6, -4.2], [11.6, -11], [5.9, -11]]; M.mat('ladrillo', LAD).moldura([[0, yA + 2.35], [0.22, yA + 2.55], [0.22, yA + 2.7], [-0.25, yA + 2.7], [-0.25, yA + 2.6]], c, { cerrado: true }); if (!lejos) M.moldura([[0, yA + 1.55], [0.05, yA + 1.55], [0.05, yA + 1.63], [0, yA + 1.63]], c, { cerrado: true }) }
    if (!lejos) M.en(5.9, yA, -7.6, -Math.PI / 2, () => P.puerta(M, { x: -0.5, y: 0, w: 1, h: 2.05 }, { color: '#5e4433', prof: -0.03, hojas: 1 }))
    peineta(M)
    M.mat('metal', '#d8d4c8').tubo([[0, ALERO, -0.62], [0, ALERO + 5.6, -0.62]], lejos ? 0.05 : 0.04, 6); if (!lejos) M.mat('cromo', '#b49a52').esfera(0, ALERO + 5.66, -0.62, 0.08, 6)
  })
  jardin(M, H, P, azar, op)
}

function jardin (M, H, P, azar, op) {
  const lejos = M.lod; const e = 0.03; const suelo = (capa, col, x0, z0, x1, z1, y = e) => M.mat(capa, col).cuad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0])
  suelo('tierra', '#c9b792', -3.1, 2.2, 3.1, J); suelo('losa', '#d3c8b0', -4.7, 5, -3.3, J, 0.13); suelo('losa', '#d3c8b0', 3.3, 5, 4.7, J, 0.13); suelo('losa', '#d6cab0', -L, 0.5, L, 5, 0.05)
  for (const s of [-1, 1]) {
    const c = (a, y0, z0, b, y1, z1, sin) => M.caja(Math.min(s * a, s * b), y0, z0, Math.max(s * a, s * b), y1, z1, sin)
    M.mat('sillar', '#d8ccb2'); c(3.1, 0, 5, 3.3, 0.15, J, 'b'); suelo('tierra', '#8f7d26', Math.min(s * 4.95, s * L), 5.3, Math.max(s * 4.95, s * L), J - 0.3, 0.1)
    M.mat('ladrillo', '#c08a6a'); c(4.7, 0, 5, 4.95, 0.3, J - 0.3, 'b'); c(4.95, 0, 5, L - 0.3, 0.3, 5.25, 'b')
    if (!lejos) farolJardin(M, s * 4.83, 7), M.en(s * 5.7, 0.05, 1.5, 0, () => { M.mat('liso', '#a9694c').torno([[0.22, 0], [0.3, 0.42], [0.36, 0.46], [0.36, 0.52], [0.3, 0.5]], 10); M.mat('tierra', '#5a4632').torno([[0.3, 0.44], [0, 0.46]], 8); const [u0, v0, u1, v1] = HUECO.palma; H.mat('liso', [0.4, 0.5, 0.3]); for (let k = 0; k < 9; k++) { const a = k * 2.4; const c = Math.cos(a); const n = Math.sin(a); const g = 0.11; const f = 0.4 + (k % 3) * 0.12; const A = [0, 0.45, 0]; const m = [c * f * 0.6, 0.85 + (k % 3) * 0.12, n * f * 0.6]; const q = (o, e) => [s * 5.7 + o[0] - n * e, 0.05 + o[1], 1.5 + o[2] + c * e]; /* H no sigue el origen de M */ H.cuad(q(A, -g), q(A, g), q(m, g), q(m, -g), { uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], n: [c * 0.4, 1, n * 0.4] }) } })
    // tapia baja con verja, a los lados y al frente (dibujo supuesto)
    const tramo = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0); M.en(x0, 0, z0, Math.atan2(-(z1 - z0), x1 - x0), () => { M.mat('cal', CREMA).caja(0, -1, -0.15, l, 0.75, 0.15, 'b'); if (lejos) { M.mat('metal', '#3a403c').caja(0, 1.72, -0.02, l, 1.77, 0.02, 'id'); return } M.mat('ladrillo', LAD).caja(0, 0.75, -0.19, l, 0.83, 0.19, 'b'); const n = Math.max(1, Math.round(l / 2.9)); for (let i = 0; i < n; i++) { const a = l * i / n + 0.2; const b = l * (i + 1) / n - 0.2; M.mat('metal', '#2a3530'); const m = Math.round((b - a) / 0.33); for (let j = 0; j <= m; j++) { const x = a + (b - a) * j / m; M.caja(x - 0.008, 0.83, -0.008, x + 0.008, 1.88, 0.008, 'abid') } for (const y of [0.95, 1.72]) M.caja(a - 0.04, y, -0.014, b + 0.04, y + 0.03, 0.014, 'id') } for (let i = 0; i <= n; i++) { const x = l * i / n; M.mat('cal', CREMA).caja(x - 0.2, -0.2, -0.2, x + 0.2, 2, 0.2, 'b'); M.mat('ladrillo', LAD).caja(x - 0.26, 2, -0.26, x + 0.26, 2.09, 0.26) } }) }
    if (s < 0) { tramo(-L + 0.2, J - 0.2, -3.3, J - 0.2); tramo(-L + 0.2, 0.9, -L + 0.2, J - 0.2) } else { tramo(3.3, J - 0.2, L - 0.2, J - 0.2); tramo(L - 0.2, J - 0.2, L - 0.2, 0.9) }
    // machones y hojas de la cancela, abiertas hacia dentro
    M.mat('cal', CREMA).caja(s * 3.3 - 0.32, -0.3, J - 0.52, s * 3.3 + 0.32, 2.75, J + 0.12, 'b'); if (lejos) continue
    M.mat('ladrillo', LAD).caja(s * 3.3 - 0.4, 2.75, J - 0.6, s * 3.3 + 0.4, 2.87, J + 0.2); M.mat('azulejo', '#dfe5f0'); M.en(s * 3.3, 2.87, J - 0.2, 0, () => M.torno([[0.1, 0], [0.06, 0.06], [0.15, 0.19], [0.12, 0.32], [0.04, 0.4], [0, 0.45]], 10))
    M.en(s * 2.95, 0.08, J - 0.35, s > 0 ? Math.PI / 2 * 0.94 : -Math.PI / 2 * 0.94, () => { const a = s > 0 ? 0 : -2.7; M.mat('metal', '#2a3530'); M.caja(a, 0, -0.02, a + 2.7, 0.55, 0.01); for (const y of [1.1, 1.95]) M.caja(a, y, -0.018, a + 2.7, y + 0.04, 0.018); for (let i = 0; i <= 14; i++) { const x = a + 2.7 * i / 14; const g = i % 14 ? 0.009 : 0.025; M.caja(x - g, 0.55, -g, x + g, 2.15 + (g < 0.02 ? 0 : 0.1), g, 'b') } })
  }
  for (const s of [-1, 1]) { // setos bajos junto a los andenes (foto 28) y matas en los arriates (foto 73)
    const c = (a, b, z0, z1, h, o) => seto(M, H, Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1, h, azar, { hueco: HUECO.laurel, y: 0.1, ...o })
    c(5.05, 5.5, 5.5, J - 1, 0.55, { dens: 6, tam: 0.5, color: '#5d7a48' }); c(5.6, L - 0.6, 5.35, 5.8, 0.5, { dens: 5, tam: 0.5, color: '#5d7a48' })
    if (!lejos) for (let i = 0; i < 26; i++) { const x = s * (6.1 + azar() * 6); const z = 6.4 + azar() * (J - 8); const r = 0.28 + azar() * 0.3; const n = azar() < 0.4 ? 'geranio' : azar() < 0.5 ? 'adelfa' : 'laurel'; const [u0, v0, u1, v1] = HUECO[n]; const k = 0.8 + azar() * 0.4; H.mat('liso', [0.36 * k, 0.46 * k, 0.27 * k]); for (let j = 0; j < 4; j++) { const a = azar() * TAU; const X = Math.cos(a) * r; const Zz = Math.sin(a) * r; const y = 0.05; H.cuad([x - X, y, z - Zz], [x + X, y, z + Zz], [x + X, y + r * 1.9, z + Zz], [x - X, y + r * 1.9, z - Zz], { uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], ns: [[-X, 0.4, -Zz], [X, 0.4, Zz], [X, 0.9, Zz], [-X, 0.9, -Zz]] }) } }
  }
}
