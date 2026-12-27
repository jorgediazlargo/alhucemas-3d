// horneado con herramientas/modelos/animales.py a partir de burro-gris.glb
import { modelo } from '../modelos.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas } = modelo('burro', { vistas: [{ desde: [1.95, 1.25, 2.08], a: [0, 0.75, 0], fov: 45, hora: 10.5 }, { desde: [-2.34, 1.25, -1.30], a: [0, 0.75, 0], fov: 45, hora: 17 }] })
