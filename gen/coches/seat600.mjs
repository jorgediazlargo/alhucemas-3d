// horneado con herramientas/modelos/seat600.py (SEAT 600 D; toma el color de cada copia)
import { modelo } from '../modelos.mjs'
export const copias = [[0, 0, 0, 0, 1, [0.80, 0.76, 0.62, 0]]] // crema
export const { id, instancia, huellaModelo, construye, vistas } = modelo('seat600', { vistas: [{ desde: [1.7, 1.6, 3.2], a: [0, 0.6, 0.6], fov: 50, hora: 10.5 }, { desde: [-1.9, 1.6, -3.0], a: [0, 0.65, -0.6], fov: 50, hora: 17.5 }, { desde: [2.9, 1.6, -0.6], a: [0, 0.65, 0], fov: 55, hora: 11 }, { desde: [2.0, 1.5, 1.9], a: [0.6, 0.45, 0.9], fov: 40, hora: 11 }] })
