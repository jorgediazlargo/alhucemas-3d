// Niño con la caña al hombro y un cubo, camino del espigón. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, cubo, MANO_D, MANO_I } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('nino_cana', 'nino', [
  { h: MANO_D, dibuja: (M, lod, p) => { const [x, y, z] = p(MANO_D, [-0.07, 0, 0]); M.mat('madera', '#b79a5e').tubo([[x, y - 0.2, z + 0.34], [x, y, z], [x + 0.02, y + 1.15, z - 1.95]], i => lod ? 0.018 : [0.011, 0.01, 0.003][i], lod ? 3 : 5) } },
  { h: MANO_I, dibuja: (M, lod, p) => { const [x, y, z] = p(MANO_I, [0.065, 0, 0]); cubo(M, x, y - 0.28, z, 0.1, lod, 'pintura', '#c9553f') } }
])
