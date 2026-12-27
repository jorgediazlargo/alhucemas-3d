// horneado con herramientas/modelos/animales.py a partir de gaviota-posada.glb
import { modelo } from '../modelos.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas } = modelo('gaviota_posada', { vistas: [{ desde: [0.64, 0.51, 0.68], a: [0, 0.21, 0], fov: 45, hora: 10.5 }, { desde: [-0.77, 0.51, -0.42], a: [0, 0.21, 0], fov: 45, hora: 17 }] })
