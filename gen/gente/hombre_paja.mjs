// Jornalero con sombrero de paja de ala ancha y un saco al hombro.
import { con } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, pesoPaso, copias } = con('hombre_paja', 'hombre_camisa', (M, azar, lod) => {
  M.en(0, 0, 0.04, 0, () => { M.mat('tela', '#d3b877').torno([[0.24, 1.645], [0.11, 1.675], [0.1, 1.79], [0.04, 1.81], [0, 1.81]], lod ? 7 : 14); if (lod) return; M.mat('tela', '#a88f58').torno([[0.1, 1.66], [0.24, 1.64]], 14); M.mat('tela', '#3b2f2a').torno([[0.113, 1.68], [0.11, 1.71]], 14) })
  M.mat('tela', '#b7a27a').tubo([[0.2, 1.47, -0.42], [0.2, 1.57, -0.2], [0.2, 1.57, 0.12], [0.2, 1.5, 0.32]], 0.125, lod ? 5 : 8)
})
