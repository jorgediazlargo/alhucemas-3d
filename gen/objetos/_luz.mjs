// Lo que comparten farolas, postes y cables: tubos con el color por vértice, tornillos, aisladores y pantallas. No es una pieza (empieza por _).
// OJO: la caché de gen/todo.mjs no mira este fichero. Si se cambia algo aquí, borra gen/salida/cache/o_*.v8.
import { rgb } from '../malla.mjs'
const TAU = Math.PI * 2
const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norma = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
export const mez = (a, b, t) => { a = rgb(a); b = rgb(b); return a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t))) }

// Tubo por anillos [{p:[x,y,z], r, c}]; c: color del anillo o función(j) para cada lado. Un anillo repetido con otro radio hace un escalón de canto vivo.
export function tubos (M, capa, an, n = 8, { giro = 0, tapa, largo = true } = {}) {
  M.mat(capa, '#ffffff'); let u = null
  const A = an.map((q, i) => { let a = an[Math.max(0, i - 1)].p; let b = an[Math.min(an.length - 1, i + 1)].p; if (Math.hypot(...res(b, a)) < 1e-6) { a = an[0].p; b = an[an.length - 1].p } const t = norma(res(b, a)); if (!u) u = norma(cruz(Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t)); const w = norma(cruz(t, u)); u = norma(cruz(w, t)); return { ...q, t, u, w } })
  const P = (q, j) => { const a = giro + j / n * TAU; const c = Math.cos(a); const s = Math.sin(a); const d = [0, 1, 2].map(k => q.u[k] * c + q.w[k] * s); return [q.p.map((v, k) => v + d[k] * q.r), d] }
  const C = (q, j) => rgb(typeof q.c === 'function' ? q.c(j % n) : q.c)
  const E = A.slice(1).map((b, i) => { const a = A[i]; return norma([Math.hypot(...res(b.p, a.p)), a.r - b.r]) }) // caída de cada tramo: [hacia fuera, a lo largo]
  const caida = (i, k) => { const e = E[i]; const v = E[i + (k ? 1 : -1)]; return v && e[0] * v[0] + e[1] * v[1] > 0.6 ? norma([e[0] + v[0], e[1] + v[1]]) : e } // suave entre tramos parecidos, vivo en los escalones
  let L = 0
  for (let i = 0; i < A.length - 1; i++) { const a = A[i]; const b = A[i + 1]; const l = Math.hypot(...res(b.p, a.p)); const e = [caida(i, 0), caida(i, 1)]
    for (let j = 0; j < n; j++) { const q = [P(a, j), P(a, j + 1), P(b, j + 1), P(b, j)]; const N = q.map(([, d], k) => { const t = k < 2 ? a.t : b.t; const f = e[k < 2 ? 0 : 1]; return norma(d.map((v, m) => v * f[0] + t[m] * f[1])) }); const s = a.r * TAU / n
      M.cuad(...q.map(v => v[0]), { ns: N, cs: [C(a, j), C(a, j + 1), C(b, j + 1), C(b, j)], uv: [[j * s, L], [(j + 1) * s, L], [(j + 1) * s, L + l], [j * s, L + l]] }) } L += l }
  if (tapa) { const q = A[A.length - 1]; for (let j = 1; j < n - 1; j++) M.tri(P(q, 0)[0], P(q, j)[0], P(q, j + 1)[0]) }
}
export const recta = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)

// Polígono convexo que mira hacia n, sin tener que pensar en qué orden van los puntos. o: { ns, cs, uv } de cuad, si son cuatro
export function cara (M, pts, n, o = {}) {
  const c = cruz(res(pts[1], pts[0]), res(pts[2], pts[0])); const alreves = c[0] * n[0] + c[1] * n[1] + c[2] * n[2] < 0; const g = l => l && (alreves ? [...l].reverse() : l); const q = g(pts)
  if (q.length === 4) M.cuad(...q, { n, ns: g(o.ns), cs: g(o.cs), uv: g(o.uv) }); else for (let j = 1; j < q.length - 1; j++) M.tri(q[0], q[j], q[j + 1], { n })
}

export function tornillo (M, x, y, z, r = 0.02, h = 0.05, c = '#6b5a4a') { // tuerca hexagonal con su espárrago, de pie
  M.mat('metal', c).cilindro(x, y, z, r, y + h * 0.5, r, 5); M.cilindro(x, y + h * 0.5, z, r * 0.5, y + h, r * 0.45, 3)
}
// Sitios donde se atan los hilos, en metros de la pieza. Los usa herramientas/luz.mjs para que cada cable acabe en su aislador.
export const ALTO_H = 8.45 // poste de hormigón
export const anchoH = y => 0.185 - 0.0105 * y // media cara de los aisladores
export const fondoH = y => 0.118 - 0.0052 * y
export const PISOS_H = [8.2, 7.94, 7.68, 7.42, 7.16]
export const atadoH = (lado, k) => [lado * (anchoH(PISOS_H[k]) + 0.115), PISOS_H[k] + 0.06, 0]
export const ALTO_M = 7.35 // poste de madera
export const CRUZ_M = 7.0
export const PINES_M = [-0.84, -0.36, 0.36, 0.84]
export const atadoM = k => [PINES_M[k], CRUZ_M + 0.155, 0.135]

