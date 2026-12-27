// Toldo de playa: lona sobre cuatro palos con vientos, esterilla, dos hamacas y una silla. Tres colores.
import { variante, tela, silla, cesto } from './_mueble.mjs'
import { hamaca, RAYAS } from './hamaca_playa.mjs'
export const id = 'toldo_playa'
export const instancia = true
export const variantes = 3
export const huella = [[-1.6, -1.3], [1.6, -1.3], [1.6, 1.3], [-1.6, 1.3]]
export const vistas = [{ desde: [3.4, 1.65, 5], a: [0, 1, 0], fov: 50, hora: 16 }, { desde: [-3, 3.6, 3.6], a: [0, 1.2, 0], fov: 50, hora: 11 }]
export function construye (M, { op }) {
  const v = variante(op, 3); const [A, B] = [['#e6d9b8', '#c9a86a'], ['#3d74a6', '#f1ead6'], ['#c4553a', '#f1ead6']][v]; const X = 1.5; const Z = 1.2; const lej = M.lod; const alto = z => 2.06 - 0.14 * z / Z // cae hacia el mar
  tela(M, (u, w) => { const x = (u * 2 - 1) * (X + 0.1); const z = (Z + 0.08) * (1 - 2 * w); const c = Math.sin(u * Math.PI) * Math.sin(w * Math.PI); const b = Math.max(Math.sin(u * Math.PI), Math.sin(w * Math.PI)); return [x, alto(z) + 0.02 - 0.16 * c - 0.05 * b, z] }, lej ? 3 : 10, lej ? 1 : 5, i => i % 2 ? B : A)
  for (const s of [1, -1]) tela(M, (u, w) => [(u * 2 - 1) * (X + 0.1) * s, alto(s * Z) - 0.03 - 0.05 * Math.sin(u * Math.PI) - (1 - w) * (0.2 + 0.02 * Math.sin(u * 31)), s * (Z + 0.085 + 0.02 * (1 - w))], lej ? 1 : 10, 1, i => i % 2 ? A : B)
  for (const x of [-X, X]) for (const z of [-Z, Z]) { M.mat('corteza', '#b39668'); if (lej) { M.caja(x - 0.03, -0.1, z - 0.03, x + 0.03, 2, z + 0.03, z > 0 ? 'abt' : 'abf'); continue } M.tubo([[x, -0.2, z], [x + 0.02, 1, z], [x, alto(z) + 0.12, z]], i => 0.036 - i * 0.005, 6); M.mat('tela', '#cbb88c').tubo([[x, alto(z), z], [x + Math.sign(x) * 0.6, 0.03, z + Math.sign(z) * 0.5]], 0.007, 3); M.mat('madera', '#8a6a42').cilindro(x + Math.sign(x) * 0.6, -0.1, z + Math.sign(z) * 0.5, 0.013, 0.12, 0.018, 4) }
  M.mat('tela', '#cdb27a').cuad([-1.1, 0.025, 1], [1.1, 0.025, 1], [1.1, 0.025, -0.9], [-1.1, 0.025, -0.9])
  M.en(-0.62, 0, 0.1, 0.15, () => hamaca(M, RAYAS[v])); if (lej) return; M.en(0.25, 0, 0, -0.12, () => hamaca(M, RAYAS[(v + 1) % 3])); M.en(1.05, 0, -0.2, -0.5, () => silla(M, 'tijera', { madera: '#cfc4a6' })); M.en(0.85, 0, 0.75, 0.3, () => cesto(M, 0.19, 0.26, {  asas: 0.16, fondo: 0.75 }))
}
