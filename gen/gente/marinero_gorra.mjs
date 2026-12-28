// Patrón de pesca: pantalón oscuro, camisa clara y gorra de plato.
import { con } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, pesoPaso, copias } = con('marinero_gorra', 'hombre_camisa', (M, azar, lod) => { M.en(0, 0, 0.045, 0, () => { M.mat('tela', '#23303f').torno([[0.1, 1.645], [0.1, 1.68], [0.128, 1.715], [0.03, 1.745], [0, 1.745]], lod ? 6 : 14); if (!lod) M.mat('liso', '#15181b').caja(-0.07, 1.64, 0.07, 0.07, 1.652, 0.15, '') }) })
