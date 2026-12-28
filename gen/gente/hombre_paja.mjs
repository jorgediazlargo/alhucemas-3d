// Jornalero con sombrero de paja y un saco al hombro. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, ESPALDA } from './_carga.mjs'
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('hombre_paja', 'hombre_paja', [
  { h: ESPALDA, dibuja: (M, lod, p) => { const [x, y, z] = p(6, [0.125, 0.045, 0.01]); const R = [0.03, 0.08, 0.112, 0.118, 0.105, 0.075, 0.028, 0.045]; M.mat('tela', '#a3937a').tubo([[x, y - 0.27, z - 0.36], [x, y - 0.24, z - 0.35], [x, y - 0.12, z - 0.27], [x, y + 0.02, z - 0.13], [x, y + 0.07, z + 0.02], [x, y + 0.03, z + 0.14], [x, y - 0.03, z + 0.21], [x, y - 0.07, z + 0.26]], i => R[i], lod ? 5 : 10) } }
])
