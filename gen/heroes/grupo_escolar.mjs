// Grupo Escolar España (1927-28), a la derecha de la iglesia: torreón con teja a cuatro aguas y ala larga de azotea.
// Fotos 155 (manda), 70, 58 y 43. Origen: centro de la fachada, a ras de acera; el torreón queda a la izquierda.
import { pon } from '../bob.mjs'
import { barre, pared, zocalo, lejosArco, plano } from './iglesia.mjs'
export const id = 'grupo_escolar'
export const huella = [[-20, -11], [12.6, -11], [12.6, 0.12], [-10.6, 0.12], [-11.6, 0.9], [-19, 0.9], [-20, 0.12]]
export const vistas = [
  { desde: [-40, 10.5, 40], a: [-4, 4, -4], fov: 34, hora: 10.5, foto: 70 },
  { desde: [-37, 10.5, 34], a: [-3, 4, -4], fov: 36, hora: 15.5, foto: 155 },
  { desde: [-10, 1.7, 12], a: [-14, 4, -2], fov: 62, hora: 14 },
  { desde: [9, 1.7, 9], a: [0, 3.2, -2.4], fov: 66, hora: 14 },
  { desde: [27, 17, -27], a: [-2, 4, -5], fov: 52, hora: 16 }
]
export const luces = [[-15.3, 3.1, 0.55, 1.6]]

const CAL = '#f8f5ee'; const ZOC = '#b3b0a6'; const MAD = '#e6e2d6'; const PTA = '#93a397'; const TEJA = '#9c6a54'; const TX0 = -20; const TX1 = -10.6; const ZT = -10; const ZA = -2.4; const ZP = -1.7; const FON = -11; const NB = 4; const XP = TX1 + NB * 3.733; const X1 = XP + 8.2 // el ala tenía más vanos; entre la calle de la Paz y la iglesia caben cuatro
const TOR = { alero: 8.2, vuelo: 0.95 } // alto del muro del torreón y vuelo del tejado

function vano (M, h, { hojas = 2, filas = 3, prof = 0.2 } = {}) { // ventana de cuarterones, pintada de claro
  if (M.lod) { if (h.arco) return lejosArco(M, h, 'vidrio'); M.mat('vidrio').cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]); return }
  M.en(h.x, h.y, 0, 0, () => {
    const { w, h: a } = h; const z = -prof; M.mat('vidrio').cuad([0, 0, z], [w, 0, z], [w, a, z], [0, a, z])
    M.mat('madera', MAD); const v = (x0, x1, g) => M.caja(x0, 0, z, x1, a, z + g, 'tab'); const f = (y0, y1, g) => M.caja(0, y0, z, w, y1, z + g, 'tid')
    v(0, 0.05, 0.06); v(w - 0.05, w, 0.06); f(0, 0.06, 0.06); if (!h.arco) f(a - 0.06, a, 0.06); for (let i = 1; i < hojas; i++) v(w * i / hojas - 0.035, w * i / hojas + 0.035, 0.07); for (let i = 1; i < filas; i++) f(a * i / filas - 0.016, a * i / filas + 0.016, 0.04)
    if (!h.sin) M.mat('cal', '#e9e4d8').caja(-0.05, -0.08, z, w + 0.05, 0, 0.07, 't')
  })
}
const pareja = (c, y, w = 1.0, h = 1.8, sep = 0.3) => [{ x: c - sep / 2 - w, y, w, h }, { x: c + sep / 2, y, w, h }]
const imposta = y => [[0, y - 0.03], [0.06, y], [0.07, y + 0.06], [0.12, y + 0.1], [0.12, y + 0.17], [0, y + 0.2]]
const impLejos = y => [[0, y], [0.12, y + 0.06], [0.12, y + 0.17], [0, y + 0.19]]

