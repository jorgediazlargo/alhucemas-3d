// Persona inventada, a la europea de los años 60. La hace herramientas/modelos/gente.py
import { persona } from './_persona.mjs'
export const quieto = true
const vistas0 = [{ desde: [0.5, 1.55, 2], a: [0, 1.0, 0], fov: 34, hora: 10.5 }, { desde: [2.9, 1.4, 1.2], a: [0, 0.75, 0], fov: 42, hora: 10.5 }, { desde: [0.8, 1.6, 3.2], a: [0, 0.85, 0], fov: 38, hora: 10.5 }, { desde: [-1.9, 1.6, -2.6], a: [0, 0.85, 0], fov: 38, hora: 17 }]
const copias0 = [[-0.65, 0, 0, 0.3, 1, [0.98, 0.96, 0.9, 0]], [0.65, 0, 0, -0.5, 1, [0.95, 0.8, 0.74, 0]]]
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('mujer_sentada', { quieto: true, copias: copias0, vistas: vistas0 })
