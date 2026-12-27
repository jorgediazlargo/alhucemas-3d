// Persona inventada, a la europea de los años 60. La hace herramientas/modelos/gente_europea.py
import { persona } from './_persona.mjs'
const vistas0 = [{ desde: [0.35, 1.3, 1.5], a: [0, 1.02, 0], fov: 32, hora: 10.5 }, { desde: [3.2, 1.4, 1], a: [0, 0.62, 0], fov: 42, hora: 10.5 }, { desde: [0.9, 1.5, 2.8], a: [0, 0.65, 0], fov: 38, hora: 10.5 }, { desde: [-1.8, 1.5, -2.4], a: [0, 0.65, 0], fov: 38, hora: 17 }]
const copias0 = [[0, 0, 0, 0, 1, [0.95, 0.62, 0.62, 0]], [-1.1, 0, -0.5, 0, 1, [0.62, 0.76, 0.95, 1.57]], [1.1, 0, -0.5, 0, 1, [0.96, 0.88, 0.6, 4.71]]]
export const { id, instancia, huellaModelo, construye, pesoPaso, vistas, copias } = persona('nina', { copias: copias0, vistas: vistas0 })
