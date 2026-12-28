// Vendedor con chilaba y turbante, sentado en un banquillo. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, taburete, SUELO } from './_carga.mjs'
import { SENTADO } from './_persona.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('vendedor_sentado', 'chilaba_turbante', [
  { h: SUELO, dibuja: (M, lod, p) => { const [x, y, z] = p(0); M.en(x, 0, z, 0, () => taburete(M, lod, y - 0.115)) } }
], { quieto: true, vistas: SENTADO })
