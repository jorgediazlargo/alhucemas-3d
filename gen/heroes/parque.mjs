// Plaza de España, «el parque»: templete de música, parterres de boj, pérgolas, fuente de azulejo, murete, bancos y farolas.
// Origen en el centro de la plaza, a ras de suelo; +z es el sur, −x la iglesia.
import { HUECO } from '../hojas.mjs'
import { areaCon } from '../malla.mjs'

export const id = 'parque'
export const huella = [[-39, -40], [39, -40], [39, 40], [-39, 40]]
const FAROLAS = [[13.6, 13.2], [-13.6, 13.2], [13.6, -13.2], [-13.6, -13.2], [34.6, 3.4], [-34.6, 3.4], [3.4, 35.4], [-3.4, -35.4]]
export const luces = [...FAROLAS.map(([x, z]) => [x, 2.95, z, 1.4]), [0, 4.6, 0, 1.2]]
export const vistas = [
  { desde: [60, 14, 8], a: [-8, 0, 7], fov: 33, hora: 16, foto: 70 },
  { desde: [53, 11.5, 27], a: [-12, 0.5, 3], fov: 34, hora: 16, foto: 155 },
  { desde: [15.4, 1.65, -39.3], a: [11.4, 1.9, -22], fov: 50, hora: 11, foto: 158 },
  { desde: [15, 2.6, 8], a: [0, 3.2, 0], fov: 40, hora: 17 },
  { desde: [6.5, 1.65, 26.5], a: [14.5, 0.3, 17], fov: 50, hora: 17 },
  { desde: [0.1, 95, 1], a: [0, 0, 0], fov: 48, hora: 13 }
]

// --- parterres: [forma, x, z, giro en planta (grados, de +x hacia +z), medio largo, medio ancho, relleno] ---
const PARTERRES = [
  // sureste (el primer plano de 058, 070 y 155)
  ['ovalo', 12.2, 28.6, 0, 3.6, 3.6, 'flor'], ['barca', 8.4, 18.2, 25, 5.8, 3.1, 'hierba'], ['cometa', 20.2, 15.2, 150, 6.6, 3.4, 'flor'], ['hoja', 28.2, 5.7, 6, 6.6, 3.1, 'flor'], ['cometa', 29.8, 23.9, 72, 6.6, 4.1, 'geranio'], ['gota', 21.4, 32.2, 176, 5, 2.7, 'hierba'],
  // noreste
  ['hoja', 20.6, -6.9, -10, 7, 3.4, 'flor'], ['barca', 32.2, -10.8, 100, 5.4, 2.7, 'geranio'], ['cometa', 21.2, -17.8, 200, 6.6, 3.5, 'hierba'], ['ovalo', 8.4, -20.4, -20, 4.6, 3.2, 'flor'], ['gota', 31.2, -26, -80, 6.6, 3.1, 'flor'], ['ovalo', 15.4, -26, 0, 2.2, 1.8, 'geranio'],
  // noroeste
  ['hoja', -20.6, -6.9, 190, 7, 3.4, 'geranio'], ['cometa', -31, -16.2, 108, 6.6, 3.5, 'flor'], ['ovalo', -8.8, -20.2, 0, 3.8, 3.8, 'geranio'], ['barca', -20.8, -18, 215, 5.8, 3.1, 'hierba'], ['barca', -12.6, -31, 0, 8.4, 3.1, 'flor'], ['gota', -29, -30, 20, 6, 3.2, 'hierba'], ['ovalo', -32, -5.6, 0, 2.1, 2.1, 'geranio'],
  // suroeste
  ['barca', -8.4, 18.2, 155, 5.8, 3.1, 'flor'], ['hoja', -21.4, 6.6, 172, 7.4, 3.3, 'flor'], ['cometa', -20.9, 19.2, 20, 5.8, 3.5, 'geranio'], ['ovalo', -31.8, 13, 0, 3.3, 3.3, 'hierba'], ['cometa', -29.2, 28.4, 118, 7.2, 4.6, 'flor'], ['barca', -12.6, 31, 180, 7.8, 3.1, 'geranio'], ['ovalo', 31.8, 14.4, 0, 1.9, 1.9, 'hierba']
]
const FORMAS = { // lados [desde, tirador|null, hasta] en unidades de medio largo y medio ancho
  hoja: [[[-1, 0], [0, 2], [1, 0]], [[1, 0], [0, -2], [-1, 0]]],
  gota: [[[1, 0], [0.35, 1.05], [-0.45, 1]], [[-0.45, 1], [-1, 0.9], [-1, 0]], [[-1, 0], [-1, -0.9], [-0.45, -1]], [[-0.45, -1], [0.35, -1.05], [1, 0]]],
  cometa: [[[1, 0], [0.5, 1], [-0.3, 1]], [[-0.3, 1], null, [-1, 0.4]], [[-1, 0.4], null, [-1, -0.4]], [[-1, -0.4], null, [-0.3, -1]], [[-0.3, -1], [0.5, -1], [1, 0]]],
  barca: [[[1, 0.1], null, [0.72, 1]], [[0.72, 1], [0, 0.55], [-0.72, 1]], [[-0.72, 1], null, [-1, 0.1]], [[-1, 0.1], [0, -2], [1, 0.1]]]
}
function contorno ([f, x, z, g, a, b], paso) {
  const c = Math.cos(g * Math.PI / 180); const s = Math.sin(g * Math.PI / 180); let p = []
  if (f === 'ovalo') { const n = Math.max(6, Math.round(Math.PI * (a + b) / paso)); p = Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.28319) * a, Math.sin(i / n * 6.28319) * b]) } else {
    for (const [p0, t, p1] of FORMAS[f]) { const q = t || [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2]; const l = Math.hypot((q[0] - p0[0]) * a, (q[1] - p0[1]) * b) + Math.hypot((p1[0] - q[0]) * a, (p1[1] - q[1]) * b); const n = Math.max(1, Math.round(l * 0.92 / paso)); for (let i = 0; i < n; i++) { const u = i / n; const v = 1 - u; p.push([0, 1].map(k => (v * v * p0[k] + 2 * u * v * q[k] + u * u * p1[k]) * (k ? b : a))) } }
  }
  p = p.map(([u, v]) => [x + u * c - v * s, z + u * s + v * c]); return areaCon(p) > 0 ? p : p.reverse()
}
const dentro = (p, x, z) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d }

