// Cascos de madera por código: se dan la manga, el arrufo y los perfiles de proa y popa, y salen tablas, cintón, regala, cubierta, cuadernas y roda.
// Origen en la flotación, proa a +z. El fondo va con la obra viva pintada. `pintura` = franja que toma el color de cada copia.
import fs from 'node:fs'; import crypto from 'node:crypto'
export const huellaModelo = () => crypto.createHash('sha1').update(fs.readFileSync('gen/flota/_casco.mjs')).digest('hex').slice(0, 12) // la caché mira también este fichero
export const sua = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const por = P => x => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const [a, b] = [P[i - 1], P[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) } return P[P.length - 1][1] }
const res = (a, b) => a.map((v, i) => v - b[i]); const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const uni = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
const hexa = c => Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
const ruido = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }

export class Casco {
  constructor (o) { Object.assign(this, { medio: 0.45, fina: 2.2, llena: 3, gruesa: 2.6, redonda: 0.62 }, o) } // manga (mitad), arrufo(t), quilla (y), proa(y)->z, popa(y)->z
  b (t) { const m = this.medio; return this.manga * (t > m ? Math.max(0, 1 - ((t - m) / (1 - m)) ** this.fina) ** 0.9 : Math.max(0, 1 - ((m - t) / m) ** this.llena) ** this.redonda) }
  s (t) { return this.arrufo(t) }
  z (t, y) { const a = this.popa(y); return a + (this.proa(y) - a) * t }
  en (z, y) { const a = this.popa(y); return Math.max(0, Math.min(1, (z - a) / (this.proa(y) - a))) } // t que corresponde a una z
  x (t, y) { const s = this.s(t); const u = Math.max(0, Math.min(1.05, (y - this.quilla) / (s - this.quilla))); const n = this.gruesa; const ll = (1 - Math.max(0, 1 - u) ** n) ** (1 / n); const w = Math.max(sua(0.55, 1, t), sua(0.3, 0, t) * 0.75); return this.b(t) * (ll * (1 - w) + u ** 1.15 * w) }
  P (t, y, l, d = 0) { return [l * Math.max(0, this.x(t, y) - d), y, this.z(t, y)] } // l: lado ±1; d: hacia dentro
  N (t, y, l) { const e = 0.012; const a = this.P(Math.max(0, t - e), y, 1); const b = this.P(Math.min(1, t + e), y, 1); const c = this.P(t, y - 0.03, 1); const d = this.P(t, y + 0.03, 1); const n = uni(cruz(res(d, c), res(b, a))); return [n[0] * l, n[1], n[2]] }
  H (t, y, l) { const n = this.N(t, y, l); return uni([n[0], 0, n[2]]) }
  T (n, t0 = 0, t1 = 1) { return Array.from({ length: n + 1 }, (_, i) => { const q = t0 + (t1 - t0) * i / n; return q * 0.55 + 0.45 * (0.5 - 0.5 * Math.cos(q * Math.PI)) }) } // más juntos en los extremos

  banda (M, y0, y1, capa, color, { nt = 26, filas = 2, sucio = 0.12, d = 0, dentro = false, t0 = 0, t1 = 1, u0 = 0 } = {}) { // una franja del costado, de y0(t) a y1(t)
    const T = this.T(nt, t0, t1); const f = v => typeof v === 'function' ? v : () => v; const a = f(y0); const b = f(y1); const c = hexa(color); M.mat(capa, c)
    const tono = (t, y) => { const h = Math.max(0, 1 - Math.abs(y - 0.05) / 0.35); const k = 1 - sucio * (0.9 * h + 0.7 * ruido(Math.round(t * 200), Math.round(y * 9)) + 0.5 * ruido(Math.round(t * 60), 3)); return [c[0] * k, c[1] * k * (1 - 0.02 * h), c[2] * k * (1 - 0.06 * h * sucio * 8)] }
    for (const l of [1, -1]) for (let i = 0; i < nt; i++) for (let j = 0; j < filas; j++) {
      const pl = capa === 'cal_vieja' ? 0.95 + 0.07 * ruido(j, l + 5) : 1; const q = [[T[i + 1], j], [T[i], j], [T[i], j + 1], [T[i + 1], j + 1]].map(([t, k]) => [t, a(t) + (b(t) - a(t)) * k / filas, capa === 'cal_vieja' && k === j ? pl * 0.8 : pl]); const o = (l > 0) !== dentro ? q : [q[1], q[0], q[3], q[2]]; const s = dentro ? -1 : 1
      M.cuad(...o.map(([t, y]) => this.P(t, y, l, d)), { ns: o.map(([t, y]) => this.N(t, y, l).map(v => v * s)), cs: capa === 'pintura' ? undefined : o.map(([t, y, k]) => tono(t, y).map(v => v * k)), uv: o.map(([t, y]) => capa === 'cal_vieja' ? [this.z(t, y) * 0.8, (y - a(t)) * 1.3 + j * 0.31] : [(y - a(t) + u0) * 2.1, this.z(t, y) * 1.1]) })
    } return this
  }

