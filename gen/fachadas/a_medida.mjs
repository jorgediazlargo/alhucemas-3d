// Fachada a medida: la de una casa concreta que se reconoce en una foto. No entra en el reparto; la pide datos/sitios.json, frente a frente, con `hechura`:
//   bajo  huecos de izquierda a derecha: p puerta de madera · a tienda abierta · e escaparate con antepecho · c cierre hasta el suelo · k cierre sobre el zócalo · v ventana · - muro
//   alto  huecos de la planta alta: b balcón de hierro · B puerta al balcón corrido · v ventana · l ventana apaisada · m ventana estrecha y alta · - muro
//   g, ga tanto por uno del vano que ocupa el hueco abajo y arriba; corrido {x:[de,a], tipo: hierro|macizo|balaustre}; mirador [de,a]; toldos [[de,a,color,raya]] (de y a, tanto por uno del ancho)
//   recogido [de,a]; marquesina, vuelo; pretil liso|celosia|balaustre|machones; rotulo {tipo: pintado|tabla, x, w, y}; h0, h1 altos de planta; zoc [alto, color]; cal, carp, cierre, colores
import * as C from './comun/comercio.mjs'
import { rotula } from '../rotulista/rotula.mjs'
import { adorna } from '../rotulista/puerta.mjs'
import { vertical } from '../rotulista/rotula.mjs'
import { chapa } from '../rotulista/chapas.mjs'
import * as V from './_vivienda.mjs'
export const id = 'a_medida'; export const tipo = 'comercio'; export const ancho = [1, 60]; export const plantas = [1, 4]; export const unica = true
const OFICIO = { libros: 'papeleria', relojes: 'relojeria', botellas: 'bar', telas: 'tejidos', latas: 'ultramarinos', zapatos: 'zapateria', ferreteria: 'ferreteria', frascos: 'barberia' } // de lo que se ve dentro, el ramo del rótulo
const BASE = { bajo: 'pe', alto: 'bb', g: 0.6, ga: 0.42, h0: 4, h1: 3.35, zoc: [1.05, '#8a8780'], cal: '#f5f2ea', carp: '#5a4a3a', cierre: '#8b8d88', pretil: 'liso', hp: 0.7, ramo: 'latas' }