// Normales de esquina hacia fuera de una planta con areaCon > 0 (ya alargadas para que el grueso sea constante).
const fuera = p => { const n = p.length; const d = i => { const a = p[(i + n) % n]; const b = p[(i + 1) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] }; return p.map((_, i) => { const a = d(i - 1); const b = d(i); const s = [a[0] + b[0], a[1] + b[1]]; const k = 2 / Math.max(1.1, s[0] * s[0] + s[1] * s[1]); return [s[0] * k, s[1] * k] }) }
// Anillo: barre un perfil [[saliente,y]...] alrededor de una planta cerrada. suave: normales redondeadas (setos); si no, a cara viva.
function aro (M, p, perfil, { suave = false, alza, uvx = 1 } = {}) {
  if (areaCon(p) < 0) p = [...p].reverse(); const N = fuera(p); const n = p.length; const m = perfil.length
  const np = perfil.map((_, j) => { const a = perfil[Math.max(0, j - 1)]; const b = perfil[Math.min(m - 1, j + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] })
  const V = (i, j) => [p[i][0] + N[i][0] * perfil[j][0], perfil[j][1] + (alza && perfil[j][1] > 0.2 ? alza[i] : 0), p[i][1] + N[i][1] * perfil[j][0]]
  const O = (i, j) => { const l = Math.hypot(...N[i]); return [N[i][0] / l * np[j][0], np[j][1], N[i][1] / l * np[j][0]] }
  let u = 0
  for (let i = 0; i < n; i++) { const k = (i + 1) % n; const l = Math.hypot(p[k][0] - p[i][0], p[k][1] - p[i][1]); let v = 0; for (let j = 0; j < m - 1; j++) { const w = Math.hypot(perfil[j + 1][0] - perfil[j][0], perfil[j + 1][1] - perfil[j][1]); M.cuad(V(k, j), V(i, j), V(i, j + 1), V(k, j + 1), suave ? { ns: [O(k, j), O(i, j), O(i, j + 1), O(k, j + 1)], uv: [[u + l, v], [u, v], [u, v + w], [u + l, v + w]].map(q => [q[0] * uvx, q[1] * uvx]) } : {}); v += w } u += l }
}
const octogono = r => Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) * Math.PI / 4; return [Math.sin(t) * r, Math.cos(t) * r] }) // caras mirando a los ejes
const tapa = (M, p, y, abajo) => M.poligono(areaCon(p) > 0 ? p : [...p].reverse(), y, abajo)
const redondo = (r, n) => Array.from({ length: n }, (_, i) => [Math.sin(i / n * 6.28319) * r, Math.cos(i / n * 6.28319) * r])

// Tarjeta de hojas centrada en c, tumbada sobre la normal n.
function tarjeta (H, c, n, t, uv, r, { ladeo = 0.5, alto = 1, luz } = {}) {
  const j = [n[0] + (r() - 0.5) * ladeo * 2, n[1] + (r() - 0.5) * ladeo * 2, n[2] + (r() - 0.5) * ladeo * 2]; const l = Math.hypot(...j) || 1; const w = j.map(v => v / l)
  let a = [w[2], 0, -w[0]]; const la = Math.hypot(...a); a = la < 0.1 ? [1, 0, 0] : a.map(v => v / la); const b = [w[1] * a[2] - w[2] * a[1], w[2] * a[0] - w[0] * a[2], w[0] * a[1] - w[1] * a[0]]
  const g = alto === 1 ? r() * 6.28 : (r() - 0.5) * 0.3; const e = [0, 1, 2].map(i => (a[i] * Math.cos(g) + b[i] * Math.sin(g)) * t / 2); const f = [0, 1, 2].map(i => (b[i] * Math.cos(g) - a[i] * Math.sin(g)) * t * alto / 2)
  const q = (s, u) => [c[0] + e[0] * s + f[0] * u, c[1] + e[1] * s + f[1] * u, c[2] + e[2] * s + f[2] * u]; H.cuad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), { uv: [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], n: luz || n })
}
const tono = (c, k) => [1, 3, 5].map(i => Math.min(1, parseInt(c.slice(i, i + 2), 16) / 255 * k))

