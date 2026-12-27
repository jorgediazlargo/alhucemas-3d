// horneado con herramientas/modelos/escarabajo.py (Volkswagen de 1961-64; toma el color de cada copia; foto 133)
import { modelo } from '../modelos.mjs'
export const copias = [[0, 0, 0, 0, 1, [0.62, 0.66, 0.62, 0]]]
export const { id, instancia, huellaModelo, construye, vistas } = modelo('escarabajo', { vistas: [{ desde: [1.8, 1.6, 3.4], a: [0, 0.6, 0.6], fov: 50, hora: 10.5 }, { desde: [-1.9, 1.6, -3.3], a: [0, 0.65, -0.6], fov: 50, hora: 17.5 }, { desde: [3.3, 1.6, -0.6], a: [0, 0.65, 0], fov: 60, hora: 11 }, { desde: [2.2, 1.5, 2.2], a: [0.6, 0.45, 0.9], fov: 45, hora: 11 }] })
