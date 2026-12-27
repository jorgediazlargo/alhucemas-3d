// Almacenes bajos y blancos del lado del monte. Fotos 147 y 129 (testero de tres ventanas bajas, cuerpo estrecho delante y ancho detrás, azotea
// partida por muretes, casilla en la cubierta y cobertizo al costado), 153 (los mismos, desde arriba) y 53 (la fila vista desde el agua).
// La fachada (+z) da a la calle del muelle y el testero de las fotos es el de la derecha (+x), el que mira al dique.
import { caras, pared, azotea, porton, ventanuco, farolillo, puerta } from './puerto_nave.mjs'
export const id = 'puerto_almacenes'
export const variantes = {
  grande: { huella: [[-15.1, -11.1], [10.6, -11.1], [10.6, -8.1], [15.1, -8.1], [15.1, 1.2], [-15.1, 1.2]], luces: [[-8.6, 3, 0.75, 1], [12.2, 2.8, 0.75, 1]] },
  chico: { huella: [[-9.1, -8.1], [9.1, -8.1], [9.1, 1.2], [-9.1, 1.2]], luces: [[-1.1, 2.85, 0.75, 1]] }
}
export const huella = variantes.grande.huella
export const vistas = [ // la 2 y la 3 son para --variante=chico
  { desde: [66, 32, 34], a: [2, 2, -5], fov: 25, hora: 16.5, foto: 147 },
  { desde: [27, 1.7, 13], a: [4, 2.2, -3], fov: 52, hora: 16 },
  { desde: [24, 11, -26], a: [2, 1.5, -5], fov: 50, hora: 10 },
  { desde: [15, 1.7, 13], a: [0, 2, -2], fov: 50, hora: 17 }
]
export const luces = variantes.grande.luces
const CAL = '#f6f2e8'; const PUERTAS = ['#6d7f78', '#7a6250', '#7b8a8d']

function anden (M, x0, x1, alto = 0.12, z = 1.05) { M.mat('hormigon', '#c2bcae').caja(x0, -1, 0, x1, alto, z, 'tb') }
function gargola (M, x, y) { if (M.lod) return; M.mat('teja', '#a5745c').caja(x - 0.07, y - 0.04, 0, x + 0.07, y + 0.05, 0.28, 't') }

function grande (M, P, r) {
  const A = [-15, -11, 7, 0]; const B = [7, -8, 15, 0]; const HA = 3.9; const HB = 3.45
  caras(A, (c, l) => {
    if (c === 'd') { M.en(0, 0, 0, 0, () => { pared(M, 8, l, HA, [{ x: 8.8, y: 0.95, w: 1.3, h: 0.95 }], { color: CAL, pie: 0.3 }); ventanuco(M, { x: 8.8, y: 0.95, w: 1.3, h: 0.95 }); M.mat('cal', CAL).cuad([0, HB, 0], [8, HB, 0], [8, HA, 0], [0, HA, 0]) }); return }
    const G = { f: [1.6, 7.2, 12.4, 18].map((x, i) => ({ x, y: 0.12, w: i === 1 ? 1.1 : 2.6, h: i === 1 ? 2.15 : 2.75 })), t: [{ x: 9, y: 0, w: 1.2, h: 2.1 }], i: [{ x: 4.2, y: 0, w: 2.6, h: 2.8 }] }[c]
    const V = { f: [5.1, 9.4, 16].map(x => ({ x, y: 1.7, w: 1.1, h: 0.85 })), t: [2.4, 6, 12.6, 17.2].map(x => ({ x, y: 2.35, w: 1, h: 0.6 })), i: [] }[c]
    pared(M, 0, l, HA, [...G, ...V], { color: CAL, pie: 0.3 }); V.forEach(h => ventanuco(M, h)); G.forEach((h, i) => h.w < 1.5 ? puerta(M, P, h, { color: PUERTAS[1], hojas: 1 }) : porton(M, h, { color: PUERTAS[i % 3] }))
    if (c === 'f') { for (const x of [0.6, 6, 11.2, 17]) gargola(M, x, 3.42); farolillo(M, 6.4, 3.2); M.mat('madera', '#6b5a48'); if (!M.lod) for (const h of [G[0], G[3]]) M.caja(h.x - 0.2, h.y + h.h + 0.03, 0, h.x + h.w + 0.2, h.y + h.h + 0.15, 0.018, 't') }
  })(M)
  caras(B, (c, l) => {
    if (c === 'i') return
    const V = { f: [{ x: 3.4, y: 1.25, w: 1.3, h: 0.95 }], d: [0.9, 3, 6].map(x => ({ x, y: 0.8, w: 1.25, h: 0.95 })), t: [{ x: 3.3, y: 2, w: 1, h: 0.7 }] }[c]
    const G = c === 'f' ? [{ x: 5.8, y: 0.12, w: 1.1, h: 2.15 }] : []
    pared(M, 0, l, HB, [...V, ...G], { color: CAL, pie: 0.18, paso: 2.4 }); V.forEach(h => ventanuco(M, h, { barras: 5, color: '#a9aaa0' })); G.forEach(h => puerta(M, P, h, { color: PUERTAS[0], hojas: 2 }))
    if (c === 'f') { farolillo(M, 5.2, 2.95); gargola(M, 1, 3.02) }
    if (c === 'd' && !M.lod) { M.mat('cal_vieja', '#cfc6b6'); for (const [x, w] of [[1.35, 0.42], [3.7, 0.5]]) M.cuad([x, 0.12, 0.019], [x + w, 0.12, 0.019], [x + w * 0.85, 0.74, 0.019], [x + w * 0.1, 0.74, 0.019]) } // chorretones bajo dos ventanas
  })(M)
  azotea(M, B, 3.1, HB - 3.1, { grueso: 0.18, suelo: '#a59884', color: CAL })
  azotea(M, A, 3.45, HA - 3.45, { grueso: 0.2, suelo: '#a29683', color: CAL })
  M.mat('cal', '#efeade'); for (const x of [-9.6, -5.2, 0.6]) { M.caja(x, 3.45, -10.8, x + 0.42, x === -9.6 ? 4.05 : 3.8, -0.2, 'bft') } // muretes que parten la cubierta
  if (!M.lod) {
    M.mat('cal', CAL).caja(-13.2, 3.45, -10.7, -11.9, 4.75, -9.4, 'b'); M.mat('hormigon', '#aaa294').caja(-13.3, 4.75, -10.8, -11.8, 4.83, -9.3, ''); M.mat('madera', PUERTAS[0]).cuad([-12.9, 3.5, -9.38], [-12.2, 3.5, -9.38], [-12.2, 4.55, -9.38], [-12.9, 4.55, -9.38])
    M.mat('cal', '#e9e3d6').caja(-7.6, 3.45, -8.4, -6.9, 4.2, -7.7, 'b'); M.mat('metal', '#5d5c57').cilindro(-7.25, 4.2, -8.05, 0.09, 5, 0.09, 8)
    for (let i = 0; i < 7; i++) { M.mat('madera', '#8a7a66'); M.en(-3.2 + r() * 1.6, 3.5 + i * 0.05, -3.5 + r() * 0.6, 1.5 + r() * 0.1, () => M.caja(-0.1, 0, -1.5, 0.1, 0.045, 1.5, 'b')) } // tablones dejados en la azotea
  } else M.caja(-13.2, 3.45, -10.7, -11.9, 4.75, -9.4, 'b')
  anden(M, -14.8, 14.6)
  // cobertizo adosado detrás del cuerpo estrecho
  M.mat('cal_vieja', '#e2dacb').caja(7, -1, -10.6, 10.4, 2.05, -8, 'iaf'); M.mat('chapa', '#a59d8e'); { const q = [[10.55, 2.12, -10.8], [6.98, 2.12, -10.8], [6.98, 2.68, -8], [10.55, 2.68, -8]]; const u = { uv: [[0, 0], [3.6, 0], [3.6, 2.9], [0, 2.9]] }; M.cuad(...q, u); M.cuad(q[1], q[0], q[3], q[2]) }
  M.mat('cal_vieja', '#e2dacb').tri([10.4, 2.05, -8], [10.4, 2.05, -10.6], [10.4, 2.64, -8])
}

