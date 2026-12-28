// Patrón de pesca: pantalón oscuro, camisa clara y gorra de plato.
import { con } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, pose, corte } = con('marinero_gorra', 'hombre_camisa', (M, azar, lod) => { M.en(0, 0, 0.045, 0, () => { M.mat('tela', '#23303f').torno([[0.107, 1.65], [0.107, 1.69], [0.132, 1.722], [0.03, 1.756], [0, 1.756]], lod ? 6 : 14); if (!lod) M.mat('liso', '#15181b').caja(-0.07, 1.648, 0.08, 0.07, 1.658, 0.165, '') }) }, { rig: { vara: 1 } })
