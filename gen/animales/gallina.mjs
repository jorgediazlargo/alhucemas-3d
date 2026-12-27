// Gallina de corral (el plumaje toma el color de cada copia). La hace herramientas/modelos/gallina.py
import { modelo } from '../modelos.mjs'
export const quieto = true
export const copias = [[-0.25, 0, 0, 0.6, 1, [0.96, 0.94, 0.88, 0]], [0.3, 0, -0.1, -0.7, 1, [0.62, 0.36, 0.18, 0]], [0.05, 0, -0.55, 2.2, 0.95, [0.2, 0.19, 0.2, 0]]]
export const { id, instancia, huellaModelo, construye, vistas } = modelo('gallina', { vistas: [{ desde: [0.35, 0.6, 1.15], a: [0, 0.17, -0.1], fov: 44, hora: 10.5 }, { desde: [-1.0, 0.45, -0.5], a: [0, 0.17, -0.1], fov: 44, hora: 17 }, { desde: [1.6, 1.6, 1.6], a: [0, 0.15, 0], fov: 32, hora: 12 }] })