  liston (M, y, alto, sale, capa, color, { nt = 26, t0 = 0, t1 = 1, mete = 0.0, abajo = true } = {}) { // cintón o regala: listón pegado al costado
    const T = this.T(nt, t0, t1); M.mat(capa, color); const V = (t, l, q, h) => { const Y = y(t); const p = this.P(t, Y, l); const n = this.H(t, Y, l); return [p[0] + n[0] * q, Y + h, p[2] + n[2] * q] }
    const F = [[[sale, 0], [sale, alto], 0], [[sale, alto], [-mete, alto], 1]]; if (abajo) F.push([[-0.004, 0], [sale, 0], 2]); if (mete) F.push([[-mete, alto], [-mete, 0], 3])
    for (const l of [1, -1]) for (let i = 0; i < nt; i++) for (const [a, b, k] of F) { const q = [V(T[i + 1], l, ...a), V(T[i], l, ...a), V(T[i], l, ...b), V(T[i + 1], l, ...b)]; const n = t => { const h = this.H(t, y(t), l); return k === 0 ? h : k === 3 ? h.map(v => -v) : [0, k === 1 ? 1 : -1, 0] }; const N = [n(T[i + 1]), n(T[i]), n(T[i]), n(T[i + 1])]; const U = [[0, q[0][2]], [0, q[1][2]], [0.1, q[2][2]], [0.1, q[3][2]]]; const r = v => [v[1], v[0], v[3], v[2]]; l > 0 ? M.cuad(...q, { ns: N, uv: U }) : M.cuad(...r(q), { ns: r(N), uv: r(U) }) }
    return this
  }

  piso (M, y, capa, color, { nt = 22, t0 = 0, t1 = 1, d = 0.05, ancho = 2.1 } = {}) { // cubierta o paneles: tablas a lo largo
    const T = this.T(nt, t0, t1); const f = typeof y === 'function' ? y : () => y; M.mat(capa, color); for (let i = 0; i < nt; i++) { const [a, b] = [T[i], T[i + 1]]; const p = [this.P(a, f(a), -1, d), this.P(a, f(a), 1, d), this.P(b, f(b), 1, d), this.P(b, f(b), -1, d)]; if (p[1][0] + p[2][0] < 1e-3) continue; const c = [[0, p[0][1] + 0.015 * this.combado, p[0][2]], [0, p[2][1] + 0.015 * this.combado, p[2][2]]]; for (const q of [[p[3], c[1], c[0], p[0]], [c[1], p[2], p[1], c[0]]]) M.cuad(...q, { n: [0, 1, 0], uv: q.map(v => [v[0] * ancho, -v[2] * 1.1]) }) } return this
  }

  cuaderna (M, z, y0, color, { g = 0.035, h = 0.045, d = 0.03, n = 5, arriba = 0.02 } = {}) { // costilla vista por dentro
    M.mat('madera', color); const t = this.en(z, this.s(0.5)); const y1 = this.s(t) - arriba; for (const l of [1, -1]) for (let i = 0; i < n; i++) { const a = y0 + (y1 - y0) * i / n; const b = y0 + (y1 - y0) * (i + 1) / n; const p = (y, e, q) => { const v = this.P(t, y, l, e); return [v[0], v[1], z + q] }; const nn = this.N(t, (a + b) / 2, l).map(v => -v)
      const C = [[p(a, d + h, -g), p(a, d + h, g), p(b, d + h, g), p(b, d + h, -g), nn], [p(a, d + h, g), p(a, d, g), p(b, d, g), p(b, d + h, g), [0, 0, 1]], [p(a, d, -g), p(a, d + h, -g), p(b, d + h, -g), p(b, d, -g), [0, 0, -1]]]; for (const [A, B, D, E, N] of C) l < 0 ? M.cuad(A, B, D, E, { n: N, uv: [[0, a], [0.08, a], [0.08, b], [0, b]] }) : M.cuad(B, A, E, D, { n: N, uv: [[0, a], [0.08, a], [0.08, b], [0, b]] }) } return this
  }

