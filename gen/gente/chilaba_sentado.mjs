// Hombre con chilaba de rayas y turbante, sentado en silla de café. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, silla, SUELO } from './_carga.mjs'
import { SENTADO } from './_persona.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('chilaba_sentado', 'chilaba_sentado', [
  { h: SUELO, dibuja: (M, lod, p) => { const [x, y, z] = p(0); M.en(x, 0, z, 0, () => silla(M, lod, { y: y - 0.115 })) } }
], { quieto: true, vistas: SENTADO })
