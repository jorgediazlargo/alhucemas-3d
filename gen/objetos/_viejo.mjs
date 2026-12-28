// Lo que envejece a los muebles de calle: pintar por vértice una malla ya hecha, recortarla por donde salta la pintura, cantos mellados, tubos y tornos de color cambiante. No es una pieza (empieza por _).
import { rgb } from '../malla.mjs'
import { CAPAS } from '../materiales.mjs'
const TAU = Math.PI * 2
export const C = c => rgb(c)
export const mez = (a, b, t) => { a = rgb(a); b = rgb(b); t = Math.max(0, Math.min(1, t)); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t) }
export const pasa = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const luz = (c, k) => rgb(c).map(v => Math.max(0, Math.min(1, v * k)))
const h3 = (i, j, k) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1440662683) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
const s3 = t => t * t * (3 - 2 * t)
export const ruido = (x, y, z, e = 1) => { x /= e; y /= e; z /= e; const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z); const a = s3(x - i); const b = s3(y - j); const c = s3(z - k); let r = 0; for (let n = 0; n < 8; n++) r += h3(i + (n & 1), j + (n >> 1 & 1), k + (n >> 2)) * (n & 1 ? a : 1 - a) * (n & 2 ? b : 1 - b) * (n & 4 ? c : 1 - c); return r } // 0-1
export const mancha = (s = 0) => (x, y, z, e) => ruido(x + s * 7.3, y + s * 3.1, z - s * 5.7, e) * 0.65 + ruido(x - s, y + 9, z + s, e / 2.7) * 0.35 // cada ejemplar, con su semilla
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const norma = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
const suyo = M => { const m = M.m; const e2 = m[0] * m[0] + m[3] * m[3] + m[6] * m[6]; const e = Math.sqrt(e2); return { p: q => { const a = q[0] - m[9]; const b = q[1] - m[10]; const c = q[2] - m[11]; return [(m[0] * a + m[3] * b + m[6] * c) / e2, (m[1] * a + m[4] * b + m[7] * c) / e2, (m[2] * a + m[5] * b + m[8] * c) / e2] }, n: q => [(m[0] * q[0] + m[3] * q[1] + m[6] * q[2]) / e, (m[1] * q[0] + m[4] * q[1] + m[7] * q[2]) / e, (m[2] * q[0] + m[5] * q[1] + m[8] * q[2]) / e] } }
// Repinta lo que dibuja f: col([x,y,z],[nx,ny,nz],color,capa) -> color, todo en las coordenadas de quien llama
export function tinta (M, f, col) { const a = M.nv; f(M); const s = suyo(M); for (let i = a; i < M.nv; i++) { if (M.capa[i] === CAPAS.rotulo.i) continue; const j = i * 3; const c = rgb(col(s.p(M.pos.slice(j, j + 3)), s.n(M.nor.slice(j, j + 3)), M.col.slice(j, j + 3), M.capa[i])); for (let k = 0; k < 3; k++) M.col[j + k] = Math.max(0, Math.min(1, c[k])) } }
// Corta lo que dibuja f por donde campo(p,n) pasa de negativo a positivo; lo positivo cambia de material y de color. fino: lado de triángulo por debajo del que ya no se parte más. saca(p,n)=true deja un triángulo como está. No meter rótulos dentro.
export function corta (M, f, campo, capa, col, { fino = 0.08, tope = 5, solo } = {}) {
  const v0 = M.nv; const i0 = M.ind.length; f(M); const s = suyo(M); const T = M.ind.splice(i0); const V = []
  for (let i = v0; i < M.nv; i++) { const p = M.pos.slice(i * 3, i * 3 + 3); const n = M.nor.slice(i * 3, i * 3 + 3); V.push({ p, n, u: M.uv.slice(i * 2, i * 2 + 2), c: M.col.slice(i * 3, i * 3 + 3), k: M.capa[i], l: s.p(p), m: s.n(n) }) }
  M.pos.length = v0 * 3; M.nor.length = v0 * 3; M.uv.length = v0 * 2; M.col.length = v0 * 3; M.capa.length = v0
  const K = typeof capa === 'string' ? CAPAS[capa].i : null; const F = v => v.f ?? (v.f = campo(v.l, v.m)); const li = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
  const mid = (a, b, t) => { const q = a.h ||= new Map(); const key = b; const d = q.get(key); if (d && d.t === t) return d.v; const v = { p: li(a.p, b.p, t), n: norma(li(a.n, b.n, t)), u: li(a.u, b.u, t), c: li(a.c, b.c, t), k: a.k, l: li(a.l, b.l, t), m: norma(li(a.m, b.m, t)) }; q.set(key, { t, v }); (b.h ||= new Map()).set(a, { t: 1 - t, v }); return v }
  const pon = (v, B) => { const e = B ? 'ib' : 'ia'; if (v[e] === undefined) { v[e] = M.nv; M.pos.push(...v.p); M.nor.push(...v.n); M.uv.push(...v.u); M.col.push(...(B && col ? rgb(typeof col === 'function' ? col(v.l, v.m, v.c) : col) : v.c)); M.capa.push(B && K !== null ? K : v.k) } return v[e] }
  const da = (a, b, c, B) => M.ind.push(pon(a, B), pon(b, B), pon(c, B)); const L = (a, b) => Math.hypot(...res(a.l, b.l))
  // primero se afina donde pasa la raya, partiendo a la vez los dos triángulos de cada arista (las posiciones se guardan de 4 en 4 mm: si no, se abrirían rendijas)
  let W = []; for (let i = 0; i < T.length; i += 3) W.push([V[T[i] - v0], V[T[i + 1] - v0], V[T[i + 2] - v0]])
  const cl = v => v.g || (v.g = v.l.map(x => Math.round(x * 2000)).join()); const ar = (a, b) => { const p = cl(a); const q = cl(b); return p < q ? p + '|' + q : q + '|' + p }
  for (let n = 0; n < tope; n++) { const E = new Set(); for (const t of W) { const [a, b, c] = t; if (t.x || (solo && !solo(a, b, c))) continue; const l = [L(a, b), L(b, c), L(c, a)]; const m = Math.max(...l); if (m <= fino) { t.x = 1; continue } const g = [[1, 1, 1], [2, 1, 0], [0, 2, 1], [1, 0, 2], [4, 1, 1], [1, 4, 1], [1, 1, 4]].map(w => { const s = w[0] + w[1] + w[2]; return campo([0, 1, 2].map(i => (a.l[i] * w[0] + b.l[i] * w[1] + c.l[i] * w[2]) / s), a.m) > 0 }); g.push(F(a) > 0, F(b) > 0, F(c) > 0); if (g.some(x => x !== g[0])) { const j = l.indexOf(m); E.add(ar(t[j], t[(j + 1) % 3])) } } if (!E.size) break
    let toca = true; while (toca) { toca = false; const Z = []; for (const t of W) { let j = -1; let m = 0; for (let i = 0; i < 3; i++) if (E.has(ar(t[i], t[(i + 1) % 3]))) { const d = L(t[i], t[(i + 1) % 3]); if (d > m) { m = d; j = i } } if (j < 0) { Z.push(t); continue } toca = true; const [p, q, r] = [t[j], t[(j + 1) % 3], t[(j + 2) % 3]]; const x = mid(p, q, 0.5); Z.push([p, x, r], [x, q, r]) } W = Z } }
  for (const [a, b, c] of W) {
    const q = [a, b, c]; const y = q.map(v => F(v) > 0); const k = y.filter(Boolean).length; if (k === 0 || k === 3 || (solo && !solo(a, b, c))) { da(a, b, c, k === 3 && !(solo && !solo(a, b, c))); continue }
    const j = k === 1 ? y.indexOf(true) : y.indexOf(false); const [p, r, t] = [q[j], q[(j + 1) % 3], q[(j + 2) % 3]]; const w = o => Math.max(0.04, Math.min(0.96, F(p) / (F(p) - F(o)))); const A = mid(p, r, w(r)); const Z = mid(p, t, w(t)); da(p, A, Z, k === 1); da(A, r, t, k !== 1); da(A, t, Z, k !== 1)
  }
}
// Cinta entre dos líneas de puntos que avanzan juntas (A queda debajo o a la izquierda, según se mira desde fuera: a0,a1,b1 es antihorario). nA, nB: normales (una o por punto); uv(p); s: eje de avance
export function cinta (M, A, B, { nA, nB, col, eje = 0, uv } = {}) {
  const una = (n, i) => !n ? null : Array.isArray(n[0]) ? n[i] : n; const flat = norma(cruz(res(A[A.length - 1], A[0]), res(B[B.length >> 1], A[0]))); const U = uv || (eje === 0 ? p => [p[1] * 0.7 + p[2] * 0.7, p[0]] : p => [p[(eje + 1) % 3], p[eje]])
  const ia = A.map((p, i) => M.v(p, una(nA, i) || flat, U(p), col && rgb(col(p)))); const ib = B.map((p, i) => M.v(p, una(nB, i) || una(nA, 0) || flat, U(p), col && rgb(col(p)))); const s = Math.sign(A[A.length - 1][eje] - A[0][eje]) || 1; const ig = (p, q) => Math.hypot(...res(p, q)) < 1e-6
  let i = 0; let j = 0; while (i < A.length - 1 || j < B.length - 1) { const av = j >= B.length - 1 || (i < A.length - 1 && (A[i + 1][eje] - B[j + 1][eje]) * s <= 0); if (av) { if (!ig(A[i], B[j]) && !ig(A[i + 1], B[j])) M.ind.push(ia[i], ia[i + 1], ib[j]); i++ } else { if (!ig(A[i], B[j]) && !ig(A[i], B[j + 1])) M.ind.push(ia[i], ib[j + 1], ib[j]); j++ } }
}
export function mellas (r, a, b, n, [l0, l1], [h0, h1]) { const o = []; const t = (b - a) / Math.max(1, n); for (let i = 0; i < n; i++) { const l = Math.min(t * 0.85, l0 + (l1 - l0) * r() * r()); const s = a + t * i + r() * (t - l); o.push({ a: s, b: s + l, u: h0 + (h1 - h0) * r(), v: h0 + (h1 - h0) * r(), p: 0.15 + r() * 0.25, q: 0.6 + r() * 0.25 }) } return o }
// Bloque a lo largo de x con los cantos matados (chaflán k con normales suaves) y, si se piden, mellados: m = { af, at, bf } listas de mellas() en los cantos arriba-delante, arriba-detrás y abajo-delante.
// col(p): color; pel: [capa, color(p)] de lo roto. n: cortes a lo largo para que el color cambie. sin: caras que sobran, como en Malla.caja
export function bloque (M, x0, y0, z0, x1, y1, z1, { k = 0.006, m = {}, col, pel, n = 3, sin = '', kb = k, liso } = {}) {
  const capa = M.k; const c0 = M.c; const X = []; for (let i = 0; i <= n; i++) X.push(x0 + (x1 - x0) * i / n)
  const linea = (l, y, z, e) => { const p = X.map(x => [x, 0]); for (const q of l || []) p.push([q.a, 0], [q.a + (q.b - q.a) * q.p, q[e]], [q.a + (q.b - q.a) * q.q, q[e] * 0.8], [q.b, 0]); return p.filter(([x, d]) => d > 0 || !(l || []).some(q => x > q.a + 1e-6 && x < q.b - 1e-6)).sort((a, b) => a[0] - b[0]) }
  const af = linea(m.af, 0, 0, 'u'); const at = linea(m.at, 0, 0, 'u'); const fa = linea(m.af, 0, 0, 'v'); const ta = linea(m.at, 0, 0, 'v'); const fb = linea(m.bf, 0, 0, 'v'); const bfu = linea(m.bf, 0, 0, 'u')
  const Af = af.map(([x, d]) => [x, y1, z1 - k - d]); const At = at.map(([x, d]) => [x, y1, z0 + k + d]); const Fa = fa.map(([x, d]) => [x, y1 - k - d, z1]); const Ta = ta.map(([x, d]) => [x, y1 - k - d, z0]); const Fb = fb.map(([x, d]) => [x, y0 + kb + d, z1]); const Bf = bfu.map(([x, d]) => [x, y0, z1 - kb - d]); const Tb = [[x0, y0, z0], [x1, y0, z0]]; const U = [0, 1, 0]; const F = [0, 0, 1]; const T = [0, 0, -1]; const o = { col }
  if (!sin.includes('a')) cinta(M, Af, At, { ...o, nA: U, nB: U }); if (!sin.includes('f')) cinta(M, Fb, Fa, { ...o, nA: F, nB: F }); if (!sin.includes('t')) cinta(M, Ta, Tb, { ...o, nA: T, nB: T }) // Ta arriba; Tb abajo: visto desde -z el avance +x va a la izquierda
  const D = [0, -1, 0]; if (!sin.includes('b')) cinta(M, [[x0, y0, z0], [x1, y0, z0]], Bf, { ...o, nA: D, nB: D })
  const canto = (A, B, l, nA, nB, inv) => { const br = l || []; const tr = []; let s = x0; for (const q of br) { tr.push([s, q.a, 0]); tr.push([q.a, q.b, 1]); s = q.b } tr.push([s, x1, 0]); for (const [a, b, r] of tr) { if (b - a < 1e-5) continue; const w = L => L.filter(p => p[0] >= a - 1e-6 && p[0] <= b + 1e-6); let [P, Q, n1, n2] = [w(A), w(B), nA, nB]; if (r) { if (!pel) continue; M.mat(pel[0]); const n = norma([0, 1, 2].map(i => nA[i] + nB[i])); cinta(M, inv ? Q : P, inv ? P : Q, { nA: liso ? (inv ? nB : nA) : n, nB: liso ? (inv ? nA : nB) : n, col: pel[1] || (() => CAPAS[pel[0]].color) }) } else { M.k = capa; M.c = c0; cinta(M, inv ? Q : P, inv ? P : Q, { nA: inv ? n2 : n1, nB: inv ? n1 : n2, col }) } } M.k = capa; M.c = c0 }
  if (k > 0) { if (!sin.includes('f')) canto(Fa, Af, m.af, F, U); if (!sin.includes('t')) canto(Ta, At, m.at, T, U, true) } if (kb > 0 && !sin.includes('b') && !sin.includes('f')) canto(Fb, Bf, m.bf, F, D, true)
  const testa = (x, s) => { const p = [[x, y0, z0], [x, y0, z1 - kb], [x, y0 + kb, z1], [x, y1 - k, z1], [x, y1, z1 - k], [x, y1, z0 + k], [x, y1 - k, z0]]; const i = p.map(q => M.v(q, [s, 0, 0], [q[2], q[1]], col && rgb(col(q)))); for (let j = 1; j < p.length - 1; j++) s > 0 ? M.ind.push(i[0], i[j + 1], i[j]) : M.ind.push(i[0], i[j], i[j + 1]) }
  if (!sin.includes('d')) testa(x1, 1); if (!sin.includes('i')) testa(x0, -1)
}
// Barra de fundición por una línea de puntos en un plano x = constante. sec: sección [[a lo ancho (x), hacia fuera]...] antihoraria; esc(i): engorda en cada punto. suave: normales redondas
export function colada (M, pts, sec, { esc = () => 1, tapa = false, suave = false } = {}) {
  const n = pts.length; const R = pts.map((p, i) => { const t = norma(res(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])); const u = [1, 0, 0]; const w = norma(cruz(t, u)); return sec.map(([a, b]) => { const e = esc(i); const e1 = Array.isArray(e) ? e : [e, e]; return [p[0] + a * e1[0], p[1] + w[1] * b * e1[1], p[2] + w[2] * b * e1[1]] }) }); const k = sec.length
  let L = 0; for (let i = 0; i < n - 1; i++) { const l = Math.hypot(...res(pts[i + 1], pts[i])); for (let j = 0; j < k; j++) { const q = (j + 1) % k; const c = [R[i][j], R[i][q], R[i + 1][q], R[i + 1][j]]; const o = { uv: [[j * 0.02, L], [q * 0.02, L], [q * 0.02, L + l], [j * 0.02, L + l]] }; if (suave) { const N = (r, a, P) => norma(res(R[r][a], P)); o.ns = [N(i, j, pts[i]), N(i, q, pts[i]), N(i + 1, q, pts[i + 1]), N(i + 1, j, pts[i + 1])] } M.cuad(...c, o) } L += l }
  if (tapa) for (const [r, s] of [[R[0], 1], [R[n - 1], 0]]) for (let j = 1; j < k - 1; j++) s ? M.tri(r[0], r[j + 1], r[j]) : M.tri(r[0], r[j], r[j + 1])
}
export function clavo (M, x, y, z, r = 0.011, h = 0.006, n = 5, eje = 'y') { // cabeza redonda de tornillo; eje: hacia dónde mira
  const E = { y: [[1, 0, 0], [0, 0, 1], [0, 1, 0]], z: [[0, 1, 0], [1, 0, 0], [0, 0, 1]], '-z': [[1, 0, 0], [0, 1, 0], [0, 0, -1]], x: [[0, 0, 1], [0, 1, 0], [1, 0, 0]], '-x': [[0, 1, 0], [0, 0, 1], [-1, 0, 0]] }[eje]; const P = (a, b, c) => [0, 1, 2].map(i => [x, y, z][i] + E[0][i] * a + E[1][i] * b + E[2][i] * c); const N = (a, b, c) => [0, 1, 2].map(i => E[0][i] * a + E[1][i] * b + E[2][i] * c)
  for (let i = 0; i < n; i++) { const t = i / n * TAU; const u = (i + 1) / n * TAU; const q = [P(Math.sin(t) * r, Math.cos(t) * r, 0), P(Math.sin(u) * r, Math.cos(u) * r, 0), P(0, 0, h)]; const m = [N(Math.sin(t), Math.cos(t), 0.5), N(Math.sin(u), Math.cos(u), 0.5), N(0, 0, 1)]; M.tri(...q, { ns: m }) }
}
// Altura del suelo que se ve bajo una pieza, relativa a su origen: op.ras = [y(-a,-b), y(a,-b), y(a,b), y(-a,b)] con op.r = [a,b], medidos en la malla por herramientas/muebles.mjs; si falta, op.suelo (la rejilla de cotas)
export const suelo = op => { if (op && op.ras) { const [a, b, c, d] = op.ras; const [rx, rz] = op.r; return (x, z) => { const u = (x / rx + 1) / 2; const v = (z / rz + 1) / 2; return (a * (1 - u) + b * u) * (1 - v) + (d * (1 - u) + c * u) * v } } return (op && op.suelo) || (() => 0) }
export const ras = suelo
export const num = (op, k, d) => op && op[k] !== undefined ? +op[k] : d
export function pano (M, a, b, c, d, nu, nv) { // paño a-b-c-d (antihorario) partido en nu x nv, para que el color cambie dentro
  const p = (u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) M.cuad(p(i / nu, j / nv), p((i + 1) / nu, j / nv), p((i + 1) / nu, (j + 1) / nv), p(i / nu, (j + 1) / nv))
}
export function cuerpo (M, x0, y0, z0, x1, y1, z1, [nx, ny, nz], sin = '') { // caja con las caras partidas
  const s = l => !sin.includes(l); if (s('f')) pano(M, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], nx, ny); if (s('t')) pano(M, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], nx, ny); if (s('d')) pano(M, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], nz, ny); if (s('i')) pano(M, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], nz, ny); if (s('a')) pano(M, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], nx, nz)
}
// Dibujo propio en la lámina de rótulos (azulejos, portadas). clave: el mismo dibujo se guarda una sola vez. k: cuánto más fino que un rótulo corriente
export function dibujo (M, clave, x, y, w, h, z, pinta, k = 2) { const n = M.rotulos.length; M.rotulo(clave, x, y, w, h, z, { que: clave, pinta }); if (M.rotulos.length > n) { const r = M.rotulos[n]; r.w *= k; r.h *= k } }
export const dado = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647 }
// Mancha húmeda: lente de suelo mojado que asoma del pavimento por el centro y se mete debajo por el borde, sin planos superpuestos. S(x,z): suelo
export function mojado (M, x, z, rx, rz, S, r, { capa = 'hormigon', c = '#5d564b', agua = 0.45, n = 13 } = {}) {
  const R = Array.from({ length: n }, () => 0.75 + r() * 0.4); const P = (i, k, y) => { const a = i / n * TAU; const u = x + Math.sin(a) * rx * k * R[i % n]; const w = z + Math.cos(a) * rz * k * R[i % n]; return [u, S(u, w) + y, w] }; const U = { n: [0, 1, 0] }
  const c2 = mez(c, '#8d8576', 0.5); M.mat(capa, c); for (let i = 0; i < n; i++) { M.cuad(P(i, 1, -0.012), P(i + 1, 1, -0.012), P(i + 1, 0.8, 0.012), P(i, 0.8, 0.012), { ...U, cs: [c2, c2, rgb(c), rgb(c)] }); M.cuad(P(i, 0.8, 0.012), P(i + 1, 0.8, 0.012), P(i + 1, agua, 0.02), P(i, agua, 0.02), U) }
  if (agua) { M.mat('vidrio', '#4a4f4b'); for (let i = 0; i < n; i++) M.tri(P(i, agua, 0.02), P(i + 1, agua, 0.02), [x, S(x, z) + 0.02, z], U) }
}
export function deforma (M, f, mueve) { const a = M.nv; f(M); const s = suyo(M); for (let i = a; i < M.nv; i++) { const q = M.P(mueve(s.p(M.pos.slice(i * 3, i * 3 + 3)))); for (let k = 0; k < 3; k++) M.pos[i * 3 + k] = q[k] } } // mueve los vértices ya hechos
// Pieza al ras: f() se dibuja plana sobre el plano que mejor sigue el suelo medido bajo ella (r: medio lado)
export function alRas (M, op, r, f) { const h = ras(op); const c = (h(r, r) + h(-r, r) + h(r, -r) + h(-r, -r)) / 4; const sx = (h(r, r) + h(r, -r) - h(-r, r) - h(-r, -r)) / (4 * r); const sz = (h(r, r) + h(-r, r) - h(r, -r) - h(-r, -r)) / (4 * r); M.gira('z', Math.atan(sx), () => M.gira('x', -Math.atan(sz), f), [0, c, 0]) }
export const arriba = (M, x0, z0, x1, z1, y, o) => M.cuad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], o)
export const trozo = (M, a0, a1, r0, r1, y0, y1 = y0, o) => { const p = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; M.cuad(p(a0, r1, y1), p(a1, r1, y1), p(a1, r0, y0), p(a0, r0, y0), o) } // trozo de corona que mira hacia arriba: r0 y0 dentro, r1 y1 fuera
