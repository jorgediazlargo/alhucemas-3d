// GRAN CINEMA. Caja alta casi ciega con la esquina redonda. El origen es el centro de esa esquina, que mira a +z;
// de ahí salen dos fachadas a 45°: a la derecha la larga (30 m, foto 180) y a la izquierda la corta (18 m, foto 54).
import { Malla } from '../malla.mjs'
import { pared } from './mercado.mjs'

export const id = 'cine'
const R = 5.2; const Q = Math.PI / 4; const C = Math.SQRT1_2 // radio de la esquina
const LD = 30 - R; const LI = 18 - R // tramos rectos de cada fachada
const AL = 12.9; const AL2 = 11.2 // remate de la sala y del cuerpo de atrás (54: el muro largo baja un escalón al final)
const ESC = 21 // hasta aquí llega el cuerpo alto por la fachada larga (desde el fin de la curva)
const MZ = 6.35 // cara de abajo de la marquesina
const ZO = 1.25
const pD = (x, z = 0) => [R * C + x * C + z * C, -R + R * C - x * C + z * C] // punto de la fachada larga -> planta
const pI = (x, z = 0) => [-R * C + x * C - z * C, -R + R * C + x * C + z * C] // x negativo: se aleja de la esquina
const arco = (r, n, a0 = -Q, a1 = Q) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.sin(a) * r, Math.cos(a) * r - R] })
const FI = pI(-LI); const FD = pD(LD); const FO = [FI[0] + (LD + R) * C, FI[1] - (LD + R) * C] // esquinas de atrás
export const huella = [FI, ...arco(R, 4), FD, FO]
export const vistas = [
  { desde: [-8.4, 1.7, 18.6], a: [-0.6, 5.8, -1.5], fov: 35, hora: 17, foto: 54 },
  { desde: [27.4, 1.65, 8.7], a: [10.5, 2.7, -8.3], fov: 41, hora: 16, foto: 180 },
  { desde: [1, 1.7, 9.5], a: [-0.3, 3, 0], fov: 62, hora: 17 },
  { desde: [-3, 1.7, 17], a: [0, 4.6, 0], fov: 52, hora: 21.3 },
  { desde: [26, 24, 26], a: [2, 3, -14], fov: 46, hora: 11 },
  { desde: [-34, 18, -36], a: [2, 4, -14], fov: 46, hora: 15 }
]
export const luces = [...[-0.6, -0.2, 0.2, 0.6].map(a => [Math.sin(a) * (R + 0.95), MZ - 0.25, Math.cos(a) * (R + 0.95) - R, 0.75]), [...pI(-3, 0.9)], [...pD(1.8, 0.8)]].map(l => l.length === 2 ? [l[0], MZ - 0.25, l[1], 0.6] : l).concat([[0, MZ + 0.75, 1.75, 0.6], [-1, MZ + 0.75, 1.6, 0.4], [1, MZ + 0.75, 1.6, 0.4]])

const CAL = ['cal', '#f7efe2']; const GRIS = ['revoco', '#8a9a9b']; const GRIS2 = '#768a8d'; const ZOC = ['revoco', '#8b9594']; const PUERTA = '#7f9187'; const ROJO = '#b5342c'

function dobla (O, r) { // de plano (x desarrollo, z saliente) a la esquina curva
  for (let i = 0; i < O.nv; i++) { const p = i * 3; const t = O.pos[p] / r; const q = r + O.pos[p + 2]; const s = Math.sin(t); const c = Math.cos(t); O.pos[p] = s * q; O.pos[p + 2] = c * q - R; const x = O.nor[p]; const z = O.nor[p + 2]; O.nor[p] = x * c + z * s; O.nor[p + 2] = z * c - x * s }
}

