// Fachada de reserva: casa cúbica encalada, de cualquier ancho. Se dibuja como mora.mjs, con la altura y la puerta de siempre.
import * as V from './_vivienda.mjs'
import { banco } from './_base.mjs'
import { casa } from './mora.mjs'
import { prefijo } from './_barrio.mjs'
export const id = 'base_moro'; export const tipo = 'moro'; export const ancho = [2, 40]; export const plantas = [1, 3]; export const reserva = true
export function fachada (M, { w, plantas: np = 1, azar }) {
  const q = prefijo(azar, w, np, { paso: 3.4, h0: [3.2, 3.6], pre: [0.5, 0.8], arco: 0.35, arcos: ['herradura', 'medio'], cenefa: 0.3, pastel: 0.4, past: [1, 2, 3, 4, 5], zoc: [1, 2, 3, 4, 5, 6, 7] }); const R = V.dado(azar)
  const px = q.eje(q.ip); return casa(M, R, { w, np, h0: q.alto - (np - 1) * q.H1, alto: q.alto, px, lado: px < w / 2, arco: q.arco, py: 0.1, pw: Math.min(1.1, w - 0.6), sube: Math.min(0.62, q.pre), ejes: Array.from({ length: q.n }, (_, i) => i).filter(i => i !== q.ip && (q.n < 4 || Math.abs(i - q.ip) === 1 || !R.si(0.3, 'ciego', i))).map(q.eje) })
}
export const vistas = [{ desde: [2, 1.7, 17], a: [2, 3.6, 0], fov: 75, hora: 16.5 }]; export const construye = banco(fachada)
