// Farola de paseo: pedestal y fuste acanalado de fundición verde oscuro, collarín y globo opal. Es la hermana mayor de las del parque (heroes/parque.mjs).
import { opal } from './_mueble.mjs'
export const id = 'farola_globo'
export const instancia = true
export const huella = [[-0.22, -0.22], [0.22, -0.22], [0.22, 0.22], [-0.22, 0.22]]
const Y = 3.18
export const luces = [[0, Y + 0.42, 0, 1.1]]
export const vistas = [{ desde: [2.6, 1.65, 3.4], a: [0, 1.75, 0], fov: 50, hora: 16 }, { desde: [0.9, 2.6, 1.3], a: [0, 2.95, 0], fov: 50, hora: 11 }, { desde: [0.9, 1.2, 1.3], a: [0, 0.6, 0], fov: 50, hora: 17 }]
export function construye (M) {
  const V = '#33423b'
  if (M.lod) { M.mat('metal', V).torno([[0.16, 0], [0.08, 0.8], [0.04, 2.7], [0.1, Y - 0.2]], 8); opal(M, 0, Y, 0, 0.21); return }
  M.mat('sillar', '#cfc5b2').caja(-0.22, -0.3, -0.22, 0.22, 0.14, 0.22, 'b')
  M.mat('metal', V).torno([[0.17, 0.14], [0.17, 0.2], [0.135, 0.25], [0.12, 0.3]], 8)
  for (let i = 0; i < 8; i++) M.en(0, 0, 0, (i + 0.5) * Math.PI / 4, () => { const a = 0.05; const r = 0.111; M.cuad([-a, 0.3, r], [a, 0.3, r], [a * 0.86, 0.78, r * 0.86], [-a * 0.86, 0.78, r * 0.86]); M.caja(-0.026, 0.38, r * 0.9, 0.026, 0.7, r * 0.99, 'tb') }) // pedestal ochavado con entrepaños
  M.torno([[0.096, 0.78], [0.125, 0.82], [0.125, 0.85], [0.08, 0.9], [0.066, 0.96], [0.085, 0.99], [0.055, 1.03]], 10)
  const n = 16; const f = (k, y, r) => { const q = r * (k % 2 ? 0.8 : 1); return [Math.sin(k / n * 6.28319) * q, y, Math.cos(k / n * 6.28319) * q] } // acanalado
  for (let i = 0; i < n; i++) for (const [y0, r0, y1, r1] of [[1.03, 0.055, 2.55, 0.04]]) M.cuad(f(i, y0, r0), f(i + 1, y0, r0), f(i + 1, y1, r1), f(i, y1, r1))
  M.torno([[0.04, 2.55], [0.065, 2.58], [0.065, 2.62], [0.035, 2.67], [0.035, 2.76], [0.06, 2.82], [0.1, 2.88], [0.135, 2.93], [0.14, 2.985], [0.115, 2.995]], 10)
  for (let i = 0; i < 4; i++) M.en(0, 0, 0, i * Math.PI / 2, () => M.tubo([[0, 2.62, 0.05], [0, 2.68, 0.11], [0, 2.78, 0.13], [0, 2.86, 0.09]], 0.009, 4)) // hojas del collarín
  opal(M, 0, Y, 0, 0.215, 12); M.mat('metal', V).torno([[0.05, Y + 0.205], [0.05, Y + 0.225], [0.015, Y + 0.245], [0.018, Y + 0.27], [0, Y + 0.3]], 6)
}