// ---------- carteles de películas inventadas ----------
const cielo = (g, w, h, a, b, c) => { const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, a); d.addColorStop(0.6, b); d.addColorStop(1, c || b); g.fillStyle = d; g.fillRect(0, 0, w, h) }
const letra = (g, t, x, y, k, f, c, max, sombra) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${k}px ${f}`; const m = g.measureText(t).width; if (m > max) { k *= max / m; g.font = `${k}px ${f}` } if (sombra) { g.fillStyle = sombra; g.fillText(t, x + k * 0.06, y + k * 0.06) } g.fillStyle = c; g.fillText(t, x, y) }
const cabeza = (g, x, y, r, piel, pelo, lado = 1) => { g.fillStyle = pelo; g.beginPath(); g.ellipse(x - lado * r * 0.12, y - r * 0.2, r * 1.08, r * 1.15, 0, 0, 7); g.fill(); g.fillStyle = piel; g.beginPath(); g.ellipse(x + lado * r * 0.12, y + r * 0.12, r * 0.78, r * 1.02, 0, 0, 7); g.fill(); g.fillRect(x - r * 0.3, y + r * 0.8, r * 0.7, r * 0.8); g.fillStyle = 'rgba(60,25,15,.35)'; g.beginPath(); g.ellipse(x - lado * r * 0.35, y + r * 0.2, r * 0.3, r * 0.9, 0, 0, 7); g.fill(); g.fillStyle = pelo; for (const s of [-0.2, 0.42]) { g.fillRect(x + lado * r * s - r * 0.14, y - r * 0.12, r * 0.28, r * 0.07); g.beginPath(); g.arc(x + lado * r * s, y + r * 0.05, r * 0.075, 0, 7); g.fill() } g.fillStyle = '#a02d28'; g.fillRect(x + lado * r * 0.12 - r * 0.2, y + r * 0.62, r * 0.4, r * 0.1) }
const picos = (g, w, h, y, c, k) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 9; i++) g.lineTo(w * i / 9, y - h * 0.11 * Math.abs(Math.sin(i * k + 1))); g.lineTo(w, h); g.fill() }
const CARTELES = {
  tesoro (g, w, h) { cielo(g, w, h, '#d9572b', '#f0b344', '#7a2f1c'); g.fillStyle = '#fbe6a0'; g.beginPath(); g.arc(w * 0.66, h * 0.34, w * 0.17, 0, 7); g.fill(); picos(g, w, h, h * 0.6, '#5b2620', 1.7); cabeza(g, w * 0.34, h * 0.36, w * 0.17, '#dba57c', '#2c1a14'); g.fillStyle = '#e9e0cc'; g.beginPath(); g.ellipse(w * 0.33, h * 0.24, w * 0.2, h * 0.055, -0.1, 0, 7); g.fill(); letra(g, 'EL TESORO', w / 2, h * 0.71, h * 0.13, 'Bebas', '#fff2c9', w * 0.86, '#3a120c'); letra(g, 'DEL RIF', w / 2, h * 0.84, h * 0.13, 'Bebas', '#f7c83c', w * 0.7, '#3a120c'); letra(g, 'EN COLORES', w / 2, h * 0.94, h * 0.045, 'Josefin', '#fff', w * 0.6) },
  luna (g, w, h) { cielo(g, w, h, '#10234a', '#2a5590', '#123'); g.fillStyle = '#f3e9c4'; g.beginPath(); g.arc(w * 0.72, h * 0.2, w * 0.13, 0, 7); g.fill(); g.fillStyle = '#17315c'; g.beginPath(); g.arc(w * 0.78, h * 0.18, w * 0.11, 0, 7); g.fill(); cabeza(g, w * 0.36, h * 0.4, w * 0.2, '#e6b592', '#5a2a18'); cabeza(g, w * 0.68, h * 0.47, w * 0.17, '#c98f68', '#16120f', -1); letra(g, 'Luna de', w / 2, h * 0.74, h * 0.1, 'Lobster', '#f4d35e', w * 0.8, '#091327'); letra(g, 'Tetuán', w / 2, h * 0.86, h * 0.15, 'Lobster', '#ffffff', w * 0.84, '#091327') },
  puerto (g, w, h) { cielo(g, w, h, '#e8dcc0', '#d8c394'); g.fillStyle = '#1f6f7a'; g.fillRect(0, h * 0.55, w, h * 0.45); g.fillStyle = '#23282a'; g.beginPath(); g.moveTo(w * 0.1, h * 0.52); g.lineTo(w * 0.9, h * 0.52); g.lineTo(w * 0.78, h * 0.63); g.lineTo(w * 0.2, h * 0.63); g.fill(); g.fillStyle = '#b5342c'; g.fillRect(w * 0.48, h * 0.3, w * 0.12, h * 0.16); g.fillStyle = '#f2ead6'; g.fillRect(w * 0.3, h * 0.44, w * 0.42, h * 0.08); letra(g, 'NIEBLA', w / 2, h * 0.14, h * 0.17, 'Bebas', '#b5342c', w * 0.86, '#f8f0dc'); letra(g, 'EN EL PUERTO', w / 2, h * 0.77, h * 0.12, 'Bebas', '#f8f0dc', w * 0.88, '#0d3138'); letra(g, 'Policiaca', w / 2, h * 0.9, h * 0.08, 'Lobster', '#f4d35e', w * 0.6) },
  desierto (g, w, h) { cielo(g, w, h, '#f3c24a', '#f6e2a0', '#c9762e'); g.fillStyle = '#c9762e'; g.beginPath(); g.moveTo(0, h * 0.58); g.quadraticCurveTo(w * 0.35, h * 0.4, w, h * 0.62); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#4a2216'; for (let i = 0; i < 4; i++) { const x = w * (0.2 + i * 0.19); const y = h * (0.47 + i * 0.022); g.fillRect(x, y, w * 0.1, h * 0.035); g.beginPath(); g.arc(x + w * 0.05, y, w * 0.03, 0, 7); g.fill(); for (const d of [0.01, 0.08]) g.fillRect(x + w * d, y, w * 0.012, h * 0.08); g.fillRect(x + w * 0.1, y - h * 0.03, w * 0.02, h * 0.045) } letra(g, 'CARAVANA', w / 2, h * 0.16, h * 0.15, 'Lime', '#8c2320', w * 0.88, '#fff2c9'); letra(g, 'AL SUR', w / 2, h * 0.29, h * 0.12, 'Lime', '#8c2320', w * 0.6, '#fff2c9'); letra(g, 'AVENTURAS · EMOCIÓN', w / 2, h * 0.88, h * 0.06, 'Josefin', '#fff2c9', w * 0.84) },
  risa (g, w, h) { cielo(g, w, h, '#4aa3a0', '#7cc3b4'); g.fillStyle = '#f4d35e'; g.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? w * 0.36 : w * 0.47; const a = i / 24 * 6.283; g.lineTo(w / 2 + Math.cos(a) * r, h * 0.38 + Math.sin(a) * r) } g.fill(); cabeza(g, w * 0.5, h * 0.38, w * 0.2, '#e2ab86', '#4b2a16'); letra(g, '¡Vaya', w * 0.4, h * 0.74, h * 0.11, 'Oleo', '#fff', w * 0.6, '#1c4b49'); letra(g, 'sobrino!', w * 0.54, h * 0.87, h * 0.13, 'Oleo', ROJO, w * 0.84, '#fff') },
  arabe (g, w, h) { cielo(g, w, h, '#5e1f3b', '#b8475a', '#2d1020'); cabeza(g, w * 0.5, h * 0.36, w * 0.23, '#ddb08d', '#14100f'); g.fillStyle = 'rgba(244,211,94,.9)'; g.fillRect(w * 0.27, h * 0.2, w * 0.46, h * 0.035); letra(g, 'ليالي الريف', w / 2, h * 0.75, h * 0.13, 'Kufi', '#f7dc7a', w * 0.86, '#1c0813'); letra(g, 'NOCHES DEL RIF', w / 2, h * 0.9, h * 0.07, 'Bebas', '#fff', w * 0.8) }
}
const ORDEN = Object.keys(CARTELES)
const cartel = (M, k, x, y, w, h, z) => M.rotulo('cartel ' + k, x, y, w, h, z, { fondo: '#ddd', pinta: CARTELES[k] })
function vitrina (M, x, y, w, h, k, color = '#5d4a38') { // cartelera con marco de madera y tejadillo
  if (M.lod) { M.mat('liso', '#b98a5c').cuad([x - w / 2, y - h / 2, 0.03], [x + w / 2, y - h / 2, 0.03], [x + w / 2, y + h / 2, 0.03], [x - w / 2, y + h / 2, 0.03]); return }
  M.mat('madera', color); const m = 0.06; const a = w / 2; const b = h / 2; for (const [p, q, r, s] of [[-a - m, -b - m, -a, b + m], [a, -b - m, a + m, b + m], [-a, -b - m, a, -b], [-a, b, a, b + m]]) M.caja(x + p, y + q, 0, x + r, y + s, 0.07, 't')
  cartel(M, k, x, y, w, h, 0.02)
}

// puerta doble chapada, con recerco gris azulado de bordillo saliente
function portal (M, P, c, w, a, { hojas = 2, ancho = 0.42, alto = 0.5, ciega } = {}) {
  const h = { x: c - w / 2, y: 0.12, w, h: a }
  if (!M.lod) { M.mat(...GRIS); const x0 = h.x - ancho; const x1 = h.x + w + ancho; const y1 = h.y + a + alto; M.caja(x0, -1, 0, h.x, y1, 0.06, 't'); M.caja(h.x + w, -1, 0, x1, y1, 0.06, 't'); M.caja(h.x, h.y + a, 0, h.x + w, y1, 0.06, 't'); M.mat('revoco', GRIS2).caja(x0 - 0.06, y1, 0, x1 + 0.06, y1 + 0.13, 0.16, 't'); M.mat('hormigon').caja(h.x, -0.05, -0.3, h.x + w, 0.12, 0.12, 't') } else M.mat(...GRIS).cuad([h.x - ancho, 0, 0.02], [h.x + w + ancho, 0, 0.02], [h.x + w + ancho, h.y + a + alto, 0.02], [h.x - ancho, h.y + a + alto, 0.02])
  P.puerta(M, h, { color: PUERTA, hojas, paneles: 4, prof: 0.28, montante: ciega ? 0 : 0.45, escalon: false }); return h
}
const neon = (M, pts, r, c, n = 5) => { M.mat('liso', c); M.tubo(pts, r, n) }
const curva = (p, n) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))) } } o.push(p[p.length - 1]); return o }
// «Cinema» de un solo trazo, como el letrero de la foto 54. Unidades: alto de la x = 1
const TRAZO = [[1.5, 1.75], [1.25, 2.05], [0.7, 1.95], [0.15, 1.2], [0.1, 0.4], [0.6, 0], [1.3, 0.2], [1.75, 0.85], [1.8, 0.9], [1.78, 0.2], [2.0, 0.02], [2.35, 0.45], [2.5, 0.95], [2.52, 0.05], [2.6, 0.55], [2.95, 0.98], [3.15, 0.75], [3.15, 0.15], [3.4, 0.02], [3.8, 0.4], [4.25, 0.75], [4.15, 1.0], [3.85, 0.85], [3.8, 0.35], [4.05, 0.02], [4.5, 0.2], [4.8, 0.9], [4.84, 0.05], [4.95, 0.65], [5.25, 0.98], [5.42, 0.7], [5.42, 0.05], [5.55, 0.65], [5.85, 0.98], [6.02, 0.7], [6.02, 0.15], [6.25, 0.02], [6.6, 0.45], [7.15, 0.97], [6.75, 0.9], [6.6, 0.35], [6.85, 0.02], [7.2, 0.45], [7.32, 0.95], [7.28, 0.25], [7.5, 0.0], [7.95, 0.35]]

function esquina (M, P) { // todo en plano: x es desarrollo de la curva, de −4,08 a 4,08
  const L = R * Q; const O = new Malla(M.lod); const bajo = M.lod
  const pt = { x: -1.55, y: 0.12, w: 3.1, h: 2.95 }; const tq = { x: -3.3, y: 1.22, w: 1.05, h: 1.35 }
  const px = 0.68; pared(O, -L, -1, L, 3.72, [pt, tq], { cal: GRIS, zoc: ['revoco', '#7d8d8f'], alto: ZO, prof: 0.42, pasoX: px, paso: 2 })
  // paño de tableros entre el portal y la marquesina, cuerpo alto liso
  const pn = [[-4.0, 1.42], [-2.5, 1.42], [-1.0, 2.0], [1.08, 1.42], [2.58, 1.42]]; const H = pn.map(([x, w]) => ({ x, y: 3.98, w, h: 2.14 })); pared(O, -L, 3.72, L, MZ, H, { cal: CAL, zoc: null, prof: 0.09, pasoX: px, paso: 3 }); pared(O, -L, MZ, L, AL, [], { cal: CAL, zoc: null, pasoX: px, paso: 3, ys: [MZ + 0.22, MZ + 0.6, AL - 0.6] })
  if (bajo) { O.mat('liso', '#3a3f40').cuad([pt.x, 0, 0.03], [0, 0, 0.03], [0, 3.05, 0.03], [pt.x, 3.05, 0.03]); O.cuad([0, 0, 0.03], [-pt.x, 0, 0.03], [-pt.x, 3.05, 0.03], [0, 3.05, 0.03]); O.mat('liso', '#b9774a'); for (const h of [H[1], H[3]]) O.cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]) } else {
    O.mat('cal', '#efe3d0'); for (const h of H) { const n = Math.ceil(h.w / px); for (let i = 0; i < n; i++) { const a = h.x + h.w * i / n; const b = h.x + h.w * (i + 1) / n; O.cuad([a, h.y, -0.09], [b, h.y, -0.09], [b, h.y + h.h, -0.09], [a, h.y + h.h, -0.09]) } }
    // imposta del portal
    O.mat('revoco', GRIS2); for (let i = 0; i < 12; i++) O.caja(-L + 2 * L * i / 12, 3.66, 0, -L + 2 * L * (i + 1) / 12, 3.8, 0.14, 'tid')
    // puertas: cuatro hojas de cristal y reja, con montante de barrotes
    O.mat('vidrio').cuad([pt.x, 0.12, -0.4], [0, 0.12, -0.4], [0, 3.07, -0.4], [pt.x, 3.07, -0.4]); O.cuad([0, 0.12, -0.4], [-pt.x, 0.12, -0.4], [-pt.x, 3.07, -0.4], [0, 3.07, -0.4])
    O.mat('metal', '#8b9896'); const w = pt.w / 4; for (let i = 0; i <= 4; i++) { const x = pt.x + w * i; O.caja(x - 0.045, 0.12, -0.38, x + 0.045, 3.07, -0.3, 't') } for (let i = 0; i < 4; i++) { const x = pt.x + w * i; O.caja(x, 2.32, -0.38, x + w, 2.42, -0.3, 't'); O.mat('metal', '#a9b1ab').caja(x + 0.045, 0.12, -0.38, x + w - 0.045, 0.82, -0.33, 't'); O.mat('metal', '#8b9896'); O.caja(x + 0.045, 0.82, -0.38, x + w - 0.045, 0.88, -0.31, 't'); for (let k = 1; k < 6; k++) O.caja(x + w * k / 6 - 0.009, 0.88, -0.35, x + w * k / 6 + 0.009, 3.05, -0.335, 'tab'); O.mat('cromo', '#b59a55').caja(x + (i % 2 ? 0.1 : w - 0.14), 1.05, -0.33, x + (i % 2 ? 0.14 : w - 0.1), 1.45, -0.27, 't'); O.mat('metal', '#8b9896') }
    O.mat('hormigon', '#b9b4a8').caja(pt.x, -0.1, -0.42, 0, 0.12, 0.3, 't'); O.caja(0, -0.1, -0.42, -pt.x, 0.12, 0.3, 't')
    // taquilla
    O.en(tq.x, tq.y, 0, 0, () => { const { w, h } = tq; const z = -0.2; O.mat('liso', '#2b2a26').cuad([0, 0, z], [w, 0, z], [w, h, z], [0, h, z]); O.mat('madera', '#8a6238'); for (const [a, b, c, d] of [[0, 0, 0.07, h], [w - 0.07, 0, w, h], [0.07, h - 0.07, w - 0.07, h], [0.07, 0.62, w - 0.07, 0.67], [w / 2 - 0.025, 0.67, w / 2 + 0.025, h - 0.07]]) O.caja(a, b, z, c, d, z + 0.07, 't'); O.mat('metal', '#a08a4a'); for (let i = 1; i < 10; i++) { const x = 0.07 + (w - 0.14) * i / 10; if (Math.abs(x - w / 2) < 0.16) continue; O.caja(x - 0.006, 0.05, z + 0.03, x + 0.006, 0.62, z + 0.04, 'tab') } O.mat('sillar', '#ddd5c4').caja(-0.08, -0.07, -0.2, w + 0.08, 0, 0.2, 't') })
    O.rotulo('TAQUILLA', tq.x + tq.w / 2, 2.83, 1.15, 0.3, 0.05, { fondo: '#f0e6cf', tinta: ROJO, marco: ROJO, letra: 'deco' }); O.rotulo('BUTACA      2 DH\nGALLINERO  1 DH', -3.75, 1.95, 0.55, 0.42, 0.03, { fondo: '#f4efdf', tinta: '#26333a', letra: 'maquina' })
    vitrina(O, 2.35, 2.08, 0.95, 1.38, 'luna'); vitrina(O, 3.45, 2.08, 0.75, 1.1, 'puerto'); O.rotulo('HOY', 2.35, 3.0, 0.5, 0.24, 0.03, { fondo: ROJO, tinta: '#fff4dc', letra: 'palo' })
    // grandes tableros pintados bajo la marquesina
    const g = (k, x, w, y, h) => { O.mat('madera', '#4e3d2e').caja(x - w / 2 - 0.05, y - h / 2 - 0.05, -0.06, x + w / 2 + 0.05, y + h / 2 + 0.05, 0.02, 't'); cartel(O, k, x, y, w, h, 0.045) }; g('tesoro', -1.79, 1.32, 5.05, 2.0); g('desierto', 1.79, 1.32, 5.05, 2.0)
    O.rotulo('GRAN CINEMA', 0, 5.62, 1.86, 0.5, 0.025, { fondo: '#efe3d0', tinta: ROJO, letra: 'deco' }); O.rotulo('السينما الكبرى', 0, 4.98, 1.7, 0.5, 0.02, { fondo: '#efe3d0', tinta: '#3f5a62', letra: 'arabe' }); O.rotulo('HOY · 7 TARDE Y 10 NOCHE', 0, 4.38, 1.7, 0.24, 0.02, { fondo: '#efe3d0', tinta: '#3a3a38', letra: 'fina' })
  }
  dobla(O, R); M.une(O)
}

function marquesina (M) { // losa volada que corre 4,6 m por la fachada corta, dobla la esquina y muere en la larga
  const n = M.lod ? 5 : 16; const v = 1.55; const LIz = 5.3; const LDe = 2.3; const esp = 0.2
  const dentro = [pI(-LIz), ...arco(R, n), pD(LDe)]; const fuera = [pI(-LIz + 0.7, v), ...arco(R + v, n), pD(LDe - 0.7, v)]; const pI1 = pI(-LIz, 0.75); const pD1 = pD(LDe, 0.75)
  const y0 = MZ; const y1 = MZ + esp; const N = dentro.length
  M.mat('cal', '#e9e1d2'); for (let i = 0; i < N - 1; i++) { const [a, b, c, d] = [dentro[i], dentro[i + 1], fuera[i + 1], fuera[i]]; M.cuad([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y0, c[1]], [d[0], y0, d[1]], { n: [0, -1, 0] }) }
  M.mat('hormigon', '#b7b0a2'); for (let i = 0; i < N - 1; i++) { const [a, b, c, d] = [dentro[i], dentro[i + 1], fuera[i + 1], fuera[i]]; M.cuad([d[0], y1, d[1]], [c[0], y1, c[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], { n: [0, 1, 0] }) }
  const pts = [dentro[0], pI1, ...fuera, pD1, dentro[N - 1]]; for (const [a, b, c] of [[dentro[0], pI1, fuera[0]], [dentro[N - 1], fuera[N - 1], pD1]]) { M.mat('cal', '#e9e1d2').tri([a[0], y0, a[1]], [c[0], y0, c[1]], [b[0], y0, b[1]], { n: [0, -1, 0] }); M.mat('hormigon', '#b7b0a2').tri([a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], { n: [0, 1, 0] }) }
  M.mat('cal', '#efe7d8').moldura(M.lod ? [[0, y0], [0, y1]] : [[0, y0], [0, y0 + 0.13], [0.05, y0 + 0.13], [0.05, y1 + 0.03], [0, y1 + 0.03]], pts)
  if (M.lod) return
  M.mat('revoco', ROJO).moldura([[0.055, y0 + 0.15], [0.055, y1 + 0.01]], pts.slice(1, -1)) // filete rojo del canto
  const nervio = (x, z, g) => M.en(x, 0, z, g, () => { M.mat('cal', '#e2d9c8'); const p = [[0, y0], [v - 0.25, y0], [v - 0.25, y0 - 0.07], [0, y0 - 0.3]]; for (const s of [-0.06, 0.06]) M.cuad(...(s > 0 ? [[s, p[3][1], 0], [s, p[2][1], p[2][0]], [s, p[1][1], p[1][0]], [s, p[0][1], 0]] : [[s, p[2][1], p[2][0]], [s, p[3][1], 0], [s, p[0][1], 0], [s, p[1][1], p[1][0]]])); M.cuad([-0.06, p[3][1], 0], [0.06, p[3][1], 0], [0.06, p[2][1], p[2][0]], [-0.06, p[2][1], p[2][0]]); M.cuad([-0.06, p[2][1], p[2][0]], [0.06, p[2][1], p[2][0]], [0.06, y0, p[1][0]], [-0.06, y0, p[1][0]]) })
  const bombo = (x, z, g) => M.en(x, 0, z, g, () => { M.mat('liso', '#fff3d6').caja(-0.36, y0 - 0.05, v * 0.42, 0.36, y0 - 0.005, v * 0.42 + 0.22, 'a') }) // tubos de luz bajo la losa (los rectángulos de la 54 y la 180)
  for (let i = -3; i <= 3; i++) { const a = i * Q / 3.5; nervio(Math.sin(a) * R, Math.cos(a) * R - R, a); if (i < 3) { const b = a + Q / 7; bombo(Math.sin(b) * R, Math.cos(b) * R - R, b) } }
  for (const x of [-4.2, -2.8, -1.4]) { nervio(...pI(x), -Q); bombo(...pI(x + 0.7), -Q) } nervio(...pD(1.2), Q)
}

function letrero (M) { // neón de trazo y mástil con aspas detrás (54)
  const y = MZ + 0.33; const zb = R + 1.2; const k = 0.46; const W = 7.95 * k
  if (M.lod) { M.mat('liso', ROJO).cuad([-1.8, y, 1.25], [1.8, y, 1.25], [1.8, y + 0.7, 1.25], [-1.8, y + 0.7, 1.25]); M.cuad([1.8, y, 1.23], [-1.8, y, 1.23], [-1.8, y + 0.7, 1.23], [1.8, y + 0.7, 1.23]); return }
  const c = curva(TRAZO, 4).map(([x, h]) => { const s = x * k - W / 2 + h * 0.07; const a = s / zb; return [Math.sin(a) * zb, y + h * k, Math.cos(a) * zb - R] })
  neon(M, c, 0.034, '#d8392f', 5); neon(M, c.filter((_, i) => i % 2 === 0).map(p => [p[0], p[1], p[2] + 0.035]), 0.014, '#ffb3a0', 3)
  const pi = curva([[1.95, 1.42], [2.03, 1.5], [2.0, 1.56]], 2).map(([x, h]) => { const a = (x * k - W / 2 + h * 0.07) / zb; return [Math.sin(a) * zb, y + h * k, Math.cos(a) * zb - R] }); neon(M, pi, 0.04, '#d8392f', 5)
  M.mat('metal', '#4b5254'); for (let i = -5; i <= 5; i++) { const a = i * 0.34 / zb; const x = Math.sin(a) * (zb - 0.06); const z = Math.cos(a) * (zb - 0.06) - R; M.caja(x - 0.012, MZ + 0.2, z - 0.012, x + 0.012, y + (i % 2 ? 0.45 : 0.2), z + 0.012, 'b') } M.tubo(Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * 0.45 / zb; return [Math.sin(a) * (zb - 0.06), y + 0.02, Math.cos(a) * (zb - 0.06) - R] }), 0.018, 4)
  // mástil
  const zm = 0.34; M.mat('metal', '#4d6a6c').caja(-0.05, MZ + 0.2, zm - 0.05, 0.05, MZ + 3.35, zm + 0.05); M.caja(-0.13, MZ + 2.95, zm - 0.03, 0.13, MZ + 3.05, zm + 0.03)
  for (const [h, w, d] of [[1.05, 0.5, -0.42], [2.0, 0.36, 0.34], [2.55, 0.28, 0.28]]) for (const s of [-1, 1]) neon(M, [[s * 0.04, MZ + h, zm + 0.05], [s * w * 0.55, MZ + h + d * 0.35, zm + 0.05], [s * w, MZ + h + d, zm + 0.05]], 0.026, '#4e9a94', 4)
  neon(M, [[0, MZ + 1.0, zm + 0.075], [0, MZ + 3.3, zm + 0.075]], 0.02, '#7fc2b8', 4)
}

function larga (M, P) { // fachada larga (180)
  M.en(...[pD(0)[0], 0, pD(0)[1]], Q, () => {
    const h1 = { x: 2.0, y: 0.12, w: 1.25, h: 2.75 }; const h2 = { x: 4.1, y: 0.12, w: 1.9, h: 2.75 }; const h3 = { x: 20.7, y: 0.12, w: 2.4, h: 2.75 }
    const S = Array.from({ length: 7 }, (_, i) => ({ x: 11.6 + i * 1.2, y: 7.15, w: 0.68, h: 2.55 })); const F = Array.from({ length: 13 }, (_, i) => ({ x: 7.0 + i * 0.99, y: 1.42, w: 0.86, h: 1.06 }))
    const z = { cal: CAL, zoc: ZOC, alto: ZO, prof: 0.28 }
    pared(M, 0, -1, 6.6, 5.2, [h1, h2], { ...z, ys: [3.3, 3.52, 3.8] }); pared(M, 6.6, -1, 20.2, 5.2, F, { ...z, prof: 0.07, paso: 4, ys: [1.24, 2.54, 2.74] }); pared(M, 20.2, -1, LD, 5.2, [h3], { ...z, ys: [3.35, 3.54, 3.8] }); pared(M, 0, 5.2, ESC, AL, S, { ...z, zoc: null, prof: 0.35, ys: [6.6, 6.98, 9.62, 10.2, 10.6, AL - 0.55] }); pared(M, ESC, 5.2, LD, AL2, [], { ...z, zoc: null })
    // portales
    const bajo = M.lod
    if (!bajo) {
      M.mat(...GRIS); const y1 = 3.35; M.caja(1.6, -1, 0, h1.x, y1, 0.06, 't'); M.caja(h1.x + h1.w, -1, 0, h2.x, y1, 0.06, 't'); M.caja(h2.x + h2.w, -1, 0, 6.4, y1, 0.06, 't'); for (const h of [h1, h2]) M.caja(h.x, 2.87, 0, h.x + h.w, y1, 0.06, 't'); M.mat('revoco', GRIS2).caja(1.54, y1, 0, 6.46, y1 + 0.13, 0.17, 't'); M.mat('hormigon').caja(h1.x, -0.05, -0.3, h1.x + h1.w, 0.12, 0.12, 't'); M.caja(h2.x, -0.05, -0.3, h2.x + h2.w, 0.12, 0.12, 't')
    } else M.mat(...GRIS).cuad([1.6, 0, 0.02], [6.4, 0, 0.02], [6.4, 3.4, 0.02], [1.6, 3.4, 0.02])
    P.puerta(M, h1, { color: PUERTA, hojas: 1, paneles: 4, prof: 0.28, montante: 0.8, escalon: false }); P.puerta(M, h2, { color: PUERTA, paneles: 5, prof: 0.28, escalon: false }); portal(M, P, 21.9, 2.4, 2.75, { ciega: 1 })
    // ventana corrida de siete ranuras, con lamas y guardapolvo
    for (const s of S) { M.mat('persiana', '#6d6a5e').cuad([s.x, s.y, bajo ? 0.03 : -0.3], [s.x + s.w, s.y, bajo ? 0.03 : -0.3], [s.x + s.w, s.y + s.h, bajo ? 0.03 : -0.3], [s.x, s.y + s.h, bajo ? 0.03 : -0.3]) }
    M.mat('cal', '#eee5d6').caja(11.0, 10.0, 0, 20.1, 10.16, 0.5, 't'); if (!bajo) { M.caja(11.2, 9.88, 0, 19.9, 10.0, 0.2, 'ta'); M.caja(11.4, 7.02, 0, 19.7, 7.15, 0.1, 't') }
    // friso de carteleras de la larga: marco corrido y carteles en unas cuantas
    M.mat(...(bajo ? ['liso', '#c4b59a'] : ['revoco', GRIS2])); if (bajo) M.cuad([7, 1.4, 0.03], [19.9, 1.4, 0.03], [19.9, 2.5, 0.03], [7, 2.5, 0.03]); else {
      M.caja(6.7, 2.56, 0, 20.1, 2.7, 0.1, 't'); M.caja(6.7, 1.27, 0, 20.1, 1.36, 0.08, 't')
      F.forEach((f, i) => { M.mat('cal', '#e6dcc8').cuad([f.x, f.y, -0.07], [f.x + f.w, f.y, -0.07], [f.x + f.w, f.y + f.h, -0.07], [f.x, f.y + f.h, -0.07]); const k = [0, -1, 2, 4, -1, 5, -1, 3, 1, -1, -1, 0, -1][i]; if (k >= 0) cartel(M, ORDEN[k], f.x + f.w / 2, f.y + f.h / 2, 0.7, 0.98, -0.045) })
      M.rotulo('PRÓXIMAMENTE', 13.4, 3.06, 2.8, 0.36, 0.03, { fondo: '#f3ead9', tinta: '#4d6266', letra: 'deco' })
      M.mat('metal', '#3a3f40').cilindro(5.2, 4.2, 0.12, 0.13, 4.44, 0.13, 8, { suelo: true }) // timbre de la función (la bola oscura de la 180)
    }
    P.cornisa(M, [[0, 0], [ESC, 0]], AL - 0.5, { sale: 0.16, alto: 0.2, color: CAL[1] }); P.cornisa(M, [[ESC, 0], [LD, 0]], AL2 - 0.4, { sale: 0.14, alto: 0.18, color: CAL[1] })
  })
}
function corta (M, P) { // fachada corta (54): portal, dos tableros altos y la escalera del gallinero marcada en relieve
  M.en(pI(0)[0], 0, pI(0)[1], -Q, () => {
    const bajo = M.lod; const z = { cal: CAL, zoc: ZOC, alto: ZO, prof: 0.28 }; const hp = { x: -6.9, y: 0.12, w: 2.3, h: 2.6, prof: 0.28 }; const T = [{ x: -3.25, y: 3.15, w: 1.5, h: 2.97 }, { x: -1.6, y: 3.15, w: 1.4, h: 2.97 }]; const v = { x: -11.4, y: 4.2, w: 0.9, h: 0.9 }
    pared(M, -LI, -1, 0, MZ, [hp, ...T, v], { ...z, prof: 0.09, ys: [3.35, 3.6] }); pared(M, -LI, MZ, 0, AL, [], { ...z, zoc: null, ys: [MZ + 0.25, MZ + 0.7, 9.6, 10.2, AL - 0.55] }); portal(M, P, hp.x + hp.w / 2, hp.w, hp.h, { ciega: 1, ancho: 0.5 })
    if (bajo) { M.mat('liso', '#b9774a').cuad([-3.2, 3.2, 0.03], [-1.8, 3.2, 0.03], [-1.8, 6, 0.03], [-3.2, 6, 0.03]); return }
    M.mat('cal', '#efe3d0'); for (const h of T) M.cuad([h.x, h.y, -0.09], [h.x + h.w, h.y, -0.09], [h.x + h.w, h.y + h.h, -0.09], [h.x, h.y + h.h, -0.09]); M.mat('madera', '#4e3d2e').caja(-3.2, 3.55, -0.07, -1.8, 5.75, 0.0, 't'); cartel(M, 'puerto', -2.5, 4.65, 1.3, 2.1, 0.03); vitrina(M, -2.45, 2.08, 1.0, 1.4, 'arabe'); vitrina(M, -0.95, 2.08, 1.0, 1.4, 'risa')
    M.mat('persiana', '#6d6a5e').cuad([v.x, v.y, -0.08], [v.x + v.w, v.y, -0.08], [v.x + v.w, v.y + v.h, -0.08], [v.x, v.y + v.h, -0.08])
    M.mat('cal', '#efe2cd'); const n = 9; const x0 = -LI + 0.05; const y0 = 7.5; for (let i = 0; i < n; i++) M.caja(x0 + i * 0.5, y0 + i * 0.27, 0, x0 + (i + 1) * 0.5, y0 + i * 0.27 + 0.42, 0.02, 't'); M.caja(x0 + n * 0.5, y0 + (n - 1) * 0.27 + 0.02, 0, -3.1, y0 + (n - 1) * 0.27 + 0.42, 0.02, 't')
    P.cornisa(M, [[-LI, 0], [0, 0]], AL - 0.5, { sale: 0.16, alto: 0.2, color: CAL[1] })
  })
}

export function construye (M, { P }) {
  const bajo = M.lod; esquina(M, P); marquesina(M); letrero(M); larga(M, P); corta(M, P)
  P.cornisa(M, arco(R, bajo ? 3 : 10), AL - 0.5, { sale: 0.16, alto: 0.2, color: CAL[1] })
  // medianeras: la de la izquierda (30 m) y la del fondo (18 m), con la sala alta y el cuerpo bajo del final
  const z = { cal: ['cal', '#ece3d2'], zoc: ZOC, alto: ZO, paso: 6 }; const T = ESC + R
  const med = [FI[0] + (LD + R) * C / 2, FI[1] - (LD + R) * C / 2]
  M.en(med[0], 0, med[1], -3 * Q, () => { const L = (LD + R) / 2; const p = [{ x: -4, y: 0.1, w: 1.6, h: 2.4 }]; pared(M, -L, -1, L, AL2, p, z); pared(M, L - T, AL2, L, AL, [], { ...z, zoc: null }); P.puerta(M, p[0], { color: PUERTA, paneles: 3, escalon: false, prof: 0.2 }) })
  M.en((FD[0] + FO[0]) / 2, 0, (FD[1] + FO[1]) / 2, 3 * Q, () => { const p = [{ x: 2.2, y: 0.1, w: 2.2, h: 2.8 }, { x: -5, y: 6, w: 1, h: 1 }, { x: -2, y: 6, w: 1, h: 1 }]; pared(M, -9, -1, 9, AL2, p, z); P.puerta(M, p[0], { color: PUERTA, paneles: 4, escalon: false, prof: 0.2 }); for (const h of p.slice(1)) P.ventana(M, h, { color: '#8d9a92', reja: true }) })
  // cubiertas. A lo largo de la sala (eje local x, desde la esquina) y a lo ancho (hacia −z)
  M.en(0, 0, -R, Q, () => { // aquí la fachada larga es z=R y la corta es x=−R
    const W0 = R - 18; const X0 = -R; const X1 = ESC; const X2 = LD; const g = 0.25; const yc = AL - 0.95
    const cur = Array.from({ length: (bajo ? 3 : 10) + 1 }, (_, i) => { const a = -Math.PI / 2 + i / (bajo ? 3 : 10) * Math.PI / 2; return [Math.sin(a) * R, Math.cos(a) * R] }) // la esquina, en este giro, va de −90° a 0
    const sala = [[X0, W0], ...cur, [X1, R], [X1, W0]]
    P.pretil(M, sala, AL - 0.02, 0.02, { grueso: 0.3, color: '#efe6d8' }) // albardilla
    const cen = [(X0 + X1) / 2, R - 9]; const q = sala.map(p => [p[0] + Math.sign(cen[0] - p[0]) * 0.29, p[1] + Math.sign(cen[1] - p[1]) * 0.29]); M.mat('cal', '#ece3d4'); for (let i = 0; i < q.length; i++) { const a = q[i]; const b = q[(i + 1) % q.length]; M.cuad([a[0], AL2 - 0.4, a[1]], [b[0], AL2 - 0.4, b[1]], [b[0], AL, b[1]], [a[0], AL, a[1]]); M.cuad([b[0], AL2 - 0.4, b[1]], [a[0], AL2 - 0.4, a[1]], [a[0], AL, a[1]], [b[0], AL, b[1]]) }
    // tejado de fibrocemento a dos aguas, hundido tras el pretil, con canal de azotea alrededor
    M.mat('azotea', '#b8a08a').poligono(q, yc - 0.6); const zc = R - 9; const a = X0 + 5.2; const b = X1 - 1; M.mat('chapa', '#a9a79e')
    for (const [z0, s] of [[R - 1.2, 1], [W0 + 1.2, -1]]) { const p = [[a, yc - 0.55, z0], [b, yc - 0.55, z0], [b, yc + 1.05, zc], [a, yc + 1.05, zc]]; s > 0 ? M.cuad(...p) : M.cuad(p[1], p[0], p[3], p[2]) }
    M.mat('cal_vieja', '#e6dccb'); M.tri([b, yc - 0.55, R - 1.2], [b, yc - 0.55, W0 + 1.2], [b, yc + 1.05, zc]); M.tri([a, yc - 0.55, W0 + 1.2], [a, yc - 0.55, R - 1.2], [a, yc + 1.05, zc])
    // cuerpo de la pantalla, más bajo
    M.mat('azotea', '#b8a08a').cuad([X1, AL2 - 0.5, R - g], [X2 - g, AL2 - 0.5, R - g], [X2 - g, AL2 - 0.5, W0 + g], [X1, AL2 - 0.5, W0 + g]); M.mat(...CAL); M.cuad([X1, AL2 - 0.5, W0 + g], [X2, AL2 - 0.5, W0 + g], [X2, AL2, W0 + g], [X1, AL2, W0 + g]); M.cuad([X2, AL2 - 0.5, R - g], [X1, AL2 - 0.5, R - g], [X1, AL2, R - g], [X2, AL2, R - g]); M.cuad([X2 - g, AL2 - 0.5, W0], [X2 - g, AL2 - 0.5, R], [X2 - g, AL2, R], [X2 - g, AL2, W0])
    const t = (x0, z0, x1, z1) => M.cuad([x0, AL2, z1], [x1, AL2, z1], [x1, AL2, z0], [x0, AL2, z0]); t(X1, R - g, X2, R); t(X1, W0, X2, W0 + g); t(X2 - g, W0 + g, X2, R - g)
    M.mat('cal', '#ece3d4').cuad([X1, AL2 - 0.5, R], [X1, AL2 - 0.5, W0], [X1, AL, W0], [X1, AL, R]) // testero de la sala sobre el cuerpo bajo
    if (bajo) return; M.mat(...CAL).caja(X0 + 1.4, yc - 0.6, zc - 1.5, X0 + 4, yc + 1.5, zc + 1.5, 'b'); M.mat('madera', PUERTA).cuad([X0 + 4.02, yc - 0.6, zc + 0.4], [X0 + 4.02, yc - 0.6, zc - 0.4], [X0 + 4.02, yc + 1.2, zc - 0.4], [X0 + 4.02, yc + 1.2, zc + 0.4]) // caseta de la cabina
  })
}
