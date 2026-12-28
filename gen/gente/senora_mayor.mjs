// Persona inventada, a la europea de los años 60. La hace herramientas/modelos/gente.py
import { persona } from './_persona.mjs'
const copias0 = [[0, 0, 0, 0, 1, [0.55, 0.55, 0.6, 0]], [-1.1, 0, -0.5, 0, 1, [0.7, 0.62, 0.68, 1.57]], [1.1, 0, -0.5, 0, 1, [0.4, 0.42, 0.5, 4.71]]]
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('senora_mayor', { copias: copias0 })
