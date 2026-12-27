// La misma barca, varada: descansa sobre el pantoque, escorada y con la quilla algo hundida. Aquí y=0 es la arena.
import { barca, huellaModelo as h } from './_casco.mjs'
export const id = 'barca_varada'; export const instancia = true; export const quieto = true; export const variantes = 2; export const huellaModelo = h
export const copias = [[0, 0, 0, 0, 1, [0.62, 0.12, 0.09, 0]], [3.4, 0, -1, 0.3, 1, [0.12, 0.3, 0.55, 0]]]
export const vistas = [{ desde: [-3, 1.7, 3.6], a: [0.2, 0.3, 0.2], fov: 48, hora: 10.5 }, { desde: [2.2, 1.8, -2.8], a: [0, 0.3, 0], fov: 55, hora: 16.5 }]
const V = [{ fondo: '#6d3a30' }, { blanco: '#dcd8ca', regala: '#3f6b52', dentro: '#a9b59d', fondo: '#7a6f60', remos: false, nombre: 'ROSARIO' }]
export function construye (M, { azar, op = {} }) {
  const v = +op.variante || 0; const s = v ? -1 : 1; const a = 0.36 * s
  M.en(0, 0.16, 0, 0, () => M.gira('x', -0.015, () => M.gira('z', -a, () => barca(M, azar, V[v]))))
  if (M.lod) return
  // parales y rodillos: maderos para bajarla al agua
  M.mat('madera', '#8b7a62').tubo([[-1.3 * s, 0.03, -1.7], [1.5 * s, 0.06, -1.55]], 0.055, 7).tubo([[-1.0 * s, 0.04, 2.95], [1.0 * s, 0.05, 3.1]], 0.05, 7)
  M.mat('tela', '#b3a282').tubo(Array.from({ length: 14 }, (_, i) => { const t = i / 13; return [Math.sin(t * 7) * 0.12 * t + 0.36 * s * (1 - t), 0.98 * (1 - t) ** 2.2 + 0.02, 2.6 + t * 2.3] }), 0.013, 4) // amarra tendida por la arena
}
