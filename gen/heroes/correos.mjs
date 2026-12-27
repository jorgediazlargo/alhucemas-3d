// Correos y Telégrafos (grupo «Torres Quevedo»). Fotos 105 y 106: cubos escalonados de aire hispano-árabe, torre de la entrada
// adelantada con ventana triple de herradura bajo celosía, cuerpo con gran alero de teja, terrazas y tapia calada en la esquina.
import { alero, celosia, arquivolta, marco, corre, vuelta, pared } from './junta.mjs'
export const id = 'correos'
export const huella = [[-11, -18], [11, -18], [11, 0], [-11, 0]]
export const vistas = [
  { desde: [13.4, 1.75, 5.2], a: [-3.6, 5.1, -4.4], fov: 46, hora: 11, foto: 105 },
  { desde: [22, 14, 30], a: [0.8, 3.2, -4], fov: 32, hora: 12, foto: 106 },
  { desde: [-3.6, 1.7, 7.5], a: [-2.6, 4.8, -2], fov: 68, hora: 11 },
  { desde: [12, 13, -36], a: [-1, 3, -8], fov: 42, hora: 8 }
]
export const luces = [[-3.25, 3.4, -1.1, 1.2], [6, 6.9, -4.6, 0.6], [9.9, 3.2, -8.2, 0.8]]

const CAL = '#fbf1dc'; const FRISO = '#c39a66'; const PIE = '#b9a88a'; const MAD = '#4a3323'; const HIERRO = '#23282a'; const CARP = '#5b4330'

