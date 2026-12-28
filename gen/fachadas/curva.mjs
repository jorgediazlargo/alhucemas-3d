// Racionalista de los 40-50: bandas corridas, ventanas apaisadas, cuerpo volado de esquinas redondas (157, izquierda) o fachada lisa con impostas (133, izquierda).
import * as V from './_vivienda.mjs'
import * as K from './comun/centro.mjs'
export const id = 'curva'; export const tipo = 'vivienda'; export const ancho = [6, 15]; export const plantas = [2, 3]
const H0 = 3.7; const H1 = 3.2
export function fachada (M, { w, plantas: np = 2, azar, fuerza } = {}) {
  const R = V.dado(azar, fuerza); const muro = ['cal', R.si(0.25, 'past') ? R.de(['#f3e6c4', '#dfe7ea', '#f2dccf'], 'pc') : R.de(V.CAL, 'cal')]; const raya = R.de(['#fbfaf5', '#fbfaf5', '#c9d3d6', '#d9cfb8'], 'raya'); const zoc = R.de(V.ZOC, 'zoc'); const lam = R.de(K.LAMA, 'lam'); const carp = R.de(V.CARP, 'carp'); const alto = H0 + H1 * (np - 1); const L = []
  const volada = R.si(0.6, 'vol'); const v = 0.75; const r = 0.7
  // planta baja: puertas altas y ventana ancha
  const n = Math.max(2, Math.round(w / 2.1)); const kp = R.de([0, n - 1], 'kp'); const zy = 1; const v0 = M.nv; const B = V.ejes(w, w / n).map((x, i) => i === kp ? { t: 'p', ...V.hueco(x, 0.12, 1.22, 2.58) } : R.si(0.5, 't', i) ? { t: 'q', ...V.hueco(x, 0.12, 1.1, 2.58) } : { t: 'v', ...V.hueco(x, zy + 0.05, Math.min(1.5, w / n - 0.7), 1.65) }); const yb = volada ? H0 - 0.02 : H0 - 0.1
  V.pano(M, 0, w, [[-1, zy, 'cal', zoc], [zy, yb, ...muro]], B, { ys: volada ? [H0 - 0.14] : [] })
  B.forEach((h, i) => { if (h.t === 'v') { V.vidriera(M, h, { color: carp, hojas: h.w > 1.3 ? 3 : 2, trav: [] }); if (R.si(0.7, 'l', i)) V.persiana(M, h, { color: lam, baja: R.entre(0.2, 0.9, 'b', i) }); if (R.si(0.5, 'rj')) V.reja(M, h, { cada: 0.17 }); V.alfeizar(M, h) } else { V.puerta(M, h, { pomo: i === kp, color: h.t === 'p' ? carp : R.de(V.CARP, 'cq', i), montante: 0.45, paneles: 2 }); V.umbral(M, h) } })
  if (!M.lod && !volada) { const h = B[kp]; M.mat('cal', raya).caja(Math.max(0.02, h.x - 0.35), 2.86, 0, Math.min(w - 0.02, h.x + h.w + 0.35), 2.96, 0.55, 't') } // visera del portal
  for (let p = 1; p < np; p++) {
    const y = H0 + H1 * (p - 1); const top = y + H1; const ult = p === np - 1; const ya = y + 0.98; const yd = y + 2.4
    if (volada) { // cuerpo volado: antepecho, cinta de ventanas y dintel barridos por una planta de esquinas redondas
      const x0 = R.si(0.5, 'lado') ? 0.22 : Math.min(1.9, w * 0.2); const x1 = R.si(0.5, 'lado') ? w - Math.min(1.9, w * 0.2) : w - 0.22; const q = M.lod ? 1 : 4; const arco = (cx, a0, s) => Array.from({ length: q + 1 }, (_, i) => { const a = a0 + s * i / q * Math.PI / 2; return [cx + Math.cos(a) * r, v - r + Math.sin(a) * r] }); const C = [[x0, 0], ...arco(x0 + r, Math.PI, -1), ...arco(x1 - r, Math.PI / 2, -1), [x1, 0]]; if (M.lod) { C.splice(0, 99, [x0, 0], [x0 + 0.35, v], [x1 - 0.35, v], [x1, 0]) }
      V.pano(M, 0, w, [[yb, top - (ult ? 0.02 : 0), ...muro]]) // muro del fondo (se ve a los lados)
      M.mat(...muro); V.barre(M, [[-r - 0.04, y - 0.14], [-0.3, y - 0.14], [-0.06, y - 0.02], [0, y + 0.16], [0, ya]].slice(M.lod ? 3 : 0), C)
      if (M.lod) { M.mat('persiana', lam); V.barre(M, [[-0.05, ya], [-0.05, yd]], C) } else {
        const a = x0 + r; const b = x1 - r; const l = b - a; const m = Math.max(1, Math.round(l / 1.75)); const W = Array.from({ length: m }, (_, i) => V.hueco(a + l * (i + 0.5) / m, ya, Math.min(1.45, l / m - 0.22), yd - ya)); V.pano(M, a, b, [[ya, yd, ...muro]], W, { z: v, prof: 0.16 })
        W.forEach((h, i) => M.en(0, 0, v, 0, () => { V.vidriera(M, h, { color: carp, hojas: 3, trav: [] }); if (R.si(0.75, 'pb', p, i)) V.persiana(M, h, { color: lam, baja: R.entre(0.15, 0.95, 'bj', p, i) }) }))
        const ci = C.slice(0, q + 2); const cd = C.slice(q + 2 - 1 + 1); const redonda = R.si(0.6, 'red'); for (const c of [ci, cd]) { if (redonda) { const c2 = c === ci ? c.slice(1) : c.slice(0, -1); M.mat('persiana', lam); V.barre(M, [[-0.09, ya], [-0.09, yd]], c2); M.mat(...muro); const e = c === ci ? c.slice(0, 2) : c.slice(-2); V.barre(M, [[0, ya], [0, yd]], e); M.mat('madera', carp); for (const i of [1, 3]) { const k = c2[i]; M.cilindro(k[0] + (c === ci ? 0.05 : -0.05), ya, k[1] - 0.05, 0.035, yd, 0.035, 4, { tapa: false }) } } else { M.mat(...muro); V.barre(M, [[0, ya], [0, yd]], c) } }
      }
      M.mat('cal', raya); if (!M.lod) V.barre(M, [[-0.12, ya - 0.1], [0.07, ya - 0.1], [0.07, ya], [-0.14, ya + 0.005]], C)
      M.mat(...muro); V.barre(M, [[0, yd], [0, top - (M.lod ? 0.02 : 0.16)]], C); if (!M.lod) V.barre(M, [[-0.2, yd], [0, yd]], C)
      M.mat('cal', raya); if (M.lod) { M.cuad([x0, top - 0.02, v], [x1, top - 0.02, v], [x1, top - 0.02, 0], [x0, top - 0.02, 0]); continue } V.barre(M, [[0, top - 0.16], [0.2, top - 0.13], [0.2, top], [-r - 0.05, top + 0.01]], C); if (l0(x0, x1, r) > 0) M.cuad([x0 + r, top + 0.012, v - r], [x1 - r, top + 0.012, v - r], [x1 - r, top + 0.012, 0], [x0 + r, top + 0.012, 0])
      continue
    }
    const m = Math.max(2, Math.round(w / 2.05)); const e = V.ejes(w, w / m); const kb = w > 7 && R.si(0.5, 'bal') ? R.de([0, m - 1], 'kb') : -1; const W = e.map((x, i) => i === kb ? V.hueco(x, y + 0.02, 1.0, yd - y - 0.02) : V.hueco(x, ya, Math.min(1.45, w / m - 0.45), yd - ya)); V.pano(M, 0, w, [[y - 0.1, ya, ...muro], [ya, yd, 'cal', raya === '#fbfaf5' ? muro[1] : raya], [yd, top - 0.1, ...muro]], W, { ys: [y + 0.04, ya - 0.1, yd + 0.12, top - 0.14] })
    W.forEach((h, i) => { if (i === kb) { V.vidriera(M, h, { color: carp, trav: [], zoc: 0.6 }); V.losa(M, h.x - 0.5, y, h.w + 1, 0.7, { perfil: 'plana', color: raya }); if (!M.lod) { M.mat('metal', '#8f9a9c'); for (const t of [0.3, 0.6, 0.92]) for (const [a, b] of [[[h.x - 0.45, 0], [h.x - 0.45, 0.64]], [[h.x - 0.45, 0.64], [h.x + h.w + 0.45, 0.64]], [[h.x + h.w + 0.45, 0.64], [h.x + h.w + 0.45, 0]]]) V.listel(M, [a[0], y + t, a[1]], [b[0], y + t, b[1]], 0.018); for (const X of [h.x - 0.45, h.x + h.w / 2, h.x + h.w + 0.45]) V.listel(M, [X, y, 0.64], [X, y + 0.92, 0.64], 0.016); if (R.si(0.5, 'mt', p)) V.macetas(M, h.x - 0.15, y, 0.45, R, p) } return } V.vidriera(M, h, { color: carp, hojas: 3, trav: [] }); const u = R('u', p, i); if (u < 0.45) V.persiana(M, h, { color: lam, baja: R.entre(0.2, 0.95, 'bj', p, i) }); else if (u < 0.75) V.lamas(M, h, { color: lam, abre: u < 0.6 ? 2 : 0, hojas: 3 }) })
    M.mat('cal', raya); const tr = []; let a = 0; if (kb >= 0) { const h = W[kb]; tr.push([a, h.x - 0.02], [h.x + h.w + 0.02, w]) } else tr.push([0, w]); for (const [s, t] of tr) if (t - s > 0.1) V.banda(M, s, t, V.filete(ya - 0.1, 0.12, 0.1), { lejos: false }); V.banda(M, 0, w, V.filete(yd, 0.32, 0.12), { lejos: ult })
    if (!ult) V.banda(M, 0, w, V.filete(top - 0.1, 0.05, 0.14), { lejos: false })
  }
  // azotea: peto bajo con barandilla de tubo y, a un lado, un paño más alto
  const y = alto; const h1 = Math.min(3.4, w * 0.36); const izq = R.si(0.5, 'alto'); const [a, b] = izq ? [0, h1] : [w - h1, w]; M.mat(...muro); if (volada) V.pano(M, 0, w, [[alto - 0.02, alto + 0.0201, ...muro]])
  if (!volada) { M.mat('cal', raya); V.banda(M, 0, w, V.filete(y - 0.14, 0.28, 0.18)) }
  M.mat(...muro); V.peto(M, a, b, y, y + 1.15); const [c, d] = izq ? [h1, w] : [0, w - h1]; const tubo = R.si(0.6, 'tubo'); const hp = tubo ? 0.42 : 0.85; V.peto(M, c, d, y, y + hp, 0.2, izq ? 'bi' : 'bd')
  if (!M.lod) { M.mat('cal', raya).caja(a, y + 1.15, -0.24, b, y + 1.22, 0.05, ''); M.caja(c, y + hp, -0.23, d, y + hp + 0.06, 0.04, 'b'); if (tubo) { M.mat('metal', '#93a0a3'); for (const t of [0.66, 0.92]) V.listel(M, [c, y + t, -0.1], [d, y + t, -0.1], 0.022); const k = Math.max(1, Math.round((d - c) / 1.6)); for (let i = izq ? 1 : 0; i < k + (izq ? 1 : 0); i++) V.listel(M, [c + 0.05 + (d - c - 0.1) * i / k, y + 0.45, -0.1], [c + 0.05 + (d - c - 0.1) * i / k, y + 0.92, -0.1], 0.018) } else { M.mat('cal', raya); for (const t of [0.25, 0.5]) V.banda(M, a + 0.01, b - 0.01, V.filete(y + t, 0.03, 0.07)) } V.cable(M, 0.02, w - 0.02, H0 - 0.35, R, 0) }
  if (R.si(0.35, 'far')) { const h = B[kp]; L.push([h.x + h.w / 2, 2.8, 0.45, 0.7]); if (!M.lod) M.mat('liso', '#efe9d4').esfera(h.x + h.w / 2, volada ? H0 - 0.24 : 2.8, 0.4, 0.08, 5) }
  V.numero(M, B[kp].x + (kp ? -0.3 : B[kp].w + 0.3), 2.0, R); K.patina(M, v0, R, alto - 0.5, alto + 1.4); K.patina(M, v0, R, zy - 0.01, zy + 0.08, 0.07); return { alto, luces: L }
}
const l0 = (a, b, r) => b - a - 2 * r
export const vistas = [{ desde: [7, 1.7, 9], a: [-2, 3.8, 0], fov: 62, hora: 15.5, foto: 157 }, { desde: [11, 1.7, 8], a: [0, 3.6, 0], fov: 58, hora: 11.5, foto: 133 }, { desde: [-8, 14, 9], a: [0, 5, 0], fov: 60, hora: 11 }]
export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 8, plantas: 2, fuerza: { vol: 0, red: 0 } }, { w: 12.5, plantas: 2, fuerza: { vol: 0.9 } }, { w: 9, plantas: 3, fuerza: { vol: 0, red: 0.9 } }], fachada)) }