const VIDRIADO = '#33211a'
export function campana (M, c = VIDRIADO, n = 5) { // aislador de porcelana de una pieza, de pie: falda, cuello donde se ata el hilo y cabeza
  const d = rgb(c); const o = d.map(v => v * 0.45); const l = d.map(v => Math.min(1, v * 1.5 + 0.03)) // el brillo va pintado en la cabeza: el vidriado oscuro no se lee sin él
  M.mat('liso', c); const P = [[0.007, 0.004, o], [0.04, 0, d], [0.033, 0.045, d], [0.019, 0.06, o], [0.027, 0.075, l], [0, 0.092, l]]
  for (let i = 0; i < n; i++) for (let j = 0; j < P.length - 1; j++) { const a = i / n * TAU; const b = (i + 1) / n * TAU; const [r0, y0, c0] = P[j]; const [r1, y1, c1] = P[j + 1]; const A = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; const q = norma([y1 - y0, r0 - r1, 0]); const N = t => [Math.sin(t) * q[0], q[1], Math.cos(t) * q[0]]
    if (r1 < 1e-4) M.tri(A(a, r0, y0), A(b, r0, y0), A(a, 0, y1), { ns: [N(a), N(b), [0, 1, 0]], uv: [[0, 0], [0, 0], [0, 0]] }); else M.cuad(A(a, r0, y0), A(b, r0, y0), A(b, r1, y1), A(a, r1, y1), { ns: [N(a), N(b), N(b), N(a)], cs: [c0, c0, c1, c1], uv: [[0, 0], [0, 0], [0, 0], [0, 0]] }) }
}
// Pantalla de chapa esmaltada (blanca por dentro) con su bombilla o globo. Boca en y=0, colgada de y=h.
export function pantalla (M, { r = 0.2, h = 0.17, cuello = 0.04, fuera = '#3f5a4c', n = 8, foco = 0.055, perfil, pobre } = {}) {
  const P = perfil || [[r, 0], [r * 0.96, 0.012], [r * 0.45, h * 0.62], [cuello, h]]; M.mat('metal', fuera).torno(P, n); const nn = M.lod ? Math.max(5, n >> 1) : n
  M.mat('liso', '#efece0'); const p = (k, q, y) => [Math.sin(k / nn * TAU) * q, y, Math.cos(k / nn * TAU) * q]; const y1 = h * 0.55; const r1 = r * 0.42
  if (M.lod) { for (let i = 0; i < nn; i++) M.tri(p(i + 1, r, 0), p(i, r, 0), [0, 0.02, 0], { n: [0, -1, 0] }); return }
  for (let i = 0; i < nn; i++) M.cuad(p(i + 1, r * 0.99, 0.001), p(i, r * 0.99, 0.001), p(i, r1, y1), p(i + 1, r1, y1), { n: [0, -1, 0] })
  for (let i = 1; i < nn - 1; i++) M.tri(p(0, r1, y1), p(i + 1, r1, y1), p(i, r1, y1), { n: [0, -1, 0] })
  M.mat('liso', '#fff6da'); const b = foco; const Q = [[0, -b * 0.55], [b * 0.8, -b * 0.15], [b, b * 0.5], [b * 0.55, b * 1.7], [b * 0.4, y1]]; const m = pobre ? 5 : 6; if (pobre) Q.splice(1, 1)
  for (let i = 0; i < m; i++) for (let j = 0; j < Q.length - 1; j++) { const A = (k, [q, y]) => [Math.sin(k / m * TAU) * q, y, Math.cos(k / m * TAU) * q]; const N = k => norma([Math.sin(k / m * TAU) * 0.5, -0.9, Math.cos(k / m * TAU) * 0.5]); if (!j) M.tri(A(i, Q[0]), A(i + 1, Q[1]), A(i, Q[1]), { ns: [[0, -1, 0], N(i + 1), N(i)] }); else M.cuad(A(i, Q[j]), A(i + 1, Q[j]), A(i + 1, Q[j + 1]), A(i, Q[j + 1]), { ns: [N(i), N(i + 1), N(i + 1), N(i)] }) }
}
