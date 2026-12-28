// Hombre con chilaba de rayas y turbante, sentado en silla de café con un vaso de té. Persona inventada; la hace herramientas/modelos/gente.py
import { persona, SENTADO } from './_persona.mjs'
export const quieto = true
const copias0 = [[-0.6, 0, 0, 0.3, 1, [0.93, 0.9, 0.82, 0]], [0.6, 0, 0, -0.4, 1, [0.62, 0.55, 0.46, 0]]]
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('chilaba_sentado', { quieto, copias: copias0, vistas: SENTADO })
