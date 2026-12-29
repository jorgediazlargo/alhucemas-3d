// La casa corriente del centro, de 1 a 3 plantas y de cualquier ancho (fotos 174, 76, 47, 139 y 181): hilera de puertas y ventanas altas casi iguales y muy juntas, imposta, cornisa y pretil.
// La usan base_vivienda y base_comercio. Los primeros sorteos son los de _base.mjs: de ellos salen las alturas y así cada casa conserva la suya.
import * as V from '../_vivienda.mjs'
import * as K from './centro.mjs'
import * as C from './comercio.mjs'
import { CAL, PAST } from '../_base.mjs'
import { RAMO } from '../tienda_generica.mjs'
import { rotula } from '../../rotulista/rotula.mjs'
import { adorna as pega } from '../../rotulista/puerta.mjs'

const tope = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v))
export function casa (M, { w, plantas = 1, P, azar: r, textos }, e = {}) {
  const de = l => l[Math.floor(r() * l.length)]; const en = (a, b) => a + (b - a) * r(); const cal0 = r() < 0.15 ? (de(PAST), null) : de(CAL); r(); r(); r(); r() // pared, zócalo, carpintería, alto del zócalo y cenefa de la versión anterior
  const H0 = en(...(e.h0 || [3.6, 4])); const H1 = en(3.15, 3.35); const alto = H0 + (plantas - 1) * H1 + 0.25
  const R = V.dado(r); const color = !cal0 || R.si(0.1, 'color'); const muro = color ? ['cal', R.de(K.TONOS, 'tono')] : ['cal', cal0]; const zoc = R.de(K.ZOC, 'zoc'); const carp = R.de(V.CARP, 'carp'); const lam = R.de(K.LAMA, 'lam'); const zy = R.entre(0.98, 1.14, 'zy')
  const traza = R.de(['hilera', 'pilastras', 'molduras', 'molduras', 'llagas'], 'traza'); const pre = R.entre(0.74, 0.98, 'pre'); const L = []; const tienda = e.comercio; const v0 = M.nv
  const m = 0.18; const n = Math.max(1, Math.round((w - 2 * m) / (tienda ? 2.2 : R.entre(1.85, 2.15, 'paso')))); const paso = (w - 2 * m) / n; const eje = i => m + paso * (i + 0.5); const N = [...Array(n).keys()]
  // planta baja
  const yd = Math.min(tienda ? 2.88 : 2.98, H0 - 0.6); const kp = R.de([0, n - 1, n >> 1], 'kp'); const an = Math.min(tienda ? 1.62 : 1.06, paso - 0.42)
  const cerrada = tienda && R.si(0.2, 'cerrada'); const nl = tienda ? Math.min(n, 2) : 0; const l0 = tienda ? Math.floor(R('local') * (n - nl + 1)) : 0 // el local abierto: uno o dos huecos seguidos
  const B = N.map(i => {
    if (tienda) { const loc = !cerrada && i >= l0 && i < l0 + nl; const esc = loc && nl > 1 && i === l0 + 1 && R.si(0.45, 'esc'); return { t: esc ? 'escaparate' : loc ? 'local' : R.si(0.6, 'ch', i) ? 'cierre' : 'puerta', ...(esc ? V.hueco(eje(i), zy + 0.03, an, yd - zy - 0.03) : V.hueco(eje(i), 0.1, loc || an < 1.2 ? an : Math.min(an, 1.45), yd - 0.1)) } }
    return i === kp || R.si(0.36, 'p', i) ? { t: 'puerta', ...V.hueco(eje(i), 0.1, i === kp ? Math.min(1.16, paso - 0.4) : an, yd - 0.1) } : { t: 'ventana', ...V.hueco(eje(i), zy + 0.03, Math.min(1, an), yd - zy - 0.03) }
  })
  // plantas altas
  const altos = R.de(plantas > 1 && w < 4 ? ['haces', 'ventanas'] : ['balcones', 'alternos', 'haces', 'ventanas', 'corrido'], 'altos'); const A = []; for (let k = 1; k < plantas; k++) { const y = H0 + 0.12 + (k - 1) * H1; A.push(N.map(i => { const b = altos === 'ventanas' ? 0 : altos === 'alternos' ? (i + (n > 2 ? 1 : 0)) % 2 : 1; const x = eje(i); return b ? { b: 1, ...V.hueco(x, y, Math.min(0.98, paso - 0.4), 2.3) } : { ...V.hueco(x, y + 0.82, Math.min(0.98, paso - 0.4), 1.48) } })) }
  const tz = [[-1, zy, 'cal', zoc]]; const yc = alto - 0.198
  if (M.lod) V.pano(M, 0, w, [...tz, [zy, alto - 0.02, ...muro]], [...B, ...A.flat()]); else { const yi = H0 - 0.118; V.pano(M, 0, w, [...tz, [zy, plantas > 1 ? yi : yc, ...muro]], B, { prof: 0.2, corte: false, ys: tienda ? [H0 - 0.62] : [] }); A.forEach((H, k) => V.pano(M, 0, w, [[yi + 0.196 + k * H1, k === A.length - 1 ? yc : yi + (k + 1) * H1, ...muro]], H, { prof: 0.18, corte: false })) }

  const cerco = traza === 'molduras' || color; const mens = R.si(0.4, 'mens')
  const adorna = (h, alto) => { if (M.lod) return; if (cerco) { M.mat('cal', K.BLANCO); const g = 0.12; const y0 = Math.max(h.y, alto ? h.y : zy); V.rect(M, h.x - g, y0, h.x, h.y + h.h, 0.036); V.rect(M, h.x + h.w, y0, h.x + h.w + g, h.y + h.h, 0.036); V.rect(M, h.x - g, h.y + h.h, h.x + h.w + g, h.y + h.h + g, 0.036) } if (traza === 'molduras') K.guardapolvo(M, h, { sube: cerco ? 0.12 : 0.1, mensulas: mens && !alto }) }
  const reja = R.si(0.7, 'reja')
  B.forEach((h, i) => {
    if (h.t === 'puerta') { K.puerta(M, h, { color: tienda || i === kp ? carp : R.de([carp, carp, ...V.CARP], 'cq', i), montante: 0.5 }); V.umbral(M, h, { sale: 0.16 }) } else if (h.t === 'ventana') { K.ventana(M, h, R, i, { color: R.si(0.4, 'cv') ? '#eeeade' : carp, lam, reja }); if (!cerco) V.alfeizar(M, h) }
    else if (h.t === 'cierre') K.cierre(M, h, R.de(K.CIERRES, 'ci')); else if (h.t === 'escaparate') { C.vitrina(M, h, { color: carp, dintel: 0.45, alfeizar: false }) } else if (M.lod) C.oscuro(M, h); else K.cierre(M, h, R.de(K.CIERRES, 'ci'), 0.12)
    if (!tienda) adorna(h)
  })
  if (tienda && !cerrada) {
    const a = B[l0]; const z = B[l0 + nl - 1]; C.tienda(M, a.x - 0.08, z.x + z.w + 0.08, yd + 0.04, { y0: a.y, fondo: 1.4, genero: (RAMO[textos?.ramo] || RAMO.ultramarinos).e, azar: C.siembra(1 + Math.floor(R('gen') * 9999)), mostrador: nl > 1 ? [z.x - 0.1, z.x + z.w, '#7d5a3a'] : undefined }); L.push([(a.x + z.x + z.w) / 2, 2.6, 0.5, 0.7])
    if (R.si(0.66, 'toldo')) { const li = R.si(0.35, 'li'); C.toldo(M, a.x - 0.15, 3.12, z.x + z.w - a.x + 0.3, R.entre(1.1, 1.5, 'vu'), { caida: 0.72, faldon: 0.2, ondas: !li && R.si(0.5, 'on'), color: R.de(['#e6dcc0', '#d8caa2', '#c9bb95', '#b9c4bd'], 'lona'), raya: li ? R.de(['#8c5a48', '#6f8f7c', '#5f7f99'], 'raya') : undefined, ancho: 0.5 }) }
  } else if (!tienda) { const h = B[kp]; if (R.si(0.3, 'luz')) L.push([h.x + h.w / 2, 3.1, 0.4, 0.4]); if (paso - h.w > 0.5) V.numero(M, kp ? h.x - 0.24 : h.x + h.w + 0.24, 2.1, R) }
  if (traza === 'pilastras') for (let i = 0; i <= n; i++) { if (i && i < n && (n < 4 || (i + 1) % 2)) continue; const a = 0.26; const x = i === 0 ? 0 : i === n ? w - a : m + paso * i - a / 2; for (let k = 0; k < plantas; k++) K.pilastra(M, x, k ? H0 + 0.1 + (k - 1) * H1 : zy, k === plantas - 1 ? alto - 0.2 : H0 - 0.1 + k * H1, a) }
  for (let k = 1; k < plantas; k++) K.imposta(M, 0, w, H0 - 0.12 + (k - 1) * H1, { sale: altos === 'corrido' ? 0.06 : 0.09, alto: 0.2 })
  A.forEach((H, k) => {
    const y = H0 + 0.12 + k * H1
    H.forEach((h, i) => { K.ventana(M, h, R, `${k}-${i}`, { color: carp, lam, zoc: h.b ? 0.62 : 0, cierra: 0.36 }); if (h.b && altos !== 'corrido') K.barandal(M, h.x - (altos === 'haces' ? 0.02 : 0.24), h.y, h.w + (altos === 'haces' ? 0.04 : 0.48), altos === 'haces' ? 0 : 0.5, { losa: K.BLANCO }); if (!h.b) V.alfeizar(M, h); adorna(h, 1); if (R.si(0.12, 'mt', k, i)) V.macetas(M, h.x + h.w / 2, h.y, altos === 'haces' || !h.b ? -0.03 : 0.3, R, i, { ancho: 0.6 }) })
    if (altos === 'corrido') { K.barandal(M, 0.3, y, w - 0.6, 0.62, { cada: 0.2, losa: K.BLANCO, mensulas: false }) }
  })
  const enPeto = tienda && textos?.nombre && plantas === 1 && w > 3.4 && R.si(0.45, 'peto') // el nombre en el peto (39, 47, 101)
  if (tienda && textos?.nombre) { // rótulo del pintor de letreros, encima de su local
    const [a, b] = [B[l0], B[l0 + nl - 1]]; const c = tope((a.x + b.x + b.w) / 2, 1.8, w - 1.8); const an = Math.min(w - 0.4, enPeto ? 6.4 : Math.max(3.3, b.x + b.w - a.x + 0.7)); const x0 = tope(c - an / 2, 0.2, w - 0.2 - an); const x1 = x0 + an; const ro = C.siembra(1 + Math.floor(R('rotulo') * 1e9)); const ramo = textos.ramo || 'ultramarinos'
    const ban = R.si(0.25, 'bande'); const r = rotula(M, { x0, x1: ban && !enPeto ? Math.min(x1, w - 0.55) : x1, ...(enPeto ? { y0: alto + 0.16, y1: alto + 0.8, manera: R.si(0.25, 'pet') ? 'bulto' : 'pared' } : { y0: Math.max(3.24, H0 - 0.74), y1: H0 - 0.17 }), cal: muro[1], t: textos, ramo, R, azar: ro })
    const [p, q] = [Math.max(0.05, a.x - 0.75), Math.min(w - 0.15, b.x + b.w + 0.75)]; pega(M, { H: B.filter(h => h.x + h.w > p && h.x < q), x0: p, x1: q, ramo, R, azar: ro, r, cal: muro[1], alto: R.si(0.66, 'toldo') && !cerrada ? 2.36 : 2.95, banderola: ban ? [Math.min(w - 0.16, x1 + 0.12), Math.max(3.55, H0 - 0.45)] : null, puerta: cerrada ? a : null })
  }
  P.cornisa(M, [[0, 0], [w, 0]], alto - 0.2, { sale: R.entre(0.14, 0.26, 'cor'), alto: 0.22, color: K.BLANCO }); if (enPeto) { M.mat(...muro); V.peto(M, 0, w, alto, alto + 0.95, 0.2); M.mat('cal', K.BLANCO).caja(-0.02, alto + 0.95, -0.25, w + 0.02, alto + 1.02, 0.06, '') } else K.pretil(M, R, w, alto, pre, muro)
  if (!M.lod) { if (R.si(0.35, 'baj')) V.bajante(M, w - 0.1, 0.1, alto - 0.15); if (R.si(0.4, 'cab')) V.cable(M, 0.02, w - 0.02, tienda ? H0 - 0.15 : H0 - 0.68, R, 0) }
  if (traza === 'llagas') { const y1 = tienda ? 2.9 : H0 - 0.3; K.llagas(M, w, zy, y1, B, muro); A.forEach((H, k) => K.llagas(M, w, H0 + 0.1 + k * H1, alto - 0.2 - (A.length - 1 - k) * H1, H, muro, 0.5)) }
  K.regueros(M, R, [...N.map(i => [m + paso * (i + 0.94), alto - 0.2, 0.75]), ...[...B, ...A.flat()].filter(h => h.t ? h.t === 'ventana' : !h.b).flatMap(h => [[h.x + 0.01, h.y - 0.06, 0.45], [h.x + h.w - 0.1, h.y - 0.06, 0.45]])].filter(q => q[0] < w - 0.15), muro)
  K.patina(M, v0, R, alto - 0.6, alto + pre + 0.3); K.patina(M, v0, R, zy - 0.02, zy + 0.06, 0.07)
  return { alto, luces: L, zoc: ['cal', zoc, zy], pared: muro, pre }
}
