// Mozo con un palo al hombro y dos cestas de pescado colgando. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, cesta, ESPALDA } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('pescador_balancin', 'pescador_balancin', [
  { h: ESPALDA, dibuja: (M, lod, p) => { const [x, y, z] = p(6, [0.09, 0.075, 0]); M.mat('madera', '#8a6a45').tubo([[x, y - 0.045, z - 0.86], [x, y, z], [x, y - 0.045, z + 0.86]], 0.02, lod ? 4 : 7); for (const s of [-1, 1]) { M.mat('tela', '#7d6f55'); if (!lod) for (const a of [-0.13, 0.13]) M.tubo([[x, y - 0.05, z + s * 0.8], [x + a, y - 0.6, z + s * 0.8]], 0.008, 3); cesta(M, x, y - 0.86, z + s * 0.8, 0.2, 0.27, lod) } } }
])
