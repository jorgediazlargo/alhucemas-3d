// Hilera del Barrio Obrero y pabellones (fotos 144 y 150): una planta, cal, zócalo gris alto, puerta y ventanas estrechas con contraventanas, peto liso.
import * as C from './comun/comercio.mjs'
import * as V from './_vivienda.mjs'
export const id = 'obrera'; export const tipo = 'obrero'; export const ancho = [4.5, 22]; export const plantas = [1, 1]
export function fachada (M, { w, azar, fuerza, textos } = {}) {
  const R = V.dado(azar, fuerza); const T = [textos].flat().map(t => t?.nombre || t).filter(t => typeof t === 'string').map(t => t.toLocaleUpperCase('es')); const n = T.length ? 1 : Math.max(1, Math.round(w / 5.2)); const s = w / n; const L = []; const alto = 3.45; const y1 = alto + 0.62; const zy = R.entre(1.0, 1.4, 'zy'); const capa = R.si(0.25, 'capa') ? 'cal_vieja' : 'cal'; const lam = R.de(['#7f8f7c', '#8a7560', '#7d9099', '#6f8573'], 'lam')
  for (let k = 0; k < n; k++) { // cada vecino encala y pinta a su gusto
    const x0 = s * k; const x1 = x0 + s; const cal = R.de(V.CAL, 'cal', k); const zoc = R.si(0.12, 'zn', k) ? '#93a7ba' : R.de(['#9b9a96', '#92918d', '#a29c90', '#8d949a'], 'zoc', R.si(0.5, 'zi', k) ? k : 0); const esp = R.si(0.5, 'esp', k) ? 1 : -1; const X = t => esp > 0 ? x0 + t * s : x1 - t * s; const h2 = zy + 0.02
    const B = T.length ? [{ t: 'v', ...V.hueco(x0 + s * 0.17, h2, 0.72, 2.4 - h2) }, { t: 'p', ...V.hueco(x0 + s * 0.42, 0.1, 0.92, 2.3) }, { t: 'p', ...V.hueco(x0 + s * 0.76, 0.1, 0.92, 2.3) }] : [{ t: 'p', ...V.hueco(X(0.36), 0.1, 0.95, 2.3) }, { t: 'v', ...V.hueco(X(0.72), h2, 0.92, 2.4 - h2) }]; if (s > 4.6 && !T.length) B.push({ t: 'v', ...V.hueco(X(0.12), h2 + 0.0, 0.62, 2.4 - h2) })
    V.pano(M, x0, x1, [[-1, zy, capa, zoc], [zy, alto - 0.02, capa, cal]], B, { ys: [alto - 0.12] })
    B.forEach((h, i) => { if (h.t === 'p') { const c = R.de(V.CARP, 'cp', k); V.puerta(M, h, { color: c, hojas: R.si(0.5, 'hj', k) ? 2 : 1, tablas: R.si(0.6, 'tb', k), montante: R.si(0.3, 'mo', k) ? 0.35 : 0 }); V.umbral(M, h, { sale: 0.2 }); if (!T.length && R.si(0.3, 'ct', k)) cortina(M, h, R, k) } else { const u = R('u', k, i); if (u >= 0.55) V.vidriera(M, h, { color: '#dcd8cc', trav: [0.5] }); if (u < 0.55) V.lamas(M, h, { color: lam }); else if (u < 0.75) V.lamas(M, h, { color: lam, abre: 2 }); else if (u < 0.9) V.cordel(M, h, { baja: R.entre(0.3, 0.8, 'bc', k, i) }); if (u >= 0.75 && R.si(0.7, 'rj', k)) V.reja(M, h, { cada: 0.15, sale: u >= 0.9 && R.si(0.4, 'vl', k) ? 0.12 : 0 }); if (R.si(0.6, 'af', k)) V.alfeizar(M, h, { sale: 0.07 }); if (R.si(0.28, 'mz', k, i)) V.macetas(M, h.x + h.w / 2, h.y, u < 0.55 ? 0.02 : -0.05, R, `${k}-${i}`, { ancho: 0.8 }) } })
    M.mat(capa, cal); V.peto(M, x0, x1, alto - 0.04, y1 + (R.si(0.3, 'alza', k) ? 0.14 : 0), 0.18, 'b', 0.015); V.numero(M, X(0.36) + 0.66 * esp, 1.9, R, k)
    if (R.si(0.3, 'gar', k) && !M.lod) M.mat('teja', '#b99b88').caja(X(0.92) - 0.06, alto - 0.03, 0, X(0.92) + 0.06, alto + 0.05, 0.28, 't') // gárgola de teja
  }
  if (!M.lod) { M.mat('cal', '#f6f3ea'); V.banda(M, 0, w, V.filete(alto - 0.12, 0.05, 0.09)); if (!T.length && R.si(0.6, 'cab')) V.cable(M, 0.02, w - 0.02, alto - 0.35, R, 0); if (R.si(0.35, 'baj')) V.bajante(M, w - 0.12, 0.05, alto - 0.1, '#a9a69c') }
  if (T.length && !M.lod) C.pintado(M, T[0], w / 2, 2.92, Math.min(w - 0.7, 0.3 * T[0].length), 0.34, { tinta: '#4b4a48' }) // pintado a brocha sobre la cal (foto 144)
  if (R.si(0.18, 'far')) L.push(V.farol(M, w * 0.5, 2.85, { fuerza: 0.6 })); return { alto, luces: L }
}
function cortina (M, h, R, k) { // cortina de tela a la puerta, para las moscas
  if (M.lod) return; const c = R.de(['#dcd6c4', '#c9d3da', '#d8c3a0'], 'cc', k); const c2 = V.mezcla(c, '#6a6a68', 0.18); const m = 6; const q = h.w / m; for (let i = 0; i < m; i++) { const a = h.x + q * i; const z = i % 2 ? -0.05 : -0.1; const zz = i % 2 ? -0.1 : -0.05; M.mat('tela', i % 2 ? c : c2).cuad([a, h.y + 0.12, z], [a + q, h.y + 0.12, zz], [a + q, h.y + h.h - 0.05, zz], [a, h.y + h.h - 0.05, z]) }
}
export const vistas = [{ desde: [7, 1.7, 9], a: [-2, 1.9, 0], fov: 58, hora: 11.5, foto: 150 }, { desde: [1.5, 1.7, 6], a: [0, 1.9, 0], fov: 65, hora: 16.5, foto: 144 }, { desde: [9, 7, 9], a: [0, 1, 0], fov: 60, hora: 10 }]
export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 11 }, { w: 5.2 }, { w: 15.5, textos: ['PANADERÍA LUNA'] }], fachada, { fondo: 7 })) }
