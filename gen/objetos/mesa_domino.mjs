// Mesa cuadrada de madera con una partida de dominó a medias, cuatro sillas de anea, botella y vasos: para la plaza o la puerta de un bar.
import { silla, vaso, botella, barra, entre } from './_mueble.mjs'
export const id = 'mesa_domino'
export const instancia = true
export const huella = [[-0.95, -0.95], [0.95, -0.95], [0.95, 0.95], [-0.95, 0.95]]
export const vistas = [{ desde: [1.4, 1.6, 2.3], a: [0, 0.55, 0], fov: 52, hora: 17 }, { desde: [-0.4, 1.35, 0.85], a: [0, 0.74, 0], fov: 48, hora: 11 }]
export function construye (M, { azar }) {
  for (let i = 0; i < 4; i++) M.en(0, 0, 0, i * Math.PI / 2, () => M.en(entre(azar, -0.08, 0.08), 0, -entre(azar, 0.6, 0.72), entre(azar, -0.25, 0.25), () => silla(M, 'enea', { madera: i % 2 ? '#5d7a63' : '#7a5230' })))
  M.mat('madera', '#8a5f38'); if (M.lod) { M.caja(-0.4, 0.68, -0.4, 0.4, 0.745, 0.4, 'b'); return }
  M.caja(-0.42, 0.72, -0.42, 0.42, 0.745, 0.42); M.mat('madera', '#6f4a2b'); M.caja(-0.36, 0.63, -0.36, 0.36, 0.72, 0.36, 'ab'); for (const x of [-0.33, 0.33]) for (const z of [-0.33, 0.33]) barra(M, [x, 0, z], [x, 0.7, z], 0.024, 0.024, 't')
  const ficha = (x, z, g, pie) => M.en(x, 0.745, z, g, () => { const [a, b, h] = pie ? [0.013, 0.005, 0.048] : [0.012, 0.024, 0.009]; M.mat('liso', '#efe9d8').caja(-a, 0, -b, a, h, b, 'b'); if (!pie) { M.mat('liso', '#23211e'); for (const s of [-1, 1]) M.cuad([-0.005, h + 0.004, s * 0.012 + 0.005], [0.005, h + 0.004, s * 0.012 + 0.005], [0.005, h + 0.004, s * 0.012 - 0.005], [-0.005, h + 0.004, s * 0.012 - 0.005]) } })
  const L = [[-0.2, -0.05, 1.57], [-0.15, -0.05, 1.57], [-0.1, -0.05, 1.57], [-0.062, -0.05, 0], [-0.024, -0.05, 1.57], [0.026, -0.05, 1.57], [0.076, -0.05, 1.57], [0.114, -0.038, 0], [0.114, 0.012, 0], [0.114, 0.06, 0], [0.078, 0.084, 1.57]]; for (const f of L) ficha(...f)
  for (const [k, n] of [[0, 3], [1, 4], [2, 2], [3, 3]]) M.en(0, 0, 0, k * Math.PI / 2, () => { for (let i = 0; i < n; i++) ficha((i - n / 2) * 0.03, 0.33, 0, true) })
  botella(M, -0.27, 0.745, -0.25, '#3c2413', 0.27, 0.036); for (const [x, z] of [[0.28, 0.2], [-0.3, 0.16], [0.24, -0.29]]) vaso(M, x, 0.745, z, { liquido: '#7c2f22', hoja: false, r: 0.029, h: 0.09 })
}