  roda (M, color, { cual = 'proa', ancho = 0.05, sale = 0.09, y0 = this.quilla, y1, n = 8, mete = 0.1 } = {}) { // pieza que cierra la proa (o el codaste, en la popa)
    const s = cual === 'proa' ? 1 : -1; const f = this[cual]; const t = cual === 'proa' ? 1 : 0; const Y1 = y1 ?? this.s(t) + 0.12; M.mat('madera', color); const z = y => f(Math.min(y, this.s(t))) + (y > this.s(t) ? (y - this.s(t)) * 0.12 * s : 0)
    for (let i = 0; i < n; i++) { const a = y0 + (Y1 - y0) * i / n; const b = y0 + (Y1 - y0) * (i + 1) / n; const [za, zb] = [z(a) + sale * s, z(b) + sale * s]; const [ia, ib] = [z(a) - mete * s, z(b) - mete * s]; const w = ancho; const u = { uv: [[0.05, a], [0.12, a], [0.12, b], [0.05, b]] }
      if (s > 0) { M.cuad([-w * 0.7, a, za], [w * 0.7, a, za], [w * 0.7, b, zb], [-w * 0.7, b, zb], u); M.cuad([w * 0.7, a, za], [w, a, ia], [w, b, ib], [w * 0.7, b, zb], u); M.cuad([-w, a, ia], [-w * 0.7, a, za], [-w * 0.7, b, zb], [-w, b, ib], u) } else { M.cuad([w * 0.7, a, za], [-w * 0.7, a, za], [-w * 0.7, b, zb], [w * 0.7, b, zb], u); M.cuad([w, a, ia], [w * 0.7, a, za], [w * 0.7, b, zb], [w, b, ib], u); M.cuad([-w * 0.7, a, za], [-w, a, ia], [-w, b, ib], [-w * 0.7, b, zb], u) } }
    const [a, b] = [z(Y1) + sale * s, z(Y1) - mete * s]; M.cuad([-ancho, Y1, Math.max(a, b)], [ancho, Y1, Math.max(a, b)], [ancho, Y1, Math.min(a, b)], [-ancho, Y1, Math.min(a, b)]); M.cuad([ancho, this.s(t) - 0.4, b], [-ancho, this.s(t) - 0.4, b], [-ancho, Y1, b], [ancho, Y1, b], { n: [0, 0, -s] }); if (s < 0) M.cuad([-ancho, this.s(t) - 0.4, b], [ancho, this.s(t) - 0.4, b], [ancho, Y1, b], [-ancho, Y1, b], { n: [0, 0, 1] }); return this
  }

  rotulo (M, texto, z, baja, h, estilo) { // nombre pintado en las dos amuras, `baja` metros por debajo de la regala; palabra a palabra para que siga la curva del casco
    if (M.lod) return this; let w; const P = texto.split(' '); const n = P.map(p => p.length + 0.9); const N = n.reduce((a, b) => a + b, 0); let a = 0; w = N * h * 0.35; const f = '#' + hexa(estilo.fondo).map(v => Math.round(v * 0.9 * 255).toString(16).padStart(2, '0')).join('')
    P.forEach((p, i) => { const c = (a + n[i] / 2) / N - 0.5; a += n[i]; const an = w * n[i] / N; for (const l of [1, -1]) { const u = z - l * c * w; this.placa(M, p, u, baja, an, h, { ...estilo, fondo: f }, l) } }); return this
  }

  placa (M, texto, z, baja, w, h, estilo, l) { // el cuadro de letras se apoya en el casco por las cuatro esquinas
    const g = 0.011; const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const Z = z - l * i * w / 2; const Y = this.s(this.en(Z, this.s(0.8))) - baja + j * h / 2; const t = this.en(Z, Y); const p = this.P(t, Y, l); const n = this.N(t, Y, l); return [p.map((v, k) => v + n[k] * g), n] })
    const k = M.k; const c = M.c; M.mat('rotulo', '#ffffff'); M.rotulos.push({ texto, w, h, estilo, v0: M.nv }); M.cuad(...q.map(v => v[0]), { ns: q.map(v => v[1]), uv: [[0, 0], [1, 0], [1, 1], [0, 1]] }); M.k = k; M.c = c
  }
}

