// Camarero con la bandeja. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, MANO_I } from './_carga.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('camarero', 'hombre_camisa', [
  { h: MANO_I, dibuja: (M, lod, p) => { const [x, y, z] = p(MANO_I, [0.07, 0, 0]); M.mat('metal', '#83878a').cilindro(x - 0.1, y - 0.14, z + 0.02, 0.17, y - 0.128, 0.175, lod ? 7 : 20) } }
], { quieto: true })
