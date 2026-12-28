// Niño con sombrero de paja y caña; el sedal baja por delante del borde (+z). Cuerpo y ropa: herramientas/modelos/gente.py
import { con, MANO_D } from './_carga.mjs'
import { DEPIE } from './_persona.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('nino_pescando', 'nino_pescando', [
  { h: MANO_D, dibuja: (M, lod, p) => { const [x, y, z] = p(MANO_D, [-0.07, 0, 0]); M.mat('madera', '#b79a5e').tubo([[x, y - 0.12, z - 0.24], [x, y, z], [x + 0.06, y + 0.95, z + 1.9]], i => lod ? 0.018 : [0.011, 0.01, 0.003][i], lod ? 3 : 5); if (!lod) M.mat('liso', '#c9cdd0').tubo([[x + 0.06, y + 0.95, z + 1.9], [x + 0.06, y - 1.6, z + 1.95]], 0.0025, 3) } }
], { quieto: true, vistas: DEPIE })
