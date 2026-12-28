// Hombre mayor con boina, sentado en silla de enea, con la garrota. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, silla, SUELO, MANO_D } from './_carga.mjs'
import { SENTADO } from './_persona.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('hombre_mayor_sentado', 'hombre_mayor_sentado', [
  { h: SUELO, dibuja: (M, lod, p) => { const [x, y, z] = p(0); M.en(x, 0, z, 0, () => silla(M, lod, { y: y - 0.115 })) } },
  { h: SUELO, dibuja: (M, lod, p) => { const [x, y, z] = p(0); if (!lod) M.mat('madera', '#5d432b').tubo([[x - 0.3, 0, z + 0.36], [x - 0.24, 0.42, z + 0.24], [x - 0.215, 0.66, z + 0.18], [x - 0.21, 0.705, z + 0.14], [x - 0.21, 0.69, z + 0.09]], 0.011, 6) } }
], { quieto: true, vistas: SENTADO })