function chico (M, P, r) {
  const A = [-9, -8, 9, 0]; const H = 3.6
  caras(A, (c, l) => {
    const G = { f: [{ x: 1.2, y: 0.12, w: 2.6, h: 2.7 }, { x: 7.4, y: 0.12, w: 1.05, h: 2.15 }, { x: 13.6, y: 0.12, w: 2.6, h: 2.7 }], t: [], d: [{ x: 5.4, y: 0, w: 1.05, h: 2.1 }], i: [] }[c]
    const V = { f: [4.9, 9.3, 11.4].map(x => ({ x, y: 1.25, w: 1.1, h: 1.05 })), t: [3, 8.5, 14].map(x => ({ x, y: 2.2, w: 1, h: 0.65 })), d: [1.2, 3.2].map(x => ({ x, y: 1.2, w: 1.1, h: 1 })), i: [2, 5].map(x => ({ x, y: 1.2, w: 1.1, h: 1 })) }[c]
    pared(M, 0, l, H, [...G, ...V], { color: CAL, pie: 0.55, colorPie: '#a9b3b5' }); V.forEach(h => ventanuco(M, h, { barras: 5, color: '#8fa09c' })); G.forEach((h, i) => h.w < 1.5 ? puerta(M, P, h, { color: PUERTAS[2], hojas: 1 }) : porton(M, h, { color: PUERTAS[(i + 2) % 3] }))
    if (c === 'f') { farolillo(M, 7.9, 3.05); for (const x of [0.5, 6.6, 12.8]) gargola(M, x, 3.2) }
  })(M)
  azotea(M, A, 3.22, H - 3.22, { grueso: 0.2, suelo: '#a99c88', color: CAL })
  M.mat('cal', CAL).caja(-2.4, H, -0.2, 2.6, H + 0.55, 0, 'b'); M.caja(-1.4, H + 0.55, -0.2, 1.6, H + 0.85, 0, 'b') // peto escalonado sobre la puerta (foto 147, casillas del fondo)
  M.mat('cal', '#efeade').caja(2.9, 3.22, -7.8, 3.25, 3.55, -0.2, 'bft')
  if (!M.lod) { M.mat('cal', CAL).caja(6.6, 3.22, -7.6, 7.4, 4.1, -6.8, 'b'); M.mat('metal', '#5d5c57').cilindro(7, 4.1, -7.2, 0.08, 4.7, 0.08, 8) }
  anden(M, -8.8, 8.8)
}
export function construye (M, { P, azar, op = {} }) { (op.variante === 'chico' ? chico : grande)(M, P, azar) }
