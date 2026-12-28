// Fachada de reserva del Barrio Obrero: la misma hilera de obrera.mjs para cualquier ancho, con la altura y la puerta de siempre.
import * as V from './_vivienda.mjs'
import { banco } from './_base.mjs'
import { hilera } from './obrera.mjs'
import { prefijo } from './_barrio.mjs'
export const id = 'base_obrero'; export const tipo = 'obrero'; export const ancho = [2, 40]; export const plantas = [1, 3]; export const reserva = true
export function fachada (M, { w, plantas = 1, azar }) {
  const q = prefijo(azar, w, plantas, { paso: 2.8, h0: [3.2, 3.35], pre: [0.35, 0.5], pastel: 0.05, past: [1, 2, 3, 4], hz: [0.85, 0.95], zoc: [1, 2] }); const R = V.dado(azar); const p = q.eje(q.ip)
  return hilera(M, R, { w, alto: q.alto, zy: Math.max(0.85, q.hz), pw: 1.1, casas: [{ p: [p], v: Array.from({ length: q.n }, (_, i) => i).filter(i => i !== q.ip).map(i => [q.eje(i), 1.05]), num: q.n > 1 ? p + (p < w / 2 ? 0.7 : -0.7) : 0, g: w > 4 ? 0.4 : 0 }] })
}
export const vistas = [{ desde: [2, 1.7, 17], a: [2, 3.6, 0], fov: 75, hora: 16.5 }]; export const construye = banco(fachada)
