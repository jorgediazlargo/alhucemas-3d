// Mujer con la cesta de la compra o del pescado en la cabeza. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, cesta, rodete, CABEZA } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('mujer_cesta', 'mujer_haik', [
  { h: CABEZA, dibuja: (M, lod, p) => { const [x, y, z] = p(CABEZA, [0, 0.225, 0]); rodete(M, x, y, z, lod); cesta(M, x, y + 0.015, z, 0.24, 0.2, lod, '#b2935f', '#7f9468') } }
])
