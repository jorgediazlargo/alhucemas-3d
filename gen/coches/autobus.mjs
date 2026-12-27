// Autobús de línea de los años cuarenta, de morro largo, con escalera y equipaje en la baca. Horneado con herramientas/modelos/autobus.py. La librea es inventada.
import { modelo } from '../modelos.mjs'
export const { id, instancia, huellaModelo, construye, vistas } = modelo('autobus', { vistas: [{ desde: [4.3, 1.7, 6.6], a: [0, 1.3, 0.3], fov: 50, hora: 10.5 }, { desde: [-4.6, 2.6, -6.6], a: [0, 1.4, 0], fov: 50, hora: 17.5 }] })
