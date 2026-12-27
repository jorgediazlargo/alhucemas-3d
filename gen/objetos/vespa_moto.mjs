// Vespa con parrilla delantera y asiento corrido. Horneada con herramientas/modelos/vespa_moto.py. Toma el color de cada copia.
import { modelo } from '../modelos.mjs'
export const { id, instancia, huellaModelo, construye, vistas } = modelo('vespa_moto', { vistas: [{ desde: [1.5, 1.5, 1.7], a: [0, 0.5, 0], fov: 45, hora: 10.5 }, { desde: [-1.6, 1.4, -1.5], a: [0, 0.5, 0], fov: 45, hora: 17.5 }] })
export const copias = [[0, 0, 0, 0, 1, [0.42, 0.58, 0.55, 0]], [-1.0, 0, -0.7, 0.2, 1, [0.80, 0.77, 0.68, 0]], [1.1, 0, -1.0, -0.2, 1, [0.45, 0.47, 0.48, 0]]]
