// GRAN CINEMA. Caja alta casi ciega con la esquina redonda. El origen es el centro de esa esquina, que mira a +z;
// de ahí salen dos fachadas: a la derecha la larga (30 m, foto 180) y a la izquierda la corta (18 m, foto 54). Todo se dibuja con la esquina
// a escuadra y al final `sesga` la abre a los 104° que tiene la manzana, sin cambiar el largo de las fachadas.
import { Malla } from '../malla.mjs'
import { pared } from './mercado.mjs'
import { pon } from '../bob.mjs'

export const id = 'cine'
const R = 5.2; const Q = Math.PI / 4; const C = Math.SQRT1_2 // radio de la esquina
const LD = 30 - R; const LI = 18 - R // tramos rectos de cada fachada
const AL = 12.9; const AL2 = 11.2 // remate de la sala y del cuerpo de atrás (54: el muro largo baja un escalón al final)
const ESC = 21 // hasta aquí llega el cuerpo alto por la fachada larga (desde el fin de la curva)
const MZ = 5.7; const MT = 6.12 // marquesina: por abajo en el muro y cara de arriba (54 y 180)
const ZO = 1.25
const pD = (x, z = 0) => [R * C + x * C + z * C, -R + R * C - x * C + z * C] // punto de la fachada larga -> planta
const pI = (x, z = 0) => [-R * C + x * C - z * C, -R + R * C + x * C + z * C] // x negativo: se aleja de la esquina
const arco = (r, n, a0 = -Q, a1 = Q) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.sin(a) * r, Math.cos(a) * r - R] })
const ABRE = 103.8 * Math.PI / 180; const KA = Math.cos(ABRE); const KB = Math.sin(ABRE); const ZV = R * (Math.SQRT2 - 1) // ángulo real; ZV: donde se cortarían las dos fachadas
const sesga = (x, z) => { const b = -(x + z - ZV) * C; return [x + b * (KA - KB + 1) * C, z - b * (KA + KB - 1) * C] } // b: metros desde la fachada larga hacia dentro
const FI = pI(-LI); const FD = pD(LD); const FO = [FI[0] + (LD + R) * C, FI[1] - (LD + R) * C] // esquinas de atrás
export const huella = [FI, ...arco(R, 4), FD, FO].map(p => sesga(...p))
const sesgaV = q => { const [x, z] = sesga(q[0], q[2]); return [x, q[1], z, ...q.slice(3)] }
export const vistas = [
  { desde: [-8.4, 1.7, 18.6], a: [-0.6, 5.8, -1.5], fov: 35, hora: 17, foto: 54 },
  { desde: [27.4, 1.65, 8.7], a: [10.5, 2.7, -8.3], fov: 41, hora: 16, foto: 180 },
  { desde: [1, 1.7, 9.5], a: [-0.3, 3, 0], fov: 62, hora: 17 },
  { desde: [-3, 1.7, 17], a: [0, 4.6, 0], fov: 52, hora: 21.3 },
  { desde: [26, 24, 26], a: [2, 3, -14], fov: 46, hora: 11 },
  { desde: [-34, 18, -36], a: [2, 4, -14], fov: 46, hora: 15 },
  { desde: [-8.75, 0.6, 28.03], a: [-3.61, 3.2, 9.09], fov: 24.6, hora: 17, foto: 54 }, // cámara deducida de la foto
  { desde: [10.2, 1.68, 4.4], a: [5.6, 2.2, -1.2], fov: 62, hora: 10 }
].map(v => ({ ...v, desde: sesgaV(v.desde), a: sesgaV(v.a) }))
export const luces = [...[-0.6, -0.2, 0.2, 0.6].map(a => [Math.sin(a) * (R + 0.95), MZ + 0.02, Math.cos(a) * (R + 0.95) - R, 0.75]), [...pI(-3, 0.9)], [...pD(1.8, 0.8)]].map(l => l.length === 2 ? [l[0], MZ + 0.02, l[1], 0.6] : l).concat([[-2.1, MT + 0.6, 1.5, 0.6], [-1.2, MT + 0.6, 1.7, 0.5]]).map(sesgaV)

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

