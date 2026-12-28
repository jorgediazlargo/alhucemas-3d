// Niño con la caña al hombro y un cubo, camino del espigón.
import { con } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, pose, corte } = con('nino_cana', 'nino', (M, azar, lod) => { M.mat('madera', '#b79a5e').tubo([[0.15, 0.75, 0.42], [0.14, 1.12, 0], [0.12, 2.3, -1.35]], lod ? 0.03 : 0.012, 4); M.en(-0.2, 0.36, 0.1, 0, () => { M.mat('pintura', '#c9553f').torno([[0.075, 0], [0.105, 0.2], [0.09, 0.2], [0, 0.14]], lod ? 6 : 10) }) }, { pose: { L: [0.45, 1.6] } })
