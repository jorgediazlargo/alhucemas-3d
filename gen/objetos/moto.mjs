// Moto ligera de los años cuarenta y cincuenta, monocilíndrica, con sillín de muelles. Horneada con herramientas/modelos/moto.py.
import { modelo } from '../modelos.mjs'
export const { id, instancia, huellaModelo, construye, vistas } = modelo('moto', { vistas: [{ desde: [1.4, 1.4, 1.4], a: [0, 0.45, 0], fov: 45, hora: 10.5 }, { desde: [-1.5, 1.3, -1.3], a: [0, 0.45, 0], fov: 45, hora: 17.5 }] })
