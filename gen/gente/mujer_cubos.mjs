// Mujer con un cubo de cinc: el agua o el pescado de casa. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, cubo, MANO_I } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('mujer_cubos', 'mujer_falda', [
  { h: MANO_I, dibuja: (M, lod, p) => { const [x, y, z] = p(MANO_I, [0.085, 0, 0]); cubo(M, x, y - 0.385, z + 0.01, 0.135, lod) } }
])