function parterres (M, H, r) {
  for (const d of PARTERRES) {
    const p = contorno(d, M.lod ? 3.9 : 1.4); const N = fuera(p); const alto = r.entre(0.36, 0.46)
    M.mat('tierra', d[6] === 'hierba' ? '#6d6846' : '#6c5743'); const e = p.map((v, i) => [v[0] - N[i][0] * 0.5, 0.04, v[1] - N[i][1] * 0.5]); const cc = [d[1], 0.05, d[2]]; e.forEach((v, i) => M.tri(e[(i + 1) % e.length], v, cc)) // en abanico: el centro recibe su propia luz
    if (!M.lod) { M.mat('sillar', '#d6cdba'); aro(M, p, [[0.15, -0.06], [0.1, 0.1], [-0.06, 0.1]]) }
    M.mat('monte', tono('#36462a', r.entre(0.88, 1.12)))
    if (M.lod) { aro(M, p, [[0, -0.1], [0, alto], [-0.62, alto], [-0.62, 0]], { uvx: 3 }); continue }
    aro(M, p, [[-0.03, 0], [0.01, alto - 0.05], [-0.04, alto], [-0.62, alto], [-0.66, alto - 0.05], [-0.62, 0.03]], { alza: p.map(() => r.entre(-0.015, 0.015)), uvx: 3.4 }) // recortado a escuadra (070)
    // hoja menuda de boj: arista de fuera, cara y arista de dentro
    for (let i = 0; i < p.length; i++) {
      const k = (i + 1) % p.length; const l = Math.hypot(p[k][0] - p[i][0], p[k][1] - p[i][1]); const n = Math.floor(l * 6 + r())
      for (let j = 0; j < n; j++) {
        const t = (j + r()) / n; const q = [0, 1].map(e => p[i][e] + (p[k][e] - p[i][e]) * t); let o = [0, 1].map(e => N[i][e] + (N[k][e] - N[i][e]) * t); const lo = Math.hypot(...o); o = o.map(v => v / lo)
        const s = r(); const [sa, y, n1] = s < 0.5 ? [r.entre(-0.05, 0.02), alto - r.entre(-0.01, 0.05), [0.6, 0.8]] : s < 0.72 ? [0.02, r.entre(0.1, alto - 0.08), [0.95, 0.3]] : s < 0.86 ? [r.entre(-0.55, -0.1), alto + 0.01, [0, 1]] : [-r.entre(0.6, 0.66), alto - r.entre(0, 0.05), [-0.5, 0.86]]
        H.mat('liso', tono(r.si(0.25) ? '#3e4c2b' : '#334128', r.entre(0.8, 1.08))); tarjeta(H, [q[0] + o[0] * sa, y, q[1] + o[1] * sa], [o[0] * n1[0], n1[1], o[1] * n1[0]], r.entre(0.11, 0.17), HUECO.laurel, r)
      }
    }
    // plantas de dentro
    const xs = p.map(v => v[0]); const zs = p.map(v => v[1]); let n = Math.round(d[4] * d[5] * 1.7)
    for (let g = 0; g < 700 && n > 0; g++) { const x = r.entre(Math.min(...xs), Math.max(...xs)); const z = r.entre(Math.min(...zs), Math.max(...zs)); if (!dentro(p, x, z) || p.some(v => Math.hypot(v[0] - x, v[1] - z) < 0.95)) continue; n--; mata(H, x, 0.04, z, d[6], r) }
  }
}
function mata (H, x, y, z, clase, r) { // dos tarjetas cruzadas: verde de fondo y, en una de cada tres, flor encima
  const g = r() * 3.14; const flor = clase !== 'hierba' && r.si(0.36); const t = flor ? r.entre(0.26, 0.42) : r.entre(0.34, 0.6); const [h, c] = clase === 'hierba' ? r.si(0.6) ? ['hierba', '#454c2a'] : ['retama', '#3b4a2c'] : flor ? clase === 'geranio' ? ['geranio', '#7a3f38'] : ['flor', r.si(0.5) ? '#6b444e' : '#796d4a'] : [r.si(0.5) ? 'adelfa' : 'geranio', '#3d4a2c']; H.mat('liso', tono(c, r.entre(0.85, 1.15)))
  for (const a of [g, g + 1.57]) tarjeta(H, [x, y + t * 0.42, z], [Math.sin(a), 0, Math.cos(a)], t, HUECO[h], r, { ladeo: 0, alto: 0.95, luz: [Math.sin(a) * 0.3, 1, Math.cos(a) * 0.3] })
}

