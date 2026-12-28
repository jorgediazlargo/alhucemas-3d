// Matorral de acantilado: cojín de lentisco con una retama y matas de esparto al lado. Se siembra por miles: 64 triángulos de cerca, 12 de lejos.
// op.tipo: 'mezcla' (por defecto), 'lentisco', 'retama' o 'esparto'.
import { tarjeta, uni, mez, hex } from './pino.mjs'
// Variante 1: palmito, dos o tres pies de hojas en abanico (42 triángulos de cerca, 8 de lejos).
export const id = 'matorral'
export const variantes = 2
export const huella = [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]
export const instancia = true
export const vistas = [{ desde: [1.2, 1.65, 2.8], a: [0, 0.4, 0], fov: 55, hora: 10.5 }, { desde: [9, 3, 18], a: [0, 0.5, 0], fov: 12, hora: 17 }, { desde: [60, 22, 110], a: [0, 0.4, 0], fov: 3, hora: 10.5 }]
export function construye (M, { azar, hojas: H, op = {} }) {
  const e = azar.entre; const tipo = op.tipo || (+op.variante === 1 ? 'palmito' : 'mezcla'); const solo = tipo !== 'mezcla'; H.mat('liso')
  const mata = (lamina, x, z, n, h, w, abre, [hondo, medio, claro]) => { // escoba: tarjetas que nacen del mismo pie y se abren
    for (let i = 0; i < n; i++) { const a = i * 2.4 + e(-0.3, 0.3); const s = uni([Math.sin(a) * abre, 1, Math.cos(a) * abre]); const q = h * e(0.85, 1.15); const g = e(0.9, 1.1); const o = [x + Math.sin(a) * 0.06, -0.06, z + Math.cos(a) * 0.06]; tarjeta(H, lamina, o.map((v, j) => v + s[j] * q / 2), s, [Math.sin(a), 0.4, Math.cos(a)], w * e(0.85, 1.15), q, p => uni([(p[0] - x) * 1.2 + s[0] * 0.3, 0.6, (p[2] - z) * 1.2 + s[2] * 0.3]), p => mez(hondo, p[1] > h * 0.8 ? claro : medio, Math.max(0, Math.min(1, p[1] / h * 1.4))).map(v => v * g), i & 1) }
  }
  const lejos = M.lod; const cojin = (x, z, r, h, n, w) => { const H0 = ['#191e16', '#383f2b', '#565c3d'].map(hex); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; const a = i * 2.39996 + e(-0.3, 0.3); const y = lejos ? (i ? 0.45 : 1) : 0.02 + t * 0.9; const s = Math.sqrt(1 - y * y); const d = [Math.sin(a) * s, y, Math.cos(a) * s]; const j = lejos ? 0.42 : 0.72; const c = [x + d[0] * r * j, 0.14 + d[1] * h * 0.66, z + d[2] * r * j]; const k = e(-0.12, 0.12); const l = w * e(0.85, 1.2); tarjeta(H, 'laurel', c, lejos ? (i ? [-d[0] * 0.7, 1, -d[2] * 0.7] : [1, 0, 0.4]) : [e(-0.8, 0.8), 1, e(-0.8, 0.8)], uni([d[0], d[1] + 0.25, d[2]]), l, l * 0.85, p => uni([(p[0] - x) / r, p[1] / h + 0.15, (p[2] - z) / r]), p => { const m = Math.max(0, Math.min(1, p[1] / h * 0.75 + 0.05 + k)); return m < 0.5 ? mez(H0[0], H0[1], m * 2) : mez(H0[1], H0[2], m * 2 - 1) }, azar.si(0.5)) } }
  if (tipo === 'palmito') { const C = ['#2f3524', '#5f6b46', '#8b9168'].map(hex); const seca = hex('#8a7a55'); const n = lejos ? 4 : 21; for (let i = 0; i < n; i++) { const p = i % 3; const a = i * 2.4 + e(-0.4, 0.4); const o = [Math.sin(p * 2.2) * 0.34 * (p ? 1 : 0), 0, Math.cos(p * 2.2) * 0.30 * (p ? 1 : 0)]; const ab = lejos ? 0.45 : 0.15 + 0.95 * (i / n); const s = uni([Math.sin(a) * ab, 1, Math.cos(a) * ab]); const l = (lejos ? 0.85 : e(0.5, 0.78)) * (p ? 0.85 : 1); const k = !lejos && i > n - 5; const w = l * e(0.85, 1); const c = o.map((v, j) => v + s[j] * l * 0.52 - (j === 1 ? 0.05 : 0)); const g = e(0.85, 1.12)
    tarjeta(H, 'abanico', c, s, uni([Math.sin(a), 0.75, Math.cos(a)]), w, l, q => uni([q[0] * 0.8, 0.8, q[2] * 0.8]), q => mez(C[0], k ? seca : q[1] > l * 0.6 ? C[2] : C[1], Math.max(0.1, Math.min(1, q[1] / l * 1.6))).map(v => v * g), i & 1) } return }
  const verde = ['#2a3022', '#565f41', '#7b805a'].map(hex); const paja = ['#4c4534', '#7d775a', '#a0987a'].map(hex)
  if (tipo === 'lentisco' || !solo) cojin(solo ? 0 : -0.22, 0, solo ? 0.78 : 0.68, solo ? 0.85 : 0.72, lejos ? (solo ? 5 : 4) : solo ? 26 : 17, lejos ? 1.1 : 0.62)
  if (tipo === 'retama' || !solo) mata('retama', solo ? 0 : 0.5, solo ? 0 : -0.28, lejos ? (solo ? 3 : 1) : solo ? 16 : 7, solo ? 1.25 : 0.95, lejos ? 1 : 0.72, lejos ? 0.05 : 0.42, verde)
  if (tipo === 'esparto' || !solo) { mata('esparto', solo ? 0 : 0.42, solo ? 0 : 0.42, lejos ? (solo ? 3 : 1) : solo ? 10 : 5, 0.62, 0.78, lejos ? 0.05 : 0.45, paja); if (!lejos && !solo) mata('esparto', -0.62, 0.55, 3, 0.42, 0.5, 0.4, paja) }
}
