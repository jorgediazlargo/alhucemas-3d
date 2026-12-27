// Puesto ambulante de fruta y verdura con toldo a rayas; el género mira a +z y a −z, las varas salen por −x. Horneado con herramientas/modelos/puesto_fruta.py. Fotos 59 y 60.
import { modelo } from '../modelos.mjs'
export const { id, instancia, huellaModelo, construye, vistas } = modelo('puesto_fruta', { vistas: [{ desde: [1.6, 1.65, 2.6], a: [0.1, 1.05, 0], fov: 52, hora: 10.5 }, { desde: [-2.2, 1.65, -2.2], a: [0, 1.0, 0], fov: 52, hora: 17.5 }] })