function torreon (M) {
  const an = TX1 - TX0; const fo = -ZT; const cx = (TX0 + TX1) / 2; const top = TOR.alero; M.mat('cal', CAL)
  // frente: puerta con tejadillo y, encima, ventana doble con recuadro y dintel
  const v = pareja(cx, 5.0, 0.86, 1.95, 0.2); const p = { x: cx - 0.95, y: 0.3, w: 1.9, h: 2.75 }
  pared(M, TX0, -1, TX1, top, [...v, p], { ly: [0.85, 3.8, 4.35, 7.6], lx: [cx - 1.7, cx + 1.7] }); v.forEach(h => vano(M, h, { filas: 3 }))
  if (!M.lod) {
    M.mat('cal', '#e4dfd2'); for (const [a, b, c, d] of [[cx - 1.18, 4.86, cx - 0.98, 7.05], [cx + 0.98, 4.86, cx + 1.18, 7.05], [cx - 1.18, 4.74, cx + 1.18, 4.86], [cx - 1.28, 7.05, cx + 1.28, 7.27]]) M.caja(a, b, 0, c, d, 0.07, 't')
    M.mat('cal', CAL); pon(M, 'grupo_escolar_piezas', { x: cx, y: 5, z: -0.03, partes: /parteluz/ })
    M.en(p.x, p.y, -0.24, 0, () => { // dos hojas con cuarterones y montante
      const s = 2.12; M.mat('vidrio').cuad([0, s, 0], [1.9, s, 0], [1.9, 2.75, 0], [0, 2.75, 0]); M.mat('madera', PTA); M.caja(0, s, 0, 1.9, s + 0.09, 0.08, 't'); for (const x of [0.63, 1.27]) M.caja(x - 0.02, s, 0, x + 0.02, 2.75, 0.05, 'tab')
      for (const a of [0.006, 0.956]) { M.cuad([a, 0, 0], [a + 0.938, 0, 0], [a + 0.938, s, 0], [a, s, 0]); for (const [u, w] of [[0.12, 0.68], [0.8, 1.36], [1.48, 2.02]]) for (const q of [0.1, 0.52]) M.caja(a + q, u, 0, a + q + 0.33, w, 0.03, 't') } M.mat('cromo', '#8d7440').esfera(1.03, 1.05, 0.05, 0.03, 6)
    })
  } else M.mat('madera', PTA).cuad([p.x, p.y, 0.03], [p.x + p.w, p.y, 0.03], [p.x + p.w, p.y + p.h, 0.03], [p.x, p.y + p.h, 0.03])
  // tejadillo de la puerta sobre ménsulas
  const m0 = cx - 1.45; const m1 = cx + 1.45; const q = [[m0, 3.42, 0.82], [m1, 3.42, 0.82], [m1, 3.8, 0], [m0, 3.8, 0]]; M.mat('teja', TEJA).cuad(...q, { uv: q.map(a => [a[0], -a[2] * 1.1]) }); if (!M.lod) { M.mat('teja', '#a3664c'); for (let x = m0 + 0.1; x < m1; x += 0.225) M.caja(x - 0.055, 3.4, 0.74, x + 0.055, 3.49, 0.85, 'b') } M.mat('cal', CAL).caja(m0, 3.3, 0, m1, 3.41, 0.76, 't'); for (const [x, s] of [[m0, -1], [m1, 1]]) s > 0 ? M.tri([x, 3.41, 0.8], [x, 3.41, 0], [x, 3.8, 0]) : M.tri([x, 3.41, 0], [x, 3.41, 0.8], [x, 3.8, 0])
  if (!M.lod) { for (const x of [m0 + 0.2, m1 - 0.36]) pon(M, 'grupo_escolar_piezas', { x: x + 0.08, y: 3.3, partes: /mensula/ }); M.mat('metal', '#2b2f30').cilindro(cx, 3.12, 0.55, 0.012, 3.3, 0.012, 4, { tapa: false }); M.mat('cal', '#fff6dc').esfera(cx, 3.05, 0.55, 0.1, 8) }
  M.mat('sillar', '#c9c1b0'); M.caja(cx - 1.25, -1, 0, cx + 1.25, 0.15, 0.75, 't'); M.caja(cx - 1.05, 0.15, -0.24, cx + 1.05, 0.3, 0.4, 't')
  M.mat('revoco', ZOC); zocalo(M, TX0, p.x - 0.05, 0.85); zocalo(M, p.x + p.w + 0.05, TX1, 0.85)
  // costado de la iglesia: tres parejas de rendijas en cada planta
  const sae = y => [2.1, 4.75, 7.4].flatMap(c => [-1, 1].map(s => ({ x: c + s * 0.27 - 0.15, y, w: 0.3, h: 1.65, arco: 'medio', pasos: 6 })))
  M.en(TX0, 0, ZT, -Math.PI / 2, () => {
    const h = [...sae(5.2), ...sae(1.35)]; M.mat('cal', CAL); pared(M, 0, -1, fo, top, h, { ly: [0.85, 3.8, 4.35, 7.6], m: 0.22 }); h.forEach(q => vano(M, { ...q, sin: 1 }, { hojas: 1, filas: 3, prof: 0.18 }))
    if (!M.lod) { M.mat('cal', '#e9e4d8'); for (const y of [5.2, 1.35]) for (const c of [2.1, 4.75, 7.4]) { M.caja(c - 0.52, y - 0.1, 0, c + 0.52, y, 0.08, 't'); M.caja(c - 0.07, y + 1.38, 0, c + 0.07, y + 1.48, 0.05, 't') } }
    M.mat('revoco', ZOC); zocalo(M, 0, fo, 0.85)
  })
  M.en(TX1, 0, 0, Math.PI / 2, () => { M.mat('cal', CAL); pared(M, 0, -1, -ZT, top, [], { ly: [0.85, 3.8, 4.35, 7.6] }); M.mat('revoco', ZOC); zocalo(M, 0, -ZA, 0.85) })
  M.en(0, 0, ZT, Math.PI, () => { const h = pareja(-cx, 5.0, 0.9, 1.8); M.mat('cal', CAL); pared(M, -TX1, -1, -TX0, top, h, { ly: [7.6] }); h.forEach(q => vano(M, q)) })
  M.mat('cal', '#e4dfd2'); barre(M, M.lod ? impLejos(4.0) : imposta(4.0), [[TX0, ZT], [TX0, 0], [TX1, 0], [TX1, ZA]])
  // tejado: alero de madera con canecillos y cuatro faldones de teja con limas
  const V = TOR.vuelo; const X0 = TX0 - V; const X1 = TX1 + V; const Z0 = ZT - V; const Z1 = V; const ya = top + 0.12; const yc = top + 3.0; const zc = (Z0 + Z1) / 2; const lim = (Z1 - Z0 - (X1 - X0)) / 2; const C1 = [cx, yc, zc + lim]; const C0 = [cx, yc, zc - lim]
  M.mat('madera', '#6d5138'); const s = top - 0.02; M.cuad([X0, s, Z0], [X1, s, Z0], [X1, s, Z1], [X0, s, Z1], { n: [0, -1, 0] }); M.caja(X0, s, Z0, X1, ya, Z1, 'ab')
  if (!M.lod) { const can = (x, z, giro) => pon(M, 'grupo_escolar_piezas', { x, y: s, z, giro, partes: /canecillo/ }); const pi = Math.PI // uno cada medio metro largo
    for (let i = 0; i <= 14; i++) { const x = X0 + 1 + (X1 - X0 - 2) * i / 14; can(x, 0, 0); can(x, ZT, pi) } for (let i = 0; i <= 15; i++) { const z = Z0 + 1 + (Z1 - Z0 - 2) * i / 15; can(TX0, z, -pi / 2); can(TX1, z, pi / 2) } }
  M.mat('teja', TEJA); const o = 0.06; const A = [X0 - o, ya, Z1 + o]; const B = [X1 + o, ya, Z1 + o]; const C = [X1 + o, ya, Z0 - o]; const D = [X0 - o, ya, Z0 - o]; const kx = Math.hypot(cx - X0, yc - ya) / (cx - X0)
  const F = (pts, u) => { const uv = pts.map(u); pts.length > 3 ? M.cuad(...pts, { uv }) : M.tri(...pts, { uv }) }
  F([A, B, C1], a => [a[0], (Z1 - a[2]) * kx]); F([C, D, C0], a => [-a[0], (a[2] - Z0) * kx]); F([B, C, C0, C1], a => [-a[2], (X1 - a[0]) * kx]); F([D, A, C1, C0], a => [a[2], (a[0] - X0) * kx])
  if (!M.lod) { M.mat('teja', '#a3664c'); for (const l of [[A, C1], [B, C1], [C, C0], [D, C0], [C0, C1]]) M.tubo(l.map(a => [a[0], a[1] + 0.02, a[2]]), 0.11, 6); for (const [a, b, z] of [[A, B, 1], [D, C, -1]]) for (let x = a[0] + 0.12; x < b[0]; x += 0.24) M.caja(x - 0.06, ya - 0.05, a[2] - 0.05, x + 0.06, ya + 0.05, a[2] + 0.05 * z + 0.02, 'ab'); for (const x of [X0 - o, X1 + o]) for (let z = Z0 + 0.12; z < Z1; z += 0.24) M.caja(x - 0.04, ya - 0.05, z - 0.06, x + 0.04, ya + 0.05, z + 0.06, 'ab') } // bocas de teja
}

