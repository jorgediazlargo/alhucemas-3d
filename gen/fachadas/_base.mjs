// Fachada de reserva, válida para cualquier ancho y de 1 a 3 plantas. No exporta `fachada`: la usan base_*.mjs.
import * as B from '../ligero.mjs'
import { pano, silueta } from './_vivienda.mjs'
import * as C from './comun/comercio.mjs'
import { RAMO } from './tienda_generica.mjs'
export const CAL = ['#faf8f2', '#f8f5ec', '#f6f1e6', '#faf9f5', '#f4f2ec']
export const PAST = [['revoco', '#efe0bd'], ['revoco', '#d9e3e6'], ['revoco', '#ecd8ca'], ['cal_vieja', '#f3eee2']]
export const ZOC = ['#8f8d88', '#9a9a96', '#8aa0b4', '#a39a8b', '#7f8a92', '#7c9bb8']
export const CARP = ['#5d7d5f', '#6d8c94', '#7d5b40', '#8d7250', '#4d6d5b', '#97917f', '#5f82a0']
const q = (M, x0, y0, x1, y1, z) => M.cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
export function base (M, { w, plantas = 1, P, azar: r, textos }, e = {}) {
  const de = l => l[Math.floor(r() * l.length)]; const en = (a, b) => a + (b - a) * r(); const si = p => r() < p
  const pared = si(e.pastel ?? 0.15) ? de(e.past || PAST) : ['cal', de(CAL)]; const zoc = de(e.zoc || ZOC); /* null: cal hasta el suelo */ const car = de(CARP); const hz = en(...(e.hz || [0.7, 1.1])); const cen = si(e.cenefa ?? 0.2)
  const H0 = en(...(e.h0 || [3.6, 4])); const H1 = en(3.15, 3.35); const alto = H0 + (plantas - 1) * H1 + 0.25; const pre = en(...(e.pre || [0.7, 1])); const top = alto + pre
  const n = Math.max(1, Math.round(w / (e.paso || 2.6))); const eje = i => (i + 0.5) * w / n; const H = []; const luces = []
  const arco = si(e.arco ?? 0.1) ? de(e.arcos || ['medio', 'rebajado']) : undefined
  const ip = Math.floor(r() * n); const vw = Math.min(e.vw || 1.05, w / n - 0.5); const vh = e.vh || 1.65; const dy = Math.max(0.9, hz + 0.05)
  const tienda = e.comercio; const tn = Math.max(1, Math.round(w / 3.4)); const deTi = i => { const s = w / tn; return { x: s * i + 0.32, y: 0.1, w: s - 0.64, h: 2.65, t: 1 } }
  if (tienda) for (let i = 0; i < tn; i++) H.push(deTi(i)); else for (let i = 0; i < n; i++) H.push(i === ip ? { x: eje(i) - 0.55, y: 0.1, w: 1.1, h: 2.5, arco, p: 1 } : { x: eje(i) - vw / 2, y: dy, w: vw, h: vh, arco, v: 1 })
  const bal = si(e.balcon ?? 0.5); const corrido = bal && n > 1 && si(0.25)
  for (let k = 1; k < plantas; k++) for (let i = 0; i < n; i++) { const y = H0 + 0.12 + (k - 1) * H1; H.push(bal ? { x: eje(i) - 0.5, y, w: 1, h: 2.25, arco, b: k } : { x: eje(i) - vw / 2, y: y + 0.9, w: vw, h: 1.5, arco, v: 1 }) }
  pano(M, 0, w, [...(zoc ? [[-1, hz, 'cal', zoc]] : []), [zoc ? hz : -1, e.cubo ? alto : top - 0.001, ...pared]], H, { prof: 0.2, corte: false, ys: tienda ? [H0 - 0.62, H0 - 0.08] : [] })
  if (cen && !M.lod) { M.mat('cal', '#6f9cc4'); let a = 0; for (const h of [...H.filter(h => h.y < hz && h.y + h.h > hz).sort((a, b) => a.x - b.x), { x: w, w: 0 }]) { if (h.x > a) q(M, a, hz, h.x, hz + 0.09, 0.015); a = h.x + h.w } }
  const tipoV = de(['vidriera', 'postigo', 'persiana']); const reja = si(e.reja ?? 0.6)
  for (const h of H) {
    if (h.v) B.ventana(M, h, { tipo: tipoV, postigo: car, color: si(0.5) ? '#e9e4d6' : car, abre: 0, reja: reja && h.y < 2, bajada: en(0.25, 0.8) })
    if (h.p) { B.puerta(M, h, { color: car, montante: arco === 'medio' ? 0 : 0.4 }); luces.push([h.x + 0.55, 2.9, 0.4, 0.35]) }
    if (h.b) { B.ventana(M, h, { tipo: tipoV === 'postigo' ? 'postigo' : 'vidriera', postigo: car, color: car, alfeizar: false }); if (!corrido) B.balcon(M, h.x - 0.25, h.y, h.w + 0.5, 0.62) }
    if (h.t) {
      const ab = si(0.55)
      if (M.lod) { M.mat('vidrio', '#2a2a26'); q(M, h.x, h.y, h.x + h.w, h.y + h.h, 0.03) } else if (ab) { C.tienda(M, h.x - 0.06, h.x + h.w + 0.06, h.y + h.h + 0.04, { y0: h.y, fondo: 1.3, genero: (RAMO[textos?.ramo] || RAMO.ultramarinos).e, azar: C.siembra(1 + Math.floor(h.x * 97)) }); M.mat('madera', car); for (const x of [h.x, h.x + h.w - 0.4]) M.caja(x, h.y, -0.16, x + 0.4, h.y + h.h, -0.1, 't') } else { M.mat('chapa', de(['#7d8a80', '#8c8f8c', '#6f8794', '#8a7a62'])); q(M, h.x, h.y, h.x + h.w, h.y + h.h, -0.12) }
      if (si(0.6)) P.toldo(M, h.x - 0.12, 3.02, h.w + 0.24, 1.35, { color: de(['#d8cfb4', '#cdbf98', '#b9c4bd', '#d9d4c4']), raya: si(0.35) ? de(['#8c5a48', '#5f7f68', '#54708c']) : undefined })
      if (ab) luces.push([h.x + h.w / 2, 2.6, 0.5, 0.55])
    }
  }
  if (corrido) for (let k = 1; k < plantas; k++) B.balcon(M, 0.35, H0 + 0.12 + (k - 1) * H1, w - 0.7, 0.75, { forma: si(0.35) ? 'antepecho' : 'barrotes' })
  if (tienda && textos?.nombre) { // rótulo: casi siempre pintado sobre la cal; a veces, tabla de color apagado
    const N = textos.nombre; const lw = Math.min(w - 0.8, Math.max(2, N.length * 0.27)); const m = r(); const f = de([['#e6dec9', '#7a3a33'], ['#40594f', '#ece5d2'], ['#3b5068', '#ece8da'], ['#e6e1d3', '#3b5068']]); const tinta = de(['#2b2a28', '#2b2a28', '#33475c', '#6b332c']); const tabla = m > 0.72
    M.rotulo(N, w / 2, H0 - 0.35, lw, 0.42, tabla ? 0.05 : 0.022, { letra: de(['palo', 'romana', 'fina', 'palo']), fondo: tabla ? f[0] : C.enCal(pared[1]), tinta: tabla ? f[1] : tinta, marco: tabla ? f[1] : undefined }); if (tabla && !M.lod) M.mat('madera', f[0]).caja(w / 2 - lw / 2 - 0.03, H0 - 0.59, 0, w / 2 + lw / 2 + 0.03, H0 - 0.11, 0.03, 't')
  }
  // remate
  if (e.cubo) { // casa de barro encalada: ni cornisa ni molduras, el borde de arriba hecho a mano
    const k = Math.max(3, Math.round(w / 1.7)); const o = [[0, alto - 0.008], [w, alto - 0.008], [w, top + en(0, 0.12)]]; for (let i = k - 1; i > 0; i--) o.push([w * i / k, top + en(-0.07, 0.06), 1]); o.push([0, top + en(0, 0.12)]); M.mat(...pared); silueta(M, o, 0.24); return { alto, luces, zoc: ['cal', zoc || pared[1], hz], pared, pre }
  }
  P.cornisa(M, [[0, 0], [w, 0]], alto - 0.2, { sale: en(0.1, 0.22), alto: 0.2, color: pared[1] })
  M.mat(...pared); M.caja(0, alto, -0.2, w, top, 0, 'fb')
  const rem = si(e.liso ?? 0.35) ? 0 : 1 + Math.floor(r() * 3)
  if (rem && !M.lod) {
    const m = Math.max(2, Math.round(w / 2.6)) // pilaretes y coronas del pretil
    for (let i = 0; i <= m; i++) { const x = Math.min(w - 0.17, Math.max(0.17, w * i / m)); M.caja(x - 0.17, alto + 0.02, -0.22, x + 0.17, top + 0.16, 0.05, 'b'); if (rem === 2) M.caja(x - 0.1, top + 0.16, -0.17, x + 0.1, top + 0.4, 0, 'b') }
    if (rem === 3) for (let i = 0; i < m; i++) { const a = w * i / m + 0.3; const b = w * (i + 1) / m - 0.3; M.perfil([[a, top], [b, top], [(a + b) / 2 + 0.5, top + 0.3], [(a + b) / 2, top + 0.42], [(a + b) / 2 - 0.5, top + 0.3]], -0.18, -0.02) }
  }
  return { alto, luces, zoc: ['cal', zoc, hz], pared, pre }
}
export const vistas = [{ desde: [4, 1.7, 12], a: [4, 3, 0], fov: 55, hora: 17 }]
export const banco = f => (M, { P, azar }) => { let x = -18; for (const [w, plantas] of [[8, 1], [9, 2], [10.5, 3], [7, 1], [6, 2]]) { M.en(x, 0, 0, 0, () => f(M, { w, plantas, P, azar, textos: { nombre: 'ULTRAMARINOS' } })); x += w } }