// puerta doble de cuarterones con recerco gris de nicho y cornisa (gen/bob/cine_portales.pipe). c: eje
function portal (M, P, c, { hueco = 2.4, a = 2.6 } = {}) {
  pon(M, 'cine_portales', { x: c, partes: /^solo/ }); const x = c - hueco / 2; if (M.lod) { M.mat('madera', PUERTA).cuad([x, 0.12, 0.18], [x + hueco, 0.12, 0.18], [x + hueco, 0.12 + a, 0.18], [x, 0.12 + a, 0.18]); return }
  hojas(M, x, 'b', 1.2); M.mat('hormigon').caja(x, -0.05, -0.3, x + hueco, 0.12, 0.2, 't')
}
function hojas (M, x, cual, w) { for (const i of [0, 1]) pon(M, 'cine_hoja', { x: x + i * w, y: 0.12, z: -0.2, partes: new RegExp('^' + cual) }); M.mat('madera', '#66786e').caja(x + w - 0.03, 0.12, -0.2, x + w + 0.03, 2.72, -0.165, 'tb'); M.mat('cromo', '#8d7440').esfera(x + w - 0.1, 1.15, -0.15, 0.03, 6) }
const neon = (M, pts, r, c, n = 5) => { M.mat('liso', c); M.tubo(pts, r, n) }
const curva = (p, n) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]; for (let k = 0; k < n; k++) { const t = k / n; o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))) } } o.push(p[p.length - 1]); return o }
// «cine» de un solo trazo, como el letrero de la foto 54. Unidades: alto de la x = 1
const TRAZO = [[1.6, 0.92], [1.0, 0.97], [0.35, 0.6], [0.08, 0.2], [0.4, 0], [1.1, 0.35], [1.75, 0.88], [1.92, 0.85], [1.93, 0.2], [2.15, 0.04], [2.55, 0.7], [2.75, 0.95], [2.72, 0.08], [3.05, 0.72], [3.4, 0.98], [3.6, 0.72], [3.58, 0.18], [3.8, 0.04], [4.3, 0.4], [4.85, 0.8], [4.8, 1.05], [4.45, 0.95], [4.25, 0.5], [4.4, 0.06], [4.85, 0.12], [5.3, 0.5], [5.85, 1.12]]

