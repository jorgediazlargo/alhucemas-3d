// Mujer con delantal y escoba, para puertas y aceras. Persona inventada; la hace herramientas/modelos/gente.py
import { persona, DEPIE } from './_persona.mjs'
export const quieto = true
const copias0 = [[-0.6, 0, 0, 0.3, 1, [0.45, 0.55, 0.68, 0]], [0.6, 0, 0, -0.4, 1, [0.66, 0.42, 0.4, 0]]]
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('mujer_puerta', { quieto, copias: copias0, vistas: DEPIE })
