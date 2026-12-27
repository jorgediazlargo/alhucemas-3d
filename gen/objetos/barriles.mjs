// Barriles de duelas con aros de hierro: dos de pie y uno tumbado sobre calzos.
import { disco } from './_mueble.mjs'
export const id = 'barriles'
export const instancia = true
export const huella = [[-0.85, -0.45], [0.85, -0.45], [0.85, 0.55], [-0.85, 0.55]]
export const vistas = [{ desde: [1.3, 1.55, 2.5], a: [0, 0.4, 0], fov: 48, hora: 16 }, { desde: [-1.2, 1.5, -1.8], a: [0, 0.4, 0], fov: 50, hora: 11 }]
const T = Math.PI * 2; const H = 0.86; const r = y => 0.235 + 0.065 * Math.sin(y / H * Math.PI)
function barril (M, n = 14) {
  const Y = M.lod ? [0, H / 2, H] : [0, H * 0.18, H * 0.38, H * 0.62, H * 0.82, H]; const m = M.lod ? 7 : n; const D = ['#8a6238', '#7b5630', '#946b40', '#83592f']
  for (let i = 0; i < m; i++) { const a = i / m * T; const b = (i + 1) / m * T; M.mat('madera', M.lod ? D[0] : D[(i * 3) % 4]); for (let j = 0; j < Y.length - 1; j++) { const p = (t, y) => [Math.sin(t) * r(y), y, Math.cos(t) * r(y)]; const k = y => -0.24 * Math.cos(y / H * Math.PI); const N = (t, y) => [Math.sin(t), k(y), Math.cos(t)]; M.cuad(p(a, Y[j]), p(b, Y[j]), p(b, Y[j + 1]), p(a, Y[j + 1]), { ns: [N(a, Y[j]), N(b, Y[j]), N(b, Y[j + 1]), N(a, Y[j + 1])], uv: [[i * 0.14, Y[j]], [i * 0.14 + 0.12, Y[j]], [i * 0.14 + 0.12, Y[j + 1]], [i * 0.14, Y[j + 1]]] }) } }
  M.mat('madera', '#9a7448'); if (M.lod) { disco(M, 0, H - 0.01, 0, r(H), 14); return }
  disco(M, 0, H - 0.035, 0, r(H) - 0.018, n); disco(M, 0, 0.03, 0, r(0) - 0.015, n, true); M.torno([[r(H), H], [r(H) - 0.018, H], [r(H) - 0.02, H - 0.036]], n); M.mat('liso', '#3a2a1a'); for (let i = -2; i <= 2; i++) M.caja(i * 0.085 - 0.003, H - 0.036, -Math.sqrt(0.042 - (i * 0.085) ** 2), i * 0.085 + 0.003, H - 0.031, Math.sqrt(0.042 - (i * 0.085) ** 2), 'bidft')
  M.mat('metal', '#4a4640'); for (const [y, h] of [[0.03, 0.045], [0.17, 0.035], [0.3, 0.035], [H - 0.335, 0.035], [H - 0.205, 0.035], [H - 0.075, 0.045]]) M.torno([[r(y) + 0.001, y], [r(y) + 0.007, y + 0.002], [r(y + h) + 0.007, y + h - 0.002], [r(y + h) + 0.001, y + h]].slice(1, 3), n)
}
export function construye (M) {
  M.en(-0.45, 0, -0.1, 0.2, () => barril(M)); M.en(0.2, 0, -0.14, 1.1, () => barril(M))
  M.en(0.42, 0.33, 0.3, 0, () => M.gira('z', Math.PI / 2, () => M.gira('y', 0.35, () => barril(M)), [0.43, 0, 0]))
  M.mat('madera', '#6d4e31'); if (!M.lod) for (const x of [0.12, 0.7]) for (const s of [-1, 1]) M.perfil([[-0.0, 0], [0.12, 0], [0, 0.1]].map(p => [p[0] * s + x, p[1]]), 0.3 + s * 0.0 - 0.03, 0.36)
}
