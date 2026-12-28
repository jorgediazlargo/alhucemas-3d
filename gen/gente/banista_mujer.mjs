// Bañista adulta de pie, con bañador entero de faldita (color de cada copia). Persona inventada; la hace herramientas/modelos/gente.py
import { persona, DEPIE } from './_persona.mjs'
export const quieto = true
const copias0 = [[-0.6, 0, 0, 0.3, 1, [0.25, 0.4, 0.62, 0]], [0.6, 0, 0, -0.4, 1, [0.75, 0.25, 0.2, 0]]]
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('banista_mujer', { quieto, copias: copias0, vistas: DEPIE })
