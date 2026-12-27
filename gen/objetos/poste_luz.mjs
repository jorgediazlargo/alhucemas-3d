// Poste de la luz: palo de madera creosotado con cruceta en ±x a 7,1 m y tres aisladores (x = 0 y ±0,8), donde se atan los cables de datos/cables.json (7,12 m). Fotos 124, 139, 158.
// Variante 1: con palomilla, pantalla y bombilla hacia la calzada; sólo ella alumbra.
import { barra, variante } from './_mueble.mjs'
export const id = 'poste_luz'
export const instancia = true
export const variantes = 2
export const lucesDe = op => variante(op, 2) ? [[0, 5.0, 0.78, 0.8]] : []
export const huella = [[-0.13, -0.13], [0.13, -0.13], [0.13, 0.13], [-0.13, 0.13]]
export const vistas = [{ desde: [5.5, 1.65, 8.5], a: [0, 3.7, 0], fov: 52, hora: 16, foto: 124 }, { desde: [1.7, 6.2, 2.6], a: [0, 6.75, 0.1], fov: 45, hora: 11 }, { desde: [1.2, 1.6, 1.8], a: [0, 0.9, 0], fov: 50, hora: 17 }]
export function construye (M, { op }) {
  const c = '#8a7358'
  if (M.lod) { M.mat('madera', '#8f7659').caja(-0.1, -0.3, -0.1, 0.1, 7.02, 0.1, 'ab'); M.mat('madera', '#6d5a45').caja(-0.92, 6.9, 0.08, 0.92, 7.03, 0.18, 'bid'); return }
  const palo = (y0, r0, y1, r1, k) => M.mat('madera', k).cilindro(0, y0, 0, r0, y1, r1, 7, { tapa: y1 > 7 })
  palo(-0.3, 0.135, 0.55, 0.13, '#3d342b'); palo(0.55, 0.13, 3.6, 0.112, c); palo(3.6, 0.112, 7.03, 0.092, '#93795b')
  M.mat('madera', '#6d5a45'); const a = M.nv; M.caja(-0.92, 6.92, 0.075, 0.92, 7.03, 0.175); for (let i = a; i < M.nv; i++) { const u = M.uv[i * 2]; M.uv[i * 2] = M.uv[i * 2 + 1]; M.uv[i * 2 + 1] = u }
  M.mat('metal', '#4a463f'); for (const s of [-1, 1]) barra(M, [s * 0.02, 6.42, 0.11], [s * 0.58, 6.95, 0.182], 0.006, 0.018, 't') // tornapuntas
  M.mat('liso', '#ded9cc'); for (const x of [-0.8, 0, 0.8]) M.en(x, 0, x ? 0.125 : 0, 0, () => M.torno([[0.018, 7.03], [0.05, 7.05], [0.03, 7.115], [0.046, 7.14], [0, 7.17]], x ? 5 : 4))
  M.cuad([-0.045, 1.86, 0.133], [0.045, 1.86, 0.133], [0.045, 1.98, 0.133], [-0.045, 1.98, 0.133]) // chapa del número
  if (!variante(op, 2)) return
  M.mat('metal', '#5b615c').tubo([[0, 5.15, 0.09], [0, 5.42, 0.3], [0, 5.42, 0.7], [0, 5.3, 0.78]], 0.016, 3)
  M.en(0, 5.13, 0.78, 0, () => { M.mat('metal', '#e4e3d9').torno([[0.2, 0], [0.035, 0.17]], 7); M.mat('liso', '#f3f1e8'); const p = (k, r, y) => [Math.sin(k * Math.PI * 2 / 7) * r, y, Math.cos(k * Math.PI * 2 / 7) * r]; for (let i = 0; i < 7; i++) M.tri(p(i + 1, 0.2, 0), p(i, 0.2, 0), [0, 0.1, 0], { n: [0, -1, 0] }); M.mat('liso', '#fff4d2').torno([[0, -0.05], [0.035, -0.015], [0.022, 0.05]], 5) })
}
