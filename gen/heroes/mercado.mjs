// MERCADO DE ABASTOS (1928). Llena una manzana de 15,5 × 40 m: la portada, entre dos machones, da a la calle de fuera (norte) con una puerta a cada lado
// (fotos 60 y 100); el costado derecho es la tapia que cierra la Plaza del Rif, con ventanucos, portal en arco y pabellón de gran arco (101).
import { contornoHueco, orejas } from '../malla.mjs'
import { HUECO } from '../hojas.mjs'
import { pon } from '../bob.mjs'

export const id = 'mercado'
const X0 = 1.5; const X1 = 17; const ZF = -40 // solar; el ancho es el de la manzana (OSM: 15-17 m)
const G = 9.5 // eje de la portada
const GA = G - 3.65; const GB = G + 3.65 // caras de fuera de los machones
const S = 0.45 // el piso de dentro está tres peldaños por encima de la acera
const AL = 3.92; const PR = 4.45 // azotea y remate del pretil
const ZO = 1.38 // alto del zócalo
const PA = { x0: 5.1, x1: GB, z0: -36, z1: -5 } // patio (de pared a pared)
const NC = 9; const IP = 1; const ZP = PA.z0 + (PA.z1 - PA.z0) * (IP + 0.5) / NC // tiendas por costado del patio; la IP es el paso a la plaza, y ZP su eje
const SO = 2.3 // fondo del soportal
export const huella = [[X0, ZF], [X1, ZF], [X1, 1.2], [X0, 1.2]]
export const vistas = [
  { desde: [-8.5, 1.6, 23.7], a: [13.05, 6.2, 4.3], fov: 34.5, hora: 16, foto: 100 },
  { desde: [8.6, 6.6, 32], a: [12, 3.4, 0], fov: 20, hora: 14, foto: 60 },
  { desde: [47, 2.6, -52], a: [17, 2.2, -21], fov: 42, hora: 15, foto: 101 },
  { desde: [9.1, 1.75, 5.6], a: [9.5, 1.75, -4], fov: 58, hora: 12.5 },
  { desde: [10, 2.2, -5.6], a: [8.4, 1.3, -16], fov: 62, hora: 11 },
  { desde: [-16, 22, 12], a: [9, 1, -18], fov: 50, hora: 11 },
  { desde: [-21.8, 0.3, 32.13], a: [-6.15, 2.8, 19.99], fov: 21.8, hora: 16, foto: 100 }, // cámara deducida de la foto (error medio: 4 px de 960)
  { desde: [11.6, 1.68, 4.2], a: [9.0, 2.9, 0], fov: 62, hora: 17 },
  { desde: [23, 1.68, -30.5], a: [17.2, 2.9, -35.8], fov: 62, hora: 10 }
]
export const luces = [[G, 3.3, 1.6, 0.9], [3.85, 3.2, 1.3, 0.5], [G, 3, -7, 0.7], [9, 3, -15, 0.6], [9, 3, -24, 0.6], [X1 + 1.1, 3.4, ZP, 0.9], [X1 + 1.1, 3.6, -14, 0.6]]

const CAL = ['cal', '#f8f5ee']; const ZOC = ['revoco', '#8f9697']; const TEJA = '#a3806c'; const VERDE = '#6b8272'; const AZUL = '#7892a0'; const MARRON = '#6d5038'; const HIERRO = '#23292a'

// Pared con zócalo pintado en el mismo plano. Como M.muro, pero con dos colores y jambas que cambian con ellos. ys: alturas donde partir el paño (encima y debajo de un vuelo, para que su sombra no se corra).
export function pared (M, x0, y0, x1, y1, huecos = [], { cal = CAL, zoc = ZOC, alto = ZO, prof = 0.25, paso = 3.5, pasoX = paso, jamba, ys = [], xs = [], tapa = [] } = {}) { // xs, ys: cortes de más. tapa: [x0,y0,x1,y1] que cubre un relieve apoyado en el muro; ahí no hay paño, y así su sombra no mancha alrededor
  const e = 1e-4; const pinta = y => M.mat(...(zoc && y < alto ? zoc : cal))
  if (M.lod) { const Y = zoc && alto > y0 && alto < y1 ? [y0, alto, y1] : [y0, y1]; const n = pasoX < 1 ? Math.max(1, Math.round((x1 - x0) / 2)) : 1; for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n; const b = x0 + (x1 - x0) * (i + 1) / n; pinta(Y[j] + e); M.cuad([a, Y[j], 0], [b, Y[j], 0], [b, Y[j + 1], 0], [a, Y[j + 1], 0]) } return }
  const H = huecos.filter(h => h.x < x1 && h.x + h.w > x0)
  const corta = (a, b, l, p) => { const s = [...new Set([a, b, ...l.filter(v => v > a + e && v < b - e)].map(v => +v.toFixed(4)))].sort((q, r) => q - r); const o = [s[0]]; for (let i = 1; i < s.length; i++) { const n = Math.ceil((s[i] - s[i - 1]) / p - 0.01); for (let j = 1; j <= n; j++) o.push(s[i - 1] + (s[i] - s[i - 1]) * j / n) } return o }
  const X = corta(x0, x1, [...H.flatMap(h => [h.x, h.x + h.w]), ...xs, ...tapa.flatMap(t => [t[0], t[2]])], pasoX); const Y = corta(y0, y1, [...H.flatMap(h => [h.y, h.y + h.h]), ...(zoc ? [alto] : []), ...ys, ...tapa.flatMap(t => [t[1], t[3]])], paso)
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) { const cx = (X[i] + X[i + 1]) / 2; const cy = (Y[j] + Y[j + 1]) / 2; if (H.some(h => cx > h.x && cx < h.x + h.w && cy > h.y && cy < h.y + h.h) || tapa.some(t => cx > t[0] && cx < t[2] && cy > t[1] && cy < t[3])) continue; pinta(cy); M.cuad([X[i], Y[j], 0], [X[i + 1], Y[j], 0], [X[i + 1], Y[j + 1], 0], [X[i], Y[j + 1], 0]) }
  for (const h of H) {
    const c = contornoHueco(h); const cx = h.x + h.w / 2; const top = h.y + h.h
    if (h.arco) {
      M.mat(...cal); const cur = c.slice(2); let k = 0; cur.forEach((p, i) => { if (p[1] > cur[k][1]) k = i }); const V = p => [p[0], p[1], 0]
      const medio = (l, X) => { const q = [[X, h.y], [X, top], [cx, top], ...l].filter((p, i, t) => Math.hypot(p[0] - t[(i + 1) % t.length][0], p[1] - t[(i + 1) % t.length][1]) > e); const t = orejas(q); for (let i = 0; i < t.length; i += 3) M.tri(V(q[t[i]]), V(q[t[i + 1]]), V(q[t[i + 2]]), { n: [0, 0, 1] }) }
      medio([...cur.slice(0, k + 1).reverse(), c[1]], h.x + h.w); medio([...cur.slice(k), c[0]], h.x)
    }
    for (let i = 0; i < c.length; i++) {
      const a = c[i]; const b = c[(i + 1) % c.length]; const n = pasoX < 1 && Math.abs(b[0] - a[0]) > 1 ? Math.ceil(Math.abs(b[0] - a[0]) / pasoX) : 1
      const T = zoc && Math.abs(a[0] - b[0]) < 0.2 && (a[1] - alto) * (b[1] - alto) < 0 ? [0, (alto - a[1]) / (b[1] - a[1]), 1] : Array.from({ length: n + 1 }, (_, i) => i / n); const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      for (let j = 0; j < T.length - 1; j++) { const p = P(T[j]); const q = P(T[j + 1]); if (jamba) M.mat(...jamba); else pinta((p[1] + q[1]) / 2); M.cuad([p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], -(h.prof ?? prof)], [p[0], p[1], -(h.prof ?? prof)]) }
    }
  }
}

