// Silla suelta de palo y asiento de anea, de las que se sacan a la puerta. Tres pinturas: madera, verde y azul. La silla de _mueble.mjs, con travesaños torneados. Mira a +z.
import { variante, silla } from './_mueble.mjs'
export const id = 'silla'
export const instancia = true
export const variantes = 3
export const huella = [[-0.22, -0.26], [0.22, -0.26], [0.22, 0.22], [-0.22, 0.22]]
export const vistas = [{ desde: [0.9, 1.4, 1.5], a: [0, 0.42, 0], fov: 40, hora: 10.5 }, { desde: [-0.8, 1.2, -1.2], a: [0, 0.42, 0], fov: 42, hora: 17 }]
const P = [['#7a5230', '#cfae6a'], ['#4f6b4c', '#c9a863'], ['#4a6f8f', '#d2b375']]
export function construye (M, { op }) {
  const [madera, asiento] = P[variante(op, 3)]; silla(M, 'enea', { madera, asiento }); if (M.lod) return
  M.mat('madera', madera); for (const s of [-1, 1]) M.cilindro(s * 0.175, 0.865, -0.236, 0.02, 0.895, 0.012, 7) // remates del respaldo
  M.mat('tela', '#a8874a'); for (let i = 1; i < 6; i++) { const t = i / 6; for (const [x, z, dx, dz] of [[0, 0.2, 1, 0], [0, -0.19, 1, 0]]) M.cuad([x - dx * 0.2 * t, 0.4595 - 0.011 * (1 - t), z * t], [x + dx * 0.2 * t, 0.4595 - 0.011 * (1 - t), z * t], [x + dx * 0.2 * t, 0.4595 - 0.011 * (1 - t), z * t - Math.sign(z) * 0.006], [x - dx * 0.2 * t, 0.4595 - 0.011 * (1 - t), z * t - Math.sign(z) * 0.006], { n: [0, 1, 0] }) } // vueltas de la anea
}