function ala (M) {
  const x0 = TX1; const xp = XP; const x1 = X1; const top = 7.5; const yp = 8.75; const e = i => x0 + (xp - x0) * (i + 0.5) / NB
  const alto = [{ x: e(0) - 0.45, y: 4.95, w: 0.7, h: 1.65, arco: 'medio', pasos: 8 }, ...[1, 2].flatMap(i => pareja(e(i), 4.95)), { x: e(3) - 0.3, y: 5.05, w: 0.5, h: 1.5, arco: 'medio', pasos: 8 }]
  const bajo = [0, 1, 2, 3].flatMap(i => pareja(e(i), 1.15))
  M.en(0, 0, ZA, 0, () => { M.mat('cal', CAL); pared(M, x0, -1, xp, top, [...alto, ...bajo], { ly: [0.7, 3.8, 4.3, 7.1] }); for (const h of [...alto, ...bajo]) vano(M, h, { hojas: h.arco ? 1 : 2 }); M.mat('revoco', ZOC); zocalo(M, x0, xp, 0.7) })
  // cuerpo del extremo, algo salido
  const c = (xp + x1) / 2 + 0.6; const pa = [...pareja(c, 4.95), ...pareja(c, 1.15)]
  M.en(0, 0, ZP, 0, () => { M.mat('cal', CAL); pared(M, xp, -1, x1, top, pa, { ly: [0.7, 3.8, 4.3, 7.1] }); pa.forEach(h => vano(M, h)); M.mat('revoco', ZOC); zocalo(M, xp, x1, 0.7); if (!M.lod) { M.mat('cal', '#e4dfd2').caja(c - 1.35, 6.86, 0, c + 1.35, 7.02, 0.08, 't') } })
  M.en(xp, 0, ZA, -Math.PI / 2, () => { M.mat('cal', CAL); M.cuad([0, -1, 0], [ZP - ZA, -1, 0], [ZP - ZA, top, 0], [0, top, 0]) })
  M.en(x1, 0, ZP, Math.PI / 2, () => { const L = ZP - FON; const h = [2.4, 6.6].flatMap(q => [...pareja(q, 4.95, 0.9), ...pareja(q, 1.15, 0.9)]); M.mat('cal', CAL); pared(M, 0, -1, L, top, h, { ly: [0.7, 3.8, 4.3, 7.1] }); h.forEach(q => vano(M, q)); M.mat('revoco', ZOC); zocalo(M, 0, L, 0.7) })
  M.en(0, 0, FON, Math.PI, () => { // trasera al patio
    const h = []; for (let i = 0; i < 6; i++) { const q = -x1 + 1.9 + i * 3.75; h.push(...pareja(q, 4.95, 0.9)); if (i === 4) h.push({ x: q - 0.6, y: 0.1, w: 1.2, h: 2.5, puerta: 1 }); else h.push(...pareja(q, 1.15, 0.9)) }
    M.mat('cal', CAL); pared(M, -x1, -1, -x0, top, h, { ly: [0.7, 7.1] }); for (const q of h) { if (!q.puerta) vano(M, q, { filas: 2 }); else M.mat('madera', PTA).cuad([q.x, q.y, M.lod ? 0.03 : -0.2], [q.x + q.w, q.y, M.lod ? 0.03 : -0.2], [q.x + q.w, q.y + q.h, M.lod ? 0.03 : -0.2], [q.x, q.y + q.h, M.lod ? 0.03 : -0.2]) }
  })
  M.en(x0, 0, FON, -Math.PI / 2, () => M.mat('cal', CAL).cuad([0, -1, 0], [ZT - FON, -1, 0], [ZT - FON, yp, 0], [0, yp, 0]))
  // imposta entre plantas, cornisa y pretil
  M.mat('cal', '#e4dfd2'); barre(M, M.lod ? impLejos(3.95) : imposta(3.95), [[x0, ZA], [xp, ZA]]); const cam = [[x0, ZA], [xp, ZA], [xp, ZP], [x1, ZP], [x1, FON]]
  barre(M, M.lod ? [[0, 7.25], [0.26, 7.42], [0.26, 7.55], [0, 7.6]] : [[0, 7.2], [0.07, 7.22], [0.09, 7.32], [0.22, 7.42], [0.26, 7.5], [0.26, 7.58], [0, 7.62]], cam)
  M.mat('azotea').poligono([[x0, FON + 0.2], [x1 - 0.2, FON + 0.2], [x1 - 0.2, ZP - 0.2], [xp + 0.2, ZP - 0.2], [xp + 0.2, ZA - 0.2], [x0, ZA - 0.2]], 7.55)
  // pretil alto (155 y 70): arranca en rampa al salir de debajo del alero. Los frentes empiezan donde acaba la cornisa, para que su sombra no los ensucie
  M.mat('cal', CAL); const g = 0.24; const yc = M.lod ? 7.58 : 7.62; const xr = x0 + 1.02; const xq = xr + 0.55; const yb = 8.05
  M.en(0, 0, ZA, 0, () => { plano(M, [[x0, yc], [xr, yc], [xr, yb], [x0, yb]]); plano(M, [[xr, yc], [xq, yc], [xq, yp], [xr, yb]]); pared(M, xq, yc, xp, yp) }); M.en(0, 0, ZA - g, Math.PI, () => { M.cuad([-xp, 7.5, 0], [-xq, 7.5, 0], [-xq, yp, 0], [-xp, yp, 0]); M.cuad([-xq, 7.5, 0], [-xr, 7.5, 0], [-xr, yb, 0], [-xq, yp, 0]) })
  M.cuad([x0, yb, ZA], [xr, yb, ZA], [xr, yb, ZA - g], [x0, yb, ZA - g]); M.cuad([xr, yb, ZA], [xq, yp, ZA], [xq, yp, ZA - g], [xr, yb, ZA - g]); M.cuad([xq, yp, ZA], [xp, yp, ZA], [xp, yp, ZA - g], [xq, yp, ZA - g])
  M.en(0, 0, ZP, 0, () => pared(M, xp, yc, x1, yp)); M.en(x1, 0, ZP, Math.PI / 2, () => pared(M, 0, yc, ZP - FON, yp)); M.en(xp, 0, ZA, -Math.PI / 2, () => pared(M, 0, yc, ZP - ZA, yp))
  for (const [a, b, c1, d, s] of [[xp, ZA - g, xp + g, ZP - g, 'bfi'], [xp, ZP - g, x1, ZP, 'bfid'], [x1 - g, FON + g, x1, ZP - g, 'bftd'], [x0, FON, x1, FON + g, 'bd']]) M.caja(a, top, b, c1, yp, d, s)
  if (!M.lod) barre(M, [[0, yp - 0.07], [0.05, yp - 0.05], [0.05, yp + 0.03], [-0.28, yp + 0.03]], [[xq, ZA], ...cam.slice(1)])
  // casetón de la escalera (155) y chimenea junto al torreón (70)
  M.caja(-1.4, 7.5, -8.4, 2, 10, -5.4, 'b'); M.caja(-1.55, 10, -8.55, 2.15, 10.12, -5.25, ''); if (!M.lod) M.mat('madera', PTA).cuad([-0.4, 7.55, -5.38], [0.5, 7.55, -5.38], [0.5, 9.5, -5.38], [-0.4, 9.5, -5.38])
  M.mat('cal', CAL).caja(x0 + 1.6, 7.5, -7.4, x0 + 2.1, 10, -6.9, 'b'); if (!M.lod) M.caja(x0 + 1.52, 10, -7.48, x0 + 2.18, 10.1, -6.82)
}

