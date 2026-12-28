// Adulta sentada en la toalla, con vestido playero de tirantes y sombrero de paja (vestido y toalla toman el color de cada copia). Persona inventada; la hace herramientas/modelos/gente.py
import { persona, SENTADO } from './_persona.mjs'
export const quieto = true
const copias0 = [[-0.8, 0, 0, 0.3, 1, [0.45, 0.62, 0.75, 0]], [0.8, 0, 0, -0.4, 1, [0.92, 0.6, 0.45, 0]]]
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('banista_sentada', { quieto, copias: copias0, vistas: SENTADO })
