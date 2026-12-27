// Pita: roseta de hojas macizas acanaladas, azuladas, con dientes y púa negra; pitaco con brazos en candelabro (florece en verano y luego se seca).
// op.pitaco = false la deja sin vara (lo normal: florecen una de cada seis u ocho).
import { tarjeta, uni, mez, hex } from './pino.mjs'
export const id = 'pita'
export const huella = [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]
export const instancia = true
export const vistas = [{ desde: [1.5, 1.65, 3.4], a: [0, 0.75, 0], fov: 55, hora: 10.5 }, { desde: [9, 1.7, 18], a: [0, 2.7, 0], fov: 24, hora: 17 }, { desde: [60, 22, 110], a: [0, 2.6, 0], fov: 6, hora: 10.5 }]
export function construye (M, { azar, hojas: H, op = {} }) {
  const e = azar.entre; const N = M.lod ? 11 : 28; const azul = hex('#93a596'); const borde = hex('#a9ab86'); const pie = hex('#b9bf9f'); const seca = hex('#a08a66')
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1); const a = i * 2.39996 + e(-0.12, 0.12); const L = (1.02 + 0.42 * Math.sin(t * 2.6)) * e(0.88, 1.1); const W = e(0.1, 0.128); let q = 0.12 + 1.32 * Math.pow(t, 0.8) + e(-0.08, 0.08); const cae = t < 0.75 ? (azar.si(0.3) ? e(1.6, 2.4) : e(0.1, 0.75)) * (1 - t * 0.7) : 0.05 // q: alzada; cae: cuánto se dobla la punta
    const S = M.lod ? 2 : cae > 1 ? 8 : 5; const muerta = t < 0.12; const T = e(-0.35, 0.35) * (1 - t); const X = [Math.cos(a), 0, -Math.sin(a)]; let c = [Math.sin(a) * 0.07 * (1 - t), 0.02 + t * 0.2, Math.cos(a) * 0.07 * (1 - t)]; const an = []
    for (let k = 0; k <= S; k++) { const s = k / S; const d = [Math.sin(a) * Math.cos(q), Math.sin(q), Math.cos(a) * Math.cos(q)]; const n0 = [-Math.sin(a) * Math.sin(q), Math.cos(q), -Math.cos(a) * Math.sin(q)]; const g = T * s; const x = X.map((v, j) => v * Math.cos(g) + n0[j] * Math.sin(g)); const n = n0.map((v, j) => v * Math.cos(g) - X[j] * Math.sin(g)); const w = W * (0.62 + 1.5 * s - 1.05 * s * s) * Math.pow(Math.max(0, 1 - Math.pow(s, 3.2)), 0.8) + 0.004; const gr = 0.055 * Math.pow(1 - s, 1.3) + 0.004; const ca = w * (0.42 - 0.2 * s); an.push({ c, x, n, d, w, gr, ca, s }); q -= cae / S * (0.4 + 1.4 * s); if (c[1] < 0.05 && q < 0) q = e(0, 0.15); c = c.map((v, j) => v + d[j] * L / S) }
    const pt = (A, u, h) => A.c.map((v, j) => v + A.x[j] * u + A.n[j] * h); const col = (A, k) => { const b = muerta ? seca : mez(pie, azul, Math.min(1, A.s * 3.2 + 0.1)); const m = A.s > 0.95 ? hex('#3a2c22') : k ? mez(b, borde, muerta ? 0 : 0.35) : b; const l = 0.62 + 0.38 * Math.min(1, A.s * 2.2 + t * 0.15); return m.map(v => v * l) }
    M.mat('revoco'); for (let k = 0; k < S; k++) { const A = an[k]; const B = an[k + 1]; const NR = (Z, u, h) => uni(Z.n.map((v, j) => v * h + Z.x[j] * u)); const cs = f => [f[0], f[1], f[2], f[3]]
      M.cuad(pt(A, -A.w, A.ca), pt(A, 0, 0), pt(B, 0, 0), pt(B, -B.w, B.ca), { ns: [NR(A, 0.55, 1), NR(A, 0, 1), NR(B, 0, 1), NR(B, 0.55, 1)], cs: cs([col(A, 1), col(A), col(B), col(B, 1)]) })
      M.cuad(pt(A, 0, 0), pt(A, A.w, A.ca), pt(B, B.w, B.ca), pt(B, 0, 0), { ns: [NR(A, 0, 1), NR(A, -0.55, 1), NR(B, -0.55, 1), NR(B, 0, 1)], cs: cs([col(A), col(A, 1), col(B, 1), col(B)]) })
      if (M.lod) { M.cuad(pt(A, A.w, A.ca), pt(A, -A.w, A.ca), pt(B, -B.w, B.ca), pt(B, B.w, B.ca), { cs: cs([col(A), col(A), col(B), col(B)]) }); continue }
      M.cuad(pt(A, A.w, A.ca), pt(A, 0, -A.gr), pt(B, 0, -B.gr), pt(B, B.w, B.ca), { ns: [NR(A, 0.8, -0.6), NR(A, 0, -1), NR(B, 0, -1), NR(B, 0.8, -0.6)], cs: cs([col(A, 1), col(A), col(B), col(B, 1)]) })
      M.cuad(pt(A, 0, -A.gr), pt(A, -A.w, A.ca), pt(B, -B.w, B.ca), pt(B, 0, -B.gr), { ns: [NR(A, 0, -1), NR(A, -0.8, -0.6), NR(B, -0.8, -0.6), NR(B, 0, -1)], cs: cs([col(A), col(A, 1), col(B, 1), col(B)]) }) }
    if (!M.lod && !muerta) { M.mat('liso', '#54402f'); for (let k = 1; k < S - 0.5; k++) for (const z of [-1, 1]) for (const f of [0.35]) { const A = an[k]; const B = an[k + 1]; if (!B) continue; const w = A.w + (B.w - A.w) * f; const ca = A.ca + (B.ca - A.ca) * f; const o = A.c.map((v, j) => v + (B.c[j] - v) * f + A.x[j] * z * (w - 0.002) + A.n[j] * ca); const p1 = o.map((v, j) => v - A.d[j] * 0.007); const p2 = o.map((v, j) => v + A.d[j] * 0.007); const p3 = o.map((v, j) => v + A.x[j] * z * 0.016 + A.d[j] * 0.006 + A.n[j] * 0.006); z > 0 ? M.tri(p1, p2, p3) : M.tri(p2, p1, p3) } }
  }
  M.mat('revoco', '#9fb09c').cilindro(0, 0.1, 0, 0.075, M.lod ? 0.9 : 1.05, 0.008, 8, { tapa: false }) // cogollo cerrado
  if (op.pitaco === false) return
  const alto = 5.4; const eje = y => [Math.sin(y * 0.4) * 0.05, y, 0.03 * y - 0.004 * y * y]; const am = hex('#b3ab4c'); const br = hex('#6f7038'); H.mat('liso')
  M.mat('corteza', '#a3a072'); if (M.lod) M.cilindro(0, 0.3, 0, 0.065, alto, 0.02, 8, { tapa: false }); else { M.tubo([0.3, 1.3, 2.4, 3.4, 4.4, alto].map(eje), i => [0.075, 0.068, 0.06, 0.05, 0.036, 0.018][i], 7); M.mat('liso', '#8d8556'); for (let i = 0; i < 16; i++) { const y = 0.8 + i * 0.16; const a = i * 2.4; const c = eje(y); const r = 0.072 - y * 0.006; const p = (u, h, d) => [c[0] + Math.sin(a + u) * (r + d), y + h, c[2] + Math.cos(a + u) * (r + d)]; M.tri(p(-0.55, 0, 0), p(0.55, 0, 0), p(0, 0.14, 0.012)) } }
  const B = M.lod ? 9 : 19; for (let i = 0; i < B; i++) {
    const t = i / (B - 1); const y = 2.95 + t * 2.35; const a = i * 2.39996; const l = (0.62 - 0.46 * t) * e(0.88, 1.1) * Math.min(1, 0.7 + t * 2); const c = eje(y); const f = [c[0] + Math.sin(a) * l, y + l * 0.3, c[2] + Math.cos(a) * l]; if (!M.lod) M.mat('corteza', '#9a985f').tubo([c, [c[0] + Math.sin(a) * l * 0.6, y + l * 0.06, c[2] + Math.cos(a) * l * 0.6], f], j => 0.017 - j * 0.004, 4)
    const w = (M.lod ? 0.42 : 0.3) - t * 0.1; const n = M.lod ? 2 : 5; for (let j = 0; j < n; j++) { const b = a + j * 6.2832 / n; const d = [Math.sin(b), 0.45, Math.cos(b)]; const k = e(0.88, 1.12); tarjeta(H, 'flor', [f[0] + d[0] * w * 0.17, f[1] + (j ? 0 : 0.03), f[2] + d[2] * w * 0.17], [d[0] * -0.4, 1, d[2] * -0.4], M.lod ? [Math.sin(a + j * 1.57), 0.8 * (1 - j), Math.cos(a + j * 1.57)] : d, w * 1.1, w * 0.62, p => uni([p[0] - f[0], p[1] - f[1] + 0.05, p[2] - f[2]]), p => mez(br, am, Math.max(0, Math.min(1, 0.55 + (p[1] - f[1]) / w))).map(v => Math.min(1, v * k)), azar.si(0.5)) }
  }
}
