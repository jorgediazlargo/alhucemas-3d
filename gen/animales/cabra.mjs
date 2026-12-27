// horneado con herramientas/modelos/animales.py a partir de cabra-parda.glb
import { modelo } from '../modelos.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas } = modelo('cabra', { vistas: [{ desde: [1.42, 0.92, 1.52], a: [0, 0.45, 0], fov: 45, hora: 10.5 }, { desde: [-1.71, 0.92, -0.95], a: [0, 0.45, 0], fov: 45, hora: 17 }] })
