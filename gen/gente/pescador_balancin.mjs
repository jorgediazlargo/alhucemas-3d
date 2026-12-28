// Mozo con un palo al hombro y dos cestas de pescado colgando.
import { con, cesta } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, pesoPaso, copias } = con('pescador_balancin', 'hombre_camisa', (M, azar, lod) => { M.mat('madera', '#8a6a45').tubo([[0.19, 1.43, -0.86], [0.19, 1.475, 0], [0.19, 1.43, 0.86]], 0.02, 5); for (const s of [-1, 1]) { M.mat('tela', '#7d6f55'); if (!lod) for (const a of [-0.13, 0.13]) M.tubo([[0.19, 1.42, s * 0.8], [0.19 + a, 0.86, s * 0.8]], 0.008, 3); cesta(M, 0.19, 0.6, s * 0.8, 0.2, 0.27, lod) } })
