// Palmera canaria. Fronda en V de tres tramos por cada lado, tacones en rombo bajo la copa y racimos de dátiles (fotos 176, 58, 155, 124).
import { HUECO } from '../hojas.mjs'
export const id = 'palma'
export const instancia = true
export const variantes = 2 // 0: baja y joven, tronco de 1,8 m y 4 m en total · 1: adulta de 7 m
export const huella = [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]
export const vistas = [{ desde: [2.2, 1.65, 4.4], a: [0, 1.9, 0], fov: 70, hora: 10.5, foto: 176 }, { desde: [12, 1.7, 16], a: [0, 3, 0], fov: 30, hora: 10.5, foto: 155 }, { desde: [-3, 1.65, 4.6], a: [0, 2.4, 0], fov: 75, hora: 18.5 }, { desde: [-12, 9, 14], a: [0, 3, 0], fov: 30, hora: 18.5 }]
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t); const uni = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
const suma = (a, b, k) => a.map((v, i) => v + b[i] * k)
const VERDE = rgb('#616d49'); const NUEVA = rgb('#7c8552'); const HONDO = rgb('#262a18'); const SECA = rgb('#a5875a')

export function construye (M, { azar: r, hojas: H, op = {} }) {
  const v = +(op.variante || 0); const L = M.lod; const hc = v ? 4.5 : 1.8; const R = v ? 0.27 : 0.33; const lar = v ? 3.3 : 2.75; const nf = L ? 46 : 75
  // tronco: abajo cicatrices viejas, arriba (la piña) tacones de hoja cortada
  const y1 = v ? hc - 1.05 : 0; const lado = L ? 5 : 10
  if (v) { M.mat('corteza'); const f = L ? 2 : 5; const an = i => { const y = L ? [-0.3, 0.55, y1][i] : -0.3 + (y1 + 0.3) * i / f; return [y, R * (1 + 0.55 * Math.exp(-(y + 0.3) * 2.2)) * (i % 2 ? 1.03 : 0.97), rgb(L ? '#8c7c68' : i % 2 ? '#ab9a82' : '#8a7863')] }
    for (let i = 0; i < f; i++) for (let k = 0; k < lado; k++) { const A = an(i); const B = an(i + 1); const q = [[k, A], [k + 1, A], [k + 1, B], [k, B]]; const N = q.map(([j]) => [Math.sin(j / lado * 6.2832), 0, Math.cos(j / lado * 6.2832)]); M.cuad(...q.map(([j, a], n) => [N[n][0] * a[1], a[0], N[n][2] * a[1]]), { ns: N, cs: q.map(([j, a]) => a[2]), uv: q.map(([j, a]) => [a[0] * 0.8, j * 0.2]) }) } }
  M.mat('corteza', L ? v ? '#7a6851' : '#5f4f3c' : '#5d4c39').cilindro(0, v ? y1 : -0.3, 0, R * (v ? 1 : 1.12), hc, R * (v ? 1.3 : 1.05), lado, { tapa: false })
  if (!L) { const filas = v ? 5 : 8; const porF = v ? 10 : 11; const alto = (hc - y1 - (v ? 0.1 : 0.16)) / filas; for (let i = 0; i < filas; i++) for (let k = 0; k < porF; k++) {
    const a = (k + (i % 2) / 2) / porF * 6.2832 + r.entre(-0.05, 0.05); const y = y1 + i * alto + r.entre(-0.02, 0.02); const ra = R * (v ? 1 + 0.32 * i / filas : 1.1 - 0.02 * i); const w = 3.14159 / porF * 1.02; const sale = r.entre(0.06, 0.12) * (v ? 1 : 1.1); const h = alto * 1.35; const P = (da, rr, yy) => [Math.sin(a + da) * rr, yy, Math.cos(a + da) * rr]
    const c = mezcla(rgb('#8d7759'), rgb('#ac9772'), r()); M.mat('corteza', c); M.cuad(P(-w * 0.28, ra * 0.98, y), P(w * 0.28, ra * 0.98, y), P(w * 0.8, ra + sale, y + h), P(-w * 0.8, ra + sale, y + h), { cs: [c, c, c, c].map((q, j) => j < 2 ? q.map(o => o * 0.62) : q) }); M.mat('corteza', '#c2aa80'); M.cuad(P(-w * 0.8, ra + sale, y + h), P(w * 0.8, ra + sale, y + h), P(w * 0.7, ra * 0.9, y + h + 0.05), P(-w * 0.7, ra * 0.9, y + h + 0.05)) } }
  // frondas: de la más nueva (tiesa, en el cogollo) a la más vieja (caída)
  H.mat('liso'); const U0 = HUECO.palma[0] - 0.512; const V1 = HUECO.palma[3] + 0.512; const px = (x, y) => [U0 + x / 8, V1 - y / 8]
  for (let i = 0; i < nf; i++) {
    const e = (i + 0.5) / nf; const a = i * 2.39996 + r.entre(-0.16, 0.16); const seca = !L && e > 0.93 && r() < 0.6; const l = lar * r.entre(0.8, 1.06) * (e < 0.1 ? 0.75 : 1) * (seca ? 0.8 : 1)
    let t = 1.5 - Math.pow(e, 0.8) * (v ? 1.95 : 1.55) + r.entre(-0.09, 0.09); const dobla = (e < 0.08 ? 0.45 : 1 + 0.65 * Math.sin(Math.min(1, e * 1.3) * 3.14)) * r.entre(0.75, 1.25); const s0 = [Math.cos(a), 0, -Math.sin(a)]; const rad = [Math.sin(a), 0, Math.cos(a)]; const rol = L ? (i % 2 ? 1 : -1) * r.entre(0.45, 0.85) : r.entre(-0.42, 0.42); const giro = r.entre(-0.2, 0.2)
    const N = L ? 2 : 3; const pt = []; let p = [rad[0] * R * 0.75 * e, hc + 0.22 - 0.42 * e, rad[2] * R * 0.75 * e]; let az = 0
    for (let k = 0; k <= N; k++) { const d = uni([(rad[0] * Math.cos(az) + s0[0] * Math.sin(az)) * Math.cos(t), Math.sin(t), (rad[2] * Math.cos(az) + s0[2] * Math.sin(az)) * Math.cos(t)]); const n0 = uni([-rad[0] * Math.sin(t), Math.cos(t), -rad[2] * Math.sin(t)]); const s = uni(suma(s0.map(o => o * Math.cos(rol)), n0, Math.sin(rol))); const n = uni(suma(n0.map(o => o * Math.cos(rol)), s0, -Math.sin(rol))); pt.push({ p, s, n }); const m = Math.max(-1.5, t - dobla * (L ? [0.12, 0.42] : [0.12, 0.3, 0.4])[k]); p = suma(p, uni([d[0] * Math.cos(m) / Math.max(0.05, Math.cos(t)), Math.sin(m), d[2] * Math.cos(m) / Math.max(0.05, Math.cos(t))]), l / N); t = Math.max(-1.5, t - dobla * (L ? [0.5, 0.5] : [0.28, 0.42, 0.5])[k]); az += giro }
    const cen = [0, hc + 0.1, 0]; const base = seca ? SECA : mezcla(mezcla(NUEVA, VERDE, Math.min(1, e * 2.6)), HONDO, Math.max(0, e - 0.55) * 0.45); const tono = r.entre(0.86, 1.12); const col = k => mezcla(HONDO, base, (L ? [0.16, 0.62, 0.84] : [0.28, 0.8, 1, 1.05])[k]).map(o => Math.min(1, o * tono)); const W = (seca ? 0.26 : 0.43) * (v ? 1.06 : 0.92) * (L ? 0.92 : 1)
    for (let k = 0; k < N; k++) for (const g of L ? [0] : [1, -1]) {
      const A = pt[k]; const B = pt[k + 1]; const ab = q => (L ? 0 : [0.62, 0.45, 0.28, 0.12][q]) * (seca ? -1 : 1) - Math.max(0, e - 0.7) * 0.8; const X = (E, q, z) => suma(suma(E.p, E.s, z * W * [1, 1, 0.95, 0.7][q] * Math.cos(ab(q))), E.n, Math.abs(z) * W * [1, 1, 0.95, 0.7][q] * Math.sin(ab(q))); const Nn = (E, q) => uni(suma(suma(suma(E.n, E.s, -g * Math.sin(ab(q)) * 1.1), uni(suma(E.p, cen, -1)), 0.42), [0, 1, 0], 0.15))
      const c0 = col(k); const c1 = col(k + 1); const n0 = Nn(A, k); const n1 = Nn(B, k + 1); const osc = c => c.map(o => o * 0.8)
      if (L) { const u = [3 + k * 84, 3 + (k + 1) * 84]; H.cuad(X(A, k, -1), X(A, k, 1), X(B, k, 1), X(B, k, -1), { n: A.n, ns: [n0, n0, n1, n1], cs: [c0, c0, c1, c1], uv: [px(u[0], 252), px(u[0], 196), px(u[1], 196), px(u[1], 252)] }); continue }
      const y = k * 64; const uv = [px(3, y + 60), px(253, y + 60), px(253, y + 4), px(3, y + 4)]; const q = [A.p, B.p, X(B, k + 1, g), X(A, k, g)]; const ns = [n0, n1, n1, n0]; const cs = [osc(c0), osc(c1), c1, c0]; const or = g > 0 ? [0, 3, 2, 1] : [0, 1, 2, 3]
      H.cuad(...or.map(j => q[j]), { n: A.n, ns: or.map(j => ns[j]), cs: or.map(j => cs[j]), uv: or.map(j => uv[j]) }) }
  }
  // dátiles: penden bajo la copa, naranjas en agosto
  if (!L && v) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + r.entre(-0.3, 0.3); const d = r.entre(0.62, 0.85); const s = [Math.sin(a), 0, Math.cos(a)]; const y = hc - r.entre(0.12, 0.35); const P = [s[0] * d, y, s[2] * d]
    M.mat('liso', '#c07f38').tubo([[s[0] * R, hc - 0.05, s[2] * R], [s[0] * d * 0.75, y + 0.16, s[2] * d * 0.75], P], 0.022, 3)
    for (const g of [0.5, 2.1]) { const x = [Math.cos(a + g), 0, -Math.sin(a + g)]; const n = [Math.sin(a + g), 0, Math.cos(a + g)]; const w = 0.3; const h = 0.62; const c = rgb('#d98a35').map(o => o * r.entre(0.85, 1.05)); const c2 = c.map(o => o * 0.62); H.cuad(suma([P[0], y - h + 0.06, P[2]], x, -w), suma([P[0], y - h + 0.06, P[2]], x, w), suma([P[0], y + 0.06, P[2]], x, w), suma([P[0], y + 0.06, P[2]], x, -w), { n, ns: [-1, 1, 1, -1].map(k => uni(suma(suma(s, x, k * 0.7), [0, 0.3, 0], 1))), cs: [c2, c2, c, c], uv: [px(183, 252), px(252, 252), px(252, 196), px(183, 196)] }) } }
}
