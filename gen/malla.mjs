// Constructor de mallas. Todo el pueblo sale de aquí: posiciones en metros, y hacia arriba.
// Convenio de fachada: +z mira a la calle; vista desde fuera, +x queda a la derecha.
import { CAPAS } from './materiales.mjs'

export const rgb = c => Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
export function azar (semilla = 1) { // generador repetible: misma semilla, mismo pueblo
  let s = (typeof semilla === 'string' ? [...semilla].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261) : semilla * 2654435761) >>> 0
  const f = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  f.entre = (a, b) => a + (b - a) * f()
  f.de = l => l[Math.floor(f() * l.length)]
  f.si = p => f() < p
  return f
}
const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norma = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

export class Malla {
  constructor (lod = 0) {
    this.lod = lod // 0 = cerca (todo el detalle), 1 = lejos (sólo volumen y huecos pintados)
    this.pos = []; this.nor = []; this.uv = []; this.col = []; this.capa = []; this.ind = []
    this.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0] // 3x3 por filas + traslación
    this.c = [1, 1, 1]; this.k = 0; this.rotulos = []
  }

  get nv () { return this.pos.length / 3 }
  // --- estado ---
  mat (capa, color) { // capa: nombre de materiales.mjs; color: '#rrggbb' o [r,g,b] sRGB 0-1 (si falta, el de la capa)
    const d = CAPAS[capa]; if (!d) throw Error('material desconocido: ' + capa)
    this.k = d.i; this.c = rgb(color || d.color); return this
  }

  en (x, y, z, giro, f, escala = 1) { // dibuja f() con el origen en (x,y,z), girado `giro` rad sobre y (+ = de +z hacia +x)
    const a = this.m; const c = Math.cos(giro) * escala; const s = Math.sin(giro) * escala; const r = [c, 0, s, 0, escala, 0, -s, 0, c]
    this.m = this._por(a, r, [x, y, z]); f(this); this.m = a; return this
  }

  gira (eje, ang, f, [x, y, z] = [0, 0, 0]) { // giro sobre 'x','y' o 'z' alrededor de un punto
    const c = Math.cos(ang); const s = Math.sin(ang); const a = this.m
    const r = eje === 'x' ? [1, 0, 0, 0, c, -s, 0, s, c] : eje === 'z' ? [c, -s, 0, s, c, 0, 0, 0, 1] : [c, 0, s, 0, 1, 0, -s, 0, c]
    this.m = this._por(a, r, [x, y, z]); f(this); this.m = a; return this
  }

  _por (a, r, t) {
    const o = []
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[i * 3] * r[j] + a[i * 3 + 1] * r[3 + j] + a[i * 3 + 2] * r[6 + j])
    for (let i = 0; i < 3; i++) o.push(a[i * 3] * t[0] + a[i * 3 + 1] * t[1] + a[i * 3 + 2] * t[2] + a[9 + i])
    return o
  }

  P (p) { const m = this.m; return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[9], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + m[10], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + m[11]] }
  N (p) { const m = this.m; return norma([m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]) }
  v (p, n, uv, c) { // vértice suelto (coordenadas locales); devuelve su índice
    const q = this.P(p); const w = this.N(n); this.pos.push(...q); this.nor.push(...w); this.uv.push(uv[0], uv[1]); const k = c || this.c; this.col.push(k[0], k[1], k[2]); this.capa.push(this.k); return this.nv - 1
  }

  static uvDe (p, n) { // proyección plana en metros, continua entre caras vecinas
    if (Math.abs(n[1]) > 0.75) return [p[0], -p[2]]
    const l = Math.hypot(n[0], n[2]) || 1; return [(n[2] * p[0] - n[0] * p[2]) / l, p[1]]
  }

  // --- caras (antihorario vistas desde fuera) ---
  tri (a, b, c, o = {}) { const n = o.n || norma(cruz(res(b, a), res(c, a))); const i = [a, b, c].map((p, j) => this.v(p, o.ns ? o.ns[j] : n, o.uv ? o.uv[j] : Malla.uvDe(p, n))); this.ind.push(...i) }
  cuad (a, b, c, d, o = {}) { // o.uv: 4 pares; o.n: normal; o.ns: 4 normales (suavizado); o.cs: 4 colores
    let n = o.n || cruz(res(c, a), res(d, b)); n = norma(n)
    const i = [a, b, c, d].map((p, j) => this.v(p, o.ns ? o.ns[j] : n, o.uv ? o.uv[j] : Malla.uvDe(p, n), o.cs && o.cs[j]))
    this.ind.push(i[0], i[1], i[2], i[0], i[2], i[3])
  }

  caja (x0, y0, z0, x1, y1, z1, sin = '') { // sin: caras que se quitan, i izquierda, d derecha, a arriba, b abajo, f frente (+z), t trasera (−z)
    const q = (l, ...p) => { if (!sin.includes(l)) this.cuad(...p) }
    q('f', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); q('t', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0])
    q('d', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); q('i', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0])
    q('a', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); q('b', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1])
    return this
  }

  poligono (pts, y, abajo = false) { // tapa horizontal; pts [[x,z]...] en cualquier orden de giro
    const t = orejas(pts); const n = [0, abajo ? -1 : 1, 0]; const i = pts.map(p => this.v([p[0], y, p[1]], n, [p[0], -p[1]])); 
    for (let j = 0; j < t.length; j += 3) { const [a, b, c] = [pts[t[j]], pts[t[j + 1]], pts[t[j + 2]]]; const sube = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0; const k = sube !== abajo ? 1 : 2; this.ind.push(i[t[j]], i[t[j + k]], i[t[j + 3 - k]]) }
  }

  prisma (pts, y0, y1, { tapa = true, suelo = false } = {}) { // extrusión vertical de una planta [[x,z]...]
    const p = areaCon(pts) > 0 ? pts : [...pts].reverse()
    for (let i = 0; i < p.length; i++) { const a = p[i]; const b = p[(i + 1) % p.length]; this.cuad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]]) }
    if (tapa) this.poligono(p, y1); if (suelo) this.poligono(p, y0, true); return this
  }

  perfil (pts, z0, z1, { tapas = true } = {}) { // extrusión en z de un dibujo de frente [[x,y]...] (remates, frontones, cornisas de canto)
    let p = pts; if (areaCon(p) < 0) p = [...p].reverse()
    for (let i = 0; i < p.length; i++) { const a = p[i]; const b = p[(i + 1) % p.length]; this.cuad([a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1]) }
    if (tapas) { const t = orejas(p); for (const [z, n, s] of [[z1, 1, 0], [z0, -1, 1]]) { const i = p.map(q => this.v([q[0], q[1], z], [0, 0, n], [q[0] * n, q[1]])); for (let j = 0; j < t.length; j += 3) this.ind.push(i[t[j]], i[t[j + 1 + s]], i[t[j + 2 - s]]) } }
    return this
  }

  moldura (pts, camino, { cerrado = false } = {}) { // barre un perfil [[saliente,y]...] (de abajo arriba) por un camino [[x,z]...]; fuera = derecha del avance; en una fachada, de −x a +x
    const n = camino.length; const d = (i) => { const a = camino[(i + n) % n]; const b = camino[(i + 1 + n) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
    const q = camino.map((p, i) => { const a = cerrado || i > 0 ? d(i - 1) : d(i); const b = cerrado || i < n - 1 ? d(i) : d(i - 1); const s = [a[0] + b[0], a[1] + b[1]]; const k = 2 / Math.max(0.3, s[0] * s[0] + s[1] * s[1]); return [p, [s[0] * k, s[1] * k]] })
    for (let i = 0; i < (cerrado ? n : n - 1); i++) {
      const [a, na] = q[i]; const [b, nb] = q[(i + 1) % n]
      for (let j = 0; j < pts.length - 1; j++) { const [s0, y0] = pts[j]; const [s1, y1] = pts[j + 1]; const A = (p, m, s, y) => [p[0] + m[0] * s, y, p[1] + m[1] * s]; this.cuad(A(a, na, s0, y0), A(b, nb, s0, y0), A(b, nb, s1, y1), A(a, na, s1, y1)) }
    }
    return this
  }

  cilindro (x, y0, z, r0, y1, r1 = r0, n = 10, { tapa = true, suelo = false } = {}) {
    if (this.lod) n = Math.max(4, n >> 1)
    const s = Math.atan2(r0 - r1, y1 - y0)
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; const b = (i + 1) / n * Math.PI * 2; const A = (t, r, y) => [x + Math.sin(t) * r, y, z + Math.cos(t) * r]; const N = t => [Math.sin(t) * Math.cos(s), Math.sin(s), Math.cos(t) * Math.cos(s)]; const L = r0 * Math.PI * 2; this.cuad(A(a, r0, y0), A(b, r0, y0), A(b, r1, y1), A(a, r1, y1), { ns: [N(a), N(b), N(b), N(a)], uv: [[i / n * L, y0], [(i + 1) / n * L, y0], [(i + 1) / n * L, y1], [i / n * L, y1]] }) }
    const p = r => Array.from({ length: n }, (_, i) => [x + Math.sin(i / n * Math.PI * 2) * r, z + Math.cos(i / n * Math.PI * 2) * r])
    if (tapa && r1 > 0.001) this.poligono(p(r1), y1); if (suelo) this.poligono(p(r0), y0, true); return this
  }

  torno (pts, n = 12, { arco = Math.PI * 2, desde = 0 } = {}) { // revoluciona [[r,y]...] de abajo arriba alrededor de y
    if (this.lod) n = Math.max(5, n >> 1)
    const N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)]; const b = pts[Math.min(pts.length - 1, i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] })
    for (let i = 0; i < n; i++) { const a = desde + i / n * arco; const b = desde + (i + 1) / n * arco; for (let j = 0; j < pts.length - 1; j++) { const [r0, y0] = pts[j]; const [r1, y1] = pts[j + 1]; const A = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; const M = (t, k) => [Math.sin(t) * N[k][0], N[k][1], Math.cos(t) * N[k][0]]; const L = Math.max(r0, r1) * arco; this.cuad(A(a, r0, y0), A(b, r0, y0), A(b, r1, y1), A(a, r1, y1), { n: [Math.sin((a + b) / 2), 0.001, Math.cos((a + b) / 2)], ns: [M(a, j), M(b, j), M(b, j + 1), M(a, j + 1)], uv: [[i / n * L, y0], [(i + 1) / n * L, y0], [(i + 1) / n * L, y1], [i / n * L, y1]] }) } }
    return this
  }

  tubo (pts, r, n = 6, { tapas = false } = {}) { // barra redonda por una lista de puntos [x,y,z]; r número o función(i)
    if (this.lod) { if (r < 0.03) return this; n = 4 }
    const R = typeof r === 'function' ? r : () => r; let u = null; const an = []
    pts.forEach((p, i) => { const t = norma(res(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])); if (!u) u = norma(cruz(Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t)); const w = norma(cruz(t, u)); u = norma(cruz(w, t)); an.push([p, u, w, R(i)]) })
    let L = 0
    for (let i = 0; i < an.length - 1; i++) { const A = an[i]; const B = an[i + 1]; const l = Math.hypot(...res(B[0], A[0])); for (let j = 0; j < n; j++) { const f = (E, k) => { const a = k / n * Math.PI * 2; const c = Math.cos(a); const s = Math.sin(a); const d = [0, 1, 2].map(q => E[1][q] * c + E[2][q] * s); return [E[0].map((v, q) => v + d[q] * E[3]), d] }; const a = f(A, j); const b = f(A, j + 1); const c = f(B, j + 1); const d = f(B, j); this.cuad(a[0], b[0], c[0], d[0], { ns: [a[1], b[1], c[1], d[1]], uv: [[j / n * R(i) * 6.3, L], [(j + 1) / n * R(i) * 6.3, L], [(j + 1) / n * R(i) * 6.3, L + l], [j / n * R(i) * 6.3, L + l]] }) } L += l }
    return this
  }

  esfera (x, y, z, r, n = 10, [sx, sy, sz] = [1, 1, 1]) { const h = Math.max(4, n >> 1); const p = []; for (let i = 0; i <= h; i++) p.push(i / h * Math.PI - Math.PI / 2); for (let i = 0; i < n; i++) for (let j = 0; j < h; j++) { const f = (a, b) => [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; const N = [f(i / n * 6.2832, p[j]), f((i + 1) / n * 6.2832, p[j]), f((i + 1) / n * 6.2832, p[j + 1]), f(i / n * 6.2832, p[j + 1])]; this.cuad(...N.map(q => [x + q[0] * r * sx, y + q[1] * r * sy, z + q[2] * r * sz]), { n: f((i + 0.5) / n * 6.2832, (p[j] + p[j + 1]) / 2), ns: N, uv: N.map(q => [q[0] * r * 2, q[1] * r * 2]) }) } return this }

  // Muro plano en z=0 mirando a +z, de x0 a x1 y de y0 a y1, con huecos de verdad.
  // huecos: {x,y,w,h,arco} con (x,y) = esquina inferior izquierda; arco: undefined | 'medio' | 'rebajado' | 'herradura' | 'apuntado' (h incluye el arco)
  // prof: fondo de las jambas. jamba: [capa,color] opcional. borde(M,h): pinta algo por hueco (se llama con origen en su esquina inferior izquierda).
  muro (x0, y0, x1, y1, huecos = [], { prof = 0.22, paso = 4, jamba } = {}) {
    const e = 1e-4; const H = huecos.filter(h => h.x < x1 && h.x + h.w > x0)
    if (this.lod) { this.cuad([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]); return this }
    const corta = (a, b, l) => { const s = [...new Set([a, b, ...l.filter(v => v > a + e && v < b - e)].map(v => +v.toFixed(4)))].sort((p, q) => p - q); const o = [s[0]]; for (let i = 1; i < s.length; i++) { const n = Math.ceil((s[i] - s[i - 1]) / paso); for (let j = 1; j <= n; j++) o.push(s[i - 1] + (s[i] - s[i - 1]) * j / n) } return o }
    const X = corta(x0, x1, H.flatMap(h => [h.x, h.x + h.w])); const Y = corta(y0, y1, H.flatMap(h => [h.y, h.y + h.h]))
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) { const cx = (X[i] + X[i + 1]) / 2; const cy = (Y[j] + Y[j + 1]) / 2; if (H.some(h => cx > h.x && cx < h.x + h.w && cy > h.y && cy < h.y + h.h)) continue; this.cuad([X[i], Y[j], 0], [X[i + 1], Y[j], 0], [X[i + 1], Y[j + 1], 0], [X[i], Y[j + 1], 0]) }
    for (const h of H) {
      const c = contornoHueco(h); const g = [this.k, this.c]
      if (h.arco) { // enjutas: lo que queda entre la curva y el rectángulo que la envuelve, en dos mitades
        const cx = h.x + h.w / 2; const top = h.y + h.h; const cur = c.slice(2); let k = 0; cur.forEach((p, i) => { if (p[1] > cur[k][1]) k = i }); const V = p => [p[0], p[1], 0]
        const medio = (l, X) => { const q = [[X, h.y], [X, top], [cx, top], ...l].filter((p, i, t) => Math.hypot(p[0] - t[(i + 1) % t.length][0], p[1] - t[(i + 1) % t.length][1]) > e); const t = orejas(q); for (let i = 0; i < t.length; i += 3) this.tri(V(q[t[i]]), V(q[t[i + 1]]), V(q[t[i + 2]]), { n: [0, 0, 1] }) }
        medio([...cur.slice(0, k + 1).reverse(), c[1]], h.x + h.w); medio([...cur.slice(k), c[0]], h.x)
      }
      if (jamba) this.mat(...jamba)
      for (let i = 0; i < c.length; i++) { const a = c[i]; const b = c[(i + 1) % c.length]; this.cuad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], -prof], [a[0], a[1], -prof]) } // jambas, dintel y vierteaguas
      ;[this.k, this.c] = g
    }
    return this
  }

  rotulo (texto, x, y, w, h, z = 0.02, estilo = {}) { // letrero plano centrado en (x,y). estilo: {fondo:'#…'|null, tinta:'#…', letra:'palo'|'cursiva'|'fina'|'romana', grosor}
    if (this.lod && w < 2) return this
    const k = this.k; const c = this.c; this.mat('rotulo', '#ffffff'); this.rotulos.push({ texto, w, h, estilo, v0: this.nv })
    this.cuad([x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z], { uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }); this.k = k; this.c = c; return this
  }

  une (o, m) { // añade otra malla (m: función que coloca, p.ej. (M,f)=>M.en(x,y,z,g,f))
    const b = this.nv; const pega = () => { for (let i = 0; i < o.nv; i++) { this.pos.push(...this.P(o.pos.slice(i * 3, i * 3 + 3))); this.nor.push(...this.N(o.nor.slice(i * 3, i * 3 + 3))) } for (const v of o.uv) this.uv.push(v); for (const v of o.col) this.col.push(v); for (const v of o.capa) this.capa.push(v); for (const v of o.ind) this.ind.push(v + b); for (const r of o.rotulos) this.rotulos.push({ ...r, v0: r.v0 + b }) }
    m ? m(this, pega) : pega(); return this
  }
}