// Faldón de teja árabe: canal a canal de cerca. De (x0..x1) en el alero (y0,z0) sube a la cumbrera (y1,z1). El recorte lo da f(t) = [x0,x1] a la altura t.
export function faldon (M, x0, x1, y0, z0, y1, z1, { f = () => [x0, x1], cada = 0.24, color = TEJA, canto = true } = {}) {
  M.mat('teja', color); const a = f(0); const b = f(1); const L = Math.hypot(y1 - y0, z1 - z0); const n = [0, (z0 - z1) / L, (y1 - y0) / L]
  const p = [[a[0], y0, z0], [a[1], y0, z0], [b[1], y1, z1], [b[0], y1, z1]]; M.cuad(...p, { n, uv: [[a[0], 0], [a[1], 0], [b[1], L], [b[0], L]] })
  if (M.lod) return
  const N = Math.round((a[1] - a[0]) / cada); const r = cada * 0.34; const w = (a[1] - a[0]) / N
  for (let i = 0; i < N; i++) {
    const x = a[0] + w * (i + 0.5); let t = 1; if (x < b[0]) t = (x - a[0]) / (b[0] - a[0]); if (x > b[1]) t = Math.min(t, (a[1] - x) / (a[1] - b[1])); if (t < 0.06) continue
    const g = 0.9 + 0.16 * ((i * 7 + 3) % 5) / 4; const c0 = M.c; M.c = c0.map(v => Math.min(1, v * g))
    const Q = (u, q) => { const A = -1.5 + 3 * q / 4; const s = Math.sin(A) * r; const h = Math.cos(A) * r; return [[x + s, y0 + (y1 - y0) * u + n[1] * h, z0 + (z1 - z0) * u + n[2] * h], [Math.sin(A), n[1] * Math.cos(A), n[2] * Math.cos(A)]] }
    for (let q = 0; q < 4; q++) { const A = Q(-0.04, q); const B = Q(-0.04, q + 1); const C = Q(t, q + 1); const D = Q(t, q); M.cuad(A[0], B[0], C[0], D[0], { ns: [A[1], B[1], C[1], D[1]], uv: [[q / 4 * 0.3, 0], [(q + 1) / 4 * 0.3, 0], [(q + 1) / 4 * 0.3, L * t], [q / 4 * 0.3, L * t]] }) }
    if (canto) { const c = Q(-0.04, 0)[0]; M.mat('teja', '#54392c'); M.tri(c, Q(-0.04, 4)[0], Q(-0.04, 2)[0]); M.mat('teja', color) }
    M.c = c0
  }
}
const peldanos = (M, x, w, alto, n, fondo = 0.32, color = '#a8a69e') => { M.mat('hormigon', color); if (M.lod) { M.caja(x - w / 2, -1, 0, x + w / 2, alto, fondo * n, 'tb'); return } for (let i = 0; i < n; i++) { const y = alto * (n - i) / n; M.caja(x - w / 2 - 0.12 * i, i ? -0.02 : -0.02, 0, x + w / 2 + 0.12 * i, y, fondo * (i + 1), 'tb') } }