export function construye (M, { P }) {
  const cerca = !M.lod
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
    P.ventana(M, h, { color: CARP, prof: 0.2, tipo: h.tipo || 'vidriera', postigo: '#6a4a33', bajada: 0.45, hojas: h.w < 0.7 ? 1 : 2, reja: h.reja, alfeizar: h.y !== 4.64 }); if (h.arco) arquivolta(M, h, { g: 0.07, color: '#fbf5e6' })
  }
  const her = (x, y, w, h, o) => ({ x, y, w, h, arco: 'herradura', pasos: 12, ...o })

  // --- ala izquierda, de una planta (foto 106, izquierda): dos cubos con parejas de ventanitas de herradura ---
  cubo(-10.6, -7.1, -14.5, -2.6, -1, 4.35, { f: [{ x: -10.15, y: 1.55, w: 0.34, h: 1.7, k: 'c' }, her(-9.15, 1.45, 0.72, 1.75), her(-8.2, 1.45, 0.72, 1.75)], d: [], i: [{ x: -12.5, y: 1.5, w: 1.1, h: 1.6, reja: 1 }, { x: -9.4, y: 1.5, w: 1.1, h: 1.6, reja: 1 }, { x: -6.2, y: 1.5, w: 1.1, h: 1.6, reja: 1 }], t: [{ x: 8.2, y: 1.5, w: 1.1, h: 1.6, reja: 1 }] })
  M.en(0, 0, -2.6, 0, () => alero(M, -9.45, -7.2, 3.78, { vuelo: 0.42, sube: 0.2, cada: 0.36 }))
  cubo(-7.1, -4.6, -16.5, -3.5, -1, 4.35, { f: [{ x: -6.35, y: 1.45, w: 0.72, h: 1.8, reja: 1 }], sin: 'di', t: [{ x: 5.2, y: 1.5, w: 1.1, h: 1.6, reja: 1 }] })
  M.en(-7.1, 0, 0, -Math.PI / 2, () => pared(M, CAL, -16.5, -1, -14.5, 4.35))
  M.en(-4.6, 0, 0, Math.PI / 2, () => { pared(M, CAL, 13.5, -1, 16.5, 4.85, [], { pie: 0.95 }); zocalo(13.5, 16.53, []) })
  M.en(0, 0, -13.5, Math.PI, () => { const h = { x: 2.2, y: 0.1, w: 1.3, h: 2.8, k: 'puerta' }; pared(M, CAL, 1.2, -1, 4.6, 4.37, [h], { pie: 0.95 }); hueco(h); zocalo(1.2, 4.6, [h]) }) // puerta de servicio
  // su planta alta, retirada, con alero (el que asoma a la izquierda de la torre en las dos fotos)
  cubo(-7.6, -1, -13.5, -6, 4.35, 7.75, { f: [her(-6.9, 4.64, 0.95, 2.2, { k: 'puerta', cristal: 1 })], i: [{ x: -12, y: 5.4, w: 1, h: 1.4 }, { x: -8.8, y: 5.4, w: 1, h: 1.4 }], t: [{ x: 2.2, y: 5.4, w: 1, h: 1.4 }, { x: 5, y: 5.4, w: 1, h: 1.4 }], sin: 'd', pret: 0.42 })
  M.en(0, 0, -6, 0, () => alero(M, -7.6, -4.6, 7.62, { vuelo: 0.85, sube: 0.3, bi: 0.85 })); M.en(-7.6, 0, 0, -Math.PI / 2, () => alero(M, -13.5, -6, 7.62, { vuelo: 0.85, sube: 0.3, bd: 0.85 }))

  // --- torre de la entrada, adelantada ---
  const tx = -4.6; const tX = -1.2; const tz = -1.75; const th = 10.0; const v = { x: -4.2, w: 1.95 }
  cubo(tx, tX, -6.6, tz, -1, th, { f: [{ x: v.x, y: 0.45, w: v.w, h: 3.35, k: 'puerta' }, { x: v.x, y: 5.25, w: v.w, h: 4.2, k: 'nada' }], i: [{ x: -3.2, y: 5.6, w: 0.3, h: 1.6, k: 'c' }], pret: 0.45, remate: false })
  M.en(v.x, 5.25, tz - 0.24, 0, () => { // recuadro rehundido: triple herradura abajo y paño de celosía de madera arriba
    const w = v.w / 3; const H = [0, 1, 2].map(i => her(i * w + 0.035, 0, w - 0.07, i === 1 ? 2.5 : 2.2))
    if (!cerca) { M.mat('vidrio').cuad([0, 0, 0.27], [v.w, 0, 0.27], [v.w, 4.2, 0.27], [0, 4.2, 0.27]); M.mat('cal', CAL); for (const x of [w, 2 * w]) M.cuad([x - 0.05, 0, 0.3], [x + 0.05, 0, 0.3], [x + 0.05, 2, 0.3], [x - 0.05, 2, 0.3]); return }
    M.mat('cal', '#fbf5e6').muro(0, 0, v.w, 2.68, H, { prof: 0.14 }); M.mat('vidrio').cuad([0, 0, -0.12], [v.w, 0, -0.12], [v.w, 2.68, -0.12], [0, 2.68, -0.12])
    M.mat('madera', CARP); for (const h of H) { M.caja(h.x + h.w / 2 - 0.02, 0, -0.12, h.x + h.w / 2 + 0.02, h.h, -0.08, 'tab'); M.caja(h.x, 1.15, -0.12, h.x + h.w, 1.19, -0.08, 'tid') }
    for (const x of [w, 2 * w]) { M.mat('sillar', '#e8decb').cilindro(x, 0.1, 0.05, 0.045, 1.55, 0.04, 8, { tapa: false }); M.caja(x - 0.075, 1.55, 0, x + 0.075, 1.68, 0.12, 't'); M.caja(x - 0.07, 0, 0, x + 0.07, 0.1, 0.11, 'tb') }
    celosia(M, 0, 2.74, v.w, 1.4, 0.02, { color: '#5a3b26', paso: 0.16 }); M.mat('madera', MAD); for (const [a, b, c, d] of [[0, 2.68, v.w, 2.76], [0, 4.13, v.w, 4.2], [0, 2.76, 0.07, 4.13], [v.w - 0.07, 2.76, v.w, 4.13], [v.w / 2 - 0.03, 2.76, v.w / 2 + 0.03, 4.13]]) M.caja(a, b, 0, c, d, 0.07, 't')
  })
  M.en(0, 0, tz, 0, () => {
    marco(M, v.x, 5.25, v.w, 4.2, { g: 0.07, color: '#fbf5e6' })
    M.mat('hormigon', '#cdbf9f').caja(v.x - 0.35, 3.88, 0, v.x + v.w + 0.12, 3.97, 0.45, 't') // losa volada sobre la puerta
    if (cerca) { M.mat('hormigon', '#c4b79c'); for (let i = 0; i < 3; i++) M.caja(v.x - 0.35 + 0.0 * i, -0.7, 0, v.x + v.w + 0.35 - 0.0 * i, 0.15 * (i + 1), 0.96 - 0.32 * i, 'bt') }
    const xr = tX - 0.52
    M.rotulo('البريد', -2.9, 4.93, 1.4, 0.4, 0.019, { letra: 'naskh', fondo: '#efe4cc', tinta: '#2a2622', cuerpo: 0.95 }); M.rotulo('CORREOS Y TELÉGRAFOS', -2.9, 4.46, 3.2, 0.36, 0.019, { letra: 'palo', fondo: '#efe4cc', tinta: '#2a2622', cuerpo: 0.95 })
    M.rotulo('P.T.T.', xr, 2.75, 0.72, 0.38, 0.03, { letra: 'palo', fondo: '#e2b53a', tinta: '#1f2c4a', marco: '#1f2c4a', cuerpo: 0.7 })
    if (cerca) { // buzón de boca y placa de horario
      M.mat('metal', '#d9a62a').caja(xr - 0.24, 1.25, 0, xr + 0.24, 1.95, 0.16, 't'); M.caja(xr - 0.28, 1.95, 0, xr + 0.28, 2.0, 0.2, 't'); M.mat('liso', '#1b1b1a').caja(xr - 0.16, 1.74, 0.16, xr + 0.16, 1.79, 0.18, 't'); M.rotulo('بريد\nCORREOS', xr, 1.5, 0.4, 0.3, 0.182, { letra: 'arabe', fondo: '#d9a62a', tinta: '#1f2c4a', cuerpo: 0.8 })
      M.mat('metal', HIERRO).tubo([[v.x + v.w / 2, 3.88, 0.3], [v.x + v.w / 2, 3.75, 0.3]], 0.012, 4); M.en(v.x + v.w / 2, 3.47, 0.3, 0, () => M.mat('liso', '#fff3d2').torno([[0.02, 0], [0.12, 0.07], [0.14, 0.17], [0.05, 0.28]], 8))
    }
  })

  // --- cuerpo del gran alero ---
  const bz = -3.35; const cX = 3.5; const ey = 7.75
  cubo(-1.2, cX, -13.5, bz, -1, ey, {
    f: [{ x: -0.3, y: 1.55, w: 1.75, h: 1.75, reja: 1 }, { x: 2.25, y: 1.55, w: 0.4, h: 1.95, k: 'c' }, her(-0.15, 4.75, 0.66, 2.62), her(0.72, 4.75, 0.66, 2.62), { x: 2.92, y: 5.15, w: 0.34, h: 2.25, k: 'c' }], sin: 'id', t: [{ x: -2.6, y: 5.4, w: 1, h: 1.4 }], pret: 0.62
  })
  M.en(cX, 0, 0, Math.PI / 2, () => pared(M, CAL, -bz, 4.35, 6.1, ey))
  const friso = (a, b, huecos) => { // banda ocre bajo el alero, con su imposta blanca, cortada por las ventanas
    const y0 = 6.35; let x = a; const T = []; for (const h of huecos) { T.push([x, h[0]]); x = h[1] } T.push([x, b])
    for (const [p, q] of T) { M.mat('revoco', FRISO).caja(p, y0, 0, q, ey - 0.02, 0.019, 'tabid'); if (cerca) M.mat('cal', '#fbf5e6').caja(p, y0 - 0.09, 0, q, y0, 0.07, 't') }
  }
  M.en(0, 0, bz, 0, () => { friso(-1.2, cX + 0.02, cerca ? [[-0.24, 1.47], [2.88, 3.3]] : []); alero(M, -1.2, cX, ey, { vuelo: 1.15, sube: 0.42, bd: 1.15, cada: 0.44 }) })
  M.en(cX, 0, 0, Math.PI / 2, () => { friso(-bz - 0.02, 6.1, []); alero(M, -bz, 6.1, ey, { vuelo: 1.15, sube: 0.42, bi: 1.15, cada: 0.44 }) })

  // --- cuerpo de la esquina: planta baja con terraza, y alta retirada con dos puertas de arco ---
  const eX = 8.9
  cubo(cX, eX, -16.5, bz, -1, 4.35, {
    f: [her(3.95, 1.4, 0.8, 1.95), her(5.0, 1.4, 0.8, 1.95), { x: 7.45, y: 1.5, w: 0.5, h: 1.85, k: 'c' }],
    d: [{ x: 4.2, y: 1.5, w: 0.5, h: 1.85, k: 'c' }, { x: 7.4, y: 0.3, w: 1.5, h: 2.9, k: 'puerta' }, { x: 9.8, y: 1.5, w: 0.6, h: 1.7, reja: 1 }],
    t: [{ x: -8, y: 1.5, w: 1.1, h: 1.6, reja: 1 }, { x: -5.4, y: 1.5, w: 1.1, h: 1.6, reja: 1 }], sin: 'i', pret: 0
  })
  M.en(cX, 0, 0, -Math.PI / 2, () => pared(M, CAL, -16.5, -1, -13.5, 4.35))
  // antepecho de la terraza, que vuela un poco sobre la fachada y dobla la esquina
  const T = [[cX - 0.35, bz], [eX, bz], [eX, -5.9]]; const ant = [[0, 4.02], [0.2, 4.12], [0.24, 4.2], [0.24, 5.32], [0.27, 5.34], [0.27, 5.44], [-0.02, 5.44], [-0.02, 4.13]]
  M.mat('cal', CAL); corre(M, cerca ? ant : [[0, 4.05], [0.24, 4.2], [0.24, 5.44], [-0.02, 5.44], [-0.02, 4.13]], T)
  M.en(cX - 0.35, 0, bz, -Math.PI / 2, () => M.cuad([-0.02, 4.02, 0], [0.24, 4.2, 0], [0.24, 5.44, 0], [-0.02, 5.44, 0], { n: [0, 0, 1] }))
  M.en(0, 0, bz, 0, () => { alero(M, 3.65, 6.05, 3.66, { vuelo: 0.42, sube: 0.2, cada: 0.36 }); alero(M, 7.05, 8.35, 3.66, { vuelo: 0.42, sube: 0.2, cada: 0.36 }) })
  M.en(eX, 0, 0, Math.PI / 2, () => { alero(M, 7.1, 9.2, 3.5, { vuelo: 0.6, sube: 0.26, cada: 0.36 }); if (cerca) { M.mat('hormigon', '#c4b79c').caja(7.2, -0.7, 0, 9.1, 0.3, 0.7, 'bt'); M.caja(7.2, -0.7, 0.7, 9.1, 0.14, 1.05, 'bt') } })
  cubo(cX, eX, -13.5, -6.1, 4.35, 8.2, {
    f: [her(4.35, 4.64, 1.05, 2.3, { k: 'puerta', cristal: 1 }), her(6.55, 4.64, 1.05, 2.3, { k: 'puerta', cristal: 1 })],
    d: [{ x: 7.4, y: 5.3, w: 1.5, h: 1.6, tipo: 'persiana' }, { x: 11, y: 5.3, w: 0.75, h: 1.3 }, { x: 12.3, y: 5.3, w: 0.75, h: 1.3 }], i: [], t: [{ x: -7.4, y: 5.4, w: 1, h: 1.4 }], pret: 0.55
  })
  // anejo de una planta en la calle lateral (foto 106, borde derecho)
  cubo(eX, 10.75, -17.4, -11.2, -1, 4.1, { f: [{ x: 9.5, y: 1.5, w: 0.7, h: 1.7, reja: 1 }], d: [{ x: 12, y: 1.5, w: 0.75, h: 1.6, reja: 1 }, { x: 14.4, y: 0.1, w: 1.1, h: 2.7, k: 'puerta' }], pret: 0.5 })

  // --- jardín y tapia calada (foto 105): paños bajos con rejas de rombo entre machones, puerta frente a la torre ---
  M.mat('tierra', '#a88f6c').poligono([[-10.9, -3.6], [10.9, -3.6], [10.9, -0.1], [-10.9, -0.1]], 0.03); M.poligono([[eX - 0.1, -11.3], [10.9, -11.3], [10.9, -3.6], [eX - 0.1, -3.6]], 0.03)
  M.mat('losa', '#c6b79c').poligono([[-4.7, -1.8], [-1.75, -1.8], [-1.75, 0], [-4.7, 0]], 0.055); M.poligono([[eX, -9.3], [11, -9.3], [11, -7], [eX, -7]], 0.055)
  const TAP = '#f8ecd4'
  const machon = (x, h = 1.62) => { M.mat('cal', TAP).caja(x - 0.2, -1, -0.32, x + 0.2, h, 0.05, 'b'); if (cerca) M.mat('cal', '#fbf5e6').caja(x - 0.24, h, -0.36, x + 0.24, h + 0.07, 0.09, '') }
  const tapia = (a, b, calada) => {
    const base = calada ? 0.86 : 1.0; M.mat('cal', TAP).caja(a, -1, -0.26, b, base, 0, 'bid')
    if (!calada) { if (!cerca) return; M.mat('metal', HIERRO); for (const y of [1.08, 1.42]) M.caja(a, y - 0.018, -0.15, b, y + 0.018, -0.115, 'id'); const n = Math.max(2, Math.round((b - a) / 0.55)); for (let i = 0; i <= n; i++) for (const q of [-0.07, 0.07]) { const x = a + (b - a) * i / n + q; if (x > a && x < b) M.caja(x - 0.01, 1, -0.143, x + 0.01, 1.42, -0.122, 'ab') } return }
    const n = Math.max(1, Math.round((b - a) / 2.1)); const p = (b - a) / n; const top = 1.42
    for (let i = 0; i < n; i++) {
      const x = a + p * i; const l = x + 0.3; const r = x + p - 0.3; M.mat('cal', TAP); M.caja(x, base, -0.26, l, top, 0, 'b'); M.caja(r, base, -0.26, x + p, top, 0, 'b')
      if (!cerca) continue
      M.mat('metal', HIERRO); const m = (l + r) / 2; const y0 = base + 0.05; const y1 = top - 0.03; const c = (y0 + y1) / 2; for (const y of [y0, y1]) M.caja(l, y - 0.014, -0.145, r, y + 0.014, -0.115, 'id')
      for (const q of [0.1, 0.24, 0.38]) for (const s of [-1, 1]) { const xx = m + s * ((r - l) / 2 - q); if (Math.abs(xx - m) > 0.27) M.caja(xx - 0.009, base, -0.139, xx + 0.009, y1, -0.121, 'ab') }
      for (const [u, w] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) M.tubo([[m + u * 0.24, c, -0.13], [m, c + w * (y1 - y0) / 2, -0.13]], 0.012, 4)
    }
  }
  const linea = (l, calada) => l.forEach(([a, b]) => { tapia(a + 0.2, b - 0.2, calada); machon(a); machon(b) })
  linea([[-10.8, -7.7], [-7.7, -4.75]], true); linea([[-1.7, 2.4], [2.4, 6.5], [6.5, 10.8]], true)
  M.en(11, 0, 0, Math.PI / 2, () => linea([[0.2, 3.5], [3.5, 6.9], [9.4, 11.2]], false))
  M.en(-11, 0, 0, -Math.PI / 2, () => tapia(-2.7, -0.3, false))
  if (cerca) for (const s of [-1, 1]) M.en(-3.225 + s * 1.28, 0, -0.14, s * -1.25 + (s > 0 ? Math.PI : 0), () => { M.mat('metal', HIERRO); const w = 1.2; for (const y of [0.12, 0.7, 1.3]) M.caja(0, y, -0.012, w, y + 0.03, 0.012); for (let i = 0; i <= 9; i++) M.caja(w * i / 9 - 0.009, 0.1, -0.009, w * i / 9 + 0.009, i % 9 ? 1.42 : 1.5, 0.009, 'b') }) // cancela abierta
}