export const areaCon = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i]; const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1] } return s / 2 }
export function contornoHueco (h) { // antihorario visto de frente: abajo-izq, abajo-der, y sube por la derecha
  const { x, y, w, h: a } = h; const p = [[x, y], [x + w, y]]; const n = h.pasos || 12
  if (!h.arco) return [...p, [x + w, y + a], [x, y + a]]
  const cx = x + w / 2; const r = w / 2
  if (h.arco === 'medio') { const c = y + a - r; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI; p.push([cx + Math.cos(t) * r, c + Math.sin(t) * r]) } }
  if (h.arco === 'rebajado') { const f = h.flecha || w * 0.18; const R = (r * r + f * f) / (2 * f); const c = y + a - R; const b = Math.asin(r / R); for (let i = 0; i <= n; i++) { const t = b - i / n * 2 * b; p.push([cx + Math.sin(t) * R, c + Math.cos(t) * R]) } }
  if (h.arco === 'apuntado') { const R = w; const c = y + a - R * Math.sin(Math.PI / 3); for (let i = 0; i <= n / 2; i++) { const t = i / (n / 2) * Math.PI / 3; p.push([x + Math.cos(t) * R, c + Math.sin(t) * R]) } for (let i = 1; i <= n / 2; i++) { const t = Math.PI * 2 / 3 + i / (n / 2) * Math.PI / 3; p.push([x + w + Math.cos(t) * R, c + Math.sin(t) * R]) } }
  if (h.arco === 'herradura') { const q = 0.42; const R = r; const v = r * Math.cos(q); p[0][0] = cx - v; p[1][0] = cx + v; const c = y + a - R; for (let i = 0; i <= n; i++) { const t = -q + i / n * (Math.PI + 2 * q); p.push([cx + Math.cos(t) * R, c + Math.sin(t) * R]) } }
  return p
}
export function orejas (pts) { // triangula un polígono simple; devuelve ternas en sentido antihorario en su plano
  const n = pts.length; let v = [...Array(n).keys()]; if (areaCon(pts) < 0) v.reverse(); const t = []; const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let g = 0
  while (v.length > 3 && g++ < 5000) { let ok = false; for (let i = 0; i < v.length; i++) { const a = v[(i + v.length - 1) % v.length]; const b = v[i]; const c = v[(i + 1) % v.length]; const A = pts[a]; const B = pts[b]; const C = pts[c]; if (cr(A, B, C) <= 1e-9) continue; if (v.some(k => k !== a && k !== b && k !== c && cr(A, B, pts[k]) > -1e-9 && cr(B, C, pts[k]) > -1e-9 && cr(C, A, pts[k]) > -1e-9)) continue; t.push(a, b, c); v = v.filter((_, k) => k !== i); ok = true; break } if (!ok) { v.splice(0, 1) } }
  if (v.length === 3) t.push(...v); return t
}
