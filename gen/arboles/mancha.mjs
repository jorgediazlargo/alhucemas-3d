// Mancha de monte bajo: seis u ocho lentiscos y acebuches apretados que de lejos se ven como una sola masa oscura (laderas de las fotos 51, 143, 149 y 146).
// Una copia hace el trabajo de una docena de matas: unos 120 triángulos de cerca y 26 de lejos. Variante 1: más rala y tendida.
import { tarjeta, uni, mez, hex } from './pino.mjs'
export const id = 'mancha'
export const variantes = 2
export const huella = [[-2.6, -2.2], [2.6, -2.2], [2.6, 2.2], [-2.6, 2.2]]
export const instancia = true
export const vistas = [{ desde: [4, 1.9, 9], a: [0, 0.7, 0], fov: 48, hora: 10.5 }, { desde: [60, 22, 110], a: [0, 0.6, 0], fov: 8, hora: 10.5 }]
export function construye (M, { azar, hojas: H, op = {} }) {
  const e = azar.entre; const rala = +(op.variante || 0) === 1; const lejos = M.lod; H.mat('liso')
  const T = [['#12150f', '#292d1f', '#474a31'], ['#151810', '#323625', '#565738'], ['#1d1b13', '#403c29', '#6b6443'], ['#1b1c17', '#3c3d33', '#66655a']].map(t => t.map(hex))
  const n = rala ? 5 : 7; const B = []; for (let i = 0; i < n; i++) { const a = i * 2.4 + e(-0.4, 0.4); const d = i ? Math.sqrt(i / n) * (rala ? 2.7 : 2.55) : 0; B.push([Math.sin(a) * d * 1.2, Math.cos(a) * d, e(0.55, 1.3) * (rala ? 0.8 : 1.05), e(0.5, 1.45) * (rala ? 0.6 : 0.9) * (i ? 1 : 1.2), azar.de(T)]) }
  for (const [x, z, r, h, [c0, c1, c2]] of B) { const m = lejos ? 2 : 10; for (let i = 0; i < m; i++) {
    const t = (i + 0.5) / m; const a = i * 2.39996 + e(-0.3, 0.3); const y = lejos ? 0.55 : 0.05 + t * 0.9; const s = Math.sqrt(1 - y * y); const d = [Math.sin(a) * s, y, Math.cos(a) * s]; const j = lejos ? 0.15 : 0.66; const c = [x + d[0] * r * j, 0.05 + d[1] * h * 0.62, z + d[2] * r * j]; const k = e(-0.12, 0.1); const l = (lejos ? 2.3 : 1.05) * r * e(0.9, 1.2)
    tarjeta(H, 'laurel', c, lejos ? (i ? [1, 0.25, 0.3] : [0.3, 0.25, -1]) : [e(-0.8, 0.8), 1, e(-0.8, 0.8)], lejos ? (i ? [0, 0.3, 1] : [1, 0.3, 0.2]) : uni([d[0], d[1] + 0.25, d[2]]), l, lejos ? h * 1.35 : l * 0.85, p => uni([(p[0] - x) / r, p[1] / h * 0.9 + 0.25, (p[2] - z) / r]), p => { const q = Math.max(0, Math.min(1, p[1] / h * 0.72 + 0.08 + k)); return q < 0.5 ? mez(c0, c1, q * 2) : mez(c1, c2, q * 2 - 1) }, azar.si(0.5)) } }
}
