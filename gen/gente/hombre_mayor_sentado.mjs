// Hombre mayor en silla de café, con boina, chaleco y las manos en la garrota. Persona inventada; la hace herramientas/modelos/gente.py
import { persona, SENTADO } from './_persona.mjs'
export const quieto = true
const copias0 = [[-0.6, 0, 0, 0.3, 1, [0.96, 0.95, 0.9, 0]], [0.6, 0, 0, -0.4, 1, [0.78, 0.84, 0.9, 0]]]
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('hombre_mayor_sentado', { quieto, copias: copias0, vistas: SENTADO })
