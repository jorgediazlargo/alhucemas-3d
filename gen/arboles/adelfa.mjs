// Adelfa: mata redonda de muchas varas desde el suelo, hoja de lanza gris verdosa y ramilletes rosas en las puntas (flor de verano).
// op.flor cambia el color ('#f3e6e6' blanca, '#b8324f' roja).
import { tarjeta, uni, mez, hex } from './pino.mjs'
export const id = 'adelfa'
export const huella = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]
export const instancia = true
export const vistas = [{ desde: [1.4, 1.65, 3], a: [0, 1.15, 0], fov: 60, hora: 10.5 }, { desde: [9, 1.7, 18], a: [0, 1.2, 0], fov: 16, hora: 17 }, { desde: [60, 22, 110], a: [0, 1, 0], fov: 4, hora: 10.5 }]
export function construye (M, { azar, hojas: H, op = {} }) {
  const e = azar.entre; const C = [0, 0.95, 0]; const f0 = azar() * 6; const R = d => 1.12 * (1 + 0.1 * Math.sin(Math.atan2(d[0], d[2]) * 3 + f0) + 0.07 * Math.sin(Math.atan2(d[0], d[2]) * 5)) // copa: elipsoide de 2,3 m
  const claro = hex('#6b7a55'); const medio = hex('#485939'); const hondo = hex('#1f291b'); const rosa = typeof op.flor === 'string' ? hex(op.flor) : hex('#cc5679'); H.mat('liso')
  const nor = p => uni([p[0], (p[1] - 0.65) * 0.9 + 0.15, p[2]])
  const tinte = (p, k) => { const r = Math.hypot(p[0], (p[1] - C[1]) * 0.95, p[2]) / 1.2; const t = Math.max(0, Math.min(1, r * 0.55 + p[1] * 0.27 - 0.12 + k)); return t < 0.5 ? mez(hondo, medio, t * 2) : mez(medio, claro, t * 2 - 1) }
  if (M.lod) {
    for (let i = 0; i < 17; i++) { const a = i * 2.4; const z = -0.25 + (i + 0.5) / 17 * 1.15; const s = Math.sqrt(1 - z * z); const d = [Math.sin(a) * s, z, Math.cos(a) * s]; tarjeta(H, 'adelfa', [d[0] * 0.68, 0.88 + z * 0.62, d[2] * 0.68], [d[0] * 0.6, 1, d[2] * 0.6], [d[0], 0.35, d[2]], 1.25, 1.1, nor, p => tinte(p, -0.1), i & 1) }
    for (let i = 0; i < 11; i++) { const a = i * 2.4 + 1; const z = 0.02 + i / 11 * 0.95; const s = Math.sqrt(1 - z * z) * 1.12; const d = [Math.sin(a) * s, z, Math.cos(a) * s]; tarjeta(H, 'flor', [d[0], C[1] + z * 1.08, d[2]], [0, 1, 0.1], [d[0], 0.7, d[2]], 0.36, 0.28, nor, () => rosa) }
    return
  }
  M.mat('corteza', '#8a7d68'); for (let i = 0; i < 13; i++) { const a = i * 2.4; const q = 0.1 + (i % 4) * 0.05; const k = e(0.42, 0.75); M.tubo([[Math.sin(a) * q, -0.15, Math.cos(a) * q], [Math.sin(a) * (q + k * 0.25), 0.55, Math.cos(a) * (q + k * 0.25)], [Math.sin(a) * k, 1.25, Math.cos(a) * k]], j => [0.022, 0.016, 0.01][j], 3) }
  const N = 210; for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N; const a = i * 2.39996; const z = -0.62 + t * 1.6; const s = Math.sqrt(Math.max(0, 1 - z * z)); const d = [Math.sin(a) * s, z, Math.cos(a) * s]; const r = R(d) * (azar.si(0.3) ? e(0.35, 0.62) : e(0.7, d[1] > 0.3 ? 1.1 : 0.96)); const c = [d[0] * r, C[1] + d[1] * r * 0.98, d[2] * r]; if (c[1] < 0.22) c[1] = e(0.2, 0.4)
    const h = e(0.62, 0.9); const g = e(-0.14, 0.14); tarjeta(H, 'adelfa', c, [d[0] * 0.75 + e(-0.25, 0.25), 1, d[2] * 0.75 + e(-0.25, 0.25)], uni([d[0] + e(-0.6, 0.6), 0.35, d[2] + e(-0.6, 0.6)]), h * 0.95, h, nor, p => tinte(p, g + (p[1] - c[1]) * 0.35), azar.si(0.5))
  }
  const F = 46; for (let i = 0; i < F; i++) { // ramilletes: grupos flojos de tarjetas en la punta de las varas, sin orden
    const t = (i + 0.5) / F; const a = i * 2.39996 + 0.7 + e(-0.4, 0.4); const z = -0.1 + t * 1.06; const s = Math.sqrt(Math.max(0, 1 - z * z)); const d = [Math.sin(a) * s, z, Math.cos(a) * s]; const r = R(d) * e(1.02, 1.14); const c = [d[0] * r, C[1] + d[1] * r, d[2] * r]; const k = e(0.84, 1.1); const n = 2 + Math.floor(azar() * 3)
    for (let j = 0; j < n; j++) { const w = e(0.12, 0.2); const o = j ? [e(-0.13, 0.13), e(-0.09, 0.09), e(-0.13, 0.13)] : [0, 0.02, 0]; const q = c.map((v, m) => v + o[m]); const T = p => rosa.map(v => Math.min(1, v * k * (0.94 + (p[1] - q[1]) * 1.3))); tarjeta(H, 'flor', q, [e(-0.6, 0.6), 1, e(-0.6, 0.6)], uni([d[0] + e(-0.7, 0.7), d[1] + 0.35, d[2] + e(-0.7, 0.7)]), w * e(1, 1.4), w, p => uni(mez(nor(p), [0, 1, 0], 0.2)), T, azar.si(0.5)) }
  }
}