function tapia (M) { // tapia baja a haces con el torreón, con puerta de reja al patinillo
  const x0 = TX1; const x1 = X1; const y = 1.05; const g = [[-1.2, 1.2]]; const z = -0.04; M.mat('cal', CAL)
  for (const [a, b] of [[x0, g[0][0]], [g[0][1], x1]]) { M.en(0, 0, z, 0, () => pared(M, a, -1, b, y, [])); M.en(0, 0, z - 0.2, Math.PI, () => pared(M, -b, -1, -a, y, [])); M.caja(a, y, z - 0.25, b, y + 0.09, z + 0.05, 'i') }
  M.caja(x1 - 0.2, -1, ZP, x1, y, z - 0.2, 'bft'); M.caja(x1 - 0.25, y, ZP, x1 + 0.05, y + 0.09, z - 0.25, 'tf')
  for (const c of [g[0][0] - 0.2, g[0][1] + 0.2, x1 - 0.2]) { M.caja(c - 0.22, -1, z - 0.32, c + 0.22, 1.75, z + 0.12, 'b'); if (!M.lod) M.caja(c - 0.28, 1.75, z - 0.38, c + 0.28, 1.86, z + 0.18) }
  if (M.lod) return
  for (let c = x0 + 2.6; c < x1 - 1; c += 3.1) if (Math.abs(c) > 2) M.caja(c - 0.16, -1, z - 0.27, c + 0.16, 1.32, z + 0.07, 'b')
  M.mat('metal', '#2c3331'); const G = 0.012 // dos hojas de hierro con lanzas; la derecha, entreabierta
  for (const s of [-1, 1]) M.en(s * 1.18, 0, z - 0.1, s > 0 ? 0.55 : 0, () => { const L = -s * 1.15; const a = Math.min(0, L); const b = Math.max(0, L); for (const h of [0.12, 0.62, 1.38]) M.caja(a, h, -0.016, b, h + 0.035, 0.016); for (let i = 0; i <= 9; i++) { const x = a + (b - a) * i / 9; const t = 1.52 + 0.16 * Math.sin((s > 0 ? 1 - i / 9 : i / 9) * Math.PI / 2); const k = i % 9 ? G * 0.8 : 0.022; M.caja(x - k, 0.06, -k, x + k, t, k, 'ab'); M.cilindro(x, t, 0, 0.022, t + 0.09, 0.001, 4, { tapa: false }) } })
  M.mat('sillar', '#c9c1b0').caja(-1.2, -1, z - 0.3, 1.2, 0.02, z + 0.1, ''); M.mat('losa').poligono([[x0, ZA], [x1 - 0.2, ZA], [x1 - 0.2, z - 0.2], [x0, z - 0.2]], 0.03)
}
export function construye (M) { torreon(M); ala(M); tapia(M) }