// ---------- la portada ----------
function portada (M, P) { // rosca, tejaroz, remates y grada son piezas de Bob (gen/bob/mercado_*.pipe); los paños lisos, de aquí
  const bajo = M.lod
  M.en(G, 0, 0, 0, () => {
    const zg = 0.05; const cy = S + 1.95; const Y1 = 5.3; const h = { x: -1.0, y: S, w: 2.0, h: 2.95, arco: 'herradura', pasos: 16 }
    M.en(0, 0, zg, 0, () => { // el paño empieza donde acaba la rosca, en abanico: la sombra de contacto la sigue sin picos
      const R = 1.71; const X = 1.95; const Yv = 4.44; const n = bajo ? 8 : 26; const V = p => [p[0], p[1], 0]
      for (const s of [-1, 1]) for (const [a, b, m] of [[-1, ZO, ZOC], [ZO, cy, CAL]]) { M.mat(...m); const x0 = s < 0 ? -X : R; const x1 = s < 0 ? -R : X; M.cuad([x0, a, 0], [x1, a, 0], [x1, b, 0], [x0, b, 0]) }
      const borde = t => { const c = Math.cos(t); const s = Math.sin(t); const k = Math.min(X / Math.max(1e-6, Math.abs(c)), (Yv - cy) / Math.max(1e-6, s)); return [c * k, cy + s * k] }
      const eq = Math.atan2(Yv - cy, X); const T = [...Array.from({ length: n + 1 }, (_, i) => Math.PI * i / n).filter(t => Math.min(Math.abs(t - eq), Math.abs(t - Math.PI + eq)) > 1.2 / n), eq, Math.PI - eq].sort((a, b) => a - b)
      M.mat(...CAL); for (let i = 0; i < T.length - 1; i++) { const d = t => [Math.cos(t) * R, cy + Math.sin(t) * R]; const F = bajo ? [0, 1] : [0, 0.3, 0.65, 1]; const m = (t, f) => { const a = d(t); const b = borde(t); return V([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]) }; for (let j = 0; j < F.length - 1; j++) M.cuad(m(T[i], F[j]), m(T[i], F[j + 1]), m(T[i + 1], F[j + 1]), m(T[i + 1], F[j]), { n: [0, 0, 1] }) }
      for (const [a, b] of [[Yv, 5.04], [5.04, Y1]]) M.cuad([-X, a, 0], [X, a, 0], [X, b, 0], [-X, b, 0])
    })
    M.mat(...CAL).caja(-1.95, Y1, -0.47, 1.95, Y1 + 0.04, zg + 0.07, '')
    M.en(0, 0, -0.45, Math.PI, () => pared(M, -1.95, -0.6, 1.95, Y1, [h], { prof: 0, zoc: null }))
    pon(M, 'mercado_portada', bajo ? { partes: /^(rosca|viga)/ } : {}); pon(M, 'mercado_tejas', bajo ? { partes: /canales|cobijas/ } : {}); pon(M, 'mercado_grada')
    if (bajo) M.mat('liso', '#6d6a63').cuad([-1.17, S, 0.06], [1.17, S, 0.06], [1.17, 3.2, 0.06], [-1.17, 3.2, 0.06])
    // machones
    for (const s of [-1, 1]) M.en(s * 2.8, 0, 0, 0, () => {
      const w = 0.85; const z1 = 0.42; const z0 = -1.25; const zm = (z0 + z1) / 2
      const cara = (g, x, z, a, o = {}) => M.en(x, 0, z, g, () => pared(M, -a, -1, a, 5.41, [], { paso: 1.4, ...o }))
      const marco = (a, b, g) => [[-a, 3.15 - b, a, 3.15 - b + g], [-a, 3.15 + b - g, a, 3.15 + b], [-a, 3.15 - b, -a + g, 3.15 + b], [a - g, 3.15 - b, a, 3.15 + b]]
      cara(0, 0, z1, w, bajo ? {} : { tapa: [...marco(0.57, 1.5, 0.07), ...marco(0.44, 1.37, 0.05), s > 0 ? [-0.25, 2.36, 0.15, 3.48] : [-0.13, 4.7, 0.23, 5.1]] }); cara(Math.PI, 0, z0, w); cara(Math.PI / 2, w, zm, (z1 - z0) / 2); cara(-Math.PI / 2, -w, zm, (z1 - z0) / 2)
      pon(M, 'mercado_remate', { y: 5.4, z: zm, partes: /linea|losa|bloque/ })
      if (bajo) return
      pon(M, 'mercado_remate', { y: 3.15, z: z1, partes: /recuadro/ })
      if (s > 0) M.rotulo('azulejo mercado', -0.05, 2.92, 0.4, 1.12, z1 + 0.03, { fondo: '#e8e0c8', pinta: azulejoPaisano })
      else M.rotulo('escudo', 0.05, 4.9, 0.36, 0.4, z1 + 0.02, { fondo: '#f1ede4', pinta: escudo })
      M.mat('hormigon', '#8d8f8c').caja(s > 0 ? -0.62 : 0.2, 0.28, z1, s > 0 ? -0.18 : 0.22, 0.62, z1 + 0.015, 't')
    })
    if (!bajo) verja(M, h, cy)
  })
}
function verja (M, h, cy) { // hojas de hierro abiertas hacia dentro y abanico fijo arriba (100)
  const z = -0.18; const r = 0.011; M.mat('metal', HIERRO); const Y = cy - 0.2
  M.caja(-0.93, Y - 0.025, z - 0.02, 0.93, Y + 0.025, z + 0.02)
  for (let i = -6; i <= 6; i++) { // celosía en rombos, recortada al arco
    for (const s of [-1, 1]) { const x = i * 0.23; const p = []; for (let k = 0; k <= 10; k++) { const u = x + s * k * 0.115; const v = Y + k * 0.125; if (Math.abs(u) < 0.95 && Math.hypot(u, v - cy) < 0.99) p.push([u, v, z]) } if (p.length > 1) M.tubo([p[0], p[p.length - 1]], r, 3) }
  }
  const p = []; for (let i = 0; i <= 14; i++) { const a = -0.15 + (Math.PI + 0.3) * i / 14; p.push([Math.cos(a) * 0.96, cy + Math.sin(a) * 0.96, z]) } M.tubo(p, 0.02, 4)
  for (const s of [-1, 1]) M.en(s * 0.92, S, z - 0.02, s * 1.18, () => { const w = 0.9; const H = Y - S - 0.04; const q = (a, b, c, d, g = 0.014) => M.caja(s > 0 ? -c : a, b, -g, s > 0 ? -a : c, d, g); q(0, 0.02, 0.04, H); q(w - 0.04, 0.02, w, H); q(0.04, 0.05, w - 0.04, 0.09); q(0.04, 0.82, w - 0.04, 0.87); q(0.04, H - 0.04, w - 0.04, H); q(0.04, 0.09, w - 0.04, 0.82, 0.005); const u0 = 0.04; const u1 = w - 0.04; const v0 = 0.87; const v1 = H - 0.04; const k = 1.09; for (let c = -8; c <= 8; c++) for (const d of [-1, 1]) { // rombos: rectas v = v0 + k·(±(u − u0)) + c·0,25 recortadas al bastidor
      const f = u => v0 + d * k * (u - u0) + c * 0.25; const g = v => u0 + d * (v - v0 - c * 0.25) / k; const p = [[u0, f(u0)], [u1, f(u1)], [g(v0), v0], [g(v1), v1]].filter(([u, v]) => u > u0 - 1e-6 && u < u1 + 1e-6 && v > v0 - 1e-6 && v < v1 + 1e-6).sort((a, b) => a[0] - b[0]); if (p.length > 1 && p[p.length - 1][0] - p[0][0] > 0.05) M.tubo([p[0], p[p.length - 1]].map(([u, v]) => [s > 0 ? -u : u, v, 0]), 0.008, 3) } })
}
const marco = (g, w, h, c, e) => { g.strokeStyle = c; g.lineWidth = e; g.strokeRect(e / 2, e / 2, w - e, h - e) }
function azulejoPaisano (g, w, h) { // panel de azulejos: jarrón con flores
  g.fillStyle = '#e9e3cf'; g.fillRect(0, 0, w, h); marco(g, w, h, '#2f5d86', w * 0.09); marco(g, w, h, '#c79a35', w * 0.035); const c = w / 2
  g.fillStyle = '#2f5d86'; g.beginPath(); g.moveTo(c - w * 0.16, h * 0.62); g.quadraticCurveTo(c - w * 0.3, h * 0.78, c - w * 0.1, h * 0.88); g.lineTo(c + w * 0.1, h * 0.88); g.quadraticCurveTo(c + w * 0.3, h * 0.78, c + w * 0.16, h * 0.62); g.fill()
  g.strokeStyle = '#4c7445'; g.lineWidth = w * 0.05; for (const d of [-0.2, 0, 0.2]) { g.beginPath(); g.moveTo(c, h * 0.62); g.quadraticCurveTo(c + d * w * 0.4, h * 0.45, c + d * w, h * (0.22 + Math.abs(d) * 0.5)); g.stroke() }
  for (const [x, y, k] of [[0, 0.2, '#b5452f'], [-0.2, 0.33, '#d08a2c'], [0.2, 0.33, '#d08a2c'], [-0.12, 0.47, '#b5452f'], [0.13, 0.5, '#2f5d86']]) { g.fillStyle = k; g.beginPath(); g.arc(c + x * w, y * h, w * 0.11, 0, 7); g.fill() }
  g.strokeStyle = 'rgba(80,70,50,.35)'; g.lineWidth = 1; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(0, h * i / 7); g.lineTo(w, h * i / 7); g.stroke() } g.beginPath(); g.moveTo(c, 0); g.lineTo(c, h); g.stroke()
}
function escudo (g, w, h) { g.fillStyle = '#f1ede4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8d877a'; g.lineWidth = Math.max(1.5, w * 0.05); g.beginPath(); g.moveTo(w * 0.2, h * 0.15); g.lineTo(w * 0.8, h * 0.15); g.lineTo(w * 0.78, h * 0.6); g.quadraticCurveTo(w * 0.5, h, w * 0.22, h * 0.6); g.closePath(); g.stroke() }
function lazo (g, w, h) { // azulejo cuadrado de la foto 60
  g.fillStyle = '#27405a'; g.fillRect(0, 0, w, h); g.translate(w / 2, h / 2); for (const [r, c] of [[0.44, '#d9cfae'], [0.4, '#2d6470'], [0.3, '#d9cfae'], [0.26, '#8c3f2c'], [0.15, '#d9cfae'], [0.1, '#27405a']]) { g.fillStyle = c; for (const a of [0, Math.PI / 4]) { g.save(); g.rotate(a); g.fillRect(-w * r * 0.78, -h * r * 0.78, w * r * 1.56, h * r * 1.56); g.restore() } } g.setTransform(1, 0, 0, 1, 0, 0)
}
function botella (g, w, h) { g.fillStyle = '#efe9dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a2b1c'; g.beginPath(); g.moveTo(w * 0.4, h * 0.05); g.lineTo(w * 0.6, h * 0.05); g.lineTo(w * 0.62, h * 0.3); g.quadraticCurveTo(w * 0.85, h * 0.45, w * 0.74, h * 0.65); g.quadraticCurveTo(w * 0.8, h * 0.85, w * 0.74, h * 0.96); g.lineTo(w * 0.26, h * 0.96); g.quadraticCurveTo(w * 0.2, h * 0.85, w * 0.26, h * 0.65); g.quadraticCurveTo(w * 0.15, h * 0.45, w * 0.38, h * 0.3); g.fill(); g.fillStyle = '#b3261e'; g.fillRect(w * 0.25, h * 0.52, w * 0.5, h * 0.12) }

