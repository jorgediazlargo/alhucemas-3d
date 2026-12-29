// Bar Exprés (foto 75): zócalo oscuro muy alto, huecos altos seguidos, dos toldos con el nombre en el faldón y balcón macizo volado en la planta alta.
import * as C from './comun/comercio.mjs'
import { letras } from '../rotulista/letras.mjs'
import { adorna } from '../rotulista/puerta.mjs'
import { dado } from './_vivienda.mjs'
export const id = 'bar_expres'; export const tipo = 'comercio'; export const ancho = [5.5, 11]; export const plantas = [1, 2]
export const TEXTOS = { nombre: 'BAR EXPRES', arabe: 'بار اكسبريس', subtitulo: 'BAR EXPRES' }

// Dónde va la terraza, en coordenadas de la fachada (x a lo ancho, z hacia la calle): mesas bajo los toldos, dejando libres dos puertas.
export const terraza = w => { const n = Math.max(2, Math.min(5, Math.round(w / 1.9))); return Array.from({ length: n }, (_, i) => ({ x: +(w * (i + 0.5) / n).toFixed(2), z: i % 2 ? 1.95 : 1.35, sillas: i % 2 ? 2 : 3 })) }

export function fachada (M, { w, plantas = 2, P, azar, textos }) {
  const adorno = C.hijo(azar)
  const t = { ...TEXTOS, ...textos }; const cal = C.de(azar, C.CAL); const zoc = C.de(azar, ['#4b4440', '#544a42', '#3f4a50']); const mad = C.de(azar, ['#4c3a2c', '#5a4030', '#50604f']); const lona = C.de(azar, [['#e9e0c9', '#8b8172'], ['#e6dcc4', '#857a6c'], ['#ebe3cf', '#7f8482']])
  const n = Math.max(3, Math.round(w / 1.85)); const X = C.ejes(0.12, w - 0.12, n); const a = Math.min(1.22, w / n - 0.5); const H = X.map(x => ({ x: x - a / 2, y: 0.12, w: a, h: 2.68 })); const y1 = 4.72; const alto = plantas > 1 ? 7.75 : y1; const fin = alto + 0.62
  const m = plantas > 1 ? Math.max(2, Math.round(w / 2.7)) : 0; const V = C.ejes(0.2, w - 0.2, m).map((x, i) => i === (m >> 1) || m === 2 ? { x: x - 0.55, y: y1 + 0.02, w: 1.1, h: 2.3, b: 1 } : { x: x - 0.5, y: y1 + 0.85, w: 1, h: 1.45 })
  C.pared(M, w, [[-1, 1.42, 'revoco', zoc, 0.03], [1.42, fin, 'cal', cal]], [...H, ...V], { prof: 0.24, rel: [...(plantas > 1 ? [[y1 - 0.14, y1]] : []), [alto - 0.14, alto + 0.04]] }); C.peto(M, w, alto, fin, cal)
  // salón: huecos abiertos, uno o dos con puerta vidriera
  C.tienda(M, 0.2, w - 0.2, 3.1, { genero: 'botellas', azar: adorno, fondo: 1.8, y0: 0.12, color: '#c8b48e', mostrador: [w * 0.25, w * 0.75, '#6d4a30'] })
  H.forEach((h, i) => { C.oscuro(M, h); const r = azar(); if (r < 0.3) C.balconera(M, h, { color: mad, prof: 0.14 }); else { C.hojaAbierta(M, h, { color: mad, lado: -1, cristal: true, ancho: 0.45 }); if (r > 0.55) C.hojaAbierta(M, h, { color: mad, lado: 1, cristal: true, ancho: 0.45 }); if (!M.lod) M.mat('madera', mad).caja(h.x, h.y + h.h - 0.5, -0.18, h.x + a, h.y + h.h - 0.43, -0.12, 't') } })
  for (const h of H) C.escalon(M, h, 0.12, 0.3)
  // toldos
  const k = w > 6.6 ? 2 : 1; const g = 0.4; const L = (w - 0.4 - g * (k - 1)) / k; const vu = C.entre(azar, 1.5, 1.8); for (let i = 0; i < k; i++) C.toldo(M, 0.2 + (L + g) * i, 3.32, L, vu, { caida: 0.85, faldon: 0.36, ondas: false, color: lona[0], bajo: lona[1], letras: t.subtitulo })
  // rótulo sobre los toldos, bandera y luces
  { const x = w > 6.6 ? Math.max(1.9, w * 0.3) : w / 2; const e = { tinta: '#2a2623', fondo: cal, azar: adorno }; letras(M, t.arabe, x, 4.29, 2.5, 0.4, { ...e, letra: 'ruqa', ancha: 1.3 }); letras(M, t.nombre, x, 3.76, Math.min(w - 0.6, 2.75), 0.62, { ...e, letra: 'egipcia', sombra: '#a79a84', ancha: 0.8, aire: 0.05 }) }
  if (!M.lod) adorna(M, { H, x0: 0.06, x1: w - 0.06, ramo: 'bar', R: dado(adorno), azar: adorno, r: { manera: 'pared', fondo: '#ece4d0', tinta: '#7c2a20' }, cal, alto: 2.6, cuanto: 0.75 })
  C.bandera(M, w - 0.22, 3.75, 0.7, 0.42, { texto: 'cafe helados', fondo: '#2f5a50', pinta: (q, W, h) => { C.escribe(q, 'CAFÉ', W * 0.1, h * 0.08, W * 0.8, h * 0.5, 'romana', '#f3ead2'); C.escribe(q, 'HELADOS', W * 0.1, h * 0.62, W * 0.8, h * 0.28, 'fina', '#f3ead2') } })
  if (plantas > 1) { // forjado volado con antepecho de obra
    M.mat('cal', cal).caja(0, y1 - 0.14, 0, w, y1, 0.12, 't')
    const B = V.filter(v => v.b); const x0 = Math.min(...B.map(v => v.x)) - 0.45; const x1 = Math.max(...B.map(v => v.x + v.w)) + 0.45; const [p, q] = [Math.max(0.1, x0), Math.min(w - 0.1, x1)]; const vb = 0.85
    if (M.lod) M.caja(p, y1 - 0.16, 0, q, y1 + 0.62, vb, 't'); else { M.caja(p, y1 - 0.16, 0.12, q, y1 + 0.02, vb, 't'); { C.barra(M, p + 0.12, q - 0.12, [[0.0, y1 - 0.42], [0.55, y1 - 0.16], [0, y1 - 0.16]]) } M.mat('cal', cal); M.caja(p, y1 + 0.02, vb - 0.1, q, y1 + 0.62, vb, 'b'); for (const [e, f] of [[p, 'tf'], [q - 0.1, 'tf']]) M.caja(e, y1 + 0.02, 0, e + 0.1, y1 + 0.62, vb - 0.1, f + 'b') }
    if (!M.lod) { M.mat('metal', C.NEGRO); for (const z of [0.78, 0.95]) M.caja(p + 0.04, y1 + z, vb - 0.065, q - 0.04, y1 + z + 0.03, vb - 0.035, ''); for (let i = 0; i <= 4; i++) { const x = p + 0.05 + (q - p - 0.1) * i / 4; M.caja(x - 0.012, y1 + 0.62, vb - 0.062, x + 0.012, y1 + 0.95, vb - 0.038, 'ab') } }
    const post = C.de(azar, ['#54705c', '#5f7884', '#6a5136']); for (const v of V) v.b ? C.balconera(M, v, { color: post }) : C.ventanal(M, v, { color: '#e9e4d6', [azar() < 0.5 ? 'postigo' : 'persiana']: post, bajada: C.entre(azar, 0.2, 0.7) })
  }
  C.cornisa(M, 0, w, alto - 0.14, { sale: 0.2, alto: 0.16, color: cal }); C.tuberia(M, 0.09, alto - 0.2, 0.12)
  return { alto, luces: [[w * 0.3, 2.6, -0.6, 1.2], [w * 0.7, 2.6, -0.6, 1.2], [w / 2, 2.6, 0.9, 1]] }
}
export const vistas = [{ desde: [-6.2, 1.65, 5.6], a: [-0.4, 2.3, 0], fov: 58, hora: 13, foto: 75 }, { desde: [5, 1.7, 13], a: [0, 3.8, 0], fov: 48, hora: 11 }]
export const { construye, luces } = C.monta(id, fachada, { w: 8.4, plantas: 2 })