// --- lo que lleva una barca ---
export const cabo = (M, x, y, z, { r = 0.16, n = 3, c = '#b8a684', g = 0.014 } = {}) => { if (M.lod) return; const k = 11; M.mat('tela', c).tubo(Array.from({ length: k * n + 1 }, (_, i) => { const a = i / k * 6.2832; const q = r * (0.72 + 0.28 * ((i * 0.37) % 1) + 0.02 * Math.floor(i / k)); return [x + Math.sin(a) * q, y + g + g * 1.5 * i / k, z + Math.cos(a) * q] }), g, 4) } // cabo adujado
export const palo = (M, a, b, r0, r1, c = '#8a6a45', n = 7) => { M.mat('madera', c).tubo([a, b], M.lod ? i => i ? r1 * 1.3 : r0 * 1.3 : i => i ? r1 : r0, n) }
export const jarcia = (M, a, b, { c = '#4a4238', r = 0.009, comba = 0 } = {}) => { if (M.lod) return; const n = comba ? 6 : 1; M.mat('tela', c).tubo(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - comba * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t] }), r, 3) }
export function remo (M, p, giro, largo = 2.6, inc = 0.02) { if (M.lod) return; M.en(...p, giro, () => M.gira('x', inc, () => { M.mat('madera', '#b39468').tubo([[0, 0, -largo / 2], [0, 0, largo / 2 - 0.62], [0, 0, largo / 2 - 0.5]], i => [0.02, 0.024, 0.02][i], 6); const w = [0.02, 0.062, 0.07, 0.06]; const z = [0.55, 0.38, 0.15, 0].map(v => largo / 2 - v); for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const q = [[-w[i], 0.009 * s, z[i]], [w[i], 0.009 * s, z[i]], [w[i + 1], 0.009 * s, z[i + 1]], [-w[i + 1], 0.009 * s, z[i + 1]]]; s > 0 ? M.cuad(q[3], q[2], q[1], q[0]) : M.cuad(...q) } })) }
export function red (M, x, y, z, rx, rz, h, azar, { c = [0.18, 0.165, 0.15], n = 22, an = 6, corchos = 10 } = {}) { // red amontonada, teñida con corteza de pino
  if (M.lod) { n = 6; an = 2 } const f1 = azar() * 6; const f2 = azar() * 6; const R = t => 1 + 0.13 * Math.sin(t * 3 + f1) + 0.07 * Math.sin(t * 7 + f2)
  const P = (k, r) => { const t = k / n * 6.2832; const q = r / an; const a = r === an ? 0 : h * Math.max(0, 1 - q * q) ** 0.7 * (1 + 0.2 * Math.sin(t * 5 + q * 8 + f1) + 0.15 * Math.cos(t * 2 - q * 13)); return [x + Math.sin(t) * rx * q * R(t), y + Math.max(0.004, a), z + Math.cos(t) * rz * q * R(t)] }
  M.mat('tela', c); const N = (k, r) => r ? uni(cruz(res(P(k, Math.min(an, r + 0.5)), P(k, r - 0.5)), res(P(k + 0.5, r), P(k - 0.5, r)))) : [0, 1, 0]; const C = (k, r) => { const v = 0.72 + 0.4 * (0.5 + 0.5 * Math.sin((k % n) * 2.4 + r * 1.9)) + 0.12 * Math.sin((k % n) * 5 - r); return c.map(q => q * v) }
  for (let k = 0; k < n; k++) for (let r = 0; r < an; r++) { const I = r ? [[k, r], [k, r + 1], [k + 1, r + 1], [k + 1, r]] : [[k, 1], [k + 1, 1], [k + 1, 0], [k, 0]]; M.cuad(...I.map(v => P(...v)), { ns: I.map(v => N(...v)), cs: I.map(v => C(...v)) }) }
  if (M.lod) return; for (let i = 0; i < corchos; i++) { const k = (1.5 + i * 1.7) % n; const p = P(k, an * (0.3 + 0.35 * (0.5 + 0.5 * Math.sin(i * 1.3)))); M.en(p[0], p[1] + 0.02, p[2], i * 0.8, () => M.gira('x', 1.57, () => M.mat('madera', '#94805f').cilindro(0, -0.025, 0, 0.032, 0.025, 0.032, 6, { suelo: true }))) }
}
export function colgada (M, arriba, x, y, z, rx, rz, azar, { c = [0.115, 0.108, 0.105], n = 24, an = 5 } = {}) { // red izada a secar (fotos 72 y 147): un cono de pliegues que cae del aparejo
  if (M.lod) { n = 6; an = 2 } const f = azar() * 6; const P = (k, r) => { const t = k / n * 6.2832; const q = r / an; const w = 0.035 + (q ** 1.35) * 0.965; const pl = 1 + (0.2 * Math.sin(t * 6 + f) + 0.12 * Math.sin(t * 11 + f * 2)) * (0.3 + 0.7 * q); return [arriba[0] + (x - arriba[0]) * q + Math.sin(t) * rx * w * pl, arriba[1] + (y - arriba[1]) * q, arriba[2] + (z - arriba[2]) * q + Math.cos(t) * rz * w * pl] }
  M.mat('tela', c); const N = (k, r) => uni(cruz(res(P(k, Math.max(0, r - 0.5)), P(k, Math.min(an, r + 0.5))), res(P(k - 0.5, r), P(k + 0.5, r)))); const C = (k, r) => { const t = k / n * 6.2832; const v = 0.8 + 0.45 * Math.sin(t * 6 + f) + 0.2 * Math.sin(t * 11 + f * 2) + 0.1 * r / an; return c.map(q => q * Math.max(0.3, v)) }
  for (let k = 0; k < n; k++) for (let r = 0; r < an; r++) { const I = [[k, r + 1], [k + 1, r + 1], [k + 1, r], [k, r]]; M.cuad(...I.map(v => P(...v)), { ns: I.map(v => N(...v)), cs: I.map(v => C(...v)) }) }
}
export function neumatico (M, x, y, z, giro, r = 0.27) { if (M.lod) return; M.en(x, y, z, giro, () => M.gira('x', Math.PI / 2, () => M.mat('goma', '#26241f').torno([[r - 0.1, -0.05], [r - 0.03, -0.075], [r, -0.04], [r, 0.04], [r - 0.03, 0.075], [r - 0.1, 0.05], [r - 0.1, -0.05]], 14))) } // defensa de rueda vieja: ya se ven en la foto 147
export function farol (M, x, y, z, giro = 0, inc = 0.5) { if (M.lod) return; M.en(x, y, z, giro, () => M.gira('x', inc, () => { M.mat('metal', '#a9aca2').torno([[0.15, -0.1], [0.11, -0.02], [0.05, 0.05], [0.032, 0.12], [0, 0.125]], 10); M.mat('liso', '#d9d6c6').torno([[0.0, 0.035], [0.05, 0.03], [0.105, -0.025], [0.147, -0.1]].map(([r, h]) => [r, h]), 10); M.mat('vidrio', '#cfcdb8').esfera(0, -0.02, 0, 0.042, 8) })) } // reflector de pesca a la luz
export function caseta (M, { x = 0, y, z, w, l, h, color = '#efeee6', techo = '#5d6b66', ventF = 3, ventL = 2, zocalo, puerta = '#7a5636', marco = '#6d4c30', vuelo = 0.09, comba = 0.09 }) { // caseta del timón: tablas verticales, ventanas con marco y techo combado de lona pintada
  const L = M.lod; const lado = (cx, cz, g, a, nv, conPuerta) => M.en(cx, y, cz, g, () => {
    const H = []; const vh = 0.42; const vy = h - 0.62; if (!L) { const x0 = -a / 2 + 0.1; const pw = conPuerta ? 0.62 : 0; const an = a - 0.2 - pw - (pw ? 0.08 : 0); const vw = Math.min(0.46, an / nv - 0.07); for (let i = 0; i < nv; i++) H.push({ x: x0 + pw + (pw ? 0.08 : 0) + (an / nv) * (i + 0.5) - vw / 2, y: vy, w: vw, h: vh }); if (pw) H.push({ x: x0, y: 0.06, w: pw, h: h - 0.24, p: 1 }) }
    const k0 = M.nv; M.mat('madera', color); if (L) M.cuad([-a / 2, 0, 0], [a / 2, 0, 0], [a / 2, h, 0], [-a / 2, h, 0]); else M.muro(-a / 2, 0, a / 2, h, H, { prof: 0.055 }); for (let i = k0; i < M.nv; i++) { M.uv[i * 2] *= 0.55; M.uv[i * 2 + 1] *= 0.3 }
    if (L) { M.mat('vidrio').cuad([-a * 0.38, vy, 0.02], [a * 0.38, vy, 0.02], [a * 0.38, vy + vh, 0.02], [-a * 0.38, vy + vh, 0.02]); return }
    for (const v of H) { const { x: X, y: Y, w: W, h: K } = v; if (v.p) { M.mat('madera', puerta).cuad([X, Y, -0.05], [X + W, Y, -0.05], [X + W, Y + K, -0.05], [X, Y + K, -0.05], { uv: [[0, 0], [W, 0], [W, K], [0, K]] }); M.mat('vidrio').cuad([X + 0.14, Y + K - 0.52, -0.03], [X + W - 0.14, Y + K - 0.52, -0.03], [X + W - 0.14, Y + K - 0.14, -0.03], [X + 0.14, Y + K - 0.14, -0.03]); M.mat('metal', '#8d7a4a').esfera(X + W - 0.08, Y + K * 0.46, -0.03, 0.022, 6) } else M.mat('vidrio').cuad([X, Y, -0.05], [X + W, Y, -0.05], [X + W, Y + K, -0.05], [X, Y + K, -0.05])
      const q = 0.035; M.mat('madera', marco); M.caja(X - q, Y - q, -0.01, X, Y + K + q, 0.018, 't'); M.caja(X + W, Y - q, -0.01, X + W + q, Y + K + q, 0.018, 't'); M.caja(X, Y + K, -0.01, X + W, Y + K + q, 0.018, 'tid'); if (!v.p) M.caja(X, Y - q, -0.01, X + W, Y, 0.03, 'tid') } })
  lado(x, z + l / 2, 0, w, ventF, false); lado(x, z - l / 2, Math.PI, w, 1, w > 1.35); lado(x + w / 2, z, Math.PI / 2, l, ventL, l > 1.5 && w <= 1.35); lado(x - w / 2, z, -Math.PI / 2, l, ventL, false)
  if (zocalo && !L) { M.mat('pintura', '#ffffff'); const g = 0.012; const a = w / 2 + g; const b = l / 2 + g; for (const [p, q] of [[[-a, b], [a, b]], [[a, b], [a, -b]], [[-a, -b], [-a, b]]]) M.cuad([x + p[0], y + h - 0.13, z + p[1]], [x + q[0], y + h - 0.13, z + q[1]], [x + q[0], y + h - 0.05, z + q[1]], [x + p[0], y + h - 0.05, z + p[1]]) }
  const n = L ? 2 : 6; const a = w / 2 + vuelo; const t = i => { const v = -a + 2 * a * i / n; return [v, h + comba * (1 - (v / a) ** 2)] }; const z0 = z - l / 2 - vuelo; const z1 = z + l / 2 + vuelo * 1.5; M.mat('tela', techo); for (let i = 0; i < n; i++) { const [p, q] = [t(i), t(i + 1)]; M.cuad([x + p[0], y + p[1] + 0.05, z1], [x + q[0], y + q[1] + 0.05, z1], [x + q[0], y + q[1] + 0.05, z0], [x + p[0], y + p[1] + 0.05, z0]); M.cuad([x + p[0], y + p[1], z1], [x + q[0], y + q[1], z1], [x + q[0], y + q[1] + 0.05, z1], [x + p[0], y + p[1] + 0.05, z1]); M.cuad([x + q[0], y + q[1], z0], [x + p[0], y + p[1], z0], [x + p[0], y + p[1] + 0.05, z0], [x + q[0], y + q[1] + 0.05, z0]); if (!L) M.cuad([x + p[0], y + p[1], z0], [x + q[0], y + q[1], z0], [x + q[0], y + q[1], z1], [x + p[0], y + p[1], z1]) }
  for (const s of [1, -1]) { const X = x + s * a; const A = [X, y + h, s > 0 ? z1 : z0]; const B = [X, y + h, s > 0 ? z0 : z1]; M.cuad(A, B, [X, y + h + 0.05, B[2]], [X, y + h + 0.05, A[2]]) }
}

