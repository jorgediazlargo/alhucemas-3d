// Mujer sentada con el bolso en el regazo. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, CADERA } from './_carga.mjs'
import { SENTADO } from './_persona.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('mujer_sentada', 'mujer_sentada', [
  { h: CADERA, dibuja: (M, lod, p) => { const [x, y, z] = p(0); M.en(x + 0.02, y + 0.085, z + 0.27, 0.12, () => { M.mat('tela', '#4a3226').caja(-0.12, -0.04, -0.035, 0.12, 0.1, 0.035, ''); if (!lod) M.tubo([[-0.08, 0.09, 0], [-0.065, 0.15, 0.01], [0, 0.175, 0.012], [0.065, 0.15, 0.01], [0.08, 0.09, 0]], 0.007, 5) }) } }
], { quieto: true, vistas: SENTADO })