// --- templete: ochavado, una columna en cada esquina y otra en medio de cada lado (070, 155, 158) ---
const B = 0.42; const S = B + 1.6; const C = S + 3.05 // plataforma, piso y arranque del friso
function templete (M, H, r) {
  const L = M.lod; const cal = '#f7f4ec'
  const nr = L ? 14 : 36; M.mat('hormigon', '#e3d8c1'); aro(M, redondo(10.5, nr), L ? [[0, B], [-6.5, B]] : [[0, B], [-1.8, B], [-3.8, B], [-5.4, B], [-6.5, B]]); M.mat('sillar', '#d3c9b4'); aro(M, redondo(10.5, nr), [[0, -0.5], [0, B]])
  for (const [g, a] of [[0, 0.17], [Math.PI / 2, 0.17], [Math.PI, 0.42], [-Math.PI / 2, 0.17]]) { // gradas, más anchas al norte (070, a la derecha)
    const n = L ? 2 : 8; M.mat('sillar', '#ddd5c3')
    for (let i = L ? 2 : 1; i < 3; i++) {
      const y = B - 0.14 * i; const re = 10.5 + 0.36 * i; const ri = re - 0.4; const V = (t, q, h) => [Math.sin(g + t * a) * q, h, Math.cos(g + t * a) * q]
      for (let k = 0; k < n; k++) { const t = k / n * 2 - 1; const u = (k + 1) / n * 2 - 1; M.cuad(V(t, re, -0.4), V(u, re, -0.4), V(u, re, y), V(t, re, y)); M.cuad(V(t, re, y), V(u, re, y), V(u, ri, y), V(t, ri, y)) }
      M.cuad(V(-1, 10.4, -0.4), V(-1, re, -0.4), V(-1, re, y), V(-1, 10.4, y)); M.cuad(V(1, re, -0.4), V(1, 10.4, -0.4), V(1, 10.4, y), V(1, re, y))
    }
  }
  // basa encalada, con vuelo arriba y zócalo; arriate al pie
  M.mat('cal', cal); aro(M, octogono(4.12), L ? [[0, B], [0, S - 0.02], [-0.3, S - 0.02]] : [[0.05, B], [0.05, B + 0.18], [0, B + 0.2], [0, S - 0.2], [0.05, S - 0.16], [0.11, S - 0.12], [0.11, S], [-0.1, S]])
  M.mat('losa', '#c79a77'); aro(M, octogono(4.05), [[0, S - 0.005], [-1.1, S - 0.005], [-2.6, S - 0.005], [-4.04, S - 0.005]].slice(0, L ? 0 : 4)); if (L) tapa(M, octogono(4.05), S - 0.005)
  if (!L) {
    M.mat('sillar', '#9b8f7c'); aro(M, octogono(4.95), [[0, B - 0.02], [0, B + 0.17], [-0.14, B + 0.17], [-0.14, B + 0.08]]); M.mat('tierra', '#6e543d'); aro(M, octogono(4.12), [[0.75, B + 0.09], [0, B + 0.09]])
    for (let i = 0; i < 8; i++) M.en(0, 0, 0, i * Math.PI / 4, () => { if (i) for (const x of [-0.8, 0.8]) { M.mat('metal', '#2a2f30').cuad([x - 0.24, B + 0.75, 3.83], [x + 0.24, B + 0.75, 3.83], [x + 0.24, B + 1.02, 3.83], [x - 0.24, B + 1.02, 3.83]); M.mat('cal', '#d9d3c4'); for (let k = 0; k < 3; k++) M.caja(x - 0.24, B + 0.79 + k * 0.08, 3.83, x + 0.24, B + 0.82 + k * 0.08, 3.85, 'tidb') } })
  }
  // columnas
  const ap = 3.62; const lado = ap * Math.tan(Math.PI / 8)
  for (let i = 0; i < 8; i++) M.en(0, 0, 0, i * Math.PI / 4, () => {
    if (i) columna(M, 0, ap, 0.17, 0.5); M.en(lado, 0, ap, Math.PI / 8, () => columna(M, 0, 0, 0.24, 0.62))
    if (L) return
    if (i) for (const s of [-1, 1]) antepecho(M, s < 0 ? -lado + 0.24 : 0.17, s < 0 ? -0.17 : lado - 0.24, ap)
  })
  // escalera al sur, en el lado sin columna central
  const n = 8; const w = 0.95; M.mat('sillar', '#e0d8c7')
  if (L) M.cuad([-w, B, 6.2], [w, B, 6.2], [w, S, 4.1], [-w, S, 4.1]), M.tri([w, B, 6.2], [w, B, 3.8], [w, S, 4.1]), M.tri([-w, B, 3.8], [-w, B, 6.2], [-w, S, 4.1]); else {
    for (let i = 0; i < n; i++) M.caja(-w, B, 4.0, w, B + (S - B) * (i + 1) / (n + 1), 4.0 + 0.29 * (n - i), 'bt' + 'id')
    for (const s of [-1, 1]) { M.mat('cal', cal); const x = s * (w + 0.09); M.en(x, 0, 0, -Math.PI / 2, () => M.perfil([[4.1, B], [6.45, B], [6.45, B + 0.25], [4.1, S + 0.06]], -0.09, 0.09)); M.mat('metal', '#23282a'); const Y = z => S + 0.06 - (z - 4.1) / 2.35 * (S + 0.06 - B - 0.25); M.tubo([[x, Y(4.15) + 0.85, 4.15], [x, Y(6.4) + 0.85, 6.4], [x, Y(6.4) + 0.7, 6.52]], 0.022, 5); for (let k = 0; k <= 8; k++) { const z = 4.15 + k * 0.28; M.caja(x - 0.01, Y(z), z - 0.01, x + 0.01, Y(z) + 0.85, z + 0.01, 'ab') } }
  }
  // friso, canecillos, alero de teja y cubierta plana con antepecho
  const f = octogono(3.92 / Math.cos(Math.PI / 8)); const y = C + 0.72
  M.mat('cal', '#efe9dc'); aro(M, f, L ? [[-0.5, y], [-0.5, C], [0, C], [0, y + 0.2]] : [[-0.52, y], [-0.52, C], [0, C], [0, C + 0.06], [-0.03, C + 0.08], [-0.03, y - 0.07], [0.04, y - 0.02], [0.04, y + 0.03], [-0.02, y + 0.03], [-0.02, y + 0.2]])
  M.mat('cal', '#e4dccb'); aro(M, octogono(3.95), L ? [[-3.94, y], [0, y]] : [[-3.94, y], [-1.8, y], [-0.6, y], [0, y]])
  const e = octogono(4.55 / Math.cos(Math.PI / 8)); const z0 = 4.55; const z1 = 3.62; const y0 = y + 0.2; const y1 = y + 0.86
  M.mat('madera', '#7a5b42'); aro(M, e, [[-0.68, y0 - 0.02], [0, y0 - 0.02], [0, y0 + 0.05]])
  M.mat('teja', '#96705c'); for (let i = 0; i < 8; i++) M.en(0, 0, 0, i * Math.PI / 4, () => {
    const t = Math.tan(Math.PI / 8); const a = z0 * t; const b = z1 * t; const l = Math.hypot(z0 - z1, y1 - y0); const ny = (z0 - z1) / l; const nz = (y1 - y0) / l
    M.mat('teja', '#96705c').cuad([-a, y0 + 0.05, z0], [a, y0 + 0.05, z0], [b, y1, z1], [-b, y1, z1], { uv: [[-a, 0], [a, 0], [b, l], [-b, l]] }); if (L) return
    const m = 15; const R = 0.075; for (let k = 0; k <= m; k++) { // cobijas de verdad: dan el canto rizado del alero
      const x = -a + 2 * a * k / m; const esq = k === 0; if (k === m) continue; const h = Math.min(1, (a - Math.abs(x)) / (a - b) + 0.02); const q = esq ? 1 : h; if (q < 0.12) continue
      const xe = esq ? -b : x; const o = esq ? 1.35 : 1; M.mat('teja', tono('#96705c', r.entre(0.8, 1.15))); const P = (u, w) => { const t0 = w ? q : -0.05; const A = u * Math.PI / 3 - Math.PI / 2; const s = Math.sin(A) * R * o; const c = Math.max(0, Math.cos(A)) * R * o; return [x + (xe - x) * t0 + s, y0 + 0.05 + (y1 - y0 - 0.05) * t0 + c * ny, z0 + (z1 - z0) * t0 + c * nz] }; const N = u => { const A = u * Math.PI / 3 - Math.PI / 2; return [Math.sin(A), Math.cos(A) * ny, Math.cos(A) * nz] }
      for (let u = 0; u < 3; u++) M.cuad(P(u, 0), P(u + 1, 0), P(u + 1, 1), P(u, 1), { ns: [N(u), N(u + 1), N(u + 1), N(u)], uv: [[u * 0.04, 0], [u * 0.04 + 0.04, 0], [u * 0.04 + 0.04, l], [u * 0.04, l]] })
      M.mat('teja', '#5e3a2c').cuad(P(0, 0), P(3, 0), P(2, 0), P(1, 0), { n: [0, 0, 1] })
    }
    M.mat('cal', '#d9cfbb'); const c = 12; for (let k = 0; k < c; k++) { const x = (k + 0.5 - c / 2) * 2 * 3.9 * t / c; M.caja(x - 0.05, y + 0.06, 3.88, x + 0.05, y + 0.17, 4.28, 'at') }
  })
  M.mat('cal', cal); aro(M, octogono(3.66 / Math.cos(Math.PI / 8)), L ? [[0, y1 - 0.05], [0, y1 + 0.34], [-0.2, y1 + 0.34]] : [[0, y1 - 0.06], [0, y1 + 0.24], [0.06, y1 + 0.28], [0.06, y1 + 0.36], [-0.2, y1 + 0.36], [-0.2, y1 + 0.26]]); tapa(M.mat('cal', '#e6dfd0'), octogono(3.8), y1 + (L ? 0.3 : 0.27))
  if (L) return
  M.mat('metal', '#23282a').tubo([[0, C + 0.72, 0], [0, C + 0.15, 0]], 0.012, 4); M.mat('liso', '#fbf6e6').esfera(0, C, 0, 0.17, 8) // globo central
  for (let i = 0; i < 210; i++) { // enredaderas y geranios al pie (155)
    const k = 1 + Math.floor(r() * 7.999) % 7; const g = k * Math.PI / 4; const u = r.entre(-1.75, 1.75); const h = Math.pow(r(), 1.5) * (Math.sin(u * 3 + k * 2) > -0.1 ? 1.95 : 0.7); const d = 3.98 + (h < 0.6 ? r.entre(0, 0.5) : 0.02); const N = [Math.sin(g), 0.35, Math.cos(g)]
    const c = r(); H.mat('liso', c < 0.72 ? tono('#4f6a33', r.entre(0.8, 1.2)) : tono(h > 0.9 ? '#a8697c' : '#a07060', r.entre(0.9, 1.1))); tarjeta(H, [Math.sin(g) * d + Math.cos(g) * u, B + 0.2 + h, Math.cos(g) * d - Math.sin(g) * u], N, r.entre(0.32, 0.55), c < 0.72 ? HUECO.laurel : h > 0.9 ? HUECO.buganvilla : HUECO.geranio, r)
  }
}
function columna (M, x, z, b, h) { // pedestal, basa, fuste delgado y capitel abierto
  M.mat('cal', '#f7f4ec'); const y = S
  if (M.lod) { M.caja(x - 0.1, y, z - 0.1, x + 0.1, C, z + 0.1, 'ab'); return }
  M.caja(x - b, y, z - b, x + b, y + h - 0.07, z + b, 'ab'); M.caja(x - b - 0.03, y + h - 0.07, z - b - 0.03, x + b + 0.03, y + h, z + b + 0.03, '')
  M.en(x, 0, z, 0, () => { M.torno([[0.145, y + h], [0.145, y + h + 0.06], [0.11, y + h + 0.1], [0.1, C - 0.36], [0.128, C - 0.33], [0.1, C - 0.29]], 8); M.mat('cal', '#c9b99c').torno([[0.1, C - 0.29], [0.13, C - 0.16], [0.19, C - 0.08]], 8); M.caja(-0.19, C - 0.09, -0.19, 0.19, C, 0.19, 'a') })
}
function antepecho (M, x0, x1, z) { // barandilla de hierro con aspas
  const y = S; const h = 0.62; const r = 0.011; M.mat('metal', '#3a4a45'); for (const t of [0.08, h]) M.caja(x0, y + t - 0.015, z - 0.015, x1, y + t + 0.015, z + 0.015, 'id')
  const n = 2; const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + i * w; if (i) M.caja(a - r, y + 0.08, z - r, a + r, y + h, z + r, 'ab'); for (const s of [0, 1]) { const [p, q] = s ? [a, a + w] : [a + w, a]; const k = 0.013; for (const o of [0, 1]) { const e = [[p - k, y + 0.09, z], [p + k, y + 0.09, z], [q + k, y + h - 0.01, z], [q - k, y + h - 0.01, z]]; M.cuad(...(o ? [e[1], e[0], e[3], e[2]] : e)) } } }
}

