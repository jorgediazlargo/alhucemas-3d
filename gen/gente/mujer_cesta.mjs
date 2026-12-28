// Mujer con la cesta de la compra o del pescado en la cabeza.
import { con, cesta, rodete } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, pose, corte } = con('mujer_cesta', 'mujer_haik', (M, azar, lod) => { rodete(M, 1.61, lod); cesta(M, 0, 1.62, 0.04, 0.24, 0.2, lod, '#b2935f', '#7f9468') })
