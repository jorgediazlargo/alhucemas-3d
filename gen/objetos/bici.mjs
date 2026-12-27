// Bicicleta de paseo con guardabarros, cubrecadena y parrilla. Horneada con herramientas/modelos/bici.py. Foto 133.
import { modelo } from '../modelos.mjs'
export const { id, instancia, huellaModelo, construye, vistas } = modelo('bici', { vistas: [{ desde: [1.7, 1.5, 1.6], a: [0, 0.45, 0], fov: 45, hora: 10.5 }, { desde: [-1.9, 1.2, -1.1], a: [0, 0.45, 0], fov: 45, hora: 17.5 }] })
export const copias = [[0, 0, 0, 0, 1, [0.12, 0.13, 0.14, 0]], [-0.75, 0, -0.5, 0.2, 1, [0.12, 0.26, 0.16, 0]], [0.8, 0, -0.9, -0.2, 1, [0.36, 0.08, 0.07, 0]]]