export function fachada (M, { w, plantas: np = 1, azar, textos = {} }) {
  const e = { ...BASE, ...textos.hechura }; const adorno = C.hijo(azar); const { h0, h1, cal, carp } = e; const [zh, zc] = e.zoc; const alto = h0 + h1 * (np - 1); const fin = alto + e.hp; const top = Math.min(h0 - 0.75, e.dintel || 2.85); const luces = []
  const m = 0.22; const B = reparte(e.bajo, m, w - m, e.g, (t, x, a) => t === 'p' ? { t, x, w: Math.min(a, 1.25), y: 0.12, h: top - 0.12 } : t === 'a' || t === 'c' ? { t, x, w: a, y: 0.12, h: top - 0.12 } : t === 'v' ? { t, x, w: Math.min(a, 1.15), y: zh + 0.12, h: top - zh - 0.12 } : { t, x, w: a, y: t === 'k' ? zh + 0.02 : 0.74, h: top - (t === 'k' ? zh + 0.02 : 0.74) })
  const A = []; for (let p = 1; p < np; p++) { const y = h0 + h1 * (p - 1); A.push(...reparte(e.alto, m, w - m, e.ga, (t, x, a) => ({ p, x, t, ...(t === 'b' || t === 'B' ? { w: Math.min(a, 1.1), y: y + 0.05, h: 2.5 } : t === 'l' ? { w: a, y: y + 1.05, h: 1.25 } : t === 'm' ? { w: Math.min(a, 0.85), y: y + 0.6, h: 2.05 } : { w: Math.min(a, 1.1), y: y + 0.95, h: 1.5 }) })).filter(v => !(e.mirador && p === 1 && v.x + v.w / 2 > w * e.mirador[0] && v.x + v.w / 2 < w * e.mirador[1]))) }
  const n = Math.max(1, Math.round((w - 0.3) / 2.6)); const mm = 0.28; const pw = (w - mm * (n + 1)) / n; const cel = e.pretil === 'celosia' ? Array.from({ length: n }, (_, i) => ({ x: mm + (pw + mm) * i, y: alto + 0.13, w: pw, h: e.hp - 0.27, prof: 0.2 })) : []
  const calado = e.pretil === 'balaustre'; const R = V.dado(azar)
  C.pared(M, w, [[-1, zh, 'revoco', zc, 0.025], [zh, calado ? alto : fin, 'cal', cal]], [...B, ...A, ...cel], { prof: 0.22, rel: np > 1 ? [[h0 - 0.13, h0 - 0.03]] : [] })
  // pretil
  if (cel.length) { M.mat('cal', cal); if (M.lod) C.peto(M, w, alto, fin, cal); else { M.caja(0, fin - 0.14, -0.2, w, fin, 0, 'fb'); M.caja(0, alto, -0.2, w, alto + 0.13, 0, 'fb'); for (let i = 0; i <= n; i++) M.caja((pw + mm) * i, alto + 0.13, -0.2, (pw + mm) * i + mm, fin - 0.14, 0, (i ? 'i' : '') + (i < n ? 'd' : '') + 'fab') } for (const c of cel) C.celosia(M, c.x, c.y, c.w, c.h, { color: '#8f8a80' }) } else if (calado) {
    M.mat('cal', cal); if (M.lod) M.caja(0, alto, -0.2, w, fin, 0, 'b'); else { M.caja(0, alto, -0.2, w, alto + 0.12, 0, 'b'); M.caja(0, fin - 0.12, -0.22, w, fin, 0.02, ''); for (let i = 0; i <= n; i++) { const x = Math.min(w - 0.26, i * (w - 0.26) / n); M.mat('cal', cal).caja(x, alto + 0.12, -0.22, x + 0.26, fin + 0.12, 0.02, 'b'); if (i < n) V.balaustres(M, x + 0.26, x + (w - 0.26) / n, alto + 0.12, fin - 0.12) } }
  } else { C.peto(M, w, alto, fin, cal); if (e.pretil === 'machones' && !M.lod) for (let i = 0; i <= n; i++) { const x = i * (w - 0.34) / n; M.mat('cal', cal).caja(x, alto, 0, x + 0.34, fin + 0.22, 0.04, 'tb'); M.caja(x, fin, -0.2, x + 0.34, fin + 0.22, 0, 'b') } C.liston(M, 0, w, fin - 0.08, fin, 0.04, cal) }
  if (np > 1) { M.mat('cal', cal); if (!M.lod) M.caja(0, h0 - 0.13, 0, w, h0 - 0.03, 0.08, 't') } C.cornisa(M, 0, w, alto - 0.14, { sale: e.cornisa ?? 0.16, alto: 0.13, color: cal })
  // planta baja
  const ab = B.filter(h => 'aek'.includes(h.t)); if (ab.length) { const x0 = Math.max(0.45, ab[0].x - 0.3); const x1 = Math.min(w - 0.45, Math.max(...ab.map(h => h.x + h.w)) + 0.3); C.tienda(M, x0, x1, top + 0.2, { genero: e.ramo, azar: adorno, fondo: e.fondo || 1.25, y0: 0.1, luz: [] }); luces.push([(x0 + x1) / 2, 2.4, -0.4, 1]) }
  B.forEach((h, i) => { switch (h.t) {
    case 'p': C.puertaMadera(M, h, { color: carp, montante: 0.5, prof: 0.17 }); C.escalon(M, h, 0.12, 0.12); break
    case 'a': C.oscuro(M, h); C.hojaAbierta(M, h, { color: carp, lado: i % 2 ? 1 : -1, cristal: true }); C.escalon(M, h, 0.12, 0.12); break
    case 'c': C.cierre(M, h, { color: e.cierre, baja: 1 }); C.escalon(M, h, 0.12, 0.06); break
    case 'k': C.cierre(M, h, { color: e.cierre, baja: e.bajada ?? (i % 2 ? 0.94 : 0.12) }); break
    case 'v': C.ventanal(M, h, { color: carp }); V.reja(M, h, { cada: 0.16 }); break
    default: C.vitrina(M, h, { color: carp, dintel: 0.4 }) } })
  // planta alta
  for (const v of A) {
    if (v.t === 'b' || v.t === 'B') { C.balconera(M, v, { color: carp }); if (v.t === 'b') { const a = Math.min(v.w + 0.6, 1.8); C.balconHierro(M, v.x + v.w / 2 - a / 2, v.y - 0.03, a, 0.55) } } else C.ventanal(M, v, { color: carp, hojas: v.t === 'm' ? 1 : 2, persiana: v.t === 'l' ? '#8d948c' : undefined, bajada: C.de(adorno, [0.2, 0.45, 0.7]) })
    if (e.recerco) V.recerco(M, v, { color: '#fbfaf5' })
  }
  if (e.corrido && np > 1) { const [a, b] = e.corrido.x.map(q => q * w); const y = h0 + 0.02; const v = e.corrido.vuelo || 0.8
    if (e.corrido.tipo === 'hierro') C.balconHierro(M, a, y, b - a, v, { cada: 0.16 }); else { M.mat('cal', cal).caja(a, y - 0.16, 0, b, y, v, M.lod ? 'tid' : 't'); if (e.corrido.tipo === 'macizo' || M.lod) { M.caja(a, y, v - 0.12, b, y + 0.92, v, 'b'); for (const x of [a, b - 0.12]) M.caja(x, y, 0, x + 0.12, y + 0.92, v - 0.12, 'tfb') } else { M.caja(a, y + 0.8, v - 0.2, b, y + 0.92, v, ''); const k = Math.max(1, Math.round((b - a) / 2)); for (let i = 0; i <= k; i++) { const x = a + (b - a - 0.24) * i / k; M.mat('cal', cal).caja(x, y, v - 0.22, x + 0.24, y + 0.98, v + 0.02, 'b'); if (i < k) V.balaustres(M, x + 0.24, x + (b - a - 0.24) / k, y, y + 0.8, { z: v - 0.1 }) } for (const x of [a, b - 0.14]) M.mat('cal', cal).caja(x, y, 0, x + 0.14, y + 0.92, v - 0.2, 'tfb') } } }
  if (e.mirador && np > 1) mirador(M, e.mirador[0] * w, e.mirador[1] * w, h0, alto, fin, cal, carp)
  if (e.torre) torre(M, e.torre[0] * w, e.torre[1] * w, fin, cal, carp)
  // marquesina, toldos y rótulo
  if (e.marquesina) { M.mat('cal', cal).caja(0, e.marquesina, 0, w, e.marquesina + 0.16, e.vuelo || 0.7, 't') }
  for (const [a, b, c, r, vu] of e.toldos || []) C.toldo(M, a * w, top + 0.28, (b - a) * w, vu || 1.6, { caida: 0.75, color: c, raya: r, faldon: 0.28, costados: !r })
  if (e.recogido) C.toldoRecogido(M, e.recogido[0] * w, top + (e.recogido[2] ?? 0.45), (e.recogido[1] - e.recogido[0]) * w, { brazos: 4 })
  let pinta = null; const ro = C.siembra(1 + Math.floor(R('rotulo') * 1e9)); const r = e.rotulo; if (r && textos.nombre) { const x = (r.x ?? 0.5) * w; const a = (r.w ?? 0.7) * w; const y = r.y ?? (top + h0 - 0.13) / 2; const h = r.h || 0.46
    const H = Math.max(h, Math.min(0.56, 2 * Math.min(y - top - 0.3, h0 - 0.15 - y))); pinta = rotula(M, { x0: x - a / 2, x1: x + a / 2, y0: y - H / 2, y1: y + H / 2, cal, t: textos, ramo: OFICIO[e.ramo] || 'bazar', R, azar: ro, manera: r.manera || (r.tipo === 'pintado' ? 'pared' : undefined), letra: r.letra, tinta: r.tinta, arabe: textos.arabe || '' }); luces.push([x, y, 0.6, 0.5]) }
  if (pinta && !e.sobrio) adorna(M, { H: B, x0: 0.1, x1: w - 0.1, ramo: OFICIO[e.ramo] || 'bazar', R, azar: ro, r: pinta, cal, alto: e.toldos ? 2.55 : 2.95, cuanto: 0.5 })
  for (const [k, x, y] of e.chapas || []) chapa(M, k, x < 0 ? w + x : x || w / 2, y); if (e.vertical) { const [k, x, y, l = 0.13, tinta = '#8f2f2a'] = e.vertical; vertical(M, k, x < 0 ? w + x : x, y, { alto: l, paso: l * 1.2, letra: 'grotesca', tinta, fondo: cal, azar: ro }) } // [cuál, x (negativa: desde la derecha; 0: en el centro), y]
  if (e.bandera && !M.lod) C.bandera(M, e.bandera.x * w, top + 0.2, 0.7, 0.5, { texto: 'bandera ' + e.bandera.t, fondo: '#efe8d6', pinta: (g, W, H) => C.escribe(g, e.bandera.t, W * 0.08, H * 0.2, W * 0.84, H * 0.6, 'negra', '#2a3c52') })
  if (w > 5) C.tuberia(M, w - 0.12, alto - 0.2)
  return { alto, luces }
}
// Reparte los huecos de la clave a lo ancho: cada letra, un vano igual (los escaparates y cierres, algo más anchos que las puertas)
function reparte (s, x0, x1, g, f) {
  const P = { e: 1.25, k: 1.5, c: 1.35, l: 1 }; const L = [...s]; const T = L.reduce((q, t) => q + (P[t] || 1), 0); let x = x0; const o = []
  for (const t of L) { const v = (x1 - x0) * (P[t] || 1) / T; if (t !== '-') { const q = f(t, 0, v * g); q.x = x + (v - q.w) / 2; o.push(q) } x += v } return o
}
// Mirador de obra: cuerpo volado de la planta alta con ventanas estrechas entre pilastras (fotos 139 y 174)
function mirador (M, a, b, y0, y1, fin, cal, carp) {
  const v = 0.75; const y = y0 + 0.02; const k = Math.max(1, Math.round((b - a) / 0.95)); const p = 0.2; const q = (b - a - p * (k + 1)) / k; M.mat('cal', cal).caja(a, y - 0.18, 0, b, y, v, 't')
  const H = Array.from({ length: k }, (_, i) => ({ x: a + p + (q + p) * i, y: y + 0.75, w: q, h: Math.min(2.05, y1 - y - 1.05) }))
  M.en(0, 0, v, 0, () => { C.pared(M, b - a, [[y, fin + 0.15, 'cal', cal]], H, { prof: 0.16, x0: a }); for (const h of H) C.ventanal(M, h, { color: carp, hojas: 1, alfeizar: false, prof: 0.14 }) })
  const l = { x: v * 0.28, y: y + 0.75, w: v * 0.5, h: H[0].h }; for (const [x, z, g] of [[b, v, Math.PI / 2], [a, 0, -Math.PI / 2]]) M.en(x, 0, z, g, () => { C.pared(M, v, [[y, fin + 0.15, 'cal', cal]], [l], { prof: 0.12 }); C.ventanal(M, l, { color: carp, hojas: 1, alfeizar: false, prof: 0.1 }) })
  M.mat('cal', cal).cuad([a, y1 + 0.02, v], [b, y1 + 0.02, v], [b, y1 + 0.02, -0.2], [a, y1 + 0.02, -0.2]); M.caja(a, y1, v - 0.18, b, fin + 0.15, v - 0.002, 'fb')
}
// Torreón de esquina con tejado de cuatro aguas y ventana de arco (fotos 105 y 106)
function torre (M, a, b, y, cal, carp) {
  const l = b - a; const h = 2.9; const v = { x: l / 2 - 0.42, y: y + 0.75, w: 0.84, h: 1.55, arco: 'medio', pasos: 8 }
  for (const [x, z, g] of [[a, 0, 0], [b, 0, Math.PI / 2], [a, -l, -Math.PI / 2], [b, -l, Math.PI]]) M.en(x, 0, z, g, () => { V.pano(M, 0, l, [[y - 0.1, y + h, 'cal', cal]], [v], { prof: 0.16 }); V.vidriera(M, v, { color: carp }) })
  C.cornisa(M, a, b, y + h - 0.12, { sale: 0.2, alto: 0.12, color: cal }); const s = 0.42; const Y = y + h; const p = [[a - s, Y, s], [b + s, Y, s], [b + s, Y, -l - s], [a - s, Y, -l - s]]; const c = [a + l / 2, Y + 1.25, -l / 2]
  M.mat('teja', '#a87862'); for (let i = 0; i < 4; i++) M.tri(p[i], p[(i + 1) % 4], c, { uv: [[0, 0], [l + 2 * s, 0], [l / 2 + s, 2.4]] }); M.mat('madera', '#7d6b55').cuad(p[3], p[2], p[1], p[0]); for (let i = 0; i < 4; i++) { const q = p[i]; const r = p[(i + 1) % 4]; M.cuad([q[0], Y - 0.07, q[2]], [r[0], Y - 0.07, r[2]], r, q) }
}
const MUESTRA = [
  [3.3, 2, { hechura: { bajo: '-k', g: 0.76, bajada: 0.88, chapas: [['oscura', 0.86, 3.32], ['colaonda', 0.42, 2.72], ['frasco', 0.42, 1.98], ['youki', 0.44, 1.38], ['crushar', 2.14, 3.3]], vertical: ['bières', 0.98, 2.55, 0.19, '#2f2a27'], alto: 'v', zoc: [1.14, '#8f918d'], h0: 4.6 } }],
  [11.9, 2, { nombre: 'BAR REGIO', arabe: 'بار ريجيو', hechura: { rotulo: { w: 0.4, y: 3.55, h: 0.4 }, bajo: 'aeaea', alto: 'BmmmmmmB', ga: 0.55, corrido: { x: [0.02, 0.98], tipo: 'balaustre' }, mirador: [0.02, 0.4], toldos: [[0.05, 0.95, '#efe9da']], pretil: 'balaustre', ramo: 'botellas' } }],
  [12, 2, { hechura: { bajo: 'eaea', alto: 'bbbb', toldos: [[0, 1, '#e9dfc4']], recerco: 1 } }],
  [10, 2, { nombre: 'Papelería Boigues y Siles', hechura: { rotulo: { tipo: 'pintado', w: 0.72, tinta: '#3f5a6e' }, ramo: 'libros', bajo: 'kpk', alto: 'BB', corrido: { x: [0, 1], tipo: 'hierro' }, pretil: 'celosia', toldos: [[0.1, 0.6, '#f0ece0', '#9a9c98']] } }],
  [14, 2, { hechura: { bajo: 'pppcpp', alto: 'lllll', ga: 0.72 } }]]
export const luces = []; export function construye (M, { P, azar }) { let x = -24; for (const [w, p, textos] of MUESTRA) { M.en(x, 0, 0, 0, () => fachada(M, { w, plantas: p, P, azar, textos })); x += w + 0.5 } }
export const vistas = [{ desde: [-17, 1.7, 13], a: [-17, 3.4, 0], fov: 62, hora: 11, foto: 174 }, { desde: [6, 1.7, 13], a: [8, 3.4, 0], fov: 75, hora: 11 }, { desde: [-24, 1.7, 7], a: [-12, 3.8, 0], fov: 65, hora: 14 }]
