// Ropa tendida: cuerda de 4 m entre dos palos con sábanas, un pantalón de faena, paños y pinzas; un poco de viento.
import { tela, doble } from './_mueble.mjs'
export const id = 'ropa_tendida'
export const instancia = true
export const huella = [[-2.05, -0.15], [2.05, -0.15], [2.05, 0.15], [-2.05, 0.15]]
export const vistas = [{ desde: [2, 1.65, 4.2], a: [0, 1.15, 0], fov: 52, hora: 11 }, { desde: [-1.8, 1.6, -2.6], a: [0, 1.2, 0], fov: 55, hora: 16 }]
const Y = x => 1.86 + 0.13 * (x * x / 4 - 1) + 0.0
export function construye (M) {
  const lej = M.lod; for (const s of [-1, 1]) { M.mat('madera', '#a08560'); lej ? M.caja(s * 2 - 0.03, 0, -0.03, s * 2 + 0.03, 1.95, 0.03, 'ab') : M.tubo([[s * 2.02, -0.2, 0], [s * 2, 1, 0.01], [s * 2, 1.98, 0]], i => 0.034 - i * 0.004, 6) }
  if (!lej) M.mat('tela', '#d8cfb8').tubo(Array.from({ length: 13 }, (_, i) => { const x = -2 + i / 3; return [x, Y(x), 0] }), 0.006, 3)
  const pano = (x0, w, h, c, n, m, k, raya) => { tela(M, (u, v) => { const x = x0 + w * u; const q = 1 - v; return [x - 0.02 * Math.sin(q * 3 + k), Y(x) - h * q + 0.02 * q * Math.sin(u * 7 + k), 0.012 + q * (0.1 + 0.05 * Math.sin(u * 9 + k)) + 0.018 * Math.sin(u * 21 + k) * q] }, lej ? Math.max(1, n >> 2) : n, lej ? 1 : m, (i, j) => raya && !lej && (j === 0 || j === m - 2) ? raya : c)
    tela(M, (u, v) => { const x = x0 + w * u; return [x, Y(x) - 0.11 * (1 - v) + 0.004, -0.012 - 0.012 * (1 - v)] }, lej ? 1 : Math.ceil(n / 2), 1, () => c); if (lej) return; M.mat('madera', '#c9a878'); for (const e of w > 0.9 ? [0.04, 0.5, 0.96] : [0.08, 0.92]) { const x = x0 + w * e; M.caja(x - 0.007, Y(x) - 0.05, -0.022, x + 0.007, Y(x) + 0.03, 0.026, 'b') } }
  pano(-1.86, 1.35, 1.15, '#f2efe6', 10, 5, 0); pano(-0.42, 0.42, 0.55, '#c9dbe4', 4, 4, 2, '#5f8fae'); pano(0.94, 0.95, 1.2, '#f0e9da', 8, 6, 4, '#b5564a')
  // pantalón de mono colgado por la cintura
  M.en(0.47, Y(0.47), 0.02, 0, () => { if (lej) { M.mat('tela', '#5f7f9c'); for (const s of [-1, 1]) doble(M, [s * 0.12 - 0.09, -0.98, 0.06], [s * 0.12 + 0.09, -0.98, 0.06], [s * 0.11 + 0.11, 0, 0], [s * 0.11 - 0.11, 0, 0]); return } const c = '#5f7f9c'; tela(M, (u, v) => { const q = 1 - v; return [(u * 2 - 1) * (0.2 + 0.05 * q), -0.29 * q - 0.05 * q * Math.sin(u * Math.PI), 0.02 + q * 0.03 + 0.014 * Math.sin(u * 16) * (0.4 + q)] }, 6, 2, () => c); for (const s of [-1, 1]) tela(M, (u, v) => { const q = 1 - v; return [s * (0.125 + 0.015 * q) + (u * 2 - 1) * (0.125 - 0.03 * q), -0.27 - 0.7 * q + 0.012 * Math.sin(u * 5 + s), 0.05 + 0.05 * q + (0.028 + 0.012 * q) * Math.sin(u * Math.PI) + 0.012 * Math.sin(q * 8 + s)] }, 4, 4, (a, b) => b ? c : '#567490'); M.mat('madera', '#c9a878'); for (const x of [-0.2, 0.2]) M.caja(x - 0.007, -0.05, -0.012, x + 0.007, 0.035, 0.05, 'b') })
}
