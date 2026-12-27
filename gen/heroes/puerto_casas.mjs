// Dos edificios al fondo del puerto. 'casa': la blanca de dos plantas al pie de la cuesta (fotos 147 y 153: cuatro ejes, puerta con tejadillo en el tercero, peto mixtilíneo
// con pináculo, casilla calada en la esquina izquierda y ala derecha retranqueada con el piso alto volado). 'arcos': la nave corrida de la Junta de Obras del Puerto,
// de una planta y unos 40 m, con soportal de ocho arcos, fila de ventanucos altos y arcón de cochera (foto 103; 53, la misma desde el agua).
import { caras, pared, azotea, porton, ventanuco, farolillo, puerta } from './puerto_nave.mjs'
export const id = 'puerto_casas'
export const variantes = {
  casa: { huella: [[-8, -9.1], [6.8, -9.1], [6.8, -2.4], [3, -2.4], [3, 0.2], [2.4, 1.2], [-3, 1.2], [-8, 0.1]], luces: [[0.45, 2.85, 0.6, 0.9], [7.2, 2.6, -5.6, 0.7]] },
  arcos: { huella: [[-20.1, -7.1], [20.1, -7.1], [20.1, 0.7], [-20.1, 0.7]], luces: [[-11, 3, -1.2, 1.1], [-5.2, 3, -1.2, 1.1], [0.6, 3, -1.2, 0.9], [15.95, 2.6, 0.75, 0.9], [-14.3, 2.85, 0.75, 0.9]] }
}
export const huella = variantes.casa.huella
export const vistas = [ // 0-2: casa · 3-5: con --variante=arcos
  { desde: [15, 17, 68], a: [0, 3.6, -3], fov: 17, hora: 15, foto: 147 },
  { desde: [9, 1.7, 13], a: [0, 3.7, -2], fov: 58, hora: 15 },
  { desde: [-14, 13, -20], a: [-1, 3.5, -4], fov: 48, hora: 17 },
  { desde: [26, 21, 60], a: [0, 1.5, -3], fov: 32, hora: 15, foto: 103 },
  { desde: [-19, 1.7, 9], a: [-6, 2, 0], fov: 60, hora: 15 },
  { desde: [-13.6, 1.75, -1.2], a: [0, 1.6, -1.3], fov: 65, hora: 15 }
]
export const luces = variantes.casa.luces
const CAL = '#f8f5ed'; const PIE = '#b9bdba'; const VERDE = '#5b7468'; const AZUL = '#7d8f95'; const REC = '#fffdf6'

function recerco (M, h, g = 0.11) { if (M.lod) return; M.mat('cal', REC); const s = 0.019; for (const [a, b, c, d] of [[h.x - g, h.y, h.x, h.y + h.h + g], [h.x + h.w, h.y, h.x + h.w + g, h.y + h.h + g], [h.x, h.y + h.h, h.x + h.w, h.y + h.h + g]]) M.caja(a, b, 0, c, d, s, 't') }