const MARCO = [[-0.75, 8.0, 1.0, 8.06], [-0.75, 8.84, 1.0, 8.9], [-0.55, 8.2, 0.8, 8.25], [-0.55, 8.62, 0.8, 8.7], [-0.75, 8.06, -0.69, 8.84], [0.94, 8.06, 1.0, 8.84], [-0.55, 8.25, -0.5, 8.62], [0.75, 8.25, 0.8, 8.62]]
function esquina (M, P) { // todo en plano: x es desarrollo de la curva, de −4,08 a 4,08
  const L = R * Q; const O = new Malla(M.lod); const bajo = M.lod
  const pt = { x: -1.55, y: 0.12, w: 3.1, h: 2.95 }; const tq = { x: -3.3, y: 1.22, w: 1.05, h: 1.35 }
  const px = 0.68; pared(O, -L, -1, L, 3.72, [pt, tq], { cal: GRIS, zoc: ['revoco', '#7d8d8f'], alto: ZO, prof: 0.42, pasoX: px, paso: 2 })
  // paño de tableros entre el portal y la marquesina, cuerpo alto liso
  const pn = [[-4.0, 1.42], [-2.5, 1.42], [-1.0, 2.0], [1.08, 1.42], [2.58, 1.42]]; const H = pn.map(([x, w]) => ({ x, y: 3.98, w, h: 1.54 })); pared(O, -L, 3.72, L, MZ, H, { cal: CAL, zoc: null, prof: 0.09, pasoX: px, paso: 3 }); pared(O, -L, MZ, L, AL, [], { cal: CAL, zoc: null, pasoX: px, paso: 3, ys: [MT + 1, AL - 0.6] })
  if (bajo) { O.mat('liso', '#3a3f40').cuad([pt.x, 0, 0.03], [0, 0, 0.03], [0, 3.05, 0.03], [pt.x, 3.05, 0.03]); O.cuad([0, 0, 0.03], [-pt.x, 0, 0.03], [-pt.x, 3.05, 0.03], [0, 3.05, 0.03]); O.mat('liso', '#b9774a'); for (const h of [H[1], H[3]]) O.cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]) } else {
    O.mat('cal', '#efe3d0'); for (const h of H) { const n = Math.ceil(h.w / px); for (let i = 0; i < n; i++) { const a = h.x + h.w * i / n; const b = h.x + h.w * (i + 1) / n; O.cuad([a, h.y, -0.09], [b, h.y, -0.09], [b, h.y + h.h, -0.09], [a, h.y + h.h, -0.09]) } }
    // imposta del portal
    O.mat('revoco', GRIS2).moldura([[0.002, 3.6], [0.05, 3.63], [0.05, 3.67], [0.13, 3.71], [0.15, 3.74], [0.15, 3.8], [0, 3.83]], Array.from({ length: 17 }, (_, i) => [-L + 2 * L * i / 16, 0]))
    O.mat('metal', '#5d6361').caja(-0.42, 3.5, 0, 0.22, 3.6, 0.26, 't'); O.mat('metal', '#474d4b').caja(-0.36, 3.42, 0.03, 0.16, 3.5, 0.22, 'ta') // pantalla de luz sobre la puerta (54)
    for (const [a, b, c, d] of MARCO) { const n = c - a > 0.5 ? 4 : 1; for (let i = 0; i < n; i++) { const w = (c - a) / n; O.mat(...CAL).caja(a + w * i, b, 0, a + w * (i + 1), d, 0.014, n > 1 ? 'tid' : 't') } } // recuadro junto al mástil (54): 1,4 cm, para que no manche la sombra del muro
    // puertas: cuatro hojas de cristal y reja, con montante de barrotes
    O.mat('vidrio').cuad([pt.x, 0.12, -0.4], [0, 0.12, -0.4], [0, 3.07, -0.4], [pt.x, 3.07, -0.4]); O.cuad([0, 0.12, -0.4], [-pt.x, 0.12, -0.4], [-pt.x, 3.07, -0.4], [0, 3.07, -0.4])
    O.mat('metal', '#8b9896'); const w = pt.w / 4; for (let i = 0; i <= 4; i++) { const x = pt.x + w * i; O.caja(x - 0.045, 0.12, -0.38, x + 0.045, 3.07, -0.3, 't') } for (let i = 0; i < 4; i++) { const x = pt.x + w * i; O.caja(x, 2.32, -0.38, x + w, 2.42, -0.3, 't'); O.mat('metal', '#a9b1ab').caja(x + 0.045, 0.12, -0.38, x + w - 0.045, 0.82, -0.33, 't'); O.mat('metal', '#8b9896'); O.caja(x + 0.045, 0.82, -0.38, x + w - 0.045, 0.88, -0.31, 't'); for (let k = 1; k < 6; k++) O.caja(x + w * k / 6 - 0.009, 0.88, -0.35, x + w * k / 6 + 0.009, 3.05, -0.335, 'tab'); O.mat('cromo', '#b59a55').caja(x + (i % 2 ? 0.1 : w - 0.14), 1.05, -0.33, x + (i % 2 ? 0.14 : w - 0.1), 1.45, -0.27, 't'); O.mat('metal', '#8b9896') }
    O.mat('hormigon', '#b9b4a8').caja(pt.x, -0.1, -0.42, 0, 0.12, 0.3, 't'); O.caja(0, -0.1, -0.42, -pt.x, 0.12, 0.3, 't')
    // taquilla
    O.en(tq.x, tq.y, 0, 0, () => { const { w, h } = tq; const z = -0.2; O.mat('liso', '#2b2a26').cuad([0, 0, z], [w, 0, z], [w, h, z], [0, h, z]); O.mat('madera', '#8a6238'); for (const [a, b, c, d] of [[0, 0, 0.07, h], [w - 0.07, 0, w, h], [0.07, h - 0.07, w - 0.07, h], [0.07, 0.62, w - 0.07, 0.67], [w / 2 - 0.025, 0.67, w / 2 + 0.025, h - 0.07]]) O.caja(a, b, z, c, d, z + 0.07, 't'); O.mat('metal', '#a08a4a'); for (let i = 1; i < 10; i++) { const x = 0.07 + (w - 0.14) * i / 10; if (Math.abs(x - w / 2) < 0.16) continue; O.caja(x - 0.006, 0.05, z + 0.03, x + 0.006, 0.62, z + 0.04, 'tab') } O.mat('sillar', '#ddd5c4').caja(-0.08, -0.07, -0.2, w + 0.08, 0, 0.2, 't') })
    O.rotulo('TAQUILLA', tq.x + tq.w / 2, 2.83, 1.15, 0.3, 0.05, { fondo: '#f0e6cf', tinta: ROJO, marco: ROJO, letra: 'deco' }); O.rotulo('BUTACA      2 DH\nGALLINERO  1 DH', -3.75, 1.95, 0.55, 0.42, 0.03, { fondo: '#f4efdf', tinta: '#26333a', letra: 'maquina' })
    vitrina(O, 2.35, 2.08, 0.95, 1.38, 'luna'); vitrina(O, 3.45, 2.08, 0.75, 1.1, 'puerto'); O.rotulo('HOY', 2.35, 3.0, 0.5, 0.24, 0.03, { fondo: ROJO, tinta: '#fff4dc', letra: 'palo' })
    // grandes tableros pintados bajo la marquesina
    const g = (k, x, w, y, h) => { O.mat('madera', '#4e3d2e').caja(x - w / 2 - 0.05, y - h / 2 - 0.05, -0.06, x + w / 2 + 0.05, y + h / 2 + 0.05, 0.02, 't'); cartel(O, k, x, y, w, h, 0.045) }; g('tesoro', -1.79, 0.98, 4.75, 1.42); g('desierto', 1.79, 0.98, 4.75, 1.42)
    O.rotulo('GRAN CINEMA', 0, 5.24, 1.7, 0.4, 0.025, { fondo: '#efe3d0', tinta: ROJO, letra: 'deco' }); O.rotulo('السينما الكبرى', 0, 4.74, 1.5, 0.42, 0.02, { fondo: '#efe3d0', tinta: '#3f5a62', letra: 'arabe' }); O.rotulo('HOY · 7 TARDE Y 10 NOCHE', 0, 4.26, 1.6, 0.22, 0.02, { fondo: '#efe3d0', tinta: '#3a3a38', letra: 'fina' })
  }
  dobla(O, R); M.une(O)
}

