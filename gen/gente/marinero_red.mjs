// Marinero con la red echada al hombro, camino del barco.
import { con } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, pose, corte } = con('marinero_red', 'pescador', (M, azar, lod) => {
  M.mat('tela', '#5b4030'); const n = lod ? 1 : 4; for (let i = 0; i < n; i++) { const k = i * 0.035; M.tubo([[0.17 + k * 0.5, 0.78 + k * 2, 0.2 + k * 0.4], [0.19 + k * 0.4, 1.2, 0.2], [0.17 + k * 0.6, 1.49 + k * 0.3, 0.02], [0.17 + k * 0.7, 1.2, -0.2 - k * 0.3], [0.15 + k, 0.62 + k * 2, -0.24]], lod ? 0.1 : 0.062, 6) }
  if (!lod) { M.mat('corteza', '#b08a5a'); for (let i = 0; i < 5; i++) M.caja(0.23, 0.82 + i * 0.12, 0.2, 0.29, 0.86 + i * 0.12, 0.27, '') }
}, { pose: { L: [0.35, 1.5] } })
