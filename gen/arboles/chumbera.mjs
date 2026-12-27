// Chumbera: palas macizas y abombadas que brotan unas de otras, viejas grises y leñosas abajo, tiernas arriba, con púas y chumbos en el canto.
import { uni, mez, hex } from './pino.mjs'
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const id = 'chumbera'
export const huella = [[-0.8, -0.6], [0.8, -0.6], [0.8, 0.6], [-0.8, 0.6]]
export const instancia = true
export const vistas = [{ desde: [1.3, 1.65, 2.9], a: [0, 0.85, 0], fov: 55, hora: 10.5 }, { desde: [9, 1.7, 18], a: [0, 0.9, 0], fov: 14, hora: 17 }, { desde: [60, 22, 110], a: [0, 1, 0], fov: 4, hora: 10.5 }]
export function construye (M, { azar }) {
  const e = azar.entre; const L = []; const cola = []; const vieja = hex('#7f8468'); const adulta = hex('#66794f'); const tierna = hex('#758e52')
  const pala = (b, u, n, l, nivel) => { // b: pie · u: hacia arriba · n: cara
    if (L.length > 38) return; const s = uni(cruz(u, n)); const an = l * e(0.36, 0.43); L.push({ b, u, n, s, l, an, nivel, hijos: 0 }); const yo = L[L.length - 1]
    if (nivel >= 4 || L.length > 34) return; const k = nivel === 0 ? 3 : nivel < 3 ? (azar.si(0.5) ? 2 : azar.si(0.25) ? 3 : 1) : azar.si(0.45) ? 1 : 0
    for (let i = 0; i < k; i++) { const t = (k === 1 ? e(-0.4, 0.4) : -0.75 + 1.5 * i / (k - 1) + e(-0.18, 0.18)); const p = b.map((v, j) => v + u[j] * l * (0.53 + 0.4 * Math.cos(t * 1.15)) + s[j] * an * Math.sin(t * 1.35) * 0.95); const g = e(-0.9, 0.9); const u2 = uni(u.map((v, j) => v * 0.8 + s[j] * t * 0.75 + n[j] * e(-0.35, 0.35) + (j === 1 ? 0.42 : 0))); let n2 = n.map((v, j) => v * Math.cos(g) + s[j] * Math.sin(g)); const d = n2[0] * u2[0] + n2[1] * u2[1] + n2[2] * u2[2]; n2 = uni(n2.map((v, j) => v - u2[j] * d)); yo.hijos++; cola.push([p, u2, n2, l * e(0.8, 0.98), nivel + 1]) }
  }
  for (let i = 0; i < 5; i++) { const a = i * 2.4 + e(-0.3, 0.3); const q = i ? 0.22 + i * 0.07 : 0; const f = uni([Math.sin(a) * 0.4 * (i ? 1 : 0.2), 1, Math.cos(a) * 0.4 * (i ? 1 : 0.2)]); const g = a + e(-0.9, 0.9); let n = [Math.sin(g), 0, Math.cos(g)]; const d = n[0] * f[0] + n[2] * f[2]; n = uni(n.map((v, j) => v - f[j] * d)); pala([Math.sin(a) * q, -0.08, Math.cos(a) * q], f, n, e(0.46, 0.55), i ? 1 : 0) }
  while (cola.length) pala(...cola.shift())
  const N = M.lod ? 6 : 10
  let num = 0; for (const p of L) {
    if (M.lod && num++ % 2) continue
    const { b, u, n, s, nivel } = p; const l = p.l * (M.lod ? 1.3 : 1); const an = p.an * (M.lod ? 1.45 : 1); const gr = 0.02 + (4 - nivel) * 0.005; const P = (x, y, z) => b.map((v, j) => v + s[j] * x + u[j] * y + n[j] * z)
    const borde = Array.from({ length: N }, (_, i) => { const t = (i + 0.5) / N * 6.2832; const y = -Math.cos(t); return [Math.sin(t) * an * (0.8 + 0.22 * y), l * (0.5 + 0.5 * y)] }) // ovada: estrecha en el pie
    const base = nivel >= 3 && !p.hijos ? tierna : nivel < 1 ? vieja : mez(vieja, adulta, Math.min(1, nivel / 2)); const k = e(0.86, 1.1); const C = y => { const q = k * (0.72 + 0.34 * y / l); const m = nivel < 2 ? mez(hex('#8a7a60'), base, Math.min(1, 0.25 + y / l * 1.6)) : base; return m.map(v => Math.min(1, v * q)) }
    if (M.lod) { M.mat('liso'); for (const z of [1, -1]) { const v = borde.map(q => M.v(P(q[0], q[1], z * gr * 0.4), n.map(w => w * z), [0, 0], C(q[1]))); for (let i = 1; i < N - 1; i++) M.ind.push(v[0], z > 0 ? v[i] : v[i + 1], z > 0 ? v[i + 1] : v[i]) } continue }
    M.mat('revoco'); for (const z of [1, -1]) {
      const nn = (x, y, c) => uni(n.map((v, j) => v * z * c + s[j] * x / an + u[j] * (y - l / 2) / (l / 2))); const R = borde.map(q => M.v(P(q[0], q[1], 0), nn(q[0], q[1], 0.15), [q[0], q[1]], C(q[1]).map(v => Math.min(1, v * 1.12)))); const I = borde.map(q => { const x = q[0] * 0.74; const y = l * 0.5 + (q[1] - l * 0.5) * 0.76; return M.v(P(x, y, z * gr), nn(x * 0.75, l / 2 + (y - l / 2) * 0.75, 1), [x, y], C(y)) }); const c = M.v(P(0, l * 0.52, z * gr * 1.35), n.map(v => v * z), [0, l / 2], C(l * 0.55))
      for (let i = 0; i < N; i++) { const j = (i + 1) % N; const q = z > 0 ? [R[i], R[j], I[j], R[i], I[j], I[i], I[i], I[j], c] : [R[j], R[i], I[i], R[j], I[i], I[j], I[j], I[i], c]; M.ind.push(...q) }
      if (nivel > 0) { M.mat('liso', '#d8cfae'); for (let i = 0; i < 5; i++) { const y = l * (0.2 + 0.68 * ((i * 0.382 + 0.1) % 1)); const x = an * 0.62 * (((i * 0.618) % 1) * 2 - 1) * Math.sin(Math.min(1, y / l) * 3.0 + 0.1); const h = z * gr * 1.2; const g = 0.0045; const pa = P(x - g, y - g, h); const pb = P(x + g, y - g, h); const pc = P(x, y + g * 1.5, h); const pu = P(x + e(-0.012, 0.012), y + e(-0.004, 0.018), h + z * 0.026); if (z > 0) M.tri(pa, pb, pu); else M.tri(pb, pa, pu) } M.mat('revoco') }
    }
    if (nivel >= 2 && p.hijos < 2 && azar.si(0.75)) { const F = 2 + Math.floor(azar() * 3); for (let i = 0; i < F; i++) { // chumbos: verdes, amarillos y rojizos
      const t = -0.95 + 1.9 * (i + 0.5) / F + e(-0.08, 0.08); const y = l * (0.5 + 0.5 * Math.cos(t)); const o = P(Math.sin(t) * an * (0.8 + 0.22 * Math.cos(t)), y - 0.006, 0); const d = uni(u.map((v, j) => v * Math.cos(t * 0.8) + s[j] * Math.sin(t * 0.8) + n[j] * e(-0.25, 0.25))); const A = uni(cruz(d, n)); const B = uni(cruz(d, A)); const h = e(0.052, 0.07); const col = hex(azar.de(['#8a9a48', '#c08a3a', '#b8602f', '#a8442f', '#c79a45'])); M.mat('liso'); const an2 = [[0.5, 0.008], [1.05, 0.55], [0.6, 0.98]]; const K = 4; const V = an2.map(([r, q], m) => Array.from({ length: K }, (_, w) => { const f = w / K * 6.2832; const dd = A.map((v, j) => v * Math.cos(f) + B[j] * Math.sin(f)); return M.v(o.map((v, j) => v + d[j] * h * q + dd[j] * r * 0.019), uni(dd.map((v, j) => v + d[j] * (m - 0.8) * 0.6)), [0, 0], mez(hex('#7f9450'), col, Math.min(1, 0.3 + q)).map(v => v * (m === 2 ? 0.72 : 1))) }))
      for (let m = 0; m < 2; m++) for (let w = 0; w < K; w++) { const x = (w + 1) % K; M.ind.push(V[m][w], V[m + 1][x], V[m][x], V[m][w], V[m + 1][w], V[m + 1][x]) } for (let w = 1; w < K - 1; w++) M.ind.push(V[2][0], V[2][w + 1], V[2][w])
      M.mat('revoco') } }
  }
}