// --- pérgolas y fuente (158, 106) ---
function pergola (M, x, z, largo) {
  const f = 1.55; const h = 2.95; const n = 3
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const px = x + (i / (n - 1) - 0.5) * (largo - 1.2); const pz = z + s * f; const q = 0.15; M.mat('cal', '#f7f4ec').caja(px - q, M.lod ? -0.5 : 0.5, pz - q, px + q, h, pz + q, 'ab'); if (!M.lod) { M.mat('cal', '#6d7478').caja(px - q - 0.012, -0.5, pz - q - 0.012, px + q + 0.012, 0.5, pz + q + 0.012, 'b') } }
  M.mat('madera', '#8a6a4b'); for (const s of [-1, 1]) for (const d of M.lod ? [0] : [-0.1, 0.1]) M.caja(x - largo / 2, h, z + s * f + d - 0.045, x + largo / 2, h + 0.17, z + s * f + d + 0.045)
  if (M.lod) { for (let i = 0; i < 4; i++) { const a = x + (i / 3 - 0.5) * (largo - 0.2); M.caja(a - 0.09, h + 0.17, z - f - 0.55, a + 0.09, h + 0.28, z + f + 0.55, 'b') } return }
  const m = Math.round(largo / 0.42); for (let i = 0; i <= m; i++) { const a = x + (i / m - 0.5) * (largo - 0.2); M.en(a, 0, z, Math.PI / 2, () => M.perfil([[-f - 0.6, h + 0.24], [-f - 0.5, h + 0.17], [f + 0.5, h + 0.17], [f + 0.6, h + 0.24], [f + 0.6, h + 0.31], [-f - 0.6, h + 0.31]], -0.035, 0.035)) }
}
function fuente (M, x, z, g) { // el frente mira a +z local
  M.en(x, 0, z, g, () => {
    const cr = '#efe6d2'
    if (M.lod) { M.mat('azulejo', cr); M.caja(-1, 0, -0.2, 1, 1.8, 0.2, 'b'); M.caja(-0.48, 1.8, -0.2, 0.48, 2.4, 0.2, 'b'); M.caja(-0.85, 0, 0.2, 0.85, 0.85, 1, 'bt'); return }
    M.mat('losa', '#c3b8a4').caja(-1.7, -0.4, -0.5, 1.7, 0.1, 1.75, 'b'); M.mat('sillar', '#b5a992').caja(-1.25, 0.1, -0.35, 1.25, 0.26, 1.3, 'b')
    M.mat('azulejo', cr); M.caja(-1.02, 0.26, -0.2, -0.48, 1.8, 0.16, 'bd'); M.caja(0.48, 0.26, -0.2, 1.02, 1.8, 0.16, 'bi'); M.mat('cal', '#f4efe2').caja(-0.48, 0.26, -0.24, 0.48, 2.36, 0.24, 'b')
    M.mat('sillar', '#d8cdb6'); M.caja(-0.53, 2.36, -0.29, 0.53, 2.44, 0.29, ''); for (const s of [-1, 1]) M.caja(s > 0 ? 0.48 : -1.07, 1.8, -0.25, s > 0 ? 1.07 : -0.48, 1.87, 0.21, s > 0 ? 'i' : 'd')
    // pilón
    const a = 0.84; const p0 = 0.24; const p1 = 1.02; const h = 1.04; M.mat('azulejo', cr); M.caja(-a, 0.26, p0, a, h, p1, 'bat'); const t = 0.13; M.mat('sillar', '#e2d8c3'); for (const [x0, x1, z0, z1] of [[-a - 0.03, a + 0.03, p1 - t, p1 + 0.03], [-a - 0.03, -a + t, p0, p1 - t], [a - t, a + 0.03, p0, p1 - t]]) M.caja(x0, h - 0.02, z0, x1, h + 0.05, z1, 't')
    M.mat('azulejo', '#7fa3a6'); M.cuad([a - t, h, p0], [a - t, h, p1 - t], [a - t, 0.7, p1 - t], [a - t, 0.7, p0], { n: [-1, 0, 0] }); M.cuad([-a + t, h, p1 - t], [-a + t, h, p0], [-a + t, 0.7, p0], [-a + t, 0.7, p1 - t], { n: [1, 0, 0] }); M.cuad([a - t, h, p1 - t], [-a + t, h, p1 - t], [-a + t, 0.7, p1 - t], [a - t, 0.7, p1 - t], { n: [0, 0, -1] })
    M.mat('vidrio', '#33474a').cuad([-a + t, 0.86, p1 - t], [a - t, 0.86, p1 - t], [a - t, 0.86, p0], [-a + t, 0.86, p0])
    // dibujos de azulejo: triángulos en el pilón, rosetas en las alas, paño escalonado con los caños
    const az = '#4a6478'; const ve = '#5a7a66'; const oc = '#a98a56'; const Z = p1 + 0.012; M.mat('azulejo', az).cuad([-a, 0.74, p1 + 0.006], [a, 0.74, p1 + 0.006], [a, 0.98, p1 + 0.006], [-a, 0.98, p1 + 0.006]); const n = 11; for (let i = 0; i < n; i++) { const w = 2 * a / n; const x0 = -a + i * w; M.mat('azulejo', '#efe6d2').tri([x0 + 0.015, 0.765, Z], [x0 + w - 0.015, 0.765, Z], [x0 + w / 2, 0.95, Z]); M.mat('azulejo', oc).tri([x0 + w * 0.32, 0.785, Z + 0.004], [x0 + w * 0.68, 0.785, Z + 0.004], [x0 + w / 2, 0.86, Z + 0.004]) }
    for (const [zz, d] of [[0.166, 1], [-0.206, -1]]) M.en(0, 0, 0, d > 0 ? 0 : Math.PI, () => { const q = Math.abs(zz); for (const s of [-1, 1]) { const c = s * 0.75; M.mat('azulejo', '#dccba6').cuad([c - 0.25, 1.5, q], [c + 0.25, 1.5, q], [c + 0.25, 1.77, q], [c - 0.25, 1.77, q]); for (let i = -1; i < 2; i++) { const o = c + i * 0.165; const y = 1.635; for (const [R, col, e] of [[0.076, az, 0.006], [0.05, '#efe6d2', 0.01], [0.03, ve, 0.014]]) { M.mat('azulejo', col); const P = k => [o + Math.sin(k * Math.PI / 4) * R, y + Math.cos(k * Math.PI / 4) * R, q + e]; for (let k = 0; k < 8; k += 2) M.cuad(P(0), P(8 - k), P(7 - k), P(6 - k), { n: [0, 0, 1] }) } } } })
    M.mat('azulejo', az); for (const [w, y0, y1] of [[0.27, 1.09, 1.56], [0.19, 1.56, 1.72], [0.12, 1.72, 1.86], [0.05, 1.86, 2.0]]) M.cuad([-w, y0, 0.252], [w, y0, 0.252], [w, y1, 0.252], [-w, y1, 0.252]); M.mat('azulejo', '#cbb27e'); for (const [w, y0, y1] of [[0.22, 1.12, 1.51], [0.14, 1.51, 1.67], [0.07, 1.67, 1.8]]) M.cuad([-w, y0, 0.262], [w, y0, 0.262], [w, y1, 0.262], [-w, y1, 0.262]); M.mat('azulejo', ve); for (const [w, y0, y1] of [[0.17, 1.15, 1.46], [0.09, 1.46, 1.61]]) M.cuad([-w, y0, 0.272], [w, y0, 0.272], [w, y1, 0.272], [-w, y1, 0.272])
    for (const c of [-0.36, 0, 0.36]) { M.mat('metal', '#6d6148').tubo([[c, 1.28, 0.24], [c, 1.29, 0.4], [c, 1.24, 0.46]], 0.022, 6, { tapas: true }); M.mat('metal', '#6d6148').caja(c - 0.05, 1.23, 0.24, c + 0.05, 1.33, 0.285, 't') }
  })
}

