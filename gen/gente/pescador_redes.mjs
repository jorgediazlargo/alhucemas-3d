// Pescador sentado que remienda la red. Cuerpo y ropa: herramientas/modelos/gente.py
import { con, taburete, pano, camino, SUELO } from './_carga.mjs'
import { SENTADO } from './_persona.mjs'
export const quieto = true
export const { id, instancia, huellaModelo, construye, vistas, copias, pesoPaso, rig, base, corte } = con('pescador_redes', 'pescador_redes', [
  { h: SUELO, dibuja: (M, lod, p) => { const [x, y, z] = p(0); M.en(x, 0, z, 0, () => taburete(M, lod, y - 0.11)); const L = [[0, y + 0.03, z + 0.12], [0, y + 0.075, z + 0.26], [0, y + 0.075, z + 0.4], [0, y - 0.03, z + 0.53], [0, 0.3, z + 0.6], [0, 0.07, z + 0.68], [0, 0.02, z + 0.86], [0, 0.012, z + 1.02]]; pano(M, (u, v) => { const [, a, b] = camino(L, v); const s = u * 2 - 1; const cae = Math.max(0, Math.abs(s) - 0.62) * 0.75 * Math.sin(Math.min(1, v * 1.6) * Math.PI); const o = Math.sin(u * 27 + Math.sin(v * 5) * 1.3) * (0.008 + v * 0.02); return [x - s * (0.27 + v * v * 0.24 + 0.03 * Math.sin(v * 9)), Math.max(0.01, a - cae + o * (v > 0.75 ? 0.9 : 0.5) + (v > 0.75 ? 0.03 : 0)), b + o * (v > 0.4 && v < 0.8 ? 1.4 : 0.3) + (v > 0.9 ? 0.05 * Math.sin(u * 11) : 0)] }, lod ? 6 : 26, lod ? 5 : 14); if (!lod) { M.mat('corteza', '#b08a5a'); for (let i = 0; i < 7; i++) M.cilindro(x - 0.42 + i * 0.14, 0.02, z + 1.03 + 0.04 * Math.sin(i * 1.6), 0.028, 0.055, 0.028, 7) } } }
], { quieto: true, vistas: SENTADO })
