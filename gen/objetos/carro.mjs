// Carro de varas de dos ruedas (el burro iría hacia +z), con tentemozos para tenerse solo. Horneado con herramientas/modelos/carro.py.
import { modelo } from '../modelos.mjs'
export const { id, instancia, huellaModelo, construye, vistas } = modelo('carro', { vistas: [{ desde: [2.8, 1.65, 3.0], a: [0, 0.75, 0], fov: 50, hora: 10.5 }, { desde: [-2.8, 1.65, -3.4], a: [0, 0.8, 0], fov: 45, hora: 17.5 }] })
