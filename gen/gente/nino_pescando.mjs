// Niño de pie, vestido y descalzo, con sombrero de paja y caña; el sedal baja por delante del borde (+z). Persona inventada; la hace herramientas/modelos/gente.py
import { persona, DEPIE } from './_persona.mjs'
export const quieto = true
const copias0 = [[-0.6, 0, 0, 0.3, 1, [0.95, 0.93, 0.86, 0]], [0.6, 0, 0, -0.4, 1, [0.6, 0.72, 0.8, 0]]]
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('nino_pescando', { quieto, copias: copias0, vistas: DEPIE })