export function cajaPescado (M, x, y, z, g, c = '#b59c72') { M.en(x, y, z, g, () => { M.mat('madera', c); for (const q of [-1, 1]) { M.caja(q * 0.31 - 0.01, 0, -0.2, q * 0.31 + 0.01, 0.15, 0.2, 'b'); M.caja(-0.3, 0.01, q * 0.2 - 0.008, 0.3, 0.14, q * 0.2 + 0.008, 'bid') } M.cuad([-0.3, 0.02, 0.2], [0.3, 0.02, 0.2], [0.3, 0.02, -0.2], [-0.3, 0.02, -0.2]) }) }
export function ancla (M, x, y, z, g, e = 1) { M.en(x, y, z, g, () => { const y0 = 0.07; M.mat('metal', '#3a3835').tubo([[0, y0, -0.55], [0, y0, 0.4]], 0.03, 5).tubo([[-0.36, y0 + 0.05, 0.12], [-0.2, y0, 0.36], [0, y0, 0.44], [0.2, y0, 0.36], [0.36, y0 + 0.05, 0.12]], 0.032, 5).tubo([[0, y0 - 0.02, -0.42], [0, y0 + 0.5, -0.42]], 0.022, 5) }, e) }
export function molinete (M, y, z, e = 1) { M.en(0, y, z, 0, () => { M.mat('metal', '#44504e').caja(-0.42, 0, -0.25, 0.42, 0.16, 0.25, 'b'); for (const x of [-0.3, 0.3]) M.caja(x - 0.03, 0.16, -0.18, x + 0.03, 0.62, 0.18, 'b'); M.gira('z', Math.PI / 2, () => { M.mat('metal', '#7a736a').cilindro(0, -0.27, 0, 0.12, 0.27, 0.12, 12); for (const q of [-0.62, 0.36]) M.torno([[0.05, q], [0.13, q + 0.02], [0.075, q + 0.13], [0.13, q + 0.24], [0.05, q + 0.26]], 12) }, [0, 0.5, 0]) }, e) }

