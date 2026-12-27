// Camión de morro largo con toldo de lona, de los años cuarenta, aún corriente en 1965. Horneado con herramientas/modelos/camion.py. Foto 101.
import { modelo } from '../modelos.mjs'
export const { id, instancia, huellaModelo, construye, vistas } = modelo('camion', { vistas: [{ desde: [3.6, 1.7, 5.6], a: [0, 1.2, 0.3], fov: 50, hora: 10.5 }, { desde: [-4, 1.7, -5.6], a: [0, 1.2, 0], fov: 50, hora: 17.5 }] })
