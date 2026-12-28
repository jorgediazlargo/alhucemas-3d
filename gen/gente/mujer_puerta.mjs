// Mujer con la escoba, para puertas y aceras. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, MANO_D } from './_carga.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('mujer_puerta', 'mujer_puerta', [
  { h: MANO_D, dibuja: (M, lod, p) => { const [x, y, z] = p(MANO_D, [-0.08, 0, 0]); M.mat('madera', '#b08d5e').tubo([[x + 0.02, y + 0.5, z - 0.03], [x - 0.05, 0.3, z + 0.1]], 0.013, lod ? 3 : 6); M.mat('tela', '#c2a25c').tubo([[x - 0.05, 0.34, z + 0.1], [x - 0.054, 0.26, z + 0.107], [x - 0.066, 0.02, z + 0.13]], i => [0.02, 0.04, 0.085][i], lod ? 4 : 8) } }
], { quieto: true })
