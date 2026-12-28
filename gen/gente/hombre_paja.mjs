// Jornalero con sombrero de paja de ala ancha y un saco al hombro.
import { con } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, pose, corte } = con('hombre_paja', 'hombre_camisa', (M, azar, lod) => {
  M.en(0, 0, 0.04, 0, () => { M.mat('tela', '#d3b877').torno([[0.24, 1.645], [0.11, 1.675], [0.1, 1.79], [0.04, 1.81], [0, 1.81]], lod ? 7 : 14); if (lod) return; M.mat('tela', '#a88f58').torno([[0.1, 1.66], [0.24, 1.64]], 14); M.mat('tela', '#3b2f2a').torno([[0.113, 1.68], [0.11, 1.71]], 14) })
const R = [0.01, 0.10, 0.13, 0.135, 0.12, 0.07, 0.03, 0.055]; M.mat('tela', '#b7a27a').tubo([[0.2, 1.42, -0.47], [0.2, 1.45, -0.44], [0.2, 1.52, -0.3], [0.2, 1.575, -0.1], [0.2, 1.565, 0.08], [0.2, 1.51, 0.19], [0.2, 1.47, 0.24], [0.2, 1.43, 0.29]], i => R[i], lod ? 5 : 9)
}, { pose: { L: [0.55, 1.95] } })