// ---------- género ----------
function fruta (M, x, y, z, r, c, basta) { // media bola barata
  const n = 4; const a0 = x * 9 + z * 7; M.mat('liso', c); const P = (a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]; const V = q => [x + q[0] * r, y + q[1] * r, z + q[2] * r]
  for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.2832; const b = a0 + (i + 1) / n * 6.2832; const q = [P(a, -0.3), P(b, -0.3), P(b, 0.65), P(a, 0.65)]; if (basta) { M.tri(V(q[0]), V(q[1]), [x, y + r * 0.9, z], { ns: [q[0], q[1], [0, 1, 0]] }); continue } M.cuad(...q.map(V), { ns: q, n: P((a + b) / 2, 0) }); M.tri(V(q[3]), V(q[2]), [x, y + r, z], { ns: [q[3], q[2], [0, 1, 0]] }) }
}
function cajon (M, x, y, z, w, d, colores, az, r = 0.045, madera = '#b08d5e') { // cajón de tablas inclinado hacia el cliente (+z) con la fruta encima
  M.gira('x', 0.28, () => {
    M.mat('madera', madera); const h = 0.13; M.caja(0, 0, d - 0.015, w, h, d, 'b'); M.caja(0, 0, 0, 0.015, h, d - 0.015, 'bft'); M.caja(w - 0.015, 0, 0, w, h, d - 0.015, 'bft')
    const c0 = colores[0]; M.mat('liso', oscuro(c0, 0.55)).cuad([0, h - 0.03, d - 0.015], [w, h - 0.03, d - 0.015], [w, h - 0.03, 0], [0, h - 0.03, 0])
    const nx = Math.max(2, Math.floor(w / (r * 2.15))); const nz = Math.max(2, Math.floor(d / (r * 2.15)))
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) fruta(M, w * (i + 0.5) / nx + az.entre(-0.01, 0.01), h - 0.01 + az() * 0.02 + (i % 2 && j % 2 ? r * 0.6 : 0), d * (j + 0.5) / nz, r * az.entre(0.9, 1.08), az.de(colores), r > 0.07)
  }, [x, y, z])
}
const oscuro = (c, k) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255 * k)
function mesa (M, x, z, w, d, h = 0.78, { faldon: f, color = '#7f6446' } = {}) {
  M.mat('madera', color).caja(x, h - 0.05, z, x + w, h, z + d); if (M.lod) return
  for (const [a, b] of [[0.04, 0.04], [w - 0.1, 0.04], [0.04, d - 0.1], [w - 0.1, d - 0.1]]) M.caja(x + a, 0, z + b, x + a + 0.06, h - 0.05, z + b + 0.06, 'ab')
  if (f) { M.mat('tela', f); M.cuad([x, 0.18, z + d + 0.01], [x + w, 0.18, z + d + 0.01], [x + w, h, z + d + 0.01], [x, h, z + d + 0.01]) }
}
function lona (M, x, z, w, d, y0, y1, color, raya) { // toldo a dos caras sobre cuatro palos; y0 delante (+z), y1 detrás
  const n = raya ? Math.max(4, Math.round(w / 0.32)) : 3; const m = M.lod ? 1 : 2; const Y = (u, v) => y1 + (y0 - y1) * v - Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.13
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { M.mat('tela', raya && i % 2 ? raya : color); const q = (a, b) => [x + w * a / n, Y(a / n, b / m), z + d * b / m]; const p = [q(i, j + 1), q(i + 1, j + 1), q(i + 1, j), q(i, j)]; M.cuad(...p); M.cuad(p[1], p[0], p[3], p[2]); if (j === m - 1) { const k = [[p[0][0], p[0][1] - 0.18, p[0][2]], [p[1][0], p[1][1] - 0.18, p[1][2]], p[1], p[0]]; M.cuad(...k); M.cuad(k[1], k[0], k[3], k[2]) } }
  if (M.lod) return; M.mat('madera', '#8a7354'); for (const [a, b, y] of [[0.03, 0.03, y1], [w - 0.03, 0.03, y1], [0.03, d - 0.03, y0], [w - 0.03, d - 0.03, y0]]) M.cilindro(x + a, 0, z + b, 0.025, y + 0.06, 0.022, 4, { tapa: false })
}
function saco (M, x, z, r, h, color, az) { // saco con la boca vuelta y un cono de especia o legumbre
  M.en(x, 0, z, az() * 6, () => { M.mat('tela', az.de(['#b99f74', '#c4ad84', '#ad9468'])); M.torno([[r * 0.8, 0], [r * 1.08, h * 0.35], [r, h * 0.8], [r * 1.12, h * 0.93], [r * 0.86, h * 0.95]], 8); M.mat('liso', color).torno([[r * 0.88, h * 0.94], [0.001, h * 1.24]], 8) })
}
function sandia (M, x, y, z, r, az) { // rayada
  const a0 = az() * 6; const n = 8; const V = [-0.7, 0.35, 1.35]; const P = (a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)]
  for (let i = 0; i < n; i++) { M.mat('liso', i % 2 ? '#2f5a2c' : '#5d8a47'); const a = a0 + i / n * 6.2832; const b = a0 + (i + 1) / n * 6.2832; for (let j = 0; j < 2; j++) { const q = [P(a, V[j]), P(b, V[j]), P(b, V[j + 1]), P(a, V[j + 1])]; M.cuad(...q.map(k => [x + k[0] * r * 1.12, y + k[1] * r, z + k[2] * r]), { ns: q, n: P((a + b) / 2, (V[j] + V[j + 1]) / 2) }) } }
}
function tajada (M, x, y, z, r, g) { M.en(x, y, z, g, () => M.gira('x', -0.5, () => { const n = 12; const c = Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.2832), Math.sin(i / n * 6.2832)]); for (let i = 0; i < n; i++) { const a = c[i]; const b = c[(i + 1) % n]; M.mat('liso', '#c93a34').tri([0, 0, 0], [a[0] * r * 0.86, a[1] * r * 0.86, 0], [b[0] * r * 0.86, b[1] * r * 0.86, 0]); M.mat('liso', '#dfe5c4').cuad([a[0] * r * 0.86, a[1] * r * 0.86, 0], [a[0] * r, a[1] * r, 0], [b[0] * r, b[1] * r, 0], [b[0] * r * 0.86, b[1] * r * 0.86, 0]); M.mat('liso', '#2f5a2c').tri([a[0] * r, a[1] * r, 0], [0, 0, -r * 0.95], [b[0] * r, b[1] * r, 0]) } })) }
function cesto (M, x, y, z, r, h, az, lleno) {
  M.en(x, y, z, az() * 6, () => { M.mat('tela', az.de(['#b8965c', '#a9864e', '#c6a96f'])); M.torno([[r * 0.72, 0], [r * 0.95, h * 0.55], [r, h], [r * 0.9, h], [r * 0.8, h * 0.35]], 8); if (lleno) M.mat('liso', lleno).torno([[r * 0.93, h * 0.85], [r * 0.5, h * 1.08], [0.001, h * 1.15]], 8); else M.mat('tela', '#7d6238').poligono(Array.from({ length: 8 }, (_, i) => [Math.sin(i * 0.785) * r * 0.84, Math.cos(i * 0.785) * r * 0.84]), h * 0.35); M.tubo([0, 1, 2, 3, 4].map(i => [Math.cos(i / 4 * Math.PI) * r * 0.95, h + Math.sin(i / 4 * Math.PI) * r * 1.1, 0]), 0.013, 3) })
}
const manojo = (M, y, r) => M.mat('liso', '#3f6433').torno([[r * 0.25, y], [r * 0.7, y + r * 0.7], [r * 0.5, y + r * 1.15], [0.001, y + r * 1.3]], 5) // hierbabuena: el bulto; las hojas van aparte
const FR = { naranja: ['#e08a2a', '#d97c22', '#e79a3a'], tomate: ['#c03a26', '#cc4a2e', '#b23020'], limon: ['#e3c93f', '#dcbd36'], pimiento: ['#4b7a35', '#5a8a3e', '#3f6a2e'], berenjena: ['#3c2a40', '#4a324c'], patata: ['#b39366', '#a5855a'], melocoton: ['#e0a05e', '#d98a55', '#e5b36f'], cebolla: ['#b9743f', '#c98a52'], higo: ['#4c3a4a', '#5d6a3d'], melon: ['#d5b650', '#c9a845'], uva: ['#93a04a', '#7f8f3f'], granate: ['#8c2f2e', '#a03c33'] }
const ESP = ['#c26a22', '#a8321f', '#d6a429', '#6f4a28', '#87823f', '#d9c79a', '#8a5a34', '#cdb27a']

