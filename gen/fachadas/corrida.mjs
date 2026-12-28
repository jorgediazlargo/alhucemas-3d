// Casa de pisos con balcón corrido (fotos 174 izquierda, 47 y 181): abajo, puertas altas y cierres en fila; arriba, los mismos huecos rectos sobre un solo balcón de hierro.
import * as V from './_vivienda.mjs'
import * as K from './comun/centro.mjs'
export const id = 'corrida'; export const tipo = 'vivienda'; export const ancho = [6.5, 13.5]; export const plantas = [2, 3]
const H0 = 3.95; const H1 = 3.35
export function fachada (M, { w, plantas: np = 2, azar, fuerza } = {}) {
  const R = V.dado(azar, fuerza); const v0 = M.nv; const muro = R.si(0.2, 'color') ? ['cal', R.de(K.TONOS, 'tono')] : V.muroColor(R, 0); const carp = R.de(V.CARP, 'carp'); const lam = R.de(K.LAMA, 'lam'); const zoc = R.de(K.ZOC, 'zoc'); const az = R.si(0.25, 'cen') ? '#7d9db8' : null; const alto = H0 + H1 * (np - 1); const L = []
  const n = Math.max(3, Math.round((w - 0.5) / 2.05)); const paso = (w - 0.5) / n; const E = Array.from({ length: n }, (_, i) => 0.25 + paso * (i + 0.5)); const kp = R.de([0, n >> 1, n - 1], 'kp'); const zy = R.entre(0.98, 1.12, 'zy'); const yd = 2.92; const color = K.TONOS.includes(muro[1])
  const B = E.map((x, i) => { if (i === kp) return { t: 'portal', ...V.hueco(x, 0.12, 1.2, yd - 0.12) }; const t = R.de(['cierre', 'ventana', 'puerta', 'ventana', 'puerta'], 'pb', i); return { t, ...(t === 'cierre' ? V.hueco(x, 0.1, Math.min(1.45, paso - 0.4), yd - 0.1) : t === 'ventana' ? V.hueco(x, zy + 0.03, 1, yd - zy - 0.03) : V.hueco(x, 0.12, 1.08, yd - 0.12)) } })
  const zb = [[-1, zy, 'cal', zoc], ...(az && !M.lod ? [[zy, zy + 0.07, 'cal', az]] : [])]; const y0 = az && !M.lod ? zy + 0.07 : zy; const plano = p => E.map(x => V.hueco(x, H0 + H1 * (p - 1) + 0.03, 0.94, 2.36)); const A = Array.from({ length: np - 1 }, (_, p) => plano(p + 1)); const cor = alto - 0.18
  V.pano(M, 0, w, [...zb, [y0, H0 - 0.148, ...muro]], B, { corte: false }); A.forEach((H, p) => V.pano(M, 0, w, [[H0 + H1 * p - (M.lod ? 0.148 : 0), p === np - 2 ? (M.lod ? alto : cor) : H0 + H1 * (p + 1) - 0.148, ...muro]], H, { corte: false }))
  const marco = (h, y) => { if (M.lod || !color) return; M.mat('cal', K.BLANCO); const g = 0.12; V.rect(M, h.x - g, y, h.x, h.y + h.h, 0.036); V.rect(M, h.x + h.w, y, h.x + h.w + g, h.y + h.h, 0.036); V.rect(M, h.x - g, h.y + h.h, h.x + h.w + g, h.y + h.h + g, 0.036) }
  B.forEach((h, i) => { if (h.t === 'cierre') K.cierre(M, h, R.de(K.CIERRES, 'ci')); else if (h.t === 'ventana') { K.ventana(M, h, R, i, { color: carp, lam, reja: R.si(0.7, 'rj') }); V.alfeizar(M, h) } else { K.puerta(M, h, { color: h.t === 'portal' ? carp : R.de([carp, ...V.CARP], 'cp', i) }); V.umbral(M, h, { sale: 0.18 }) } marco(h, zy) })
  const gp = R.si(0.5, 'gp') && !color
  A.forEach((H, p) => { // balcón de lado a lado, o cortado en dos
    const y = H0 + H1 * p; const v = 0.62; const dosT = n > 4 && R.si(0.4, 'dos'); const c = n >> 1; const T = dosT ? [[E[0] - paso / 2 + 0.05, E[c - 1] + paso / 2 - 0.12], [E[c] - paso / 2 + 0.12, E[n - 1] + paso / 2 - 0.05]] : [[0.25, w - 0.25]]
    for (const [a, b] of T) { V.losa(M, a, y, b - a, v, { color: K.BLANCO }); K.barandal(M, a, y, b - a, v, { cada: 0.21, dibujo: R.si(0.5, 'db'), losa: null }) }
    K.imposta(M, 0, w, y - 0.15, { alto: 0.17, sale: 0.05 })
    H.forEach((h, i) => { K.ventana(M, h, R, `${p}-${i}`, { color: carp, lam, zoc: 0.7, cierra: 0.34 }); marco(h, y); if (gp) K.guardapolvo(M, h, { sube: 0.12, sale: 0.1 }); if (R.si(0.14, 'mt', p, i)) V.macetas(M, Math.min(w - 0.75, h.x + h.w + 0.3), y, 0.42, R, `${p}-${i}`) })
  })
  M.mat('cal', K.BLANCO); V.banda(M, 0, w, V.gola(cor, 0.2, 0.2)); K.pretil(M, R, w, alto, R.entre(0.7, 0.92, 'pre'), muro)
  if (!M.lod) { if (R.si(0.6, 'cable')) V.cable(M, 0, w, 3.62, R, 0); if (R.si(0.4, 'baj')) V.bajante(M, w - 0.1, 0.1, alto - 0.2) }
  if (R.si(0.4, 'far')) L.push(V.farol(M, 0.42, H0 + 1.95, { fuerza: 0.8 })); V.numero(M, B[kp].x + B[kp].w + 0.24, 2.1, R)
  K.regueros(M, R, [...E.map(x => [x + paso * 0.42, cor, 0.7]), ...B.filter(h => h.t === 'ventana').flatMap(h => [[h.x + 0.02, h.y - 0.06, 0.45], [h.x + h.w - 0.1, h.y - 0.06, 0.45]])], muro); K.patina(M, v0, R, alto - 0.5, alto + 1.4); K.patina(M, v0, R, y0 - 0.01, y0 + 0.06, 0.07); return { alto, luces: L }
}
export const vistas = [{ desde: [4, 1.7, 14], a: [0, 3.6, 0], fov: 60, hora: 11 }, { desde: [-13, 1.7, 5], a: [0, 3.6, 0], fov: 60, hora: 11 }]; export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 9, plantas: 2 }, { w: 12, plantas: 3 }], fachada, { fondo: 8 })) }
