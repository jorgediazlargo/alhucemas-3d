// Correos y Telégrafos (grupo «Torres Quevedo»). Fotos 105 (1948) y 106 (1952): cubos escalonados, torre de la entrada adelantada con
// tres arcos blancos sobre celosía, cuerpo con gran alero de losa delgada, terraza en la esquina y tapia con machones y reja.
// Las proporciones salen de ajustar a la vez las dos cámaras (error medio 2,8 píxeles); las vistas 4 y 5 son esas dos cámaras.
import { celosia, arquivolta, marco, corre, vuelta, pared } from './junta.mjs'
import { pon } from '../bob.mjs'
import { HUECO } from '../hojas.mjs'
export const id = 'correos'
export const huella = [[-11, -18], [11, -18], [11, 0], [-11, 0]]
export const vistas = [
  { desde: [13.4, 1.75, 5.2], a: [-3.6, 5.1, -4.4], fov: 46, hora: 11, foto: 105 },
  { desde: [22, 14, 30], a: [0.8, 3.2, -4], fov: 32, hora: 12, foto: 106 },
  { desde: [-3.6, 1.7, 7.5], a: [-2.6, 4.8, -2], fov: 68, hora: 11 },
  { desde: [12, 13, -36], a: [-1, 3, -8], fov: 42, hora: 8 },
  { desde: [29.6, 1.25, 7.45], a: [1.06, 4.5, -1.12], fov: 30.4, hora: 11, foto: 105 },
  { desde: [40, 10.4, 26.8], a: [17.9, 7.1, 6.8], fov: 27, hora: 12, foto: 106 },
  { desde: [-1.9, 1.7, 2.2], a: [-3.1, 5.4, -2.2], fov: 58, hora: 11 }
]
export const luces = [[-3.25, 3.4, -1.3, 1.2], [6, 6.7, -5.2, 0.6], [9.9, 3.2, -8.2, 0.8]]

const CAL = '#fbf1dc'; const FRISO = '#785340'; const PIE = '#efe2c8'; const MAD = '#4a3323'; const HIERRO = '#23282a'; const CARP = '#5b4330'