function marquesina (M) { // losa afilada de Bob; por debajo, las rejillas de luz oscuras de la 54 y la 180
  pon(M, 'cine_marquesina', { lado: 2 }); if (M.lod) return
  const L = R * Q; const sitio = (s, f) => { const a = Math.max(-Q, Math.min(Q, s / R)); const t = s > L ? s - L : s < -L ? s + L : 0; const x = Math.sin(a) * R + t * Math.cos(a); const z = Math.cos(a) * R - R - t * Math.sin(a); M.en(x, 0, z, a, f) }
  for (let i = -6; i <= 4; i++) sitio(i * 1.2 + 0.3, () => { M.mat('metal', '#3d3f3b').caja(-0.33, MT - 0.262, 0.98, 0.33, MT - 0.2, 1.16, 'a') })
  for (let i = 0; i < 26; i++) { const a = -Q + 2 * Q * i / 26; const b = -Q + 2 * Q * (i + 1) / 26; const V = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r - R]; M.mat('revoco', '#b9aea0').cuad(V(a, R + 1.557, MT - 0.045), V(b, R + 1.557, MT - 0.045), V(b, R + 1.557, MT - 0.012), V(a, R + 1.557, MT - 0.012)) } // chorreo del canto
}

function letrero (M) { // neón de trazo y mástil con dos pares de aspas caídas, a la izquierda del eje (54)
  const zb = R + 1.36; const k = 0.345; const W = 5.85 * k; const c0 = -0.335; const y = MT + 0.1
  const pto = ([x, h], d = 0) => { const a = c0 + (x * k - W / 2) / zb; return [Math.sin(a) * (zb + d), y + h * k, Math.cos(a) * (zb + d) - R] }
  if (M.lod) { const q = [pto([0, 0]), pto([5.85, 0]), pto([5.85, 1]), pto([0, 1])]; M.mat('liso', '#8f3a30').cuad(...q); M.cuad(q[1], q[0], q[3], q[2]); return }
  const c = curva(TRAZO, 4); neon(M, c.map(q => pto(q)), 0.034, '#b5392e', 5); neon(M, c.filter((_, i) => i % 2 === 0).map(q => pto(q, 0.035)), 0.013, '#ffb3a0', 3); { const q = pto([2.12, 1.4]); M.mat('liso', '#b5392e').esfera(...q, 0.055, 6) }
  M.mat('metal', '#4b5254'); for (let i = 0; i <= 6; i++) { const q = pto([0.1 + i * 0.93, 0], -0.05); M.caja(q[0] - 0.012, MT - 0.02, q[2] - 0.012, q[0] + 0.012, y + (i % 2 ? 0.28 : 0.08), q[2] + 0.012, 'b') } M.tubo(Array.from({ length: 7 }, (_, i) => pto([5.7 * i / 6, 0.02], -0.05)), 0.016, 4)
  // mástil, sujeto al muro
  M.en(Math.sin(-0.223) * R, 0, Math.cos(-0.223) * R - R, -0.223, () => {
    const b = MT + 0.92; const t = MT + 2.6; M.mat('metal', '#5b7371').caja(-0.065, b, 0.1, 0.065, t - 0.12, 0.2); M.mat('metal', '#2f3836').cilindro(0, t - 0.36, 0.15, 0.085, t, 0.07, 8, { suelo: true }); for (const h of [b + 0.25, t - 0.5]) { M.mat('metal', '#46524f').caja(-0.03, h, 0, 0.03, h + 0.05, 0.1, 'tf'); M.caja(-0.085, h - 0.03, 0.09, 0.085, h + 0.08, 0.21) }
    for (const [h, w, d] of [[t - 0.56, 0.27, 0.26], [b + 0.4, 0.36, 0.32]]) for (const s of [-1, 1]) { M.mat('metal', '#4d6664').tubo([[s * 0.05, h, 0.16], [s * w * 0.7, h - d * 0.45, 0.17], [s * w, h - d * 0.72, 0.17], [s * w, h - d, 0.17]], 0.024, 5) }
  })
  for (let i = 0; i < 2; i++) { const a = 0.235 + i * 0.122; M.en(Math.sin(a) * (R + 1.3), MT, Math.cos(a) * (R + 1.3) - R, a, () => { M.mat('metal', '#6a5147').caja(-0.4, 0.04, -0.03, 0.4, 0.36, 0.03, ''); M.mat('metal', '#4b5254').caja(-0.3, -0.02, -0.02, -0.26, 0.04, 0.02, 'ab'); M.caja(0.26, -0.02, -0.02, 0.3, 0.04, 0.02, 'ab') }) } // tablero de chapa sobre el canto (54)
}

