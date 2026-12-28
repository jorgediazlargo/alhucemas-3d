// Horneado con herramientas/modelos/gente.py (cuerpo MakeHuman CC0, ropa propia)
import { persona, SENTADO } from './_persona.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig } = persona('pescador_redes', { quieto, vistas: SENTADO })
