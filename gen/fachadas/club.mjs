// Club Deportivo y Hotel España (foto 176): dos plantas lisas, hilera de ventanas altas y estrechas, toldos corridos en el bajo y, a la derecha, portal del hotel en un paño llagueado.
import * as C from './comun/comercio.mjs'
import { letras } from '../rotulista/letras.mjs'
export const id = 'club'; export const tipo = 'comercio'; export const ancho = [11, 21]; export const plantas = [2, 2]
export const TEXTOS = { nombre: 'Club Deportivo', arabe: 'النادي الرياضي', subtitulo: 'H. ESPAÑA', subarabe: 'أوطيل إسبانيا' }

export function fachada (M, { w, P, azar, textos }) {
  const adorno = C.hijo(azar)
  const t = { ...TEXTOS, ...textos }; const cal = C.de(azar, C.CAL); const zoc = C.de(azar, ['#8c8c86', '#939088', '#858b90']); const mad = C.de(azar, ['#3d3a35', '#4a3b2e', '#3c4842']); const y1 = 4.25; const alto = 8.0; const fin = 8.72
  const hw = Math.min(5, Math.max(3.8, w * 0.26)); const cw = w - hw // el hotel, a la derecha
  const n = Math.max(3, Math.round(cw / 2.3)); const X = C.ejes(0.3, cw - 0.2, n); const V = X.map(x => ({ x: x - 0.46, y: 5.12, w: 0.92, h: 1.75 })); const vh = { x: cw + hw / 2 - 0.85, y: 5.2, w: 1.7, h: 1.72 }
  const m = Math.max(2, Math.round(cw / 2.9)); const B = C.ejes(0.35, cw - 0.25, m).map(x => { const a = Math.min(2, cw / m - 0.7); return { x: x - a / 2, y: 0.1, w: a, h: 2.78 } }); const ph = { x: cw + hw * 0.5 - 0.68, y: 0.16, w: 1.36, h: 2.86 }
  const rel = [[y1 - 0.08, y1 + 0.04], [fin - 0.12, fin]]
  C.pared(M, cw, [[-1, 1.12, 'revoco', zoc, 0.02], [1.12, fin, 'cal', cal]], [...B, ...V], { prof: 0.26, rel }); C.pared(M, hw, [[-1, 1.12, 'revoco', zoc, 0.02], [1.12, fin, 'cal', cal]], [ph, vh], { prof: 0.26, x0: cw, rel }); C.peto(M, w, alto, fin, cal)
  M.mat('cal', cal); C.liston(M, 0, w, y1 - 0.08, y1 + 0.04, 0.1, cal); C.liston(M, 0, w, fin - 0.12, fin, 0.07, cal)
  // paño del hotel: llagas pintadas y pilastra de arranque
  if (!M.lod) { M.mat('revoco', '#c9c2b2'); for (let y = 1.6; y < y1 - 0.2; y += 0.44) for (const [a, b] of y < ph.y + ph.h ? [[cw + 0.12, ph.x], [ph.x + ph.w, w]] : [[cw + 0.12, w]]) if (!(y > 3.05 && y < 3.95)) M.cuad([a, y, 0.006], [b, y, 0.006], [b, y + 0.022, 0.006], [a, y + 0.022, 0.006]); M.mat('cal', cal).caja(cw - 0.1, 1.12, 0, cw + 0.12, y1 - 0.08, 0.06, 'tab') }
  // salón del club
  C.tienda(M, 0.25, cw - 0.25, 3.15, { genero: 'botellas', azar: adorno, fondo: 2, y0: 0.1, color: '#d6caae', mostrador: [cw * 0.3, cw * 0.68, '#5f4330'] })
  B.forEach((b, i) => { C.oscuro(M, b); if (azar() < 0.45) C.vitrina(M, b, { color: mad, partes: 3, dintel: 0.6, alfeizar: false }); else if (!M.lod) { M.mat('madera', mad).caja(b.x, b.y + b.h - 0.6, -0.18, b.x + b.w, b.y + b.h - 0.53, -0.12, 't'); C.hojaAbierta(M, b, { color: mad, lado: -1, cristal: true }); C.hojaAbierta(M, b, { color: mad, lado: 1, cristal: true }) } })
  if (!M.lod) M.mat('revoco', '#b3ab9c').caja(0.1, -0.3, 0, cw - 0.1, 0.1, 0.1, 'tb')
  const lona = C.de(azar, ['#857f70', '#8f8268', '#77796f']); const k = cw > 7 ? 2 : 1; const sep = 0.5; const L = (cw - 0.6 - sep * (k - 1)) / k; const rec = azar() < 0.12 ? 1 : -1
  for (let i = 0; i < k; i++) i === rec ? C.toldoRecogido(M, 0.3 + (L + sep) * i, 3.55, L, { color: lona, brazos: 3 }) : C.toldo(M, 0.3 + (L + sep) * i, 3.62, L, 1.75, { caida: 0.95, faldon: 0.22, color: lona, costados: true })
  // portal del hotel
  C.balconera(M, ph, { color: mad, prof: 0.2 }); P.rejaPlana(M, ph.x + 0.06, ph.y + ph.h * 0.77, ph.w - 0.12, ph.h * 0.2, -0.13, { cada: 0.16 }); C.escalon(M, ph, 0.16, 0.2)
  { const x = ph.x + ph.w / 2; const L = Math.min(3, hw - 0.7); const e = { fondo: cal, azar: adorno, z: 0.03 }; letras(M, t.subarabe, x, 3.86, L * 0.62, 0.32, { ...e, letra: 'ruqa', tinta: '#4d4a45', bulto: 0.03, ancha: 1.5 }); letras(M, t.subtitulo, x, 3.38, L * 0.86, 0.46, { ...e, letra: 'negra', tinta: '#5b4f49', bulto: 0.12, ancha: 1.9, gasta: 0.05 }); if (!M.lod) M.mat('metal', '#6b675f').caja(x - L * 0.46, 3.11, 0, x + L * 0.46, 3.14, 0.16, '') } C.farolito(M, ph.x - 0.35, 2.75, 0.25)
  // planta alta
  for (const v of V) C.ventanal(M, v, { color: mad, persiana: azar() < 0.18 ? '#5b6458' : null, bajada: 0.5 }); C.ventanal(M, vh, { color: mad, hojas: 4 })
  // letras del club, foco y poste de cables
  const cl = Math.min(5.2, cw * 0.55); letras(M, t.nombre, cw * 0.5, 7.4, cl * 1.1, 0.95, { letra: 'redondilla', tinta: '#4a453d', fondo: cal, z: 0.05, bulto: 0.05, azar: adorno, gasta: 0.05 }); if (!M.lod) M.rotulo(t.arabe, cw * 0.5, fin + 0.24, 1.7, 0.4, -0.05, { letra: 'cartel', fondo: '#efe9da', tinta: '#5a544a', cuerpo: 0.76 })
  if (!M.lod) { M.mat('metal', '#4a4d4b'); M.caja(cw * 0.5 - 0.88, fin, -0.12, cw * 0.5 + 0.88, fin + 0.46, -0.07, 'b'); M.tubo([[w - hw * 0.45, fin - 0.35, 0], [w - hw * 0.45, fin - 0.2, 0.3], [w - hw * 0.45, fin - 0.28, 0.42]], 0.014, 4); M.en(w - hw * 0.45, fin - 0.5, 0.44, 0, () => M.torno([[0.15, 0], [0.1, 0.12], [0.03, 0.2]], 8)); M.mat('madera', '#4a3b2e').caja(cw - 0.03, 3.3, 0.06, cw + 0.05, 5.5, 0.14, 't') }
  C.tuberia(M, 0.14, alto)
  return { alto, luces: [[cw * 0.28, 2.6, -0.6, 1.2], [cw * 0.72, 2.6, -0.6, 1.2], [cw / 2, 2.6, 1, 0.9], [ph.x - 0.35, 2.6, 0.35, 0.7]] }
}
export const vistas = [{ desde: [4.5, 1.7, 21], a: [-0.6, 4, 0], fov: 46, hora: 14, foto: 176 }, { desde: [2.5, 1.65, 8.5], a: [4.5, 2.9, 0], fov: 60, hora: 11 }]
export const { construye, luces } = C.monta(id, fachada, { w: 17, plantas: 2 })
