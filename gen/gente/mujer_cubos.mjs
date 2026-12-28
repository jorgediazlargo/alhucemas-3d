// Mujer con el bolso y un cubo de cinc: el agua o el pescado de casa.
import { con } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, pose, corte } = con('mujer_cubos', 'mujer_falda', (M, azar, lod) => { for (const s of [1]) M.en(s * 0.24, 0.42, 0.12, 0, () => { M.mat('metal', '#9aa3a5').torno([[0.1, 0], [0.145, 0.27], [0.13, 0.27], [0.12, 0.2], [0, 0.2]], lod ? 6 : 12); if (!lod) M.mat('metal', '#6b7274').tubo([[-0.14, 0.27, 0], [-0.09, 0.4, 0], [0.09, 0.4, 0], [0.14, 0.27, 0]], 0.006, 4) }) }, { rig: { brazos: [0.05, 0.12] } })
