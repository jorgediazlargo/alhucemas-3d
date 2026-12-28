// Pescador que descarga: la caja de sardinas en la cabeza, sobre un rodete (muelle, fotos 129 y 147). Cuerpo y ropa: herramientas/modelos/gente.py
import { con, cajaPescado, rodete, CABEZA } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('pescador_caja', 'pescador', [
  { h: CABEZA, dibuja: (M, lod, p) => { const [x, y, z] = p(CABEZA, [0, 0.215, 0.01]); rodete(M, x, y, z, lod); cajaPescado(M, x, y + 0.02, z, 0.1, lod); if (!lod) cajaPescado(M, x + 0.02, y + 0.16, z, -0.06, lod) } }
])