// --- barca abierta de remos y vela, de 4 a 6 m, afilada por los dos lados (las de la foto 136) ---
export function barca (M, azar, { L = 5.2, manga = 0.88, blanco = '#ece9df', dentro = '#7fa3b5', fondo = '#7c3a2c', regala = '#2f5f8a', roda = '#ece9df', remos = true, conRed = true, piso = 0.13, bancada = '#c9bfa5', nombre } = {}) {
  const lo = M.lod; const e = L / 5.2; const C = new Casco({ manga, medio: 0.47, fina: 2.3, llena: 2.4, gruesa: 2.3, quilla: -0.22 * e, combado: 0, arrufo: t => (0.42 + (t > 0.45 ? 0.5 * ((t - 0.45) / 0.55) ** 2.1 : 0.3 * ((0.45 - t) / 0.45) ** 2)) * e, proa: y => e * por([[-0.22, 1.75], [-0.08, 2.12], [0.1, 2.32], [0.4, 2.48], [0.92, 2.6]])(y / e), popa: y => -e * por([[-0.22, 2.0], [-0.05, 2.25], [0.2, 2.42], [0.72, 2.6]])(y / e) })
  const nt = lo ? 7 : 24; const s = t => C.s(t)
  C.banda(M, C.quilla, 0.07, 'tabla_barca', fondo, { nt, filas: lo ? 1 : 3, sucio: 0.25 }); C.banda(M, 0.07, t => s(t) - 0.17 * e, 'cal_vieja', blanco, { nt, filas: lo ? 1 : 4 }); C.banda(M, t => s(t) - 0.17 * e, t => s(t) - 0.055 * e, 'pintura', '#ffffff', { nt, filas: 1 }); C.banda(M, t => s(t) - 0.055 * e, s, 'tabla_barca', regala, { nt, filas: 1 })
  C.banda(M, lo ? 0.1 : t => Math.min(s(t) - 0.1, piso - 0.03), s, 'tabla_barca', dentro, { nt, filas: lo ? 1 : 4, d: lo ? 0.02 : 0.042, dentro: true, sucio: 0.2 }); C.piso(M, piso, 'tabla_barca', '#8f8065', { nt: lo ? 5 : 16, d: 0.03 })
  if (lo) { M.mat('madera', bancada); for (const z of [-1.1, 0.1, 1.2]) { const x = C.x(C.en(z, 0.3), 0.3) * 0.82; M.caja(-x, 0.29, z - 0.13, x, 0.32, z + 0.13, 'tfidb') } return C }
  C.liston(M, s, 0.03, 0.035, 'tabla_barca', regala, { nt, mete: 0.05 }); C.liston(M, t => s(t) - 0.19 * e, 0.03, 0.022, 'madera', '#6b4d33', { nt, t0: 0.02, t1: 0.985 })
  C.roda(M, roda, { ancho: 0.042, sale: 0.05, y1: s(1) + 0.2 * e, n: 7 }); C.roda(M, roda, { cual: 'popa', ancho: 0.036, sale: 0.045, y1: s(0) + 0.07, n: 6 })
  for (let z = -2.0; z <= 1.96; z += 0.36) C.cuaderna(M, z * e, piso, '#a9bcc0', { g: 0.022, h: 0.03, d: 0.045, n: 4, arriba: 0.03 })
  // bancadas con su durmiente, y los dos tilletes (cubiertas chicas) de proa y popa
  for (const [z, w] of [[-1.05, 0.13], [0.05, 0.13], [1.1, 0.13]]) { const y = 0.3 * e; const x = C.x(C.en(z * e, y), y) - 0.035; M.mat('tabla_barca', bancada); const v = M.nv; M.caja(-x, y - 0.03, z * e - w, x, y, z * e + w, 'id'); for (let i = v; i < M.nv; i++) { const p = M.pos.slice(i * 3, i * 3 + 3); M.uv[i * 2] = p[2] * 1.3 + 0.03; M.uv[i * 2 + 1] = p[0] * 1.1 } M.mat('madera', '#8a7252'); for (const q of [-0.3, 0.3]) if (z) M.caja(q * 1.2 - 0.02, piso, z * e - 0.02, q * 1.2 + 0.02, y - 0.03, z * e + 0.02, 'ab') }
  const till = (t0, t1) => { const T = [0, 0.25, 0.5, 0.75, 1].map(q => t0 + (t1 - t0) * q); M.mat('tabla_barca', bancada); for (let i = 0; i < 4; i++) { const [a, b] = [T[i], T[i + 1]].sort((p, q) => p - q); const f = t => s(t) - 0.07; const q = [C.P(a, f(a), -1, 0.03), C.P(a, f(a), 1, 0.03), C.P(b, f(b), 1, 0.03), C.P(b, f(b), -1, 0.03)]; q.reverse(); M.cuad(...q, { n: [0, 1, 0], uv: q.map(v => [v[0] * 2.1, v[2]]) }) } const p = C.P(t1, s(t1) - 0.07, 1, 0.03); const d = t1 > 0.5 ? -1 : 1; const Q = [[-p[0], p[1] - 0.06, p[2]], [p[0], p[1] - 0.06, p[2]], [p[0], p[1], p[2]], [-p[0], p[1], p[2]]]; d > 0 ? M.cuad(...Q) : M.cuad(Q[1], Q[0], Q[3], Q[2]) }
  till(0.995, 0.83); till(0.005, 0.14)
  for (const z of [-0.62, 0.52]) for (const l of [1, -1]) { const t = C.en(z * e, s(0.5)); const p = C.P(t, s(t), l, 0.01); M.mat('madera', '#8b6a44').cilindro(p[0], p[1], p[2], 0.014, p[1] + 0.13, 0.011, 5); M.mat('tela', '#a08d69').tubo(Array.from({ length: 7 }, (_, i) => [p[0] + Math.sin(i * 1.047) * 0.028, p[1] + 0.045 + i * 0.002, p[2] + Math.cos(i * 1.047) * 0.028]), 0.008, 3) } // toletes con su estrobo
  if (remos) { remo(M, [0.3 * e, 0.335 * e, 0.05], 0.05, 2.7 * e, -0.015); remo(M, [-0.24 * e, 0.335 * e, 0.12], Math.PI - 0.06, 2.7 * e, 0.012) }
  if (conRed) red(M, 0, piso, -1.5 * e, 0.42 * e, 0.34 * e, 0.3 * e, azar, { n: 16, an: 5, corchos: 7 })
  cabo(M, 0.12, piso + 0.005, 1.55 * e, { r: 0.15 })
  M.en(-0.25 * e, piso + 0.004, 1.35 * e, 0, () => M.mat('metal', '#8c8f88').torno([[0.07, 0], [0.085, 0.12], [0.08, 0.12], [0.066, 0.01], [0, 0.01]], 9)) // lata de achicar
  if (nombre) C.rotulo(M, nombre, 1.45 * e, 0.27 * e, 0.13, { tinta: '#2b3b4a', fondo: blanco, letra: 'palo' })
  return C
}
