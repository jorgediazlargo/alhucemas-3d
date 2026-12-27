// Hamaca de playa: tijera de madera y lona a rayas con comba. Mira a +z. Tres colores.
import { variante, tela, barra } from './_mueble.mjs'
export const id = 'hamaca_playa'
export const instancia = true
export const variantes = 3
export const huella = [[-0.34, -0.55], [0.34, -0.55], [0.34, 0.6], [-0.34, 0.6]]
export const vistas = [{ desde: [1.3, 1.3, 1.7], a: [0, 0.42, 0], fov: 48, hora: 16 }, { desde: [-1.2, 1.2, -1.5], a: [0, 0.42, 0], fov: 48, hora: 11 }]
export const RAYAS = [['#c2402e', '#f1e7cf', '#d9a63a'], ['#2f6ea6', '#f1e7cf', '#7fa7c0'], ['#3f8b62', '#f1e7cf', '#c9b04a']]
export function hamaca (M, c) {
  const m = '#b58a55'; const A = [0.3, 0.6]; const T = [0.93, -0.5]; const f = (u, v) => { const y = A[0] + (T[0] - A[0]) * v; const z = A[1] - 0.03 + (T[1] - A[1]) * v; const s = Math.sin(Math.pow(v, 0.8) * Math.PI); return [(u * 2 - 1) * 0.245, y - 0.2 * s, z - 0.05 * s] }
  if (M.lod) { tela(M, (u, v) => f(u, v), 1, 3, () => c[0]); M.mat('madera', m); for (const s of [-0.28, 0.28]) { M.caja(s - 0.015, 0, -0.5, s + 0.015, 0.04, 0.55, 'bft'); barra(M, [s, 0.02, 0.5], [s, 0.95, -0.5], 0.014, 0.02, 't') } return }
  M.mat('madera', m); for (const s of [-1, 1]) { barra(M, [s * 0.275, 0.015, 0.42], [s * 0.275, 0.95, -0.52], 0.013, 0.023); barra(M, [s * 0.305, 0.015, -0.52], [s * 0.305, 0.32, 0.62], 0.013, 0.023); barra(M, [s * 0.32, 0.5, -0.06], [s * 0.32, 0.13, -0.3], 0.011, 0.016); M.mat('metal', '#55524b').esfera(s * 0.333, 0.17, 0.05, 0.012, 5); M.mat('madera', m) }
  for (const [y, z, w] of [[0.93, -0.5, 0.29], [0.31, 0.585, 0.32], [0.04, 0.4, 0.27], [0.045, -0.42, 0.3]]) M.tubo([[-w, y, z], [w, y, z]], 0.015, 6)
  tela(M, f, 9, 8, i => c[[0, 1, 0, 1, 2, 1, 0, 1, 0][i]])
}
export function construye (M, { op }) { hamaca(M, RAYAS[variante(op, 3)]) }