// --- murete, bancos y farolas ---
function murete (M) {
  const tramo = (x0, z0, x1, z1, esquina) => { // de izquierda a derecha visto desde fuera
    const l = Math.hypot(x1 - x0, z1 - z0); const g = Math.atan2(-(z1 - z0), x1 - x0); const n = Math.round(l / 4.2); const w = l / n; const e = 0.14
    M.en(x0, 0, z0, g, () => {
      if (M.lod) { M.mat('cal', '#f7f4ec').caja(0, -1, -e, l, 0.82, e, 'b'); return }
      for (let i = 0; i < n; i++) {
        const a = i * w + 0.22; const b = (i + 1) * w - 0.22; M.mat('cal', '#f5f1e7').caja(a, -1, -e, b, 0.74, e, 'bida'); M.mat('cal', '#efe9db').caja(a, 0.74, -e - 0.04, b, 0.83, e + 0.04, 'id')
        M.mat('liso', '#6a6152'); if (i % 2 && !esquina) { M.mat('metal', '#2a332f'); const m = Math.round((b - a) / 0.45); const w1 = (b - a) / m; for (const y of [0.86, 1.31]) M.caja(a, y - 0.014, -0.014, b, y + 0.014, 0.014, 'id'); for (let k = 0; k < m; k++) for (const s of [0, 1]) { const p = a + (k + s) * w1; const q = a + (k + 1 - s) * w1; const h = 0.012; const e = [[p - h, 0.85, 0], [p + h, 0.85, 0], [q + h, 1.31, 0], [q - h, 1.31, 0]]; M.cuad(...e); M.cuad(e[1], e[0], e[3], e[2]) } continue } // reja de rombos (068)
        const m = 6; for (let k = 0; k < m; k++) { const x = a + (b - a) * (k + 0.5) / m; const r = 0.085; const y = 0.57; const q = e + 0.008; M.cuad([x, y - r, q], [x + r, y, q], [x, y + r, q], [x - r, y, q]); M.cuad([x, y - r, -q], [x - r, y, -q], [x, y + r, -q], [x + r, y, -q]) } // celosía
      }
      for (let i = 0; i <= n; i++) { if (esquina && (i === 0 || i === n)) continue; const q = i === 0 || i === n ? 0.3 : 0.21; const h = q > 0.25 ? 1.48 : 1.36; const x = i * w; M.mat('cal', '#f7f4ec').caja(x - q, -1, -q, x + q, h, q, 'ab'); M.mat('sillar', '#cbbfa8').caja(x - q - 0.05, h, -q - 0.05, x + q + 0.05, h + 0.08, q + 0.05, 'b'); if (q > 0.25) M.mat('cal', '#f7f4ec').cilindro(x, h + 0.08, 0, q * 0.95, h + 0.3, 0.04, 4) }
    })
  }
  const X = 38.8; const Z = 39.8; const c = 3.8; const m = 2.8
  for (const [a, b] of [[-X + c, -m], [m, X - c]]) { tramo(a, Z, b, Z); tramo(b, -Z, a, -Z) }
  for (const [a, b] of [[-Z + c, -m], [m, Z - c]]) { tramo(-X, a, -X, b); tramo(X, b, X, a) }
  tramo(X - c, Z, X, Z - c, 1); tramo(X, -Z + c, X - c, -Z, 1); tramo(-X + c, -Z, -X, -Z + c, 1); tramo(-X, Z - c, -X + c, Z, 1) // esquinas en chaflán
}
const BANCOS = [ // [clase, x, z, hacia dónde mira en grados (0 = sur)]
  ['obra', 13.2, 5.2, 250], ['obra', -13.2, 5.2, 110], ['obra', 14, -3.4, 285], ['obra', -14, -3.4, 75], ['obra', 25, 37.6, 180], ['obra', -21, 37.6, 180], ['obra', 36.7, 14, 270], ['obra', -36.7, 22, 90], ['obra', -36.7, -9, 90], ['obra', -22, -37.6, 0], ['obra', 36.7, -20, 270],
  ['madera', 3.9, 25, 270], ['madera', -3.9, 25, 90], ['madera', 3.9, -26, 270], ['madera', -3.9, -24.5, 90], ['madera', 10, 37.4, 180], ['madera', -10, 37.4, 180], ['madera', 36.4, 27, 270], ['madera', -36.4, -23, 90]
]
function bancos (M) {
  for (const [t, x, z, g] of BANCOS) M.en(x, 0, z, g * Math.PI / 180, () => {
    if (t === 'obra') { M.mat('cal', '#f1ece0'); if (M.lod) { M.caja(-0.9, 0, -0.22, 0.9, 0.46, 0.22, 'bt'); return } for (const s of [-0.68, 0.52]) M.caja(s, -0.1, -0.17, s + 0.16, 0.38, 0.17, 'ba'); M.mat('hormigon', '#d5cdbc').caja(-0.95, 0.38, -0.24, 0.95, 0.46, 0.24); return }
    M.mat('madera', '#5d7355'); if (M.lod) { M.caja(-0.85, 0.36, -0.2, 0.85, 0.42, 0.2); return }
    for (let i = 0; i < 4; i++) M.caja(-0.9, 0.41, -0.2 + i * 0.115, 0.9, 0.445, -0.11 + i * 0.115); for (const y of [0.56, 0.7]) M.gira('x', -0.18, () => M.caja(-0.9, y, -0.31 + 0.02, 0.9, y + 0.1, -0.29 + 0.025), [0, 0, 0.09])
    M.mat('metal', '#23282a'); for (const s of [-0.7, 0.7]) { M.tubo([[s, 0, 0.2], [s, 0.4, 0.17], [s, 0.4, -0.2], [s, 0.84, -0.33]], 0.02, 4); M.tubo([[s, 0.4, -0.15], [s, 0, -0.3]], 0.02, 4) }
  })
}
function farola (M, x, z) {
  M.en(x, 0, z, 0, () => {
    const n = 7; M.mat('metal', '#2b3633')
    if (M.lod) { M.caja(-0.05, 0, -0.05, 0.05, 2.75, 0.05, 'ab'); M.mat('liso', '#f6f1e2').caja(-0.18, 2.75, -0.18, 0.18, 3.1, 0.18); return }
    M.mat('sillar', '#cfc5b2').caja(-0.2, -0.3, -0.2, 0.2, 0.12, 0.2, 'b'); M.mat('metal', '#2b3633').torno([[0.13, 0.12], [0.13, 0.22], [0.08, 0.32], [0.075, 0.7], [0.095, 0.74], [0.05, 0.84], [0.035, 2.6], [0.07, 2.66], [0.1, 2.76]], n); M.mat('liso', '#fbf6e6').esfera(0, 2.95, 0, 0.22, 8)
  })
}

