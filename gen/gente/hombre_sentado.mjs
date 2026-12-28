// Hombre sentado con el periódico doblado en las rodillas. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, CADERA } from './_carga.mjs'
import { SENTADO } from './_persona.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('hombre_sentado', 'hombre_camisa', [
  { h: CADERA, dibuja: (M, lod, p) => { const [x, y, z] = p(0); M.en(x, y + 0.095, z + 0.28, 0.3, () => M.gira('x', 0.08, () => { M.mat('tela', '#b5b0a2').caja(-0.15, 0, -0.1, 0.15, 0.012, 0.1, ''); if (!lod) { M.mat('tela', '#6f6c66'); for (let i = 0; i < 5; i++) M.cuad([-0.13, 0.0135, 0.075 - i * 0.034], [0.13, 0.0135, 0.075 - i * 0.034], [0.13, 0.0135, 0.052 - i * 0.034], [-0.13, 0.0135, 0.052 - i * 0.034]) } })) } }
], { quieto: true, vistas: SENTADO })
