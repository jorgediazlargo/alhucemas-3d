// Casas de la calle Alhucemas (foto 139, centro): arriba hilera de huecos altos entre pilastras y un balcón corrido; abajo, puertas altas en fila.
import * as V from './_vivienda.mjs'
import * as K from './comun/centro.mjs'
export const id = 'corredor'; export const tipo = 'vivienda'; export const ancho = [6, 13]; export const plantas = [2, 2]
const H0 = 4.0; const H1 = 3.5
export function fachada (M, { w, azar, fuerza } = {}) {
  const R = V.dado(azar, fuerza); const muro = V.muroColor(R, 0.3); const blanco = '#fbfaf5'; const carp = R.de(V.CARP, 'carp'); const lam = R.de(K.LAMA, 'lam'); const zoc = R.de(['#8a8a88', '#7f8a92', '#93897c'], 'zoc'); const alto = H0 + H1; const L = []
  const macizo = w > 7.5 ? R.si(0.65, 'mac') : R.si(0.4, 'mac'); const n = Math.max(3, Math.round(w / 2.05)); const E = Array.from({ length: n }, (_, i) => 0.3 + (w - 0.6) * (i + 0.5) / n); const paso = (w - 0.6) / n
  const nb = Math.max(2, Math.round(w / 2.05)); const kp = R.de([0, nb - 1, Math.floor(nb / 2)], 'kp'); const zy = 1.02; const v0 = M.nv; const trio = n >= 5 && R.si(0.6, 'trio') ? Math.floor(n / 2) : -9
  const B = V.ejes(w, w / nb).map((x, i) => i === kp || R.si(0.55, 'p', i) ? { t: 'p', ...V.hueco(x, 0.12, i === kp ? 1.2 : 1.05, 2.88) } : { t: 'v', ...V.hueco(x, zy, 1.0, 1.98) })
  V.pano(M, 0, w, [[-1, zy, 'cal', zoc], [zy, H0 - 0.17, ...muro]], B)
  B.forEach((h, i) => {
    if (h.t === 'p') { const q = R('pt', i); if (i !== kp && q < 0.35) V.vidriera(M, h, { color: R.de(V.CARP, 'cq', i), trav: [0.62], zoc: 0.8 }); else V.puerta(M, h, { pomo: i === kp, color: i === kp ? carp : R.de(V.CARP, 'cq', i), montante: 0.55 }); V.umbral(M, h, { sale: 0.18 }) } else { V.vidriera(M, h, { color: carp }); if (R.si(0.5, 'l', i)) V.lamas(M, h, { color: lam }); else V.persiana(M, h, { color: lam, baja: R.entre(0.15, 0.7, 'b', i) }); V.reja(M, h, { cada: 0.16 }) }
    if (!M.lod) { M.mat('cal', blanco); for (const x of [h.x - 0.17, h.x + h.w]) V.rect(M, x, zy + 0.02, x + 0.17, 3.14, 0.02); V.banda(M, h.x - 0.2, h.x + h.w + 0.2, V.filete(3.08, 0.07, 0.13)) }
  })
  // planta alta
  const y = H0; const A = E.map((x, i) => V.hueco(x, y + 0.02, Math.abs(i - trio) < 2 ? 0.74 : 0.84, 2.42, Math.abs(i - trio) < 2 ? 'medio' : undefined)); V.pano(M, 0, w, [[y - 0.17, alto - 0.14, ...muro]], A, { ys: [y] })
  A.forEach((h, i) => {
    const u = R('u', i); V.vidriera(M, h, { color: carp, trav: [0.45, 0.76], zoc: 0.68, hojas: 2 }); if (u < 0.35 && !h.arco) V.lamas(M, h, { color: lam }); else if (u < 0.6) V.persiana(M, { ...h, y: h.y + 0.68, h: h.h - 0.68 }, { color: lam, baja: R.entre(0.25, 0.95, 'bj', i) })
    if (!M.lod && !h.arco) { M.mat('cal', blanco); for (const x of [h.x - 0.2, h.x + h.w + 0.04]) V.rect(M, x, y, x + 0.16, y + 2.62, 0.02), M.caja(x - 0.03, y + 2.62, 0, x + 0.19, y + 2.76, 0.06, 't') }
  })
  const x0 = R.si(0.5, 'todo') ? 0.12 : paso * 0.12 + 0.2; const x1 = w - x0; const v = 0.82; const c0 = w / 2 - paso * (n % 2 ? 1.5 : 1); const c1 = w - c0
  if (macizo) { // antepecho de obra con un tramo de hierro en medio, como en la foto
    M.mat('cal', blanco); V.losa(M, x0, y, x1 - x0, v, { perfil: 'moldura', color: blanco }); const obra = (a, b, i, d) => { M.mat(...muro); M.caja(a, y, v - 0.13, b, y + 0.92, v - 0.02, 'b'); if (i) M.caja(a, y, 0, a + 0.11, y + 0.92, v - 0.13, 'btf'); if (d) M.caja(b - 0.11, y, 0, b, y + 0.92, v - 0.13, 'btf'); if (!M.lod) { M.mat('cal', blanco).caja(a - 0.02, y + 0.92, v - 0.16, b + 0.02, y + 0.98, v + 0.02, '') } }
    if (n > 3) { obra(x0, c0, 1, 0); obra(c1, x1, 0, 1); V.hierro(M, c0, y, c1 - c0, v, { alto: 0.95, cada: 0.17, lados: '', dibujo: R.si(0.5, 'an') ? 'anillos' : 'lisa' }) } else obra(x0, x1, 1, 1)
  } else { V.losa(M, x0, y, x1 - x0, 0.6, { perfil: 'moldura', color: blanco }); V.hierro(M, x0, y, x1 - x0, 0.6, { alto: 0.95, cada: 0.21 }) }
  if (!M.lod) for (const [i, x] of E.entries()) if (R.si(0.18, 'mt', i)) V.macetas(M, Math.min(w - 0.5, x + paso / 2), macizo && (x + paso / 2 < c0 || x + paso / 2 > c1 || n < 4) ? y + 0.98 : y, macizo ? v - 0.09 : 0.4, R, i)
  // ménsulas bajo el balcón
  if (!M.lod) { M.mat('cal', blanco); const k = Math.max(2, Math.round((x1 - x0) / 2.4)); const vv = (macizo ? v : 0.6) * 0.8; for (let i = 0; i <= k; i++) { const x = x0 + 0.12 + (x1 - x0 - 0.4) * i / k; const a = [[y - 0.5, 0.0], [y - 0.42, vv * 0.28], [y - 0.17, vv], [y - 0.17, 0]]; for (let j = 0; j < 2; j++) M.cuad([x, a[j][0], a[j][1]], [x + 0.16, a[j][0], a[j][1]], [x + 0.16, a[j + 1][0], a[j + 1][1]], [x, a[j + 1][0], a[j + 1][1]]); for (const [s, X] of [[1, x + 0.16], [0, x]]) { const q = a.map(p => [X, p[0], p[1]]); const N = { n: [s ? 1 : -1, 0, 0] }; s ? (M.tri(q[0], q[3], q[2], N), M.tri(q[0], q[2], q[1], N)) : (M.tri(q[0], q[2], q[3], N), M.tri(q[0], q[1], q[2], N)) } } }
  // cornisa y peto liso con recuadros
  M.mat('cal', blanco); V.banda(M, 0, w, V.gola(alto - 0.14, 0.26, 0.26)); if (!M.lod) V.banda(M, 0, w, V.filete(alto - 0.5, 0.04, 0.07))
  const rem = R.de(['', 'celosia', 'balaustrada', 'cresta', 'bandas'], 'pretil'); if (rem) K.pretil(M, R, w, alto + 0.02, 0.84, muro, { traza: rem }); else { M.mat(...muro); V.peto(M, 0, w, alto, alto + 0.8) } if (!M.lod && !rem) { M.mat('cal', blanco).caja(0, alto + 0.8, -0.24, w, alto + 0.88, 0.05, ''); const k = Math.max(2, Math.round(w / 3)); for (let i = 0; i <= k; i++) { const x = (w - 0.32) * i / k; M.caja(x, alto + 0.12, 0, x + 0.32, alto + 0.8, 0.02, 'tb'); if (i === 0 || i === k) V.bola(M, x + 0.16, alto + 0.88, -0.1, 0.13) } }
  if (!M.lod) { V.cable(M, 0.02, w - 0.02, H0 - 0.55, R, 0); if (R.si(0.5, 'baj')) V.bajante(M, w - 0.1, 0.1, alto - 0.15) }
  if (R.si(0.45, 'far')) L.push([w / 2, H0 - 0.4, 0.6, 0.9]), M.lod || (M.mat('liso', '#efe9d4').esfera(w / 2, H0 - 0.28, 0.5, 0.09, 5))
  V.numero(M, B[kp].x + B[kp].w + 0.34, 2.2, R); K.patina(M, v0, R, alto - 0.4, alto + 1.4); K.patina(M, v0, R, zy - 0.01, zy + 0.08, 0.07); return { alto, luces: L }
}
export const vistas = [{ desde: [-13, 1.7, 9], a: [0, 3.8, 0], fov: 55, hora: 21.3, foto: 139 }, { desde: [2, 1.7, 14], a: [0, 3.9, 0], fov: 62, hora: 11.5 }, { desde: [8, 1.7, 5.5], a: [3, 4.3, 0], fov: 65, hora: 16 }]
export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 7, fuerza: { mac: 0.9 } }, { w: 11.5, fuerza: { mac: 0, trio: 0, far: 0 } }, { w: 9 }], fachada)) }