// puesto completo de w × 1,7 m con el cliente en +z. tipo decide el género
function puesto (M, x, z, g, w, tipo, az, { fino = true, color = '#e9e2cf', raya } = {}) {
  M.en(x, S, z, g, () => {
    if (M.lod) { M.mat('tela', raya || color); const q = [[-w / 2, 2.1, 1], [w / 2, 2.1, 1], [w / 2, 2.5, -1.1], [-w / 2, 2.5, -1.1]]; M.cuad(...q); M.mat('madera', '#9a7a52').caja(-w / 2, 0, -0.5, w / 2, 0.85, 0.45, 'btid'); return }
    lona(M, -w / 2 - 0.15, -1.1, w + 0.3, 2.1, 2.05 + az() * 0.15, 2.5, color, raya)
    if (tipo === 'fruta' || tipo === 'verdura') {
      mesa(M, -w / 2, -0.55, w, 0.95, 0.74, { faldon: az.de(['#8f8468', '#6f7f78', null]) })
      const L = tipo === 'fruta' ? ['naranja', 'melocoton', 'limon', 'uva', 'granate', 'higo', 'melon'] : ['tomate', 'pimiento', 'berenjena', 'cebolla', 'patata', 'tomate']; const n = Math.round(w / (fino ? 0.52 : 0.78)); const s = Math.floor(az() * L.length)
      for (let i = 0; i < n; i++) for (const f of fino ? [0, 1] : [1]) { const k = L[(i + f * 3 + s) % L.length]; cajon(M, -w / 2 + 0.02 + (w - 0.04) * i / n, 0.74 + (f ? 0.02 : 0.16), f ? -0.05 : -0.5, (w - 0.08) / n - 0.02, f ? 0.44 : 0.42, FR[k], az, !fino && !f ? 0.1 : k === 'melon' ? 0.085 : fino ? 0.068 : 0.092) }
      M.mat('metal', '#4a4f50').tubo([[w * 0.25, 2.2, 0.3], [w * 0.25, 1.72, 0.3]], 0.006, 3); for (const s of [-0.18, 0.18]) M.mat('cromo', '#a8a596').torno([[0.001, 1.42], [0.1, 1.43], [0.12, 1.47]].map(q => q), 8) // balanza colgada
    } else if (tipo === 'sandia') {
      for (let i = 0; i < 5; i++) for (let j = fino ? 0 : 1; j < 3; j++) sandia(M, -w / 2 + 0.3 + i * (w - 0.6) / 4 + az() * 0.04, 0.17, -0.4 + j * 0.38, az.entre(0.16, 0.2), az); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) sandia(M, -w / 2 + 0.52 + i * (w - 0.7) / 4, 0.45, -0.2 + j * 0.36, az.entre(0.155, 0.18), az); tajada(M, 0.1, 0.72, 0.05, 0.17, 0.2)
    } else if (tipo === 'especias') {
      const n = fino ? 4 : 3; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) saco(M, -w / 2 + 0.28 + i * (w - 0.5) / (n - 1), j * 0.52 - 0.1, 0.22, j ? 0.42 : 0.62, ESP[(i * 2 + j * 3) % 8], az)
    } else if (tipo === 'cestos') {
      for (let i = 0; i < 8; i++) cesto(M, -w / 2 + 0.3 + (i % 5) * (w - 0.5) / 4, 0, i < 5 ? -0.35 : 0.3, az.entre(0.18, 0.27), az.entre(0.22, 0.36), az, i === 6 ? '#e4dccb' : i === 8 ? '#c98a52' : null); for (let i = 0; i < 3; i++) cesto(M, -w / 2 + 0.35 + i * (w - 0.7) / 2, 1.62, -0.6, 0.19, 0.2, az)
    } else if (tipo === 'hierba') {
      mesa(M, -w / 2, -0.5, w, 0.85, 0.6); for (let i = 0; i < 10; i++) M.en(-w / 2 + 0.2 + (i % 5) * (w - 0.4) / 4, 0.6, i < 5 ? -0.25 : 0.1, 0, () => manojo(M, 0, 0.14)); cesto(M, w * 0.3, 0, 0.7, 0.22, 0.3, az, '#4f7d3e')
    }
  })
}

// ---------- tiendecitas de la calle ----------
function tienda (M, P, c, w, o, az) { // c: centro; o.tipo abierta | cerrada
  const h = o.h; const { x, y } = h; const a = h.h
  peldanos(M, c, h.w + 0.35, y, 3, 0.27, '#8b8c88')
  if (o.cerrada) { P.puerta(M, h, { color: o.color, montante: 0.42, paneles: 1, prof: 0.14, escalon: false }); if (!M.lod) { M.mat('madera', oscuro(o.color, 0.78)); for (let i = 1; i < 8; i++) if (i !== 4) M.caja(x + h.w * i / 8 - 0.006, y + 0.12, -0.115, x + h.w * i / 8 + 0.006, y + a - 0.55, -0.108, 'abt') } } else {
    if (M.lod) { M.mat('liso', '#3a332b').cuad([x, y, 0.03], [x + h.w, y, 0.03], [x + h.w, y + a, 0.03], [x, y + a, 0.03]) } else {
      const D = 2; const X = 0.7; const f = -0.25; const q = (...p) => M.cuad(...p); M.mat('cal_vieja', '#9c9484') // cuarto con fondo
      q([x - X, y, -D], [x + h.w + X, y, -D], [x + h.w + X, 3.2, -D], [x - X, 3.2, -D]); q([x - X, y, f], [x - X, y, -D], [x - X, 3.2, -D], [x - X, 3.2, f]); q([x + h.w + X, y, -D], [x + h.w + X, y, f], [x + h.w + X, 3.2, f], [x + h.w + X, 3.2, -D]); q([x - X, 3.2, -D], [x + h.w + X, 3.2, -D], [x + h.w + X, 3.2, f], [x - X, 3.2, f]); M.mat('losa', '#8d857a'); q([x - X, y, f], [x + h.w + X, y, f], [x + h.w + X, y, -D], [x - X, y, -D])
      M.mat('madera', '#7a6248').caja(x - 0.3, y, -1.35, x + h.w * 0.62, y + 0.95, -0.95, 'b'); for (let k = 0; k < 3; k++) { const Y = y + 0.95 + k * 0.42; M.mat('madera', '#6b563f').caja(x - 0.4, Y, -D + 0.02, x + h.w + 0.4, Y + 0.03, -D + 0.3, 't'); for (let i = 0; i < 7; i++) { const u = x - 0.3 + (h.w + 0.6) * i / 7; M.mat('liso', az.de(['#b0482f', '#d0a63f', '#4f7a86', '#d8cfb8', '#7a8a52', '#8d5a3a'])); M.caja(u, Y + 0.03, -D + 0.08, u + 0.13, Y + az.entre(0.16, 0.3), -D + 0.22, 'bt') } }
      M.mat('madera', o.color); for (const s of [0, 1]) M.caja(s ? x + h.w - 0.03 : x, y, -0.62, s ? x + h.w : x + 0.03, y + a, -0.14, 'b')
    }
  }
  if (o.cerrada && !M.lod) { M.mat('madera', oscuro(o.color, 0.9)); for (const k of [0.27, 0.5, 0.73]) M.caja(x + h.w * k - (k === 0.5 ? 0.04 : 0.018), y + a - 0.38, -0.15, x + h.w * k + (k === 0.5 ? 0.04 : 0.018), y + a, -0.1, 'tab') }
  if (!M.lod) { M.mat('cal', '#efe9dc'); for (const [p, q, r, s] of [[x - 0.09, y, x, y + a + 0.09], [x + h.w, y, x + h.w + 0.09, y + a + 0.09], [x, y + a, x + h.w, y + a + 0.09]]) M.caja(p, q, 0, r, s, 0.018, 't') }
  if (o.toldo) P.toldo(M, c - o.toldo[0] / 2, 3.42, o.toldo[0], 1.35, { caida: 0.62, color: o.toldo[1], raya: o.toldo[2] })
  if (o.rotulo) M.rotulo(o.rotulo[0], c + (o.rotulo[5] || 0), 3.62, o.rotulo[1], o.rotulo[2], 0.03, { letra: o.rotulo[3], ...o.rotulo[4] })
}