function ranura (M, s) { const bajo = M.lod; const z = bajo ? 0.03 : -0.15; const m = s.y + s.h - 0.62; M.mat('persiana', '#8a8679').cuad([s.x, s.y, z], [s.x + s.w, s.y, z], [s.x + s.w, m, z], [s.x, m, z]); M.mat('liso', '#1d1c1a').cuad([s.x, m, z], [s.x + s.w, m, z], [s.x + s.w, s.y + s.h, z], [s.x, s.y + s.h, z]); if (!bajo) M.mat('madera', '#6f6c62').caja(s.x, m - 0.03, z, s.x + s.w, m + 0.03, z + 0.05, 'tid') }
function larga (M, P) { // fachada larga (180)
  M.en(...[pD(0)[0], 0, pD(0)[1]], Q, () => {
    const h1 = { x: 2.5, y: 0.12, w: 0.76, h: 2.68 }; const h2 = { x: 4.31, y: 0.12, w: 1.7, h: 2.75 }; const h3 = { x: 20.7, y: 0.12, w: 2.4, h: 2.6 }
    const S = Array.from({ length: 7 }, (_, i) => ({ x: 11.6 + i * 1.2, y: 7.15, w: 0.68, h: 2.55 })); const F = Array.from({ length: 14 }, (_, i) => ({ x: 6.72 + i * 0.96, y: 1.42, w: 0.88, h: 1.06 }))
    const z = { cal: CAL, zoc: ZOC, alto: ZO, prof: 0.28 }
    pared(M, 0, -1, 6.6, 5.2, [h1, h2], { ...z, ys: [3.3, 3.52, 3.8] }); pared(M, 6.6, -1, 20.2, 2.98, F, { ...z, alto: 9, prof: 0.07, paso: 4, ys: [1.24, 2.6] }); pared(M, 6.6, 2.98, 20.2, 5.2, [], { ...z, zoc: null, ys: [3.3] }); pared(M, 20.2, -1, LD, 5.2, [h3], { ...z, ys: [3.35, 3.54, 3.8] }); pared(M, 0, 5.2, ESC, AL, S, { ...z, zoc: null, prof: 0.17, pasoX: 1.1, ys: [6.2, 6.6, 6.98, 9.62, 10.2, 10.6, AL - 0.55] }); pared(M, ESC, 5.2, LD, AL2, [], { ...z, zoc: null })
    if (!M.lod) M.mat(...CAL).cuad([0, 5.1, -0.012], [LD, 5.1, -0.012], [LD, 5.3, -0.012], [0, 5.3, -0.012]) // tapa las rendijas entre paños partidos de distinta manera
    // portales
    const bajo = M.lod
    pon(M, 'cine_portales', { x: 1.6, partes: /^grupo/ }); portal(M, P, 21.9)
    if (bajo) { M.mat('madera', PUERTA); for (const h of [h1, h2]) M.cuad([h.x, h.y, 0.18], [h.x + h.w, h.y, 0.18], [h.x + h.w, h.y + h.h, 0.18], [h.x, h.y + h.h, 0.18]) } else {
      hojas(M, h2.x, 'a', 0.85); M.mat('hormigon').caja(h1.x, -0.05, -0.3, h1.x + h1.w, 0.12, 0.2, 't'); M.caja(h2.x, -0.05, -0.3, h2.x + h2.w, 0.12, 0.2, 't')
      M.en(h1.x, h1.y, 0, 0, () => { const { w, h } = h1; const z = -0.2; M.mat('vidrio').cuad([0, 1.2, z], [w, 1.2, z], [w, h, z], [0, h, z]); M.mat('madera', PUERTA); for (const [a, b, c, d] of [[0, 0, 0.07, h], [w - 0.07, 0, w, h], [w / 2 - 0.025, 1.2, w / 2 + 0.025, h - 0.07], [0.07, h - 0.07, w - 0.07, h], [0.07, 1.95, w - 0.07, 2.0], [0.07, 0, w - 0.07, 1.22]]) M.caja(a, b, z, c, d, z + 0.05, 'tb'); for (const y of [0.14, 0.66]) M.caja(0.13, y, z + 0.05, w - 0.13, y + 0.44, z + 0.075, 't') }) // media puerta con cristales
    }
    // ventana corrida de siete ranuras, con lamas y guardapolvo
    for (const s of S) ranura(M, s) // la persiana no llega arriba (180)
    M.mat('cal', '#eee5d6').caja(11.0, 10.0, 0, 20.1, 10.16, 0.5, 't'); if (!bajo) { M.caja(11.2, 9.88, 0, 19.9, 10.0, 0.2, 'ta'); M.caja(11.4, 7.02, 0, 19.7, 7.15, 0.1, 't') }
    // friso de vitrinas cerradas: banda gris hasta 3 m y catorce parejas de puertecillas blancas (180)
    if (bajo) { M.mat('revoco', '#8b9594').cuad([6.6, ZO, 0.03], [20.1, ZO, 0.03], [20.1, 3, 0.03], [6.6, 3, 0.03]); M.mat('cal', '#e9e4d8').cuad([6.9, 1.44, 0.05], [19.9, 1.44, 0.05], [19.9, 2.48, 0.05], [6.9, 2.48, 0.05]) } else {
      M.mat('revoco', GRIS2).moldura([[0, 2.92], [0.06, 2.95], [0.09, 2.97], [0.09, 3.03], [0, 3.05]], [[6.42, 0], [20.18, 0]]); M.caja(6.42, 1.24, 0, 20.18, 1.34, 0.08, 'tid')
      F.forEach((f, i) => { const k = { 1: 0, 4: 2, 8: 5, 11: 3 }[i]; if (k !== undefined) { M.mat('cal', '#e6dcc8').cuad([f.x, f.y, -0.07], [f.x + f.w, f.y, -0.07], [f.x + f.w, f.y + f.h, -0.07], [f.x, f.y + f.h, -0.07]); cartel(M, ORDEN[k], f.x + f.w / 2, f.y + f.h / 2, 0.7, 0.98, -0.045); return }
        for (const s of [0, 1]) { const a = f.x + 0.012 + s * f.w / 2; const b = a + f.w / 2 - 0.024; M.mat('madera', '#e4ddcf').caja(a, f.y + 0.012, -0.07, b, f.y + f.h - 0.012, -0.03, 'tb') } M.mat('metal', '#3a3f40').caja(f.x + f.w / 2 - 0.03, f.y + 0.5, -0.03, f.x + f.w / 2 + 0.03, f.y + 0.57, -0.01, 't') })
      M.mat('metal', '#33393a').esfera(5.23, 4.07, 0.2, 0.16, 10); M.cilindro(5.23, 4.2, 0.2, 0.05, 4.27, 0.04, 6); M.caja(5.21, 4.22, 0, 5.25, 4.26, 0.2, 't') // globo oscuro de la 180
      M.mat('cal', '#ddd6c8').caja(0.93, 4.1, 0, 1.13, 4.27, 0.07, 't'); M.caja(0.8, 4.18, 0, 0.93, 4.2, 0.02, 't'); M.caja(0.8, 4.2, 0, 0.82, MZ + 0.05, 0.02, 't') // caja de empalme y su cable (180)
    }
    P.cornisa(M, [[0, 0], [ESC, 0]], AL - 0.5, { sale: 0.16, alto: 0.2, color: CAL[1] }); P.cornisa(M, [[ESC, 0], [LD, 0]], AL2 - 0.4, { sale: 0.14, alto: 0.18, color: CAL[1] })
  })
}
function corta (M, P) { // fachada corta (54): portal, dos tableros altos y la escalera del gallinero marcada en relieve
  M.en(pI(0)[0], 0, pI(0)[1], -Q, () => {
    const bajo = M.lod; const z = { cal: CAL, zoc: ZOC, alto: ZO, prof: 0.28 }; const hp = { x: -6.95, y: 0.12, w: 2.4, h: 2.6, prof: 0.28 }; const T = [{ x: -3.35, y: 3.06, w: 1.55, h: 2.46 }, { x: -1.65, y: 3.06, w: 1.45, h: 2.46 }]; const v = { x: -11.4, y: 4.2, w: 0.9, h: 0.9 }
    pared(M, -LI, -1, 0, MZ, [hp, ...T, v], { ...z, prof: 0.09, ys: [3.35, 3.6] }); pared(M, -LI, MZ, 0, AL, [], { ...z, zoc: null, ys: [MT, MT + 0.4, 9.6, 10.2, AL - 0.55] }); portal(M, P, hp.x + hp.w / 2)
    if (bajo) { M.mat('liso', '#b9774a').cuad([-3.2, 3.4, 0.03], [-2, 3.4, 0.03], [-2, 5.3, 0.03], [-3.2, 5.3, 0.03]); return }
    M.mat('cal', '#efe3d0'); for (const h of T) M.cuad([h.x, h.y, -0.09], [h.x + h.w, h.y, -0.09], [h.x + h.w, h.y + h.h, -0.09], [h.x, h.y + h.h, -0.09]); M.mat('madera', '#4e3d2e').caja(-3.18, 3.4, -0.07, -1.98, 5.2, 0.0, 't'); cartel(M, 'puerto', -2.58, 4.3, 1.1, 1.7, 0.03); vitrina(M, -2.45, 2.08, 1.0, 1.4, 'arabe'); vitrina(M, -0.95, 2.08, 1.0, 1.4, 'risa')
    M.mat('persiana', '#6d6a5e').cuad([v.x, v.y, -0.08], [v.x + v.w, v.y, -0.08], [v.x + v.w, v.y + v.h, -0.08], [v.x, v.y + v.h, -0.08])
    M.mat('cal', '#e9dcc4'); const n = 10; const x0 = -10.9; const y0 = 7.55; const w = 0.34; const d = 0.19; for (const [q, e, k] of [[0, 0.3, 0.05], [-0.5, 0.1, 0.03]]) { for (let i = 0; i < n; i++) M.caja(x0 + i * w, y0 + i * d + q, 0, x0 + (i + 1) * w, y0 + i * d + q + e + (i < n - 1 ? 0.02 : 0), k, 't'); M.caja(x0 + n * w, y0 + (n - 1) * d + q, 0, -1.0, y0 + (n - 1) * d + q + e, k, 'ti') } // la escalera del gallinero, en relieve doble
    M.mat('metal', '#cfc6b4').caja(-6.2, 3.78, 0, -5.5, 3.92, 0.22, 't'); M.mat('metal', '#474d4b').caja(-6.14, 3.72, 0.03, -5.56, 3.78, 0.18, 'ta')
    P.cornisa(M, [[-LI, 0], [0, 0]], AL - 0.5, { sale: 0.16, alto: 0.2, color: CAL[1] })
  })
}

