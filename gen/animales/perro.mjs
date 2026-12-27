// horneado con herramientas/modelos/animales.py a partir de perro-pardo.glb
import { modelo } from '../modelos.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas } = modelo('perro', { vistas: [{ desde: [1.12, 0.69, 1.20], a: [0, 0.32, 0], fov: 45, hora: 10.5 }, { desde: [-1.35, 0.69, -0.75], a: [0, 0.32, 0], fov: 45, hora: 17 }] })
