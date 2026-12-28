// Pescador que descarga: la caja de sardinas en la cabeza, sobre un rodete (muelle, fotos 129 y 147).
import { con, cajaPescado, rodete } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, pose, corte } = con('pescador_caja', 'hombre_camisa', (M, azar, lod) => { rodete(M, 1.73, lod); cajaPescado(M, 0, 1.75, 0.05, 0.1, lod); if (!lod) cajaPescado(M, 0.02, 1.89, 0.05, -0.06, lod) }, { pose: { L: [2.35, 0.75], R: [2.35, 0.75] } })