export function construye (M, { P, azar, hojas }) {
  const az = azar; const bajo = M.lod
  // fachada a la plaza
  const H = (c, w = 1.35, y = 0.6, a = 2.32) => ({ x: c - w / 2, y, w, h: a })
  const T = [
    { c: 3.85, h: H(3.85), cerrada: 1, color: '#7b8f86' } // la puerta de la foto 100
  ]
  const R = { c: 15.35, h: H(15.35, 1.05, 0.5, 2.25), color: MARRON, rotulo: ['مشروبات', 1.4, 0.5, 'arabe', { fondo: '#efe9da', tinta: '#26333a', marco: '#26333a' }, 0.8] }
  pared(M, X0, -1, GA, AL, T.map(t => t.h), {}); pared(M, GB, -1, X1, AL, [R.h], {})
  for (const t of [...T, R]) tienda(M, P, t.c, 1, t, az)
  // esquina, laterales y espalda
  const ventanuco = (M, h) => { if (bajo) return P.ventana(M, h, {}); M.mat('vidrio').cuad([h.x, h.y, -0.15], [h.x + h.w, h.y, -0.15], [h.x + h.w, h.y + h.h, -0.15], [h.x, h.y + h.h, -0.15]); M.mat('madera', '#7d9082'); for (const [a, b, c, d] of [[0, 0, 0.06, h.h], [h.w - 0.06, 0, h.w, h.h], [h.w / 2 - 0.04, 0, h.w / 2 + 0.04, h.h], [0.06, 0, h.w - 0.06, 0.06], [0.06, h.h - 0.06, h.w - 0.06, h.h]]) M.caja(h.x + a, h.y + b, -0.15, h.x + c, h.y + d, -0.11, 'tab'); M.mat('metal', HIERRO); for (let i = 1; i < 7; i++) M.caja(h.x + h.w * i / 7 - 0.008, h.y, -0.04, h.x + h.w * i / 7 + 0.008, h.y + h.h, -0.025, 'abt') }; const alta = (x, w = 1.1) => ({ x: x - w / 2, y: 2.35, w, h: 0.85 }); const lado = (g, x, z, L, hs) => M.en(x, 0, z, g, () => { pared(M, -L / 2, -1, L / 2, AL, hs, {}); for (const h of hs) h.h > 1.5 ? P.puerta(M, h, { color: h.c || VERDE, montante: 0.4, paneles: 2, escalon: false }) : ventanuco(M, h); for (const h of hs) if (h.h > 1.5) peldanos(M, h.x + h.w / 2, h.w + 0.3, h.y, 2, 0.28); P.cornisa(M, [[-L / 2, 0], [L / 2, 0]], AL - 0.07, { sale: 0.09, alto: 0.12, color: CAL[1] }) })
  const arc = { x: -ZP - 20 - 0.8, y: 0.3, w: 1.6, h: 2.9, arco: 'medio' } // portal hacia la plaza (101)
  M.en(X1, 0, ZF / 2, Math.PI / 2, () => { const hs = [-14.5, -10.2, 0.2, 4.4, 8.5, 12.45].map(x => ({ x: x - 0.45, y: 1.98, w: 0.9, h: 1.02 })); pared(M, -20, -1.2, 20, AL, [...hs, arc], { prof: 0.3, ys: [3.3, AL - 0.32] }); hs.forEach(h => ventanuco(M, h)); peldanos(M, arc.x + arc.w / 2, arc.w + 0.5, arc.y, 2, 0.3); P.cornisa(M, [[-20, 0], [20, 0]], AL - 0.07, { sale: 0.09, alto: 0.12, color: CAL[1] }); if (!bajo) { M.mat(...CAL).caja(-20, AL - 0.26, 0, 20, AL - 0.21, 0.02, 't'); cerco(M, arc, 0.16, 0.05) } pabellon(M, P) })
  if (bajo) M.mat('liso', '#4a4034').cuad([X1 + 0.03, 0.3, ZP + 0.8], [X1 + 0.03, 0.3, ZP - 0.8], [X1 + 0.03, 3.2, ZP - 0.8], [X1 + 0.03, 3.2, ZP + 0.8]); else { const [a, b, y] = [PA.x1, X1 - 0.3, 3.25]; const [n, o] = [ZP - 0.95, ZP + 0.95]; M.mat('cal', '#e9e2d3'); M.cuad([b, S, n], [a, S, n], [a, y, n], [b, y, n]); M.cuad([a, S, o], [b, S, o], [b, y, o], [a, y, o]); M.cuad([a, y, n], [a, y, o], [b, y, o], [b, y, n]); M.mat('losa', '#b5ad9f'); M.cuad([a, S, o], [b, S, o], [b, S, n], [a, S, n]) }
  lado(-Math.PI / 2, X0, ZF / 2, 40, [-16, -12, -8, 1, 5, 9, 17].map(x => alta(x)).concat([H(-3.5, 1.2, 0.4, 2.35), H(13, 1.2, 0.4, 2.35)]))
  lado(Math.PI, (X0 + X1) / 2, ZF, X1 - X0, [-6, -2.6, 5].map(x => alta(x)).concat([H(1.5, 1.7, 0.4, 2.5)]))
  // moldura doble de las alas y pretil
  for (const [a, b] of [[X0, GA], [GB, X1]]) { P.cornisa(M, [[a, 0], [b, 0]], AL - 0.07, { sale: 0.09, alto: 0.12, color: CAL[1] }); if (!bajo) M.mat(...CAL).caja(a, AL - 0.26, 0, b, AL - 0.21, 0.02, 't') }
  const g = 0.24; M.mat(...CAL); const c = (a, b, d, e, s) => M.caja(a, AL, b, d, PR, e, s); c(X0, -g, GA, 0, 'bidf'); c(GB, -g, X1, 0, 'bidf'); for (const [a, b] of [[X0, GA], [GB, X1]]) pared(M, a, AL, b, PR, [], { zoc: null, paso: 1.2, ys: [AL + 0.06, AL + 0.18] }); c(X0, ZF, X1, ZF + g, 'bid'); c(X0, ZF + g, X0 + g, -g, 'bft'); c(X1 - g, ZF + g, X1, -g, 'bftd'); M.en(X1, 0, ZF / 2, Math.PI / 2, () => pared(M, -20 + g, AL, 20 - g, PR, [], { zoc: null, paso: 3, ys: [AL + 0.06, AL + 0.18] })); M.mat(...CAL); for (const [x, z, n] of [[X0, 0, -1], [X1, 0, 1], [X0, ZF, -1], [X1, ZF, 1]]) M.en(x, 0, z === 0 ? -g / 2 : z + g / 2, n * Math.PI / 2, () => M.cuad([-g / 2, AL, 0], [g / 2, AL, 0], [g / 2, PR, 0], [-g / 2, PR, 0]))
  // azoteas de las cuatro crujías
  M.mat('azotea', '#c39a7c'); const A = AL - 0.02; for (const [a, b, d, e] of [[X0, PA.z1, GA, 0], [GB, PA.z1, X1, 0], [X0, PA.z0, PA.x0, PA.z1], [PA.x1, PA.z0, X1, PA.z1], [X0, ZF, X1, PA.z0]]) M.cuad([a, A, e], [d, A, e], [d, A, b], [a, A, b])
  portada(M, P); if (!bajo) { M.rotulo('lazo', 14.0, 2.62, 0.62, 0.62, 0.03, { pinta: lazo }); M.rotulo('Coca-Cola', 2.36, 3.42, 1.5, 0.68, 0.035, { fondo: '#a8261f', tinta: '#f4ede0', letra: 'cursiva' }); M.rotulo('botella', 3.32, 3.42, 0.24, 0.68, 0.035, { pinta: botella }); M.rotulo('BEBIDAS\nFRÍAS', 2.1, 2.9, 0.5, 0.36, 0.03, { fondo: '#3a3b38', tinta: '#e5dfd0', letra: 'palo' }) }
  patio(M, P, az, hojas)
  templete(M, 3.95, -3.6, 3.1, 2.3)
  if (bajo) return
  // en la acera: cestos, sacos y sandías junto a las puertas (100 y 60)
  {
    saco(M, 14.35, 0.5, 0.2, 0.5, '#d9c79a', az); saco(M, 13.9, 0.62, 0.19, 0.46, '#b39366', az); cesto(M, 16.45, 0, 0.45, 0.24, 0.3, az, '#c03a26')
    cesto(M, 2.5, 0, 0.4, 0.24, 0.32, az, '#d08a2c'); cesto(M, 2.05, 0, 0.55, 0.2, 0.28, az)
    for (const [z, k] of [[-10.2, 'naranja'], [-15, 'tomate']]) M.en(X1 + 0.45, 0, z, Math.PI / 2, () => { mesa(M, -0.42, -0.2, 0.84, 0.6, 0.5); cajon(M, -0.4, 0.52, -0.14, 0.8, 0.5, FR[k], az, 0.05) }) // al pie de la tapia
    for (const [z, y, r] of [[-20.2, 0.17, 0.18], [-20.6, 0.17, 0.17], [-20.4, 0.45, 0.17]]) sandia(M, X1 + (y > 0.3 ? 0.35 : 0.3), y, z, r, az)
  }
}

