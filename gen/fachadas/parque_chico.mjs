// Viviendas de funcionarios del Parque Chico, 1950 (fotos 5 y 7): prismas blancos sin cornisa, ventana apaisada de cuatro hojas de lamas, portal metido bajo pérgola de viguetas.
// El portal se mete hasta z=−1,35: el cuerpo de detrás no debe llevar cara delantera.
import * as V from './_vivienda.mjs'
import { gasta } from './_barrio.mjs'
export const id = 'parque_chico'; export const tipo = 'vivienda'; export const ancho = [7, 18]; export const plantas = [1, 1]
export function fachada (M, { w, azar, fuerza } = {}) {
  const R = V.dado(azar, fuerza); const cal = ['cal', R.de(['#fbfaf6', '#faf9f5', '#f9f6ee'], 'cal')]; const lam = R.de(['#b9b7a8', '#a9bba6', '#9fb2bb', '#b39a7c', '#d8d4c6'], 'lam'); const alto = 3.2; const L = []; const izq = R.si(0.5, 'izq'); const pw = Math.min(2.7, w * 0.3); const F = 1.35
  const px = w > 11 ? w * (izq ? 0.36 : 0.64) - pw / 2 : izq ? w * 0.16 : w * 0.84 - pw; const px1 = px + pw; const c1 = R.entre(0.55, 0.75, 'c1'); const c2 = R.entre(0.2, 0.36, 'c2'); const t1 = [0, px, izq ? c2 : c1]; const t2 = [px1, w, izq ? c1 : c2]; const zoc = R.si(0.35, 'zoc') ? '#c4c1b8' : null
  for (const [a, b, c] of [t1, t2]) {
    const l = b - a; const B = []; if (l > 1.9) { const k = l > 6.4 ? 2 : 1; for (let i = 0; i < k; i++) { const x = a + l * (k > 1 ? (i + 0.5) / k : a ? 0.6 : 0.42); B.push({ t: 'g', ...V.hueco(x, 1.0, Math.min(l - 0.7, 1.9), 1.2) }) } } if (l > 3.4) B.push({ t: 'c', ...V.hueco(a ? b - 0.55 : a + 0.55, 1.5, 0.45, 0.4) }); else if (l <= 1.9 && l > 1.1) B.push({ t: 'c', ...V.hueco((a + b) / 2, 1.4, 0.5, 0.5) }); const Q = B.filter((h, i) => h.t === 'g' || !B.some(g => g.t === 'g' && h.x < g.x + g.w + 0.25 && h.x + h.w > g.x - 0.25))
    const v0 = M.nv; V.pano(M, a, b, [...(zoc ? [[-1, 0.45, 'cal', zoc]] : []), [zoc ? 0.45 : -1, alto, ...cal]], Q, { prof: 0.16, ys: [0.55] }); gasta(M, v0, { hz: zoc ? 0.45 : null, s: w * 7, k: 0.35 }) // salpicado de tierra junto a la acera
    Q.forEach((h, i) => { if (h.t === 'g') { const u = R('u', a ? 1 : 0, i); const n = h.w > 1.5 ? 4 : 2; if (u < 0.6) V.lamas(M, h, { color: lam, hojas: n, z: -0.07 }); else { V.vidriera(M, h, { color: '#ece8dc', hojas: n, trav: [] }); if (u < 0.8) V.persiana(M, h, { color: lam, baja: R.entre(0.3, 0.8, 'b', i) }); else V.lamas(M, h, { color: lam, abre: h.w < 1.5 ? 2 : 0, hojas: n }) } if (!M.lod) M.mat(...cal).caja(h.x - 0.01, h.y - 0.1, 0, h.x + h.w + 0.01, h.y, 0.13, 't'); if (R.si(0.25, 'mz', a ? 1 : 0, i)) V.macetas(M, h.x + h.w / 2, h.y, 0.03, R, i) } else { M.mat('vidrio'); V.rect(M, h.x, h.y, h.x + h.w, h.y + h.h, M.lod ? 0.03 : -0.14); if (!M.lod) V.reja(M, h, { cada: 0.12, z: -0.05 }) } })
    M.mat(...cal); V.peto(M, a, b, alto - 0.02, alto + c, 0.18, 'b', 0.015); if (!M.lod && R.si(0.5, 'alb')) M.mat('cal', '#efece3').caja(a, alto + c, -0.21, b, alto + c + 0.05, 0.045, '')
  }
  // portal rehundido con pérgola
  const h = V.hueco(px + pw * (izq ? 0.58 : 0.42), 0.14, 1.0, 2.2); M.mat('losa', '#b9b3a6').cuad([px, 0.12, 0], [px1, 0.12, 0], [px1, 0.12, -F], [px, 0.12, -F]); M.mat('sillar', '#d2cbbb').cuad([px, -1, 0], [px1, -1, 0], [px1, 0.12, 0], [px, 0.12, 0])
  M.en(0, 0, -F, 0, () => { V.pano(M, px, px1, [[0.12, 2.75, ...cal], [2.75, alto, ...cal]], [h], { prof: 0.12 }); V.puerta(M, h, { color: R.de(V.CARP, 'cp'), hojas: 1, paneles: 1, montante: 0, z: -0.1 }); V.recerco(M, h, { color: '#efece3', g: 0.09 }) }); M.mat(...cal); M.cuad([px, 0.12, 0], [px, 0.12, -F], [px, alto, -F], [px, alto, 0]); M.cuad([px1, 0.12, -F], [px1, 0.12, 0], [px1, alto, 0], [px1, alto, -F])
  V.peto(M, px, px1, alto, alto + 0.12, 0.2, 'bid')
  if (!M.lod) { M.mat(...cal); const n = Math.round(pw / 0.36); for (let i = 1; i < n; i++) M.caja(px + pw * i / n - 0.05, alto - 0.22, -F, px + pw * i / n + 0.05, alto - 0.02, -0.2, 'tf'); M.caja(px, alto - 0.24, -0.2, px1, alto, 0, 'id') } else { M.mat('cal', '#d9d5cb').cuad([px, alto - 0.2, 0], [px1, alto - 0.2, 0], [px1, alto, 0], [px, alto, 0]) }
  if (!M.lod && R.si(0.6, 'verja')) { V.hierro(M, px, 0.12, pw, 0.1, { alto: 0.95, cada: 0.17, lados: '' }) } if (!M.lod && R.si(0.6, 'mp')) V.macetas(M, izq ? px + 0.4 : px1 - 0.4, 0.12, -0.8, R, 'p', { ancho: 1.2 })
  L.push([px + pw / 2, 2.55, -F + 0.35, 0.6]); if (!M.lod) M.mat('liso', '#f1ecd8').esfera(px + pw / 2, 2.6, -F + 0.12, 0.09, 5); V.numero(M, izq ? px - 0.2 : px1 + 0.2, 1.75, R); return { alto, luces: L }
}
export const vistas = [{ desde: [-1, 1.7, 13], a: [-1, 2.0, 0], fov: 60, hora: 11, foto: 5 }, { desde: [-1.6, 1.65, 4.6], a: [-2.6, 1.8, 0], fov: 65, hora: 13, foto: 7 }, { desde: [9, 9, 9], a: [0, 1.5, 0], fov: 60, hora: 10 }]
export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 7.6 }, { w: 10.5 }, { w: 14 }], fachada)) }
