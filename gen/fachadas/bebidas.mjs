// Tienda de bebidas de la esquina de la plaza del Rif (foto 157): la casa de foto_espana.mjs con lo que se lee en la foto. El nombre de la tienda no se ve.
// Se leen: جيدور (el refresco Judor), Coca-Cola en árabe, «liqueurs», «bières», Youki y كروش (Crush). No se leen, y van supuestas: la marca de cerveza en letra gótica, el renglón de debajo de Judor y las palabras de los otros dos pilares.
import * as C from './comun/comercio.mjs'
import * as F from './foto_espana.mjs'
import { letras } from '../rotulista/letras.mjs'
import { vertical } from '../rotulista/rotula.mjs'
import { chapa } from '../rotulista/chapas.mjs'
export const id = 'bebidas'; export const tipo = 'comercio'; export const ancho = F.ancho; export const plantas = F.plantas; export const unica = true
export const TEXTOS = { nombre: 'JUDOR', arabe: 'جيدور', subtitulo: '' }
export const fachada = (M, o) => F.fachada(M, { ...o, textos: { ...TEXTOS, ...o.textos, bebidas } })
function bebidas (M, { x0, w, E, g, cal, azar }) {
  const e = { fondo: cal, azar }; const [a, b] = [E[0], E[E.length - 1]]; const y = 3.94
  letras(M, 'Bière', a.x + a.w * 0.36, y - 0.04, a.w * 0.44, 0.62, { ...e, letra: 'inglesa', tinta: '#6a5a3c', ancha: 1 })
  chapa(M, 'colaar', a.x + a.w * 0.9, y)
  letras(M, 'جيدور', b.x + b.w * 0.55, y + 0.12, b.w * 0.86, 0.74, { ...e, letra: 'ruqa', tinta: '#d9b48c', contorno: '#6f5a48', ancha: 1.5, gasta: 0.05 }); letras(M, 'عصير البرتقال', b.x + b.w * 0.5, y - 0.38, b.w * 0.66, 0.13, { ...e, letra: 'naskh', tinta: '#4c463e' })
  const v = { alto: 0.13, paso: 0.17, letra: 'grotesca', tinta: '#7a3a33', fondo: cal, azar }; vertical(M, 'liqueurs', w - 0.31, 2.92, { ...v, alto: 0.15, paso: 0.2 }); vertical(M, 'vins', a.x + a.w + g / 2, 2.75, v); vertical(M, 'liqueurs', x0 - 0.18, 2.85, { ...v, tinta: '#8c8478' })
}
export const vistas = F.vistas
export const { construye, luces } = C.monta(id, fachada, { w: 7.6, plantas: 2 })
