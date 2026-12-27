// horneado con herramientas/modelos/vw_t1.py (Volkswagen T1 de 1963, verde y crema fijos)
import { modelo } from '../modelos.mjs'
export const { id, instancia, huellaModelo, construye, vistas } = modelo('vw_t1', { vistas: [{ desde: [2.0, 1.65, 4.0], a: [0, 0.9, 0.6], fov: 52, hora: 10.5 }, { desde: [-2.4, 1.65, -3.8], a: [0, 0.9, -0.5], fov: 52, hora: 17.5 }, { desde: [3.8, 1.65, -0.4], a: [0, 0.9, 0], fov: 60, hora: 11 }, { desde: [-3.6, 1.65, 1.2], a: [0, 0.9, 0], fov: 60, hora: 16 }] })
