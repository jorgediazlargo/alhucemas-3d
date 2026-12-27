// Carretón de mano con dos cajas de tomates y una espuerta de patatas; se empuja por las varas (−z). Horneado con herramientas/modelos/carro_mano.py. Foto 100.
import { modelo } from '../modelos.mjs'
export const { id, instancia, huellaModelo, construye, vistas } = modelo('carro_mano', { vistas: [{ desde: [1.6, 1.65, 2.0], a: [0, 0.4, 0.1], fov: 48, hora: 10.5 }, { desde: [-1.7, 1.5, -1.6], a: [0, 0.4, 0.1], fov: 48, hora: 17.5 }] })
