// horneado con herramientas/modelos/animales.py a partir de gato-tumbado.glb
import { modelo } from '../modelos.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas } = modelo('gato', { vistas: [{ desde: [0.60, 0.23, 0.64], a: [0, 0.05, 0], fov: 45, hora: 10.5 }, { desde: [-0.72, 0.23, -0.40], a: [0, 0.05, 0], fov: 45, hora: 17 }] })
