// Persona inventada, a la europea de los años 60. La hace herramientas/modelos/gente.py
import { persona } from './_persona.mjs'
const copias0 = [[0, 0, 0, 0, 1, [0.98, 0.97, 0.94, 0]], [-1.1, 0, -0.5, 0, 1, [0.72, 0.86, 0.92, 1.57]], [1.1, 0, -0.5, 0, 1, [0.98, 0.88, 0.62, 4.71]]]
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('mujer_vestido', { copias: copias0 })
