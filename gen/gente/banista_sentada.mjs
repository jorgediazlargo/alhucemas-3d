// Bañista en una silla baja de lona. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, SUELO } from './_carga.mjs'
import { SENTADO } from './_persona.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('banista_sentada', 'banista_mujer', [
  { h: SUELO, dibuja: (M, lod, p) => { const [x, y, z] = p(0); M.en(x, 0, z, 0, () => { const s = y - 0.115; M.mat('tela', '#d8cdb4').cuad([-0.24, s, 0.24], [0.24, s, 0.24], [0.24, s - 0.02, -0.17], [-0.24, s - 0.02, -0.17]); for (const [a, b] of [[0.17, 0], [-0.17, 1]]) if (b) M.cuad([-0.24, s, -0.19], [0.24, s, -0.19], [0.24, s + 0.42, -0.31], [-0.24, s + 0.42, -0.31]); M.cuad([0.24, s, -0.2], [-0.24, s, -0.2], [-0.24, s + 0.42, -0.32], [0.24, s + 0.42, -0.32]); M.mat('madera', '#b08d5e'); for (const t of [-1, 1]) { M.tubo([[t * 0.25, 0, -0.28], [t * 0.25, s, 0.24]], 0.014, lod ? 3 : 5); M.tubo([[t * 0.25, 0, 0.26], [t * 0.25, s, -0.18], [t * 0.25, s + 0.43, -0.32]], 0.014, lod ? 3 : 5) } }) } }
], { quieto: true, vistas: SENTADO })