function casa (M, P) {
  const A = [-6.7, -9, 2.9, 0]; const YT = 7.1; const YA = 6.75; const l = A[2] - A[0]
  const eje = [1.7, 3.95, 6.15, 8.25]; const bal = { x: 5.72, y: 4.02, w: 0.86, h: 2.05 }
  const alta = eje.filter((_, i) => i !== 2).map(x => ({ x: x - 0.36, y: 4.6, w: 0.72, h: 1.4 })); const baja = [eje[1], eje[3]].map(x => ({ x: x - 0.45, y: 1.4, w: 0.9, h: 1.35 })); const pta = { x: 5.62, y: 0.55, w: 1.06, h: 2.35 }
  caras(A, (c, L) => {
    const H = c === 'f' ? [...alta, ...baja, bal, pta] : c === 'i' ? [[1.4, 4.55], [4, 4.55], [6.6, 4.55], [6.6, 1.4]].map(([x, y]) => ({ x, y, w: 0.85, h: 1.4 })) : c === 't' ? [[1.4, 4.55], [4.4, 4.55], [7.4, 4.55], [1.4, 1.4], [7.4, 1.4]].map(([x, y]) => ({ x, y, w: 0.85, h: 1.35 })).concat({ x: 4.3, y: 0.05, w: 1, h: 2.2, p: 1 }) : []
    if (c === 'd') { M.en(0, 0, 0, 0, () => pared(M, 0, 2.5, YT, [], { color: CAL, pie: 0.6, colorPie: PIE })); return } // sólo asoma el trozo delantero; lo demás lo tapa el ala
    pared(M, 0, L, YT, H, { color: CAL, pie: 0.6, colorPie: PIE, paso: 2.4 })
    for (const h of H) { if (h === pta) puerta(M, P, h, { color: VERDE, montante: 0.4, reja: true }); else if (h === bal) puerta(M, P, h, { color: VERDE, cristal: true, hojas: 2, escalon: false }); else if (h.p) puerta(M, P, h, { color: VERDE, hojas: 1 }); else P.ventana(M, h, { tipo: c === 'f' ? 'persiana' : 'postigo', postigo: VERDE, bajada: h.x < 3 ? 0.75 : 0.4, reja: h.y < 3, color: '#dcd8ca' }); if (c === 'f') recerco(M, h, 0.1) }
  })(M)
  P.cornisa(M, [[A[0], -9], [A[0], 0], [A[2], 0], [A[2], -2.5]], 3.78, { sale: 0.09, alto: 0.16, color: REC }); P.cornisa(M, [[A[0], -9], [A[0], 0], [A[2], 0], [A[2], -2.5]], 6.62, { sale: 0.2, alto: 0.26, color: REC })
  // escalinata y tejadillo de la puerta con balconcillo encima
  const cx = A[0] + 6.15; M.mat('sillar', '#cbc3b3'); for (let i = 0; i < 3; i++) M.caja(cx - 1.35 + i * 0.12, i ? 0.18 * i : -1, 0, cx + 1.35 - i * 0.12, 0.18 * (i + 1), 1.15 - i * 0.32, 'tb')
  const semi = (r, k) => Array.from({ length: k + 1 }, (_, i) => [cx - Math.cos(Math.PI * i / k) * r, Math.sin(Math.PI * i / k) * r * 0.72]); const n = M.lod ? 5 : 16
  M.mat('cal', REC); const s0 = semi(1.12, n); const s1 = semi(0.92, n); M.poligono(s0, 3.98); M.poligono(s1, 3.62, true); for (let i = 0; i < n; i++) { const [a, b, c, d] = [s0[i], s0[i + 1], s1[i + 1], s1[i]]; M.cuad([a[0], 3.8, a[1]], [b[0], 3.8, b[1]], [b[0], 3.98, b[1]], [a[0], 3.98, a[1]]); M.cuad([d[0], 3.62, d[1]], [c[0], 3.62, c[1]], [b[0], 3.8, b[1]], [a[0], 3.8, a[1]]) }
  if (!M.lod) {
    M.mat('metal', '#23282a'); const q = semi(1.05, 22); for (let i = 1; i < 22; i++) M.caja(q[i][0] - 0.008, 4, q[i][1] - 0.008, q[i][0] + 0.008, 4.9, q[i][1] + 0.008, 'ab'); for (const y of [4.08, 4.9]) M.tubo(q.map(p => [p[0], y, p[1]]), 0.018, 5)
    M.mat('cal', REC); for (const x of [-0.78, 0.66]) M.en(cx + x, 0, 0, 0, () => M.gira('y', -Math.PI / 2, () => M.perfil([[0, 3.05], [0.12, 3.12], [0.2, 3.35], [0.5, 3.6], [0, 3.6]], -0.12, 0)))
    M.en(A[0], 0, 0, 0, () => farolillo(M, 7.15, 3.05, { brazo: 0.42 }))
  }
  // peto mixtilíneo con pináculo sobre el eje de la puerta
  const g = 0.24; const y0 = YT; const pf = [[A[0] + 2.1, y0], [A[2], y0], [A[2], 7.45], [cx + 2, 7.45], [cx + 1.75, 7.62], [cx + 1.35, 7.66], [cx + 1.1, 7.78], [cx + 0.7, 8.02], [cx + 0.35, 8.12], [cx - 0.35, 8.12], [cx - 0.7, 8.02], [cx - 1.1, 7.82], [cx - 1.6, 7.72], [cx - 1.9, 7.5], [A[0] + 2.1, 7.45]]
  M.en(0, 0, 0, 0, () => { M.mat('cal', CAL).perfil(pf, -g, 0) }); if (!M.lod) { M.mat('cal', REC); const top = pf.slice(2); for (let i = 0; i < top.length - 1; i++) { const [a, b] = [top[i], top[i + 1]]; const h = 0.07; M.cuad([b[0], b[1], 0.05], [a[0], a[1], 0.05], [a[0], a[1] + h, 0.05], [b[0], b[1] + h, 0.05]); M.cuad([b[0], b[1] + h, 0.05], [a[0], a[1] + h, 0.05], [a[0], a[1] + h, -g - 0.05], [b[0], b[1] + h, -g - 0.05]); M.cuad([a[0], a[1], -g - 0.05], [b[0], b[1], -g - 0.05], [b[0], b[1] + h, -g - 0.05], [a[0], a[1] + h, -g - 0.05]); M.cuad([a[0], a[1], 0.05], [b[0], b[1], 0.05], [b[0], b[1], 0], [a[0], a[1], 0]) } }
  M.en(cx, 8.15, -g / 2, 0, () => { M.mat('cal', REC); if (M.lod) M.caja(-0.1, 0, -0.1, 0.1, 0.6, 0.1, 'b'); else M.torno([[0.17, 0], [0.17, 0.1], [0.08, 0.16], [0.16, 0.34], [0.13, 0.48], [0.04, 0.6], [0, 0.72]], 12) })
  const pet = (x0, z0, x1, z1, h = 7.45) => M.mat('cal', CAL).caja(x0, YT, z0, x1, h, z1, 'b'); pet(A[0], -9, A[0] + g, -g); pet(A[0] + g, -9, A[2], -9 + g); pet(A[2] - g, -9 + g, A[2], -g)
  M.mat('azotea', '#ad9883').cuad([A[0], YA + 0.36, 0], [A[2], YA + 0.36, 0], [A[2], YA + 0.36, -9], [A[0], YA + 0.36, -9])
  // casilla calada de la esquina
  const K = [A[0], -1.9, A[0] + 2.1, 0]; const HK = 8.55; caras(K, (c, L) => { const h = c === 'f' || c === 't' ? { x: 0.65, y: 7.45, w: 0.8, h: 0.72, arco: 'medio' } : { x: 0.55, y: 7.45, w: 0.8, h: 0.72, arco: 'medio' }; M.mat('cal', CAL).muro(0, YT, L, HK, [h], { prof: 0.2 }); if (M.lod) M.mat('liso', '#6c6a66').cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]); else { M.mat('cal', '#e6e0d4').cuad([L - 0.2, YT, -0.2], [L - 0.2, HK, -0.2], [h.x + h.w, HK, -0.2], [h.x + h.w, YT, -0.2]); M.cuad([h.x, YT, -0.2], [h.x, HK, -0.2], [0.2, HK, -0.2], [0.2, YT, -0.2]); M.cuad([h.x + h.w, h.y + h.h, -0.2], [h.x + h.w, HK, -0.2], [h.x, HK, -0.2], [h.x, h.y + h.h, -0.2]); M.cuad([h.x + h.w, YT, -0.2], [h.x + h.w, h.y, -0.2], [h.x, h.y, -0.2], [h.x, YT, -0.2]) } })(M)
  M.mat('cal', REC).caja(K[0] - 0.1, HK, K[1] - 0.1, K[2] + 0.1, HK + 0.12, K[3] + 0.1, ''); M.caja(K[0] + 0.3, HK + 0.12, K[1] + 0.3, K[2] - 0.3, HK + 0.26, K[3] - 0.3, 'b')
  // ala derecha: bajo retranqueado y piso alto que vuela por el costado
  const B = [2.9, -9, 6.7, -2.5]; caras(B, (c, L) => { if (c === 'i') return; const h = c === 'f' ? [{ x: 1.35, y: 1.2, w: 0.95, h: 1.45 }] : c === 'd' ? [{ x: 2.6, y: 0.05, w: 1, h: 2.2, p: 1 }] : [{ x: 1.4, y: 1.4, w: 0.85, h: 1.3 }]; pared(M, 0, L, 4.25, h, { color: CAL, pie: 0.6, colorPie: PIE }); for (const v of h) v.p ? puerta(M, P, v, { color: VERDE, hojas: 1 }) : P.ventana(M, v, { tipo: 'persiana', postigo: VERDE, reja: true, bajada: 0.35 }); if (c === 'd') farolillo(M, 3.1, 2.75, { brazo: 0.4 }) })(M)
  const C = [2.9, -9, 7.5, -2.5]; caras(C, (c, L) => { if (c === 'i') return; const h = c === 'f' ? [{ x: 2.1, y: 4.75, w: 1.5, h: 1.35, v: 1 }] : c === 'd' ? [1.2, 4.3].map(x => ({ x, y: 4.75, w: 0.9, h: 1.35 })) : [{ x: 1.8, y: 4.75, w: 0.9, h: 1.35 }]; M.mat('cal', CAL).muro(0, 4.25, L, 7.3, h, { paso: 2.2 }); for (const v of h) { P.ventana(M, v, v.v ? { hojas: 3, color: VERDE } : { tipo: 'postigo', postigo: VERDE, abre: 0 }); recerco(M, v, 0.1) } })(M)
  M.mat('cal', '#e3ddd0').cuad([6.7, 4.25, -9], [7.5, 4.25, -9], [7.5, 4.25, -2.5], [6.7, 4.25, -2.5]); if (!M.lod) { M.mat('cal', REC); for (const z of [-3.1, -5.7, -8.4]) M.en(6.7, 0, z, 0, () => M.perfil([[0, 3.6], [0.15, 3.66], [0.7, 4.1], [0.7, 4.25], [0, 4.25]], -0.12, 0.12)) }
  azotea(M, C, 6.95, 0.35, { grueso: 0.22, suelo: '#ad9883', color: CAL }); P.cornisa(M, [[2.9, -2.5], [7.5, -2.5], [7.5, -9]], 6.75, { sale: 0.14, alto: 0.2, color: REC })
  // cuerpo bajo de la izquierda
  const D = [-7.9, -7, -6.7, -0.4]; caras(D, (c, L) => { if (c === 'd') return; const h = c === 'i' ? [{ x: 2.6, y: 1.7, w: 0.8, h: 0.7 }] : []; pared(M, 0, L, 3.5, h, { color: CAL, pie: 0.6, colorPie: PIE }); h.forEach(v => ventanuco(M, v)) })(M); M.mat('azotea', '#ad9883').cuad([-7.9, 3.5, -0.4], [-6.7, 3.5, -0.4], [-6.7, 3.5, -7], [-7.9, 3.5, -7])
  if (!M.lod) { M.mat('cal', CAL).caja(-1.2, YT, -7.6, -0.5, 8.3, -6.9, 'b'); M.mat('teja', '#9c6e58').caja(-1.27, 8.3, -7.67, -0.43, 8.38, -6.83, ''); M.mat('metal', '#6b6f6b').tubo([[2.99, -0.3, -2.42], [2.99, 6.7, -2.42]], 0.045, 6) } // chimenea y bajante del rincón (la raya vertical de la foto)
}