function cerco (M, h, g, z) { // faja encalada alrededor de un arco
  const r = h.w / 2; const c = h.y + h.h - r; const X = h.x + r; M.mat(...CAL); M.caja(h.x - g, h.y, 0, h.x, c, z, 't'); M.caja(h.x + h.w, h.y, 0, h.x + h.w + g, c, z, 't')
  for (let i = 0; i < 12; i++) { const q = (t, R, Z) => [X + Math.cos(t) * R, c + Math.sin(t) * R, Z]; const a = i / 12 * Math.PI; const b = (i + 1) / 12 * Math.PI; M.cuad(q(a, r, z), q(a, r + g, z), q(b, r + g, z), q(b, r, z), { n: [0, 0, 1] }); M.cuad(q(a, r + g, 0), q(b, r + g, 0), q(b, r + g, z), q(a, r + g, z)) }
}
function pabellon (M, P) { // cuerpo alto del extremo sur de la tapia: machón con bola y gran arco enrejado (101). Origen: centro de la tapia
  const a = 13.7; const b = 19.95; const z = 0.4; const Y = 5.25; const h = { x: 15.1, y: 0.5, w: 2.9, h: 3.9, arco: 'medio' }
  M.en(0, 0, z, 0, () => { pared(M, a, -1.2, b, Y, [h], { prof: 0.4 }); const c = h.y + h.h - h.w / 2; const Z = M.lod ? 0.03 : -0.34; M.mat('vidrio').cuad([h.x, h.y, Z], [h.x + h.w, h.y, Z], [h.x + h.w, c, Z], [h.x, c, Z]); const n = M.lod ? 5 : 14; for (let i = 0; i < n; i++) { const q = t => [h.x + h.w / 2 + Math.cos(t / n * Math.PI) * h.w / 2, c + Math.sin(t / n * Math.PI) * h.w / 2, Z]; M.tri([h.x + h.w / 2, c, Z], q(i), q(i + 1), { n: [0, 0, 1] }) }
    if (M.lod) return; cerco(M, h, 0.2, 0.05); M.mat('metal', HIERRO); for (let i = 1; i < 14; i++) { const x = h.x + h.w * i / 14; const t = Math.sqrt(Math.max(0, (h.w / 2) ** 2 - (x - h.x - h.w / 2) ** 2)); M.caja(x - 0.009, h.y, -0.2, x + 0.009, c + t, -0.182, 'abt') } for (const y of [h.y + 0.1, h.y + 1.1, c]) M.caja(h.x, y - 0.02, -0.21, h.x + h.w, y + 0.02, -0.17, ''); peldanos(M, h.x + h.w / 2, h.w + 0.4, h.y, 3, 0.28) })
  M.mat(...CAL); M.caja(a, -1.2, 0, b, Y, z, 'fbat'); M.caja(a, AL, -4.4, b, Y, 0, 'bf'); M.mat('azotea', '#c39a7c').cuad([a, Y + 0.005, 0.4], [b, Y + 0.005, 0.4], [b, Y + 0.005, -4.4], [a, Y + 0.005, -4.4])
  P.cornisa(M, [[a, -4.4], [a, z], [b, z], [b, -4.4]], Y - 0.08, { sale: 0.14, alto: 0.2, color: CAL[1] }); M.mat(...CAL).caja(a - 0.25, -1.2, 0, a + 0.75, Y + 0.65, z + 0.25, 'b'); M.mat(...ZOC).caja(a - 0.27, -1.2, 0, a + 0.77, ZO, z + 0.27, 'ba'); pon(M, 'mercado_remate', { x: a + 0.25, y: Y + 0.65, z: z / 2 + 0.125, escala: 0.62, partes: /linea|losa|bloque/ }) // el mismo remate de la portada (101)
}

function templete (M, x, z, w, d) { // linterna con tejado a cuatro aguas y dos remates (100, detrás del ala izquierda)
  M.en(x, 0, z, 0, () => {
    const y0 = AL - 0.02; const ye = 4.92; const yc = 5.8; const v = 0.32; const a = w / 2; const b = d / 2; M.mat(...CAL)
    for (const [g, L, q] of [[0, a, b], [Math.PI, a, b], [Math.PI / 2, b, a], [-Math.PI / 2, b, a]]) M.en(Math.sin(g) * q, 0, Math.cos(g) * q, g, () => {
      const hs = L > 1.5 ? [-0.85, 0, 0.85].map(c => ({ x: c - 0.3, y: 4.2, w: 0.72, h: 0.45 })) : [-0.5, 0.5].map(c => ({ x: c - 0.36, y: 4.2, w: 0.72, h: 0.45 })); pared(M, -L, y0, L, ye, hs, { zoc: null }); for (const h of hs) { M.mat('persiana', '#5d7566').cuad([h.x, h.y, M.lod ? 0.03 : -0.12], [h.x + h.w, h.y, M.lod ? 0.03 : -0.12], [h.x + h.w, h.y + h.h, M.lod ? 0.03 : -0.12], [h.x, h.y + h.h, M.lod ? 0.03 : -0.12]) }
      const c = a - b + 0.12 // media cumbrera
      const E = L + v; const f = L > 1.5 ? t => [-E + (E - c) * t, E - (E - c) * t] : t => [-E * (1 - t), E * (1 - t)]; faldon(M, -E, E, ye - 0.08, v, yc, L > 1.5 ? -q : -(q - c), { f, cada: 0.21, color: '#8a7164' })
      M.mat('madera', '#6e553d'); M.caja(-E + 0.02, ye - 0.12, v - 0.1, E - 0.02, ye - 0.04, v - 0.03, 't'); M.mat(...CAL); M.cuad([-E, ye - 0.08, v], [-L, ye - 0.02, 0], [L, ye - 0.02, 0], [E, ye - 0.08, v])
    })
    if (M.lod) return; const c = a - b + 0.12; M.mat('teja', '#8a6a5a'); for (const [p, q] of [[[-c, yc, 0], [c, yc, 0]], ...[-1, 1].flatMap(s => [-1, 1].map(t => [[s * (a + v), ye - 0.08, t * (b + v)], [s * c, yc, 0]]))]) M.tubo([p, q], 0.085, 6)
    M.mat('metal', '#39443c'); for (const s of [-1, 1]) M.en(s * c, yc, 0, 0, () => M.torno([[0.04, 0], [0.06, 0.09], [0.02, 0.14], [0.035, 0.2], [0.001, 0.42]], 6))
  })
}