export function construye (M0, { P }) {
  const M = new Malla(M0.lod); levanta(M, P)
  for (let i = 0; i < M.pos.length; i += 3) { [M.pos[i], M.pos[i + 2]] = sesga(M.pos[i], M.pos[i + 2]); const n1 = (M.nor[i] - M.nor[i + 2]) * C; const n2 = -(M.nor[i] + M.nor[i + 2]) * C; const m2 = (n2 - KA * n1) / KB; const l = Math.hypot(n1, m2, M.nor[i + 1]) || 1; M.nor[i] = (n1 - m2) * C / l; M.nor[i + 2] = -(n1 + m2) * C / l; M.nor[i + 1] /= l }
  M0.une(M)
}
function levanta (M, P) {
  const bajo = M.lod; esquina(M, P); marquesina(M); letrero(M); larga(M, P); corta(M, P)
  P.cornisa(M, arco(R, bajo ? 3 : 10), AL - 0.5, { sale: 0.16, alto: 0.2, color: CAL[1] })
  // medianeras: la de la izquierda (30 m) y la del fondo (18 m), con la sala alta y el cuerpo bajo del final
  const z = { cal: ['cal', '#ece3d2'], zoc: ZOC, alto: ZO, paso: 6 }; const T = ESC + R
  const med = [FI[0] + (LD + R) * C / 2, FI[1] - (LD + R) * C / 2]
  M.en(med[0], 0, med[1], -3 * Q, () => { const L = (LD + R) / 2; const p = [{ x: -4, y: 0.1, w: 1.6, h: 2.4 }]; const S = Array.from({ length: 7 }, (_, i) => ({ x: L - R - 12.28 - i * 1.2, y: 7.15, w: 0.68, h: 2.55 })); const v = { x: 1 - L, y: 7.6, w: 0.7, h: 0.8 }; pared(M, -L, -1, L, AL2, [...p, ...S, v], { ...z, prof: 0.17 }); pared(M, L - T, AL2, L, AL, [], { ...z, zoc: null }); P.puerta(M, p[0], { color: PUERTA, paneles: 3, escalon: false, prof: 0.2 })
    // las mismas siete ranuras de la calle, y un ventanuco al fondo: se ven desde el monte (22, 40 y 126)
    for (const s of S) ranura(M, s); { const q = bajo ? 0.03 : -0.15; M.mat('liso', '#1d1c1a').cuad([v.x, v.y, q], [v.x + v.w, v.y, q], [v.x + v.w, v.y + v.h, q], [v.x, v.y + v.h, q]) }
    M.mat('cal', '#eee5d6').caja(S[6].x - 0.6, 10.0, 0, S[0].x + 1.28, 10.16, 0.5, 't') })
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