// Árboles: [especie, x, z, escala]. Los planta el motor del pueblo.
export const arboles = [ // el quinto dato es la variante (1: adulta). En 155 ya son árboles hechos
  ['palma', 20.5, 14.6, 0.85, 1], ['palma', 28.5, 6.4, 0.75, 1], ['palma', 29, 22.5, 0.9], ['palma', 12.5, 29, 0.8, 1], ['palma', 21, -7.2, 0.9, 1], ['palma', 21, -19, 0.8], ['palma', 31.5, -24, 0.7, 1], ['palma', -20.5, -7.4, 0.85, 1], ['palma', -30.2, -17, 0.9], ['palma', -9, -19.5, 0.85], ['palma', -21.5, 7.6, 0.9, 1], ['palma', -29, 28, 0.8, 1], ['palma', -31.6, 14, 0.8], ['palma', 8.2, 18, 0.9]
]
arboles.push(
  ['laurel', 15.2, 21.2, 1.1, 1], ['laurel', 4.6, 30.5, 0.9], ['laurel', -3.6, 31.6, 1, 1], ['laurel', 4.4, -31, 0.9], ['laurel', -4.4, -26.8, 1.05, 1], ['laurel', -14.2, 15.6, 1.15, 1], ['laurel', -14.8, -12.2, 1.1, 1], ['laurel', 14.8, -12.4, 1, 1], ['laurel', 28.5, 13.2, 0.95], ['laurel', -28.4, 4.2, 0.9], ['laurel', -27, -10.8, 1.1, 1], ['laurel', 24.8, -31.5, 1.2, 1], ['laurel', 29.2, -3.2, 0.85], ['laurel', -23.8, -25, 0.95],
  ['acacia', 36, 9, 1.20], ['acacia', 36, 20.5, 1.12], ['acacia', 36, 32, 1.20], ['acacia', 36, -8, 1.12], ['acacia', 36, -29, 1.20], ['acacia', -36, 8, 1.20], ['acacia', -36, 17.5, 1.20], ['acacia', -36, 33.5, 1.12], ['acacia', -36, -15.5, 1.20], ['acacia', 17, 37, 1.12], ['acacia', -15.5, 37, 1.20], ['acacia', -27.5, 36.6, 1.12], ['acacia', 30, 36, 1.05], ['acacia', -12.5, -36.8, 1.20],
  ['pino', -34.5, -34.5, 0.7], ['pino', -34.8, -27, 0.75], ['pino', -20.5, -34.8, 0.7], ['pino', -27, 14.5, 0.6]
)

export function construye (M, { azar, hojas }) {
  const r = azar.entre ? azar : Object.assign(azar, { entre: (a, b) => a + (b - a) * azar(), si: p => azar() < p })
  parterres(M, hojas, r); templete(M, hojas, r)
  pergola(M, 9, -33.2, 6); pergola(M, 19, -33.2, 6); fuente(M, 14, -33, Math.PI)
  murete(M); bancos(M); for (const [x, z] of FAROLAS) farola(M, x, z)
}
export { PARTERRES, contorno, dentro, BANCOS, FAROLAS }