function patio (M, P, az, hojas) {
  const bajo = M.lod; const { x0, x1, z0, z1 } = PA
  // suelo de losa, con el zaguán a cielo abierto detrás de la portada
  M.mat('losa', '#b5ad9f'); const n = bajo ? 1 : 5; for (let i = 0; i < n; i++) for (let j = 0; j < (bajo ? 1 : 4); j++) { const m = bajo ? 1 : 4; const a = x0 + (x1 - x0) * i / n; const b = x0 + (x1 - x0) * (i + 1) / n; const c = z0 + (z1 - z0) * j / m; const d = z0 + (z1 - z0) * (j + 1) / m; M.cuad([a, S, d], [b, S, d], [b, S, c], [a, S, c]) } M.cuad([GA, S, 0], [GB, S, 0], [GB, S, z1], [GA, S, z1])
  // paredes de dentro. ord: cada cuánto hay tienda
  const den = { alto: S + 1.1, zoc: ['revoco', '#9aa6a8'], prof: 0.18, paso: 4 }
  const dentro = (g, x, z, L, n, paso = -1) => M.en(x, 0, z, g, () => {
    const hs = []; for (let i = 0; i < n; i++) { const c = -L / 2 + L * (i + 0.5) / n; hs.push({ x: c - 0.65, y: S, w: 1.3, h: 2.25 }) } pared(M, -L / 2, S, L / 2, AL, hs, den)
    hs.forEach((h, i) => { if (i === paso && !bajo) return; if (i % 3 === 1 || bajo) { M.mat('liso', '#4a4034').cuad([h.x, h.y, bajo ? 0.03 : -0.18], [h.x + h.w, h.y, bajo ? 0.03 : -0.18], [h.x + h.w, h.y + h.h, bajo ? 0.03 : -0.18], [h.x, h.y + h.h, bajo ? 0.03 : -0.18]); if (!bajo) { M.mat('madera', '#7a6248').caja(h.x, S, -0.16, h.x + h.w, S + 0.9, 0.25, 'bt'); cajon(M, h.x + 0.05, S + 0.92, -0.1, 1.2, 0.34, az.de([FR.tomate, FR.limon, FR.patata, FR.granate]), az, 0.092) } } else { M.mat('madera', [VERDE, AZUL, MARRON, '#8a9a8c'][i % 4]).cuad([h.x, h.y, -0.12], [h.x + h.w, h.y, -0.12], [h.x + h.w, h.y + h.h, -0.12], [h.x, h.y + h.h, -0.12]); M.caja(h.x + 0.62, h.y, -0.12, h.x + 0.68, h.y + h.h, -0.09, 'tb') } })
  })
  dentro(0, (x0 + x1) / 2, z0, x1 - x0, 3); dentro(Math.PI / 2, x0, (z0 + z1) / 2, z1 - z0, NC); dentro(-Math.PI / 2, x1, (z0 + z1) / 2, z1 - z0, NC, IP); dentro(Math.PI, (x0 + GA) / 2, z1, GA - x0, 0)
  for (const [x, g] of [[GA, Math.PI / 2], [GB, -Math.PI / 2]]) M.en(x, 0, (z1 - 1.25) / 2, g, () => pared(M, -(-1.25 - z1) / 2, S, (-1.25 - z1) / 2, AL, [], den))
  // pretil bajo sobre el patio
  M.mat(...CAL); const t = 0.18; const Y = AL + 0.3; for (const [a, b, c, d] of [[x0 - t, z0 - t, x1 + t, z0], [x0 - t, z0, x0, z1], [x1, z0, x1 + t, 0], [x0 - t, z1, GA, z1 + t], [GA - t, z1 + t, GA, 0]]) M.caja(a, AL - 0.03, b, c, Y, d, 'b')
  // soportal: pilares encalados, viga y tejadillo de teja
  const yb = S + 2.35; const so = (g, x, z, L, n, ini = 0, fin = 0) => M.en(x, 0, z, g, () => { // corre en x de −L/2 a L/2 con el tejadillo saliendo a +z; ini/fin: ingletes
    const f = t => [-L / 2 + (ini ? SO * (1 - t) : 0), L / 2 - (fin ? SO * (1 - t) : 0)]; faldon(M, f(0)[0], f(0)[1], yb + 0.12, SO + 0.18, 3.62, 0.0, { f, cada: 0.52 }); const [a, b] = f(0)
    M.mat('madera', '#6e553d'); M.caja(a, yb - 0.12, SO - 0.16, b, yb + 0.1, SO, ''); M.mat('cal', '#e6dfd0').cuad([a, yb + 0.1, SO + 0.16], [f(1)[0], 3.58, 0], [f(1)[1], 3.58, 0], [b, yb + 0.1, SO + 0.16])
    for (let i = 0; i <= n; i++) { if ((i === 0 && ini === 2) || (i === n && fin === 2)) continue; const c = a + 0.15 + (b - a - 0.3) * i / n; const q = 0.15; M.mat(...CAL).caja(c - q, S, SO - 0.08 - q, c + q, yb - 0.12, SO - 0.08 + q, bajo ? 'abidt' : 'ab'); if (bajo) continue; M.caja(c - 0.21, yb - 0.27, SO - 0.29, c + 0.21, yb - 0.12, SO + 0.13, 'a'); M.mat('revoco', '#9aa6a8').caja(c - q - 0.015, S, SO - 0.095 - q, c + q + 0.015, S + 0.55, SO - 0.065 + q, 'b') }
  })
  so(0, (x0 + x1) / 2, z0, x1 - x0, 2, 0, 1); so(-Math.PI / 2, x1, (z0 + z1) / 2, z1 - z0, 8, 1, 0)
  // puestos. Los del eje de la puerta van con todo el detalle
  const B = '#ece5d2'; const L = [
    [6.35, -8.4, Math.PI / 2, 2.4, 'fruta', 1, B], [6.35, -11.4, Math.PI / 2, 2.4, 'verdura', 1, '#d9c9a0'], [6.35, -14.4, Math.PI / 2, 2.5, 'especias', 1, B, '#6d8fa3'], [6.35, -17.4, Math.PI / 2, 2.5, 'hierba', 0, '#dccb9f'],
    [6.35, -20.4, Math.PI / 2, 2.5, 'sandia', 0, B], [6.35, -23.4, Math.PI / 2, 2.5, 'cestos', 0, '#e3d6b2', '#b0563c'], [6.35, -26.4, Math.PI / 2, 2.5, 'verdura', 0, B], [6.35, -31.6, Math.PI / 2, 2.5, 'fruta', 0, '#cdd3c8']
  ]
  for (const [x, z, g, w, tipo, fino, color, raya] of L) puesto(M, x, z, g, w, tipo, az, { fino, color, raya })
  if (bajo) return
  const [u0, v0, u1, v1] = HUECO.hierba // manojos de hierbabuena del puesto de hierbas
  hojas.mat('liso', '#5a8a45'); for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) { const x = 6.35 + (i < 5 ? 0.25 : -0.1); const z = -17.4 - (-1.25 + 0.2 + (i % 5) * 0.525); const a = k * 1.05 + i; const c = Math.cos(a) * 0.19; const s = Math.sin(a) * 0.19; const y = S + 0.62; hojas.cuad([x - c, y, z - s], [x + c, y, z + s], [x + c, y + 0.36, z + s], [x - c, y + 0.36, z - s], { n: [0, 1, 0.3], uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] }) }
}