export function construye (M, { P, azar, hojas }) {
  const cerca = !M.lod; const L = cerca ? 3 : 99; const tejadillo = (x, y, z, q, g = 0) => pon(M, 'correos_tejadillos', { x, y, z, giro: g, lado: L, partes: cerca ? new RegExp(`^${q}_`) : new RegExp(`^${q}_losa`) })
  // un cubo: muros con sus huecos por cara (f frente, d derecha, t trasera, i izquierda; x local de cada cara), azotea y pretil
  const cubo = (x0, x1, z0, z1, y0, y1, { f = [], d = [], t = [], i = [], sin = '', pret = 0.5, pie = y0 < 0, remate = true } = {}) => {
    for (const [l, X, Z, g, a, b, H] of [['f', 0, z1, 0, x0, x1, f], ['d', x1, 0, Math.PI / 2, -z1, -z0, d], ['t', 0, z0, Math.PI, -x1, -x0, t], ['i', x0, 0, -Math.PI / 2, z0, z1, i]]) {
      if (sin.includes(l)) continue
      M.en(X, 0, Z, g, () => { pared(M, CAL, a, y0, b, y1, H, { prof: 0.24, paso: 2.4, pie: pie ? 0.95 : 0 }); for (const h of H) hueco(h); if (pie) zocalo(a - 0.03, b + 0.03, H) })
    }
    const R = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; M.mat('azotea', '#b58a70').poligono(R, y1 + 0.04)
    if (pret) { P.pretil(M, R, y1, pret, { color: CAL }); if (cerca && remate) M.mat('cal', '#fbf5e6'), corre(M, [[0, y1 + pret - 0.12], [0.019, y1 + pret - 0.11], [0.019, y1 + pret + 0.004], [-0.22, y1 + pret + 0.004]], vuelta(R), true) }
  }
  const zocalo = (a, b, H) => { M.mat('cal', PIE); let x = a; for (const h of H.filter(h => h.y < 0.9).sort((p, q) => p.x - q.x)) { M.caja(x, -1, 0, h.x, 0.95, 0.03, 'tb'); x = h.x + h.w } M.caja(x, -1, 0, b, 0.95, 0.03, 'tb') }
  const hueco = h => {
    const k = h.k || 'v'
    if (k === 'puerta') return P.puerta(M, h, { color: CARP, montante: 0.8, cristal: h.cristal, hojas: h.hojas || 2, escalon: false, reja: true })
    if (k === 'nada') return
    if (k === 'c') { if (!cerca) return P.ventana(M, h, {}); celosia(M, h.x, h.y, h.w, h.h, -0.13, { color: MAD, paso: 0.15 }); if (h.arco) arquivolta(M, h, { g: 0.07, color: '#fbf5e6' }); return }
    P.ventana(M, h, { color: CARP, prof: 0.2, tipo: h.tipo || 'vidriera', postigo: '#6a4a33', bajada: 0.45, hojas: h.w < 0.7 ? 1 : 2, reja: h.reja, alfeizar: h.y !== 4.36 }); if (h.arco) arquivolta(M, h, { g: 0.07, color: '#fbf5e6' })
  }
  const arc = (x, y, w, h, o) => ({ x, y, w, h, arco: 'medio', pasos: 12, ...o })

  // --- ala izquierda, de una planta (foto 106, izquierda): dos cubos con parejas de ventanitas de herradura ---
  cubo(-10.6, -7.1, -14.5, -2.6, -1, 4.35, { f: [{ x: -10.15, y: 1.55, w: 0.34, h: 1.7, k: 'c' }, arc(-9.15, 1.45, 0.72, 1.75), arc(-8.2, 1.45, 0.72, 1.75)], d: [], i: [{ x: -12.5, y: 1.5, w: 1.1, h: 1.6, reja: 1 }, { x: -9.4, y: 1.5, w: 1.1, h: 1.6, reja: 1 }, { x: -6.2, y: 1.5, w: 1.1, h: 1.6, reja: 1 }], t: [{ x: 8.2, y: 1.5, w: 1.1, h: 1.6, reja: 1 }] })
  tejadillo(-8.3, 3.72, -2.6, 'a')
  cubo(-7.1, -4.6, -16.5, -3.7, -1, 4.35, { f: [{ x: -6.35, y: 1.45, w: 0.72, h: 1.8, reja: 1 }], sin: 'di', t: [{ x: 5.2, y: 1.5, w: 1.1, h: 1.6, reja: 1 }] })
  M.en(-7.1, 0, 0, -Math.PI / 2, () => pared(M, CAL, -16.5, -1, -14.5, 4.35))
  M.en(-4.6, 0, 0, Math.PI / 2, () => { pared(M, CAL, 13.5, -1, 16.5, 4.85, [], { pie: 0.95 }); zocalo(13.5, 16.53, []) })
  M.en(0, 0, -13.5, Math.PI, () => { const h = { x: 2.2, y: 0.1, w: 1.3, h: 2.8, k: 'puerta' }; pared(M, CAL, 1.2, -1, 4.6, 4.37, [h], { pie: 0.95 }); hueco(h); zocalo(1.2, 4.6, [h]) }) // puerta de servicio
  // su planta alta, retirada, con alero (el que asoma a la izquierda de la torre en las dos fotos)
  cubo(-7.6, -1, -13.5, -5.2, 4.35, 7.85, { f: [arc(-6.9, 4.36, 0.95, 2.4, { k: 'puerta', cristal: 1 })], i: [{ x: -12, y: 5.4, w: 1, h: 1.4 }, { x: -8.8, y: 5.4, w: 1, h: 1.4 }], t: [{ x: 2.2, y: 5.4, w: 1, h: 1.4 }, { x: 5, y: 5.4, w: 1, h: 1.4 }], sin: 'd', pret: 0.42 })
  pon(M, 'correos_aleros', { x: -7.6, y: 7.55, z: -5.2, partes: cerca ? /^ch_/ : /^ch_(losa|canto)/, lado: L })

  // --- torre de la entrada, adelantada ---
  const tx = -5.05; const tX = -1.5; const tz = -2; const th = 9.6; const v = { x: -4.28, w: 2.1 }; const y0 = 4.95; const vh = 4.3
  cubo(tx, tX, -5.6, tz, -1, th, { f: [{ x: v.x, y: 0.45, w: v.w, h: 3.35, k: 'puerta' }, { x: v.x, y: y0, w: v.w, h: vh, k: 'nada' }], i: [{ x: -3.2, y: 5.6, w: 0.3, h: 1.6, k: 'c' }], pret: 0.45, remate: false })
  M.en(v.x, y0, tz - 0.24, 0, () => { // recuadro rehundido: cristalera abajo, celosía de madera arriba y los tres arcos blancos exentos por delante
    if (!cerca) { M.mat('vidrio').cuad([0, 0, 0.27], [v.w, 0, 0.27], [v.w, vh, 0.27], [0, vh, 0.27]); M.mat('cal', CAL); for (const x of [0.7, 1.4]) M.cuad([x - 0.05, 0, 0.3], [x + 0.05, 0, 0.3], [x + 0.05, 2.2, 0.3], [x - 0.05, 2.2, 0.3]); return }
    M.mat('vidrio').cuad([0, 0, 0.005], [v.w, 0, 0.005], [v.w, 1.66, 0.005], [0, 1.66, 0.005])
    M.mat('madera', CARP); for (let i = 0; i < 3; i++) { const x = 0.35 + 0.7 * i; M.caja(x - 0.025, 0, 0.005, x + 0.025, 1.62, 0.05, 'tab') } for (const y of [0, 1.08]) M.caja(0, y, 0.005, v.w, y + 0.05, 0.045, 'tid')
    M.mat('madera', MAD).caja(0, 1.6, 0, v.w, 1.68, 0.06, 'tid'); celosia(M, 0, 1.68, v.w, vh - 1.68, 0.05, { color: '#5a3b26', paso: 0.15 })
    M.mat('madera', MAD); for (const [a, b, c, d] of [[0, vh - 0.07, v.w, vh], [0, 1.68, 0.06, vh - 0.07], [v.w - 0.06, 1.68, v.w, vh - 0.07]]) M.caja(a, b, 0.03, c, d, 0.1, 't')
    pon(M, 'correos_triple', { z: 0.2, lado: 3 })
  })
  M.en(0, 0, tz, 0, () => {
    marco(M, v.x, y0, v.w, vh, { g: 0.06, color: '#fbf5e6' })
    M.mat('hormigon', '#d9ccb0').caja(v.x - 0.3, 3.88, 0, v.x + v.w + 0.15, 3.96, 0.32, 't') // losa volada sobre la puerta
    if (cerca) { M.mat('hormigon', '#c4b79c'); for (let i = 0; i < 3; i++) M.caja(v.x - 0.35 + 0.0 * i, -0.7, 0, v.x + v.w + 0.35 - 0.0 * i, 0.15 * (i + 1), 0.96 - 0.32 * i, 'bt') }
    const xr = tX - 0.36
    M.rotulo('البريد\nCORREOS Y TELÉGRAFOS', (tx + tX) / 2, 4.55, 2.4, 0.62, 0.019, { letra: 'arabe', fondo: '#f3e9d2', tinta: '#2a2622', marco: '#6b4d35', cuerpo: 0.74 })
    M.rotulo('P.T.T.', xr, 2.75, 0.56, 0.3, 0.03, { letra: 'palo', fondo: '#e2b53a', tinta: '#1f2c4a', marco: '#1f2c4a', cuerpo: 0.7 })
    if (cerca) { // buzón de boca y placa de horario
      M.mat('metal', '#d9a62a').caja(xr - 0.2, 1.25, 0, xr + 0.2, 1.95, 0.16, 't'); M.caja(xr - 0.23, 1.95, 0, xr + 0.23, 2.0, 0.2, 't'); M.mat('liso', '#1b1b1a').caja(xr - 0.14, 1.74, 0.16, xr + 0.14, 1.79, 0.18, 't'); M.rotulo('بريد\nCORREOS', xr, 1.5, 0.34, 0.26, 0.182, { letra: 'arabe', fondo: '#d9a62a', tinta: '#1f2c4a', cuerpo: 0.8 })
      M.mat('metal', HIERRO).tubo([[v.x + v.w / 2, 3.88, 0.3], [v.x + v.w / 2, 3.75, 0.3]], 0.012, 4); M.en(v.x + v.w / 2, 3.47, 0.3, 0, () => M.mat('liso', '#fff3d2').torno([[0.02, 0], [0.12, 0.07], [0.14, 0.17], [0.05, 0.28]], 8))
    }
  })

  // --- cuerpo del gran alero: la esquina va en chaflán (A-B) y sigue hacia atrás con las dos puertas de arco que dan a la terraza.
  // Se ve cruzando las dos fotos: las puertas miran al costado, no a la calle ---
  const bz = -3.5; const cX = 3.15; const bX = 4.65; const bzz = -4.3; const uz = -7; const uX = 7.2; const uZ = -16.4; const ey = 8; const im = 6.33; const cg = Math.atan2(bz - bzz, bX - cX); const cl = Math.hypot(bz - bzz, bX - cX)
  const cara = (x, z, g, a, b, y0, y1, H, o = {}) => M.en(x, 0, z, g, () => { pared(M, CAL, a, y0, b, y1, H, { prof: 0.24, paso: 2.4, ...o }); H.forEach(hueco) })
  cara(0, bz, 0, tX, cX, -1, ey, [{ x: -0.2, y: 1.6, w: 1.75, h: 1.6, reja: 1 }, { x: 2.45, y: 1.65, w: 0.42, h: 1.6, k: 'c' }, arc(-0.15, 4.93, 0.58, 2.35), arc(0.82, 4.93, 0.58, 2.35), { x: 2.55, y: 4.7, w: 0.42, h: 2.75, k: 'c' }], { pie: 0.95 })
  M.en(0, 0, bz, 0, () => zocalo(tX, cX, []))
  cara(cX, bz, cg, 0, cl, 4.35, ey, [])
  cara(bX, 0, Math.PI / 2, -bzz, -uz, 4.35, ey + 0.16, [arc(4.42, 4.36, 1.02, 2.55, { k: 'puerta', cristal: 1 }), arc(5.8, 4.36, 1.02, 2.55, { k: 'puerta', cristal: 1 })])
  cara(0, uz, 0, bX, uX, 4.35, ey + 0.16, [])
  cara(uX, 0, Math.PI / 2, -uz, -uZ, 4.35, ey + 0.16, [{ x: 7.8, y: 5.23, w: 1.5, h: 1.45 }, { x: 10.9, y: 4.95, w: 0.7, h: 1 }, { x: 12.3, y: 4.95, w: 0.7, h: 1 }, { x: 14.3, y: 5.23, w: 1.5, h: 1.45 }])
  cara(0, uZ, Math.PI, -uX, -bX, 4.35, ey + 0.16, [{ x: -6.4, y: 5.4, w: 1, h: 1.4 }]); cara(bX, 0, -Math.PI / 2, uZ, -13.5, 4.35, ey + 0.16, [])
  cara(0, -13.5, Math.PI, -cX, 1.2, -1, 4.35, [{ x: -2.3, y: 1.5, w: 1.1, h: 1.6, reja: 1 }], { pie: 0.95 }); M.en(0, 0, -13.5, Math.PI, () => zocalo(-cX, 1.2, []))
  cara(0, -13.5, Math.PI, -bX, 1.5, 4.35, ey + 0.16, [{ x: -2.6, y: 5.4, w: 1, h: 1.4 }])
  { const R = [[tX, -13.5], [bX, -13.5], [bX, uZ], [uX, uZ], [uX, uz], [bX, uz], [bX, bz], [tX, bz]]; M.mat('azotea', '#b58a70').poligono(R, ey + 0.2); P.pretil(M, R, ey + 0.13, 0.46, { color: CAL }); if (cerca) { M.mat('cal', '#fdf7ea'); corre(M, [[0, ey + 0.47], [0.03, ey + 0.48], [0.03, ey + 0.6], [-0.23, ey + 0.6]], [...R].reverse(), true) } }
  const friso = (a, b, huecos) => { // banda oscura bajo el alero, con su imposta blanca, cortada por las ventanas
    let x = a; const T = []; for (const h of huecos) { T.push([x, h[0]]); x = h[1] } T.push([x, b])
    for (const [p, q] of T) { M.mat('revoco', FRISO).caja(p, im, 0, q, ey - 0.02, 0.019, 'tabid'); if (cerca) M.mat('cal', '#fdf7ea').caja(p, im - 0.13, 0, q, im, 0.08, 't') }
  }
  M.en(0, 0, bz, 0, () => { friso(tX, cX, cerca ? [[-0.23, 0.51], [0.74, 1.48], [2.55, 2.97]] : []); if (cerca) { M.mat('revoco', FRISO).caja(0.51, im, 0, 0.74, ey - 0.02, 0.019, 'tabid'); for (const x of [-0.15, 0.82]) M.caja(x - 0.08, 7.42, 0, x + 0.66, ey - 0.02, 0.019, 'tabid') } })
  M.en(cX, 0, bz, cg, () => friso(0, cl, []))
  pon(M, 'correos_aleros', { x: cX, y: ey, z: bz, partes: cerca ? /^gb_/ : /^gb_(losa|canto)/, lado: L })

  // --- cuerpo de la esquina: planta baja con terraza, y alta retirada con dos puertas de arco ---
  const eX = 8.9; const tp = 5.1
  cubo(cX, eX, -16.5, bz, -1, 4.35, {
    f: [arc(3.82, 1.5, 0.86, 1.6), arc(5.08, 1.5, 0.86, 1.6), { x: 7.95, y: 1.5, w: 0.42, h: 1.55, k: 'c' }],
    d: [{ x: 4.5, y: 1.5, w: 0.6, h: 1.6, reja: 1 }, { x: 7.4, y: 0.3, w: 1.5, h: 2.75, k: 'puerta' }], t: [{ x: -8, y: 1.5, w: 1.1, h: 1.6, reja: 1 }, { x: -5.4, y: 1.5, w: 1.1, h: 1.6, reja: 1 }], sin: 'i', pret: 0
  })
  M.en(cX, 0, 0, -Math.PI / 2, () => pared(M, CAL, -16.5, -1, -13.5, 4.35))
  // antepecho de la terraza, a ras de fachada y con albardilla blanca (en las fotos no vuela)
  const T = [[cX, bz], [eX, bz], [eX, -16.5], [uX, -16.5]]
  M.mat('cal', CAL); corre(M, [[0, 4.35], [0, tp - 0.08]], T); M.mat('cal', '#fdf7ea'); corre(M, cerca ? [[0, tp - 0.08], [0.035, tp - 0.07], [0.035, tp], [-0.24, tp], [-0.24, 4.39]] : [[0, tp - 0.08], [0, tp], [-0.24, tp], [-0.24, 4.39]], T)
  tejadillo(4.95, 4.2, bz, 'a'); tejadillo(8.05, 3.95, bz, 'b'); tejadillo(eX, 3.62, -8.15, 'c', Math.PI / 2)
  M.en(eX, 0, 0, Math.PI / 2, () => { if (cerca) { M.mat('hormigon', '#c4b79c').caja(7.2, -0.7, 0, 9.1, 0.3, 0.7, 'bt'); M.caja(7.2, -0.7, 0.7, 9.1, 0.14, 1.05, 'bt') } })
  // anejo de una planta en la calle lateral (foto 106, borde derecho): costado ciego y pretil a la altura de la terraza
  cubo(eX, 10.75, -17.4, -10.2, -1, 4.35, { f: [arc(9.3, 1.6, 0.45, 1.35), arc(10, 1.6, 0.45, 1.35)], sin: 'i', pret: 0.75 })

  // --- jardín y tapia calada (foto 105): paños bajos con rejas de rombo entre machones, puerta frente a la torre ---
  M.mat('tierra', '#a88f6c').poligono([[-10.9, -3.6], [10.9, -3.6], [10.9, -0.1], [-10.9, -0.1]], 0.03); M.poligono([[eX - 0.1, -11.3], [10.9, -11.3], [10.9, -3.6], [eX - 0.1, -3.6]], 0.03)
  M.mat('losa', '#c6b79c').poligono([[-4.7, -1.8], [-1.75, -1.8], [-1.75, 0], [-4.7, 0]], 0.055); M.poligono([[eX, -9.3], [11, -9.3], [11, -7], [eX, -7]], 0.055)
  const TAP = '#f6ead2'
  const machon = x => pon(M, 'correos_machon', { x, z: -0.14, lado: 99, partes: cerca ? undefined : /fuste/ })
  // murete con su reja: calada = tramo de dos parejas de barrotes y rombo en medio (foto 105, frente); si no, parejas de barrotes (costado)
  const tapia = (a, b, calada) => {
    const base = calada ? 0.98 : 1.0; M.mat('cal_vieja', TAP).caja(a, -1, -0.26, b, base, 0, 'bid'); if (!cerca) return
    M.mat('cal', '#fdf6e6').caja(a, base, -0.29, b, base + 0.05, 0.03, 'id'); M.mat('metal', HIERRO); const t0 = base + 0.1; const t1 = 1.48; const m = (a + b) / 2; const c = (t0 + t1) / 2; const u = 0.24
    for (const y of [t0, t1]) M.caja(a, y - 0.018, -0.152, b, y + 0.018, -0.116, 'id')
    const poste = x => M.caja(x - 0.011, base + 0.05, -0.145, x + 0.011, t1, -0.123, 'ab')
    const n = Math.max(2, Math.round((b - a) / (calada ? 0.42 : 0.55))); for (let i = 0; i <= n; i++) for (const q of [-0.06, 0.06]) { const x = a + (b - a) * i / n + q; if (x > a && x < b && (!calada || Math.abs(x - m) > u + 0.05)) poste(x) }
    if (calada) { poste(m - u - 0.03); poste(m + u + 0.03); for (const [p, q] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) M.tubo([[m + p * u, c, -0.134], [m, c + q * (t1 - t0) / 2, -0.134]], 0.014, 4) }
  }
  const linea = (l, calada) => l.forEach(([a, b], i) => { tapia(a + 0.2, b - 0.2, calada); if (!i || l[i - 1][1] !== a) machon(a); machon(b) })
  linea([[-10.78, -7.76], [-7.76, -4.75]], true); linea([[-1.7, 2.45], [2.45, 6.6], [6.6, 10.78]], true)
  // matas del jardín pegadas a la fachada (foto 106)
  const mata = (x, z, r, h) => { const [u0, v0, u1, v1] = HUECO.laurel; const n = cerca ? 15 : 2; for (let i = 0; i < n; i++) {
    const a = i * 2.4 + azar(); const d = cerca ? r * 0.62 * Math.sqrt(azar()) : 0; const cx = x + Math.cos(a) * d; const cz = z + Math.sin(a) * d * 0.7; const cy = cerca ? h * (0.25 + 0.55 * azar()) : h * 0.5; const s = cerca ? 0.34 + azar() * 0.2 : h * 0.6; const w = Math.cos(a) * (cerca ? s : r); const k = Math.sin(a) * (cerca ? s : r); const q = cerca ? (azar() - 0.5) * 0.5 : 0
    const p = [[cx - w, cy - s, cz - k - q * s], [cx + w, cy - s, cz + k - q * s], [cx + w, cy + s, cz + k + q * s], [cx - w, cy + s, cz - k + q * s]]; const g = 0.42 + azar() * 0.2
    const nn = [Math.cos(a) * 0.5, 0.75, Math.abs(Math.sin(a)) * 0.6]; const l = Math.hypot(...nn); hojas.mat('liso', [0.36 * g * 1.6, 0.44 * g * 1.6, 0.24 * g * 1.6]); hojas.cuad(...p, { uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], n: nn.map(v => v / l) }) } }
  for (const [a, b, z] of [[-10.1, -5.7, -1.7], [-0.9, 8.4, -2.7]]) for (let x = a; x <= b; x += 0.95) mata(x, z + azar() * 0.3, 0.7, 0.75 + azar() * 0.5)
  M.en(11, 0, 0, Math.PI / 2, () => linea([[0.2, 3.5], [3.5, 6.9], [9.4, 11.2]], false))
  M.en(-11, 0, 0, -Math.PI / 2, () => tapia(-2.7, -0.3, false))
  if (cerca) for (const s of [-1, 1]) M.en(-3.225 + s * 1.28, 0, -0.14, s * -1.25 + (s > 0 ? Math.PI : 0), () => { M.mat('metal', HIERRO); const w = 1.2; for (const y of [0.12, 0.7, 1.3]) M.caja(0, y, -0.012, w, y + 0.03, 0.012); for (let i = 0; i <= 9; i++) M.caja(w * i / 9 - 0.009, 0.1, -0.009, w * i / 9 + 0.009, i % 9 ? 1.42 : 1.5, 0.009, 'b') }) // cancela abierta
}