function arcos (M, P) {
  const R = [-20, -7, 20, 0]; const H = 4.35; const A = Array.from({ length: 8 }, (_, i) => ({ x: 6.75 + i * 1.98, y: 0.14, w: 1.56, h: 2.85, arco: 'medio' })); const xa = 6.3; const xb = 22.9; const fo = 2.5
  const v = (x, w = 0.95, y = 1.15, h = 1.45) => ({ x, y, w, h }); const pu = (x, w = 1, h = 2.25) => ({ x, y: 0.14, w, h, p: 1 })
  const F = [v(2, 0.95), pu(4.2), v(23.7, 0.9), pu(25.4), v(27.1, 0.95), pu(31), { x: 32.7, y: 0.02, w: 2.7, h: 3.1, arco: 'rebajado', cochera: 1 }, pu(36.6), ...Array.from({ length: 3 }, (_, i) => ({ x: 28.6 + i * 0.8, y: 3.15, w: 0.42, h: 0.42, m: 1 })), ...[31.3, 35.9, 36.9, 38.2, 39.1].map(x => ({ x: x - 0.1, y: 3.15, w: 0.42, h: 0.42, m: 1 }))]
  caras(R, (c, L) => {
    const h = c === 'f' ? [...A, ...F] : c === 't' ? [3, 8, 13, 18, 23, 28, 33].map(x => ({ x, y: 2.5, w: 0.9, h: 0.65, m: 1 })) : [{ x: 2.6, y: 1.3, w: 1, h: 1.4 }]
    pared(M, 0, L, H, h, { color: CAL, pie: 0.55, colorPie: PIE, prof: c === 'f' ? 0.35 : 0.2, paso: 2.6 })
    for (const q of h) {
      if (A.includes(q)) { if (M.lod) { M.mat('liso', '#5a5751'); M.cuad([q.x, 0, 0.03], [q.x + q.w, 0, 0.03], [q.x + q.w, q.h - 0.4, 0.03], [q.x, q.h - 0.4, 0.03]); M.tri([q.x, q.h - 0.4, 0.03], [q.x + q.w, q.h - 0.4, 0.03], [q.x + q.w / 2, q.h + 0.12, 0.03]) } } else if (q.cochera) { if (M.lod) porton(M, q, { color: AZUL }); else { porton(M, { ...q, h: 2.62 }, { color: AZUL }); M.mat('madera', AZUL).cuad([q.x, 2.6, -0.2], [q.x + q.w, 2.6, -0.2], [q.x + q.w, 3.12, -0.2], [q.x, 3.12, -0.2]); M.caja(q.x, 2.58, -0.2, q.x + q.w, 2.68, -0.14, 't') } } else if (q.p) { puerta(M, P, q, { color: AZUL, montante: 0.35 }) } else if (q.m) ventanuco(M, q, { barras: q.w < 0.6 ? 1 : 3 }); else { P.ventana(M, q, { tipo: 'postigo', postigo: AZUL, reja: true }) }
    }
    if (c === 'f') { farolillo(M, 35.95, 2.75); farolillo(M, 5.7, 3) }
  })(M)
  M.mat('hormigon', '#c4bdaf').caja(-19.8, -1, 0, 12.4, 0.14, 0.7, 'tb'); M.caja(15.7, -1, 0, 19.8, 0.14, 0.7, 'tb') // acera, cortada en la cochera
  P.cornisa(M, [[-20, -7], [-20, 0], [20, 0], [20, -7]], 3.72, { sale: 0.12, alto: 0.2, color: REC })
  azotea(M, R, 3.95, H - 3.95, { grueso: 0.22, suelo: '#ac9a86', color: CAL }); M.mat('cal', '#efeade'); for (const x of [-13.7, 3, 11.4]) M.caja(x, 3.95, -6.78, x + 0.25, 4.3, -0.22, 'bft')
  M.mat('cal', CAL).caja(-2.5, H, -0.24, 1.7, 4.95, 0, 'b'); M.rotulo('JUNTA DE OBRAS DEL PUERTO', -0.4, 4.6, 3.9, 0.46, 0.02, { letra: 'palo', fondo: '#f6f3ea', tinta: '#27414f' })
  if (M.lod) return
  M.mat('cal', CAL).caja(-15.2, 3.95, -6.4, -14.4, 5, -5.6, 'b'); M.mat('metal', '#5d5c57').cilindro(-14.8, 5, -6, 0.09, 5.7, 0.09, 8)
  // interior del soportal
  M.en(R[0], 0, 0, 0, () => {
    M.mat('losa', '#c0b6a4'); const N = 6; for (let i = 0; i < N; i++) { const a = xa + (xb - xa) * i / N; const b = xa + (xb - xa) * (i + 1) / N; M.mat('losa', '#c0b6a4').cuad([a, 0.14, 0], [b, 0.14, 0], [b, 0.14, -fo], [a, 0.14, -fo]); M.mat('cal', '#efeadf').cuad([a, 3.5, -fo], [b, 3.5, -fo], [b, 3.5, -0.35], [a, 3.5, -0.35]) }
    M.mat('cal', '#f1ece1').cuad([xa, 0.14, -0.35], [xa, 0.14, -fo], [xa, 3.5, -fo], [xa, 3.5, -0.35]); M.cuad([xb, 0.14, -fo], [xb, 0.14, -0.35], [xb, 3.5, -0.35], [xb, 3.5, -fo])
    M.en(xa, 0, -0.35, Math.PI, () => { M.mat('cal', '#efeadf'); const w = xb - xa; const q = A.map(h => ({ ...h, x: h.x - xa })).map(h => ({ ...h, x: -(h.x + h.w) })); M.muro(-w, 0.14, 0, 3.5, q, { prof: 0.001, paso: 2.6 }) })
    const I = [pu(1.1), v(3.3, 1), pu(5.3), v(7.4, 1), v(9.3, 1), pu(11.3), v(13.4, 1), pu(15.1)].map(h => ({ ...h, x: h.x + xa }))
    M.en(0, 0, -fo, 0, () => { M.mat('cal', PIE); const P0 = I.filter(h => h.p).sort((a, b) => a.x - b.x); let x = xa; for (const h of P0) { M.cuad([x, 0.14, 0], [h.x, 0.14, 0], [h.x, 1, 0], [x, 1, 0]); x = h.x + h.w } M.cuad([x, 0.14, 0], [xb, 0.14, 0], [xb, 1, 0], [x, 1, 0]); M.mat('cal', CAL).muro(xa, 1, xb, 3.5, I, { paso: 2.2 }); for (const h of I) h.p ? puerta(M, P, h, { color: AZUL, montante: 0.35, escalon: false }) : P.ventana(M, h, { color: '#e6e1d3', reja: true }); M.rotulo('OFICINAS', 1.6 + xa, 2.85, 1.3, 0.3, 0.02, { letra: 'palo', fondo: '#f4f0e6', tinta: '#27414f' }); M.rotulo('COMANDANCIA', 15.6 + xa, 2.85, 1.5, 0.3, 0.02, { letra: 'palo', fondo: '#f4f0e6', tinta: '#27414f' }) })
    // bancos corridos y faroles de techo
    for (const x of [9.6, 13.5, 19.7]) { M.mat('madera', '#8a7152').caja(x, 0.54, -fo + 0.08, x + 1.7, 0.59, -fo + 0.45, ''); M.mat('madera', '#6d5840'); for (const e of [0.15, 1.45]) M.caja(x + e, 0.14, -fo + 0.12, x + e + 0.08, 0.54, -fo + 0.42, 'ab') }
    for (const x of [9, 14.8, 20.6]) { M.mat('metal', '#3b423f').tubo([[x, 3.5, -1.2], [x, 3.2, -1.2]], 0.012, 4); M.en(x, 3.02, -1.2, 0, () => { M.mat('chapa', '#d9ddd6').torno([[0.18, 0], [0.13, 0.08], [0.04, 0.12], [0.03, 0.18]], 10); M.mat('liso', '#fff3cf').esfera(0, 0.03, 0, 0.05, 6) }) }
  })
}
export function construye (M, { P, op = {} }) { (op.variante === 'arcos' ? arcos : casa)(M, P) }
