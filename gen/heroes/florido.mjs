// HOTEL FLORIDO, Plaza del Rif. Proa curva (radio 6 m) y cuerpo recto detrás, exento: se ve por los cuatro lados.
// La proa son seis tramos de 30° con los pilares en 0, ±30, ±60 y ±90 (contados en las fotos 145, 188 y 191). La puerta del café es el tramo de -15°.
// Alturas y torreón: salen de ajustar a la vez las cámaras de la 145 y la 188 (47 puntos, error medio 2 píxeles) con el radio de la proa como única medida dada.
// y=0 es la acera del edificio; todo se levanta ALZA sobre la calzada al final. Pilares, archivoltas, balcón y tejado del torreón: Bob (gen/bob/florido_*.pipe).
import { Malla, orejas } from '../malla.mjs'
import { pon } from '../bob.mjs'

export const id = 'florido'
export const ALZA = 0.14
const R = 6; const FONDO = 8.7; const ACERA = 10; const G = Math.PI / 180; const T = 30 * G; const L = R * T // L: ancho de un tramo, 3,14 m
export const huella = [[-8.5, -12.5], [8.5, -12.5], [8.5, 0], [7.36, 4.25], [4.25, 7.36], [0, 8.5], [-4.25, 7.36], [-7.36, 4.25], [-8.5, 0]]
export const vistas = [
  { desde: [-15.6, 5.55, 36.8], a: [7.3, 3.75, 3.1], fov: 37.8, hora: 11.5, foto: 145 },
  { desde: [12.2, 1.84, 38.1], a: [0.8, 6.85, -0.26], fov: 28.2, hora: 16.5, foto: 188 },
  { desde: [-5.2, 1.7, 13.2], a: [-1.2, 3.1, 4], fov: 58, hora: 11, foto: 191 },
  { desde: [16, 15, -22], a: [0, 5.5, -4], fov: 46, hora: 10 },
  { desde: [-9, 1.7, 17], a: [0, 4.2, 0], fov: 55, hora: 21 },
  { desde: [-18.24, 5.19, 46.03], a: [5.3, 4.4, 7.0], fov: 35.6, hora: 11.5, foto: 145 },
  { desde: [2.4, 1.65, 10.2], a: [-0.6, 3.2, 4], fov: 62, hora: 15.5 }
]
const FAR = 0.34 // fuerza de cada globo: se suman
export const luces = [...[-75, -45, -15, 15, 45, 75].map(g => [Math.sin(g * G) * 6.2, 3.75 + ALZA, Math.cos(g * G) * 6.2, FAR]), [-6.7, 4, -2.87, 0.4], [6.7, 4, -2.87, 0.4], [-0.9, 2.4, 4.6, 0.3]]

// --- colores (188 y 145) ---
const CAL = '#f8f5ee'; const CAL2 = '#f1ece1'; const ZOC = '#9aa4a4'; const OCRE = '#a5854c'; const FRISO = '#b0935a'; const OCRE2 = '#8f713d'; const VERDE = '#3f5548'; const HIERRO = '#22282a'; const REJA = '#8d998c'; const TEJA = ['#39442a', '#424d31', '#313c26', '#525a38']; const CANAL = '#1a251b'; const LONA = '#ddd2b6'
const PUERTA = -1 // índice (impar) del tramo de la puerta del café: -15°

// dibuja f() en plano (x = desarrollo, y, z = saliente) y lo curva sobre el cilindro de radio r, con x=0 en el ángulo a
function dobla (O, a, r, f) {
  const i0 = O.nv; f(O)
  for (let i = i0; i < O.nv; i++) {
    const p = i * 3; const t = a + O.pos[p] / r; const q = r + O.pos[p + 2]; const s = Math.sin(t); const c = Math.cos(t); O.pos[p] = s * q; O.pos[p + 2] = c * q
    const x = O.nor[p]; const z = O.nor[p + 2]; O.nor[p] = x * c + z * s; O.nor[p + 2] = z * c - x * s
  }
}
const parte = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n)
const cajas = (O, x0, y0, z0, x1, y1, z1, sin = '', n = 1) => { const X = parte(x0, x1, n); for (let i = 0; i < n; i++) O.caja(X[i], y0, z0, X[i + 1], y1, z1, sin + (i ? 'i' : '') + (i < n - 1 ? 'd' : '')) }
function barre (O, perf, x0, x1, n = 1) { // moldura recta a lo largo de x; perf: [[saliente,y]...] de abajo arriba y de dentro afuera
  const X = parte(x0, x1, n); for (let i = 0; i < n; i++) for (let j = 0; j < perf.length - 1; j++) { const [s0, y0] = perf[j]; const [s1, y1] = perf[j + 1]; O.cuad([X[i], y0, s0], [X[i + 1], y0, s0], [X[i + 1], y1, s1], [X[i], y1, s1]) }
}
function pared (O, x0, y0, x1, y1, H, { prof = 0.22, paso = 2, pasoX = paso, mx = 0.2, my = 0.2 } = {}) { // muro con huecos rectos, partido también donde acaban los recercos para que su sombra no se derrame por el paño
  if (O.lod) return O.cuad([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0])
  const corta = (a, b, l, paso) => { const v = [...new Set([a, b, ...l.filter(q => q > a + 0.02 && q < b - 0.02)].map(q => +q.toFixed(3)))].sort((p, q) => p - q); const o = [v[0]]; for (let i = 1; i < v.length; i++) { const n = Math.ceil((v[i] - v[i - 1]) / paso); for (let j = 1; j <= n; j++) o.push(v[i - 1] + (v[i] - v[i - 1]) * j / n) } return o }
  const X = corta(x0, x1, H.flatMap(h => [h.x - mx, h.x, h.x + h.w, h.x + h.w + mx]), pasoX); const Y = corta(y0, y1, [...new Set(H.flatMap(h => [h.y - 0.12, h.y, h.y + h.h, h.y + h.h + my]))], paso)
  for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) { const cx = (X[i] + X[i + 1]) / 2; const cy = (Y[j] + Y[j + 1]) / 2; if (H.some(h => cx > h.x && cx < h.x + h.w && cy > h.y && cy < h.y + h.h)) continue; O.cuad([X[i], Y[j], 0], [X[i + 1], Y[j], 0], [X[i + 1], Y[j + 1], 0], [X[i], Y[j + 1], 0]) }
  for (const { x, y, w, h } of H) { const c = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; for (let i = 0; i < 4; i++) { const a = c[i]; const b = c[(i + 1) % 4]; O.cuad([...a, 0], [...b, 0], [...b, -prof], [...a, -prof]) } }
}
const frente = (O, x0, y0, x1, y1, z) => O.cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
function disco (O, x, y, z, r, n = 8, cara = 1) { // tapa redonda horizontal (cara 1 arriba, -1 abajo)
  const P = i => [x + Math.sin(i / n * 6.28319) * r, y, z + Math.cos(i / n * 6.28319) * r]; for (let i = 1; i < n - 1; i++) { const t = [P(0), P(i), P(i + 1)]; if (cara < 0) t.reverse(); O.tri(...t, { n: [0, cara, 0] }) }
}
const varilla = (O, x, y0, y1, r, atras) => { const P = [[x, r], [x + r, -r * 0.7], [x - r, -r * 0.7]]; for (const [i, j] of atras ? [[2, 0], [0, 1], [1, 2]] : [[2, 0], [0, 1]]) O.cuad([P[i][0], y0, P[i][1]], [P[j][0], y0, P[j][1]], [P[j][0], y1, P[j][1]], [P[i][0], y1, P[i][1]]) } // barrote en cuña: por detrás sólo si se ve
function cinta (O, pts, w, z, canto = 0) { // tira plana de ancho w por una línea quebrada [[x,y]...] (de izquierda a derecha); canto: grueso visible
  const n = pts.length; const d = i => { const a = pts[i]; const b = pts[i + 1]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  const q = pts.map((p, i) => { const a = d(Math.max(0, i - 1)); const b = d(Math.min(n - 2, i)); const s = [a[0] + b[0], a[1] + b[1]]; const k = w / Math.max(0.5, s[0] * s[0] + s[1] * s[1]); return [[p[0] - s[0] * k, p[1] - s[1] * k], [p[0] + s[0] * k, p[1] + s[1] * k]] })
  for (let i = 0; i < n - 1; i++) {
    const [a, b] = q[i]; const [c, e] = q[i + 1]; O.cuad([...a, z], [...c, z], [...e, z], [...b, z], { n: [0, 0, 1] })
    if (canto && !O.lod) { O.cuad([...a, z - canto], [...c, z - canto], [...c, z], [...a, z]); O.cuad([...b, z], [...e, z], [...e, z - canto], [...b, z - canto]) }
  }
}
function palo (O, a, b, g, z, sin = 'abt') { // barra cuadrada entre dos puntos del plano
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]); O.en(a[0], a[1], z, 0, () => O.gira('z', Math.atan2(-(b[0] - a[0]), b[1] - a[1]), () => O.caja(-g, 0, -g, g, l, g, sin)))
}

// --- arco de la planta baja: apuntado y rebajado, con un hombrillo en el arranque ---
const MED = 1.03; const ARR = 3.62; const CLAVE = 4.52; const BAJO = 5.34 // BAJO: cara de abajo del balcón
const altoArco = s => { const u = Math.min(1, Math.abs(s) / MED); return ARR + (CLAVE - ARR) * (0.42 * Math.sqrt(1 - u * u) + 0.58 * (1 - u)) }

// quita las caras escondidas de lo que se ha añadido desde el índice i0: fuera(n, p) con la normal y el centro del triángulo
function quita (O, i0, fuera) {
  const o = O.ind.splice(i0); for (let i = 0; i < o.length; i += 3) { const t = [o[i], o[i + 1], o[i + 2]]; const m = (a, c) => (a[t[0] * 3 + c] + a[t[1] * 3 + c] + a[t[2] * 3 + c]) / 3; const [A, B, C] = t.map(k => O.pos.slice(k * 3, k * 3 + 3)); const u = B.map((v, j) => v - A[j]); const w = C.map((v, j) => v - A[j]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; if (!fuera(n.map(v => v / l), [0, 1, 2].map(c => m(O.pos, c)))) O.ind.push(...t) }
}
function arcada (O) {
  const lod = O.lod; const nA = lod ? 6 : 14
  for (let k = -5; k <= 5; k += 2) {
    dobla(O, k * T / 2, R, () => {
      const X = parte(-MED, MED, nA); const bor = [-L / 2, -MED - 0.27, -MED]
      if (lod) {
        O.mat('cal', CAL); for (const x of parte(-L / 2, L / 2, 3).slice(0, 3)) O.cuad([x, 0.95, 0], [x + L / 3, 0.95, 0], [x + L / 3, BAJO, 0], [x, BAJO, 0])
        O.mat('cal', ZOC); O.cuad([-MED, -1.2, 0.02], [MED, -1.2, 0.02], [MED, 0.96, 0.02], [-MED, 0.96, 0.02]); O.mat('vidrio', '#1a2022'); for (let i = 0; i < nA; i++) O.cuad([X[i], 0.95, 0.03], [X[i + 1], 0.95, 0.03], [X[i + 1], altoArco(X[i + 1]), 0.03], [X[i], altoArco(X[i]), 0.03])
        return
      }
      O.mat('cal', CAL); const Y = [ARR, 4.2, 4.86, BAJO]
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const a = s < 0 ? bor[i] : -bor[i + 1]; const b = s < 0 ? bor[i + 1] : -bor[i]; for (let j = 0; j < 3; j++) O.cuad([a, Y[j], 0], [b, Y[j], 0], [b, Y[j + 1], 0], [a, Y[j + 1], 0]) }
      for (let i = 0; i < nA; i++) {
        const a = X[i]; const b = X[i + 1]; const ya = altoArco(a); const yb = altoArco(b); O.cuad([a, ya, 0], [b, yb, 0], [b, Y[2], 0], [a, Y[2], 0]); O.cuad([a, Y[2], 0], [b, Y[2], 0], [b, BAJO, 0], [a, BAJO, 0])
        O.cuad([a, ya, -0.56], [b, yb, -0.56], [b, yb, 0], [a, ya, 0])
      }
    })
    if (!lod) { const i0 = O.ind.length; const a = k * T / 2; pon(O, 'florido_arco', { giro: a }); quita(O, i0, (n, p) => n[0] * Math.sin(a) + n[2] * Math.cos(a) < -0.5) }
    // friso: la línea baja en V a cada pilar, sube por el hombro del arco y remata en ángulo sobre la clave (145, 165)
    dobla(O, k * T / 2, R, () => {
      O.mat('cal', FRISO); const m = [[-L / 2, 3.86], [-L / 2 + 0.09, 4.06], [-L / 2 + 0.2, 4.24], [-L / 2 + 0.36, 4.41], [-L / 2 + 0.62, 4.56], [-0.45, 4.77], [0, 5.06]]
      const p = [...m, ...m.slice(0, -1).reverse().map(q => [-q[0], q[1]])]; cinta(O, lod ? p.filter((_, i) => i % 2 === 0 || i === 6) : p, 0.09, 0.03, 0.03)
    })
    if (!lod) O.en(Math.sin(k * T / 2) * (R - 0.52), 0, Math.cos(k * T / 2) * (R - 0.52), k * T / 2, () => cierre(O, k))
  }
  for (let k = -3; k <= 3; k++) { const a = k * T; const i0 = O.ind.length; if (lod) { pilar(O, k); continue } pon(O, 'florido_pilar', { x: Math.sin(a) * R, z: Math.cos(a) * R, giro: a }); quita(O, i0, (n, p) => { const f = n[0] * Math.sin(a) + n[2] * Math.cos(a); return f < -0.12 || n[1] < -0.9 && p[1] < 2 || n[1] > 0.9 && p[1] > 3.1 || Math.abs(k) === 3 && -p[2] > 0.6 }) }
}
function pilar (O, k) { // de lejos
  dobla(O, k * T, R, () => { O.mat('cal', ZOC); cajas(O, -0.56, -1.2, -0.56, 0.56, 1.28, 0.05, 'tb', 1); O.mat('cal', '#c9c8c0'); O.cuad([-0.5, 1.28, 0.02], [0.5, 1.28, 0.02], [0.5, ARR, 0.02], [-0.5, ARR, 0.02]) })
}
function cierre (O, k) { // carpintería y rejería de un arco; plano z=0, vidrio detrás
  const w = 1.06; const V = (x0, y0, x1, y1, z = 0) => O.cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); const li = (x0, y0, x1, y1, g = 0.05) => O.caja(x0, y0, -0.02, x1, y1, g, y1 - y0 > x1 - x0 ? 'tab' : 'tid')
  const puerta = k === PUERTA || Math.abs(k) === 5; const medio = k === PUERTA ? 0.72 : 0.5
  // abanico: vidrio recortado al arco
  O.mat('vidrio'); const X = parte(-w, w, 10); const al = x => altoArco(x) + 0.05; for (let i = 0; i < 10; i++) O.cuad([X[i], 3.5, -0.02], [X[i + 1], 3.5, -0.02], [X[i + 1], al(X[i + 1]), -0.02], [X[i], al(X[i]), -0.02])
  if (puerta) { for (const s of [-1, 1]) V(Math.min(s * 0.94, s * medio), 0.5, Math.max(s * 0.94, s * medio), 3.5, -0.02); V(-medio, 2.62, medio, 3.5, -0.02) } else { V(-0.94, 0.95, 0, 3.5, -0.02); V(0, 0.95, 0.94, 3.5, -0.02) }
  // flor de seis pétalos y barras (145: segundo y tercer arco)
  O.mat('metal', REJA); const c = [0, 3.93]; const P = (g, r) => [c[0] + Math.sin(g * G) * r, c[1] + Math.cos(g * G) * r]; const z = 0.025
  for (let g = 0; g < 360; g += 60) { cinta(O, [P(g, 0.05), P(g - 24, 0.2), P(g, 0.31), P(g + 24, 0.2), P(g, 0.05)], 0.022, z) } O.caja(-0.045, c[1] - 0.045, z - 0.02, 0.045, c[1] + 0.045, z + 0.02, 'tb')
  cinta(O, [[0, c[1] + 0.3], [0, 4.46]], 0.026, z); for (const s of [-1, 1]) { const f = (...l) => cinta(O, s > 0 ? l : l.map(p => [-p[0], p[1]]).reverse(), 0.026, z); f(P(60, 0.3), [0.66, 4.26]); f(P(38, 0.3), [0.36, 4.41]); f([0.3, 3.93], [0.93, 3.93]); f([0.16, 3.71], [0.98, 3.71]) }
  // bastidor: travesaños, montantes y arco
  O.mat('madera', VERDE); li(-w, 3.44, w, 3.53, 0.07); li(-w, 3.17, w, 3.24); for (const s of [-1, 1]) li(s * 0.98 - 0.06, puerta ? 0 : 0.95, s * 0.98 + 0.06, 3.44)
  cinta(O, X.map(x => [x * 0.95, altoArco(x) - 0.035]), 0.1, 0.05)
  O.mat('metal', REJA); for (let i = 0; i < 6; i++) { const x = -0.82 + i * 0.328; cinta(O, [[x - 0.13, 3.34], [x, 3.41], [x + 0.13, 3.34]], 0.02, z); cinta(O, [[x - 0.13, 3.34], [x, 3.27], [x + 0.13, 3.34]], 0.02, z) }
  // celosía de rombos
  const celosia = (x0, x1, y0, y1, p) => { const h = y1 - y0; const n = Math.round((x1 - x0) / p); const q = (x1 - x0) / n; const t = Math.max(1, Math.round(h / q)); const e = h / t
    for (let i = -t; i < n; i++) { const a = [Math.max(0, i), Math.max(0, -i)]; const b = [Math.min(n, i + t), Math.min(t, n - i)]; if (b[0] <= a[0]) continue; cinta(O, [[x0 + a[0] * q, y0 + a[1] * e], [x0 + b[0] * q, y0 + b[1] * e]], 0.03, z); cinta(O, [[x0 + (n - b[0]) * q, y0 + b[1] * e], [x0 + (n - a[0]) * q, y0 + a[1] * e]], 0.03, z + 0.006) } }
  if (!puerta) {
    celosia(-0.92, 0.92, 2.16, 3.17, 0.368); O.mat('madera', VERDE); li(-0.92, 2.08, 0.92, 2.16); li(-0.03, 0.97, 0.03, 2.08, 0.04)
    O.mat('cal', '#aab4b3'); { const A = [-w, -0.8, 0, 0.8, w]; const B = [-0.02, 0.2, 0.74, 0.92]; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) frente(O, A[i], B[j], A[i + 1], B[j + 1], 0.1) } O.mat('cal', ZOC); for (const s of [-1, 1]) { const x = s * 0.45; for (const [a, b, c, e] of [[x - 0.34, 0.16, x + 0.34, 0.2], [x - 0.34, 0.7, x + 0.34, 0.74], [x - 0.34, 0.2, x - 0.3, 0.7], [x + 0.3, 0.2, x + 0.34, 0.7]]) frente(O, a, b, c, e, 0.12) } O.mat('cal', '#ddd8cc').caja(-w, 0.92, -0.1, w, 0.99, 0.18, 'tid')
    if (k === 1) { O.rotulo('CAFÉ BAR FLORIDO', 0, 3.34, 1.86, 0.3, 0.085, { letra: 'palo', fondo: '#ece7da', tinta: '#23405e', marco: '#23405e' }) } else if (k === 3) O.rotulo('HELADOS · REFRESCOS', 0, 1.96, 1.6, 0.17, 0.055, { letra: 'fina', fondo: '#1d2628', tinta: '#e9e4d4' })
  } else {
    const b = medio; for (const s of [-1, 1]) { const x0 = Math.min(s * b, s * 0.92); const x1 = Math.max(s * b, s * 0.92); O.mat('madera', VERDE); li(s * b - 0.05, 0, s * b + 0.05, 3.17); O.caja(x0, 0, -0.05, x1, 0.6, 0.03, 'tid'); O.mat('metal', REJA); if (x1 - x0 > 0.3) celosia(x0 + 0.05, x1, 2.16, 3.17, 0.2) }
    O.mat('madera', VERDE); li(-b, 2.57, b, 2.65, 0.05); O.mat('cal', '#cfc8ba').caja(-b - 0.1, -0.02, -0.2, b + 0.1, 0.03, 0.5, 'tidb')
    // interior: zaguán en penumbra con el mostrador al fondo
    const f = k === PUERTA ? 2.4 : 0.9; O.mat('liso', '#4c3f33'); O.cuad([-b, 0, -0.02], [-b, 0, -f], [-b, 2.6, -f], [-b, 2.6, -0.02], { n: [1, 0, 0] }); O.cuad([b, 0, -f], [b, 0, -0.02], [b, 2.6, -0.02], [b, 2.6, -f], { n: [-1, 0, 0] })
    O.cuad([-b, 0, -f], [b, 0, -f], [b, 2.6, -f], [-b, 2.6, -f]); O.cuad([-b, 2.6, -f], [b, 2.6, -f], [b, 2.6, -0.02], [-b, 2.6, -0.02], { n: [0, -1, 0] }); O.mat('azulejo', '#8f7f6a').cuad([-b, 0.01, -0.02], [b, 0.01, -0.02], [b, 0.01, -f], [-b, 0.01, -f])
    if (k === PUERTA) { O.mat('madera', '#5c3f28').caja(-b, 0, -f, b, 1.05, -f + 0.45, 'tidb'); O.mat('cromo', '#b9b4a6').caja(-b, 1.05, -f, b, 1.1, -f + 0.5, 'tid'); O.mat('madera', '#4a3322'); for (const y of [1.5, 1.85]) O.caja(-b, y, -f, b, y + 0.03, -f + 0.18, 'tid'); const cb = ['#7a5a2a', '#2f4a34', '#8a3b2a', '#c8bfa4']; for (let i = 0; i < 12; i++) { O.mat('vidrio', cb[i % 4]); const x = -b + 0.12 + (i % 6) * 0.23; const y = i < 6 ? 1.53 : 1.88; O.caja(x, y, -f + 0.05, x + 0.07, y + 0.24, -f + 0.12, 'tb') } }
    for (const s of [-1, 1]) O.en(s * (b - 0.05), 0, -0.03, 0, () => O.gira('y', s * (k === PUERTA ? 1.35 : 0), () => { const A = (x0, y0, x1, y1) => O.caja(Math.min(-s * x0, -s * x1), y0, -0.025, Math.max(-s * x0, -s * x1), y1, 0.025); const m = b - 0.06; O.mat('madera', VERDE); A(0, 0.03, m, 0.7); A(0, 0.7, 0.09, 2.55); A(m - 0.09, 0.7, m, 2.55); A(0.09, 2.45, m - 0.09, 2.55); A(0.09, 1.5, m - 0.09, 1.55); O.mat('vidrio'); const x0 = Math.min(-s * 0.09, -s * (m - 0.09)); const x1 = Math.max(-s * 0.09, -s * (m - 0.09)); V(x0, 0.7, x1, 2.45, 0.004); O.cuad([x1, 0.7, -0.004], [x0, 0.7, -0.004], [x0, 2.45, -0.004], [x1, 2.45, -0.004]) }))
  }
  // globo de luz colgado de la clave
  O.mat('metal', HIERRO).caja(-0.012, 4.1, 0.62, 0.012, 4.64, 0.644, 'ab'); O.mat('vidrio', '#f6efdc').esfera(0, 4.02, 0.63, 0.12, 8)
}

// --- puerta-balcón con recerco y tejadillo; hueco w × h con la base en (0,0) ---
const PW = 1.16; const PH = 2.83
function puertaBalcon (O, modo = 'vidrio', n = 2, e = 0.34, w = PW / 2, a = 1.53) { // e: ancho de las orejas del recerco; w: medio hueco; a: vuelo del guardapolvo a los lados
  const h = PH
  if (O.lod) { O.mat('cal', OCRE); O.cuad([-w - 0.14, 0, 0.02], [w + 0.14, 0, 0.02], [w + 0.14, h - 0.5, 0.02], [-w - 0.14, h - 0.5, 0.02]); O.cuad([-w - e, h - 0.5, 0.02], [w + e, h - 0.5, 0.02], [w + e, h + 0.46, 0.02], [-w - e, h + 0.46, 0.02]); O.mat('vidrio', '#222b2a').cuad([-w, 0, 0.05], [w, 0, 0.05], [w, h, 0.05], [-w, h, 0.05]); O.mat('cal', CAL); O.cuad([-w - e * a, h + 0.44, 0.27], [w + e * a, h + 0.44, 0.27], [w + e * a, h + 0.62, 0.02], [-w - e * a, h + 0.62, 0.02]); return }
  const z = -0.2; const li = (x0, y0, x1, y1, g = 0.05) => O.caja(x0, y0, z - 0.01, x1, y1, z + g, 't')
  if (modo === 'persiana') { O.mat('persiana', '#4d6555'); for (const s of [-1, 1]) O.caja(s < 0 ? -w + 0.06 : 0.01, 0.06, z - 0.01, s < 0 ? -0.01 : w - 0.06, h - 0.05, z + 0.03, 't') } else { O.mat('vidrio').cuad([-w, 0.6, z], [w, 0.6, z], [w, h, z], [-w, h, z]); if (modo === 'visillo') { O.mat('tela', '#e8e4d8'); for (const s of [-1, 1]) O.cuad([s * w / 2 - 0.2, 0.7, z + 0.012], [s * w / 2 + 0.2, 0.7, z + 0.012], [s * w / 2 + 0.2, 1.86, z + 0.012], [s * w / 2 - 0.2, 1.86, z + 0.012]) } }
  O.mat('madera', VERDE); O.caja(-w, 0, z, -w + 0.07, h, z + 0.05, 'tabi'); O.caja(w - 0.07, 0, z, w, h, z + 0.05, 'tabd'); O.caja(-w + 0.07, h - 0.08, z, w - 0.07, h, z + 0.05, 'taid')
  if (modo !== 'persiana') { O.caja(-0.05, 0, z, 0.05, h - 0.08, z + 0.06, 'tab'); for (const s of [-1, 1]) { const a = s < 0 ? -w + 0.07 : 0.05; const b = a + w - 0.12; O.caja(a, 0.02, z, b, 0.72, z + 0.035, 'tbid'); O.caja(a + 0.07, 0.14, z + 0.035, b - 0.07, 0.6, z + 0.055, 'ta'); for (const y of [1.22, 1.72, 2.2]) frente(O, a, y, b, y + 0.045, z + 0.03) } } else for (const y of [0.9, 1.8]) li(-w + 0.07, y, w - 0.07, y + 0.09, 0.045)
  O.mat('cal', '#d8d1c0').caja(-w, -0.01, z, w, 0.025, 0.02, 'tidb')
  // recerco: jambas estrechas, orejas labradas y dintel (188)
  O.mat('cal', OCRE); for (const s of [-1, 1]) { const q = (a, b, y0, y1, g, x = '') => O.caja(Math.min(s * a, s * b), y0, 0, Math.max(s * a, s * b), y1, g, 't' + x); q(w, w + (e > 0.3 ? 0.2 : 0.12), 0, h - 0.5, 0.035, 'ab'); q(w, w + e, h - 0.5, h, 0.055, 'a'); O.mat('cal', OCRE2); const f = (a, b, y0, y1, g) => frente(O, Math.min(s * a, s * b), y0, Math.max(s * a, s * b), y1, g); f(w + 0.06, w + e - 0.06, h - 0.43, h - 0.05, 0.075); O.mat('cal', OCRE); if (e > 0.3) f(w + 0.11, w + 0.23, h - 0.36, h - 0.12, 0.095) }
  cajas(O, -w - e, h, 0, w + e, h + 0.46, 0.055, 'tab', n)
  O.mat('cal', CAL2); const V = 0.36; const X = parte(-w - e * a, w + e * a, n + 1); for (let i = 0; i <= n; i++) { const a = X[i]; const b = X[i + 1]; const y = h + 0.46; O.cuad([a, y, 0], [b, y, 0], [b, y + 0.03, V], [a, y + 0.03, V]); O.cuad([a, y + 0.03, V], [b, y + 0.03, V], [b, y + 0.1, V], [a, y + 0.1, V]); O.cuad([a, y + 0.1, V], [b, y + 0.1, V], [b, y + 0.21, 0], [a, y + 0.21, 0]) }
  for (const s of [-1, 1]) { const x = s * (w + e * a); const y = h + 0.46; const p = [[x, y, 0], [x, y + 0.03, V], [x, y + 0.1, V], [x, y + 0.21, 0]]; O.cuad(...(s < 0 ? p : p.reverse())) }
}
// --- barandilla: un paño de ancho W centrado, con aspa y rombo en medio y barrotes unidos de dos en dos (188) ---
function herraje (O, W, { aspa = true, n = 3, finPost = false } = {}) {
  O.mat('metal', HIERRO); const a = W / 2
  if (O.lod) { for (const [y, g] of [[1, 0.05], [0.86, 0.03], [0.09, 0.04]]) for (let i = 0; i < 2; i++) { const X = parte(-a, a, 2); O.cuad([X[i], y - g, 0], [X[i + 1], y - g, 0], [X[i + 1], y, 0], [X[i], y, 0]); if (y === 1) O.cuad([X[i + 1], y - g, 0], [X[i], y - g, 0], [X[i], y, 0], [X[i + 1], y, 0]) } const m = Math.round(W / 0.85); for (let i = 0; i < m; i++) { const x = -a + (i + 0.5) * W / m; O.cuad([x - 0.03, 0.05, 0], [x + 0.03, 0.05, 0], [x + 0.03, 0.96, 0], [x - 0.03, 0.96, 0]) } return }
  cajas(O, -a, 0.98, -0.022, a, 1.012, 0.022, 'id', n); cajas(O, -a, 0.845, -0.012, a, 0.868, 0.012, 'id', n); cajas(O, -a, 0.075, -0.012, a, 0.1, 0.012, 'id', n)
  const r = 0.0085; const p = 0.41; const poste = (x, g, y = 1) => O.caja(x - g, 0, -g, x + g, y, g, y > 1 ? 'b' : 'ab')
  const barras = (x0, x1) => { const m = Math.max(1, Math.round((x1 - x0) / 0.15)); const d = (x1 - x0) / m; for (let i = 1; i < m; i++) varilla(O, x0 + d * i, 0.09, 0.86, 0.0115); for (let i = 2; i < m - 1; i += 4) O.caja(x0 + d * i, 0.25, -r, x0 + d * (i + 1), 0.267, r, 'idt') }
  if (aspa) {
    for (const s of [-1, 1]) { poste(s * p, 0.016); poste(s * (p + (a - p) * 0.52), 0.013); const q = p + (a - p) * 0.52; barras(Math.min(s * p, s * q), Math.max(s * p, s * q)); barras(Math.min(s * q, s * a), Math.max(s * q, s * a)) }
    const y0 = 0.1; const y1 = 0.845; const m = (y0 + y1) / 2; for (const [u, v] of [[[-p, y0], [p, y1]], [[p, y0], [-p, y1]], [[-p, m], [0, y1]], [[0, y1], [p, m]], [[p, m], [0, y0]], [[0, y0], [-p, m]]]) palo(O, u, v, 0.0095, 0)
  } else barras(-a, a)
  if (finPost) posteFlor(O, a)
}
function posteFlor (O, x) { if (O.lod) return; O.mat('metal', HIERRO).caja(x - 0.024, 0, -0.024, x + 0.024, 1.04, 0.024, 'ab'); O.en(x, 1.04, 0, 0, () => O.torno([[0.018, 0], [0.036, 0.07], [0.016, 0.12], [0.001, 0.18]], 5)) }
const mensula = (O, a, x, z) => { const i0 = O.ind.length; pon(O, 'florido_balcon', { x, z, giro: a, partes: /mensula/ }); quita(O, i0, (n, p) => n[0] * Math.sin(a) + n[2] * Math.cos(a) < -0.9 || n[1] > 0.9) } // a: hacia dónde vuela
const LOSA = [[0, 5.34], [0.86, 5.34], [0.9, 5.36], [0.98, 5.44], [0.98, 5.505], [0, 5.505]]; const VUELO = 0.98; const PISO = 5.5

// almena escalonada de perfil dentado
const ALM = [[0.35, 0], [0.352, 0.14], [0.25, 0.155], [0.285, 0.29], [0.175, 0.305], [0.205, 0.445], [0.095, 0.46], [0.125, 0.62]]
function almena (O, e = 1) {
  const l = O.lod ? [[0.34, 0], [0.12, 0.62]] : ALM; const p = [...l, ...l.map(q => [-q[0], q[1]]).reverse()].map(q => [q[0] * e, q[1]]); O.mat('cal', CAL)
  if (O.lod) { for (const [z, s] of [[0, 1], [-0.2, -1]]) { const q = p.map(v => [v[0], v[1], z]); O.cuad(...(s > 0 ? [q[3], q[0], q[1], q[2]] : [q[0], q[3], q[2], q[1]])) } return }
  for (let i = 0; i < p.length - 1; i++) O.cuad([p[i][0], p[i][1], 0], [p[i][0], p[i][1], -0.2], [p[i + 1][0], p[i + 1][1], -0.2], [p[i + 1][0], p[i + 1][1], 0])
  const t = orejas(p); for (let j = 0; j < t.length; j += 3) O.tri(...[0, 1, 2].map(i => [p[t[j + i]][0], p[t[j + i]][1], 0]), { n: [0, 0, 1] })
  for (let j = 0; j < 8; j += 2) { const [a, b] = [l[j], l[j + 1]]; O.cuad([a[0] * e, a[1] * e, -0.2], [-a[0] * e, a[1] * e, -0.2], [-b[0] * e, b[1] * e, -0.2], [b[0] * e, b[1] * e, -0.2]) }
}

const ALTO = 10.5; const TERR = 9.65 // cornisa bajo las almenas y suelo de la azotea
const MODO = { '-5': 'vidrio', '-3': 'visillo', '-1': 'vidrio', 1: 'persiana', 3: 'visillo', 5: 'vidrio' }
function proaAlta (O) {
  const lod = O.lod; const tot = 3 * L
  for (let k = -5; k <= 5; k += 2) dobla(O, k * T / 2, R, () => {
    O.mat('cal', CAL)
    if (lod) for (let i = 0; i < 3; i++) { const x = -L / 2 + i * L / 3; O.cuad([x, BAJO, 0], [x + L / 3, BAJO, 0], [x + L / 3, ALTO, 0], [x, ALTO, 0]) } else pared(O, -L / 2, PISO, L / 2, ALTO - 0.09, [{ x: -PW / 2, y: PISO, w: PW, h: PH }], { prof: 0.24, paso: 1.5, pasoX: 0.8, mx: 0.54, my: 0.68 })
    O.en(0, PISO, 0, 0, () => puertaBalcon(O, MODO[k]))
  })
  const n = lod ? 12 : 24
  dobla(O, 0, R, () => {
    O.mat('cal', CAL); barre(O, lod ? [[0, ALTO - 0.06], [0.08, ALTO], [-0.24, ALTO + 0.05]] : [[0, ALTO - 0.09], [0.07, ALTO - 0.05], [0.09, ALTO], [0.05, ALTO + 0.05], [-0.24, ALTO + 0.05], [-0.24, TERR]], -tot, tot, n)
  })
  { const i0 = O.ind.length; pon(O, 'florido_balcon', { partes: /losa/, lado: 1.5 }); quita(O, i0, (n, p) => (Math.hypot(p[0], p[2]) < 6.05 && Math.abs(n[1]) < 0.3) || n[2] < -0.98) }
  for (let k = -3; k <= 3; k++) mensula(O, k * T, Math.sin(k * T) * (R - 0.01), Math.cos(k * T) * (R - 0.01))
  const rb = R + VUELO - 0.06; for (let k = -5; k <= 5; k += 2) dobla(O, k * T / 2, rb, () => O.en(0, PISO, 0, 0, () => { herraje(O, rb * T, { n: 4, finPost: true }); if (k === -5) posteFlor(O, -rb * T / 2) }))
  const N = 26; for (let i = 0; i < N; i++) { const a = (-90 + (i + 0.5) * 180 / N) * G; O.en(Math.sin(a) * (R - 0.0), ALTO + 0.045, Math.cos(a) * (R - 0.0), a, () => almena(O)) }
  if (lod) { rotuloBalcon(O, rb); return }
  rotuloBalcon(O, rb)
  // dos astas sin bandera y la palomilla de los hilos de la luz (145)
  O.mat('madera', '#4a4239'); for (const [g, d] of [[-30, -0.35], [0, 0.42]]) { const x = Math.sin(g * G) * (rb + 0.05); const z = Math.cos(g * G) * (rb + 0.05); O.tubo([[x, PISO + 0.1, z], [x + d, PISO + 2.75, z + 0.35]], i => 0.026 - i * 0.008, 5, {}) }
  O.en(Math.sin(4 * G) * R, 0, Math.cos(4 * G) * R, 4 * G, () => { O.mat('metal', '#3a3d3b'); O.caja(-0.03, 8.45, 0.06, 0.03, 9.75, 0.12, 't'); for (const y of [8.75, 9.45]) { O.caja(-0.3, y, 0.1, 0.3, y + 0.05, 0.14); O.mat('azulejo', '#e8e6dc'); for (const x of [-0.26, 0.26]) O.caja(x - 0.03, y + 0.05, 0.09, x + 0.03, y + 0.15, 0.15, 'b'); O.mat('metal', '#3a3d3b') } for (const y of [8.55, 9.6]) O.caja(-0.02, y, 0, 0.02, y + 0.04, 0.06, 'ft') })
}
function rotuloBalcon (O, rb) {
  const a = PUERTA * T / 2; O.en(Math.sin(a) * (rb + 0.05), PISO + 0.52, Math.cos(a) * (rb + 0.05), a, () => {
    if (!O.lod) { O.mat('madera', '#6b5a44'); O.caja(-0.84, -0.43, -0.03, 0.84, 0.43, 0.012, 'f'); for (const [x0, y0, x1, y1] of [[-0.84, -0.43, 0.84, -0.39], [-0.84, 0.39, 0.84, 0.43], [-0.84, -0.39, -0.8, 0.39], [0.8, -0.39, 0.84, 0.39]]) O.caja(x0, y0, 0.012, x1, y1, 0.035, 't'); O.rotulo('نزل فلوريدو', 0, 0.2, 1.6, 0.38, 0.016, { letra: 'arabe', fondo: '#e4dfd0', tinta: '#8c2f22', cuerpo: 0.7 }); O.rotulo('HOTEL FLORIDO', 0, -0.195, 1.6, 0.39, 0.016, { letra: 'palo', fondo: '#e4dfd0', tinta: '#8c2f22', cuerpo: 0.86 }) } else O.mat('cal', '#dcd5c4').cuad([-0.84, -0.43, 0.03], [0.84, -0.43, 0.03], [0.84, 0.43, 0.03], [-0.84, 0.43, 0.03])
  })
}

// --- costado: d=-1 izquierdo, +1 derecho. X(t): t metros hacia atrás desde donde acaba la curva ---
const PIL = [1.95, 3.78]; const TRAS = [5.0, 6.28, 7.56]; const PM = (PIL[0] + PIL[1]) / 2; const PRET = 10.2 // pilastras, puertas de atrás y alto del antepecho, medidos en la 145
function costado (O, d) {
  const lod = O.lod
  O.en(d * R, 0, 0, d * Math.PI / 2, () => {
    const X = t => d * t; const K = (t0, y0, z0, t1, y1, z1, sin = '') => O.caja(Math.min(X(t0), X(t1)), y0, z0, Math.max(X(t0), X(t1)), y1, z1, sin); const muro = (t0, y0, t1, y1, h, o) => O.muro(Math.min(X(t0), X(t1)), y0, Math.max(X(t0), X(t1)), y1, h, o)
    const hv = { x: X(1.08) - 0.42, y: 1.35, w: 0.84, h: 2.45, arco: 'apuntado', pasos: 10 }; const hp = { x: X(PM) - 0.68, y: 0, w: 1.36, h: 4.55, arco: 'apuntado', pasos: 14 }
    const hb = TRAS.map(t => ({ x: X(t) - 0.44, y: 1.5, w: 0.88, h: 2.3 })); const ha = { x: X(PM) - 0.32, y: 6.6, w: 0.64, h: 1.7 }
    O.mat('cal', CAL); muro(0, 1.28, PIL[0], BAJO, [hv], { paso: 1.6 }); muro(PIL[0], 0, PIL[1], BAJO, [hp], { prof: 0.42, paso: 2 }); muro(PIL[1], 1.28, FONDO, BAJO, hb, { prof: 0.24, paso: 1.7 })
    const pb = (t, w = 0.88) => ({ x: X(t) - w / 2, y: PISO, w, h: PH }); pared(O, Math.min(0, X(FONDO)), BAJO, Math.max(0, X(FONDO)), lod ? PRET : 9.51, [pb(1.02), ha, ...TRAS.map(t => pb(t))], { prof: 0.24, paso: 2, mx: 0.18, my: 0.68 })
    // zócalo
    O.mat('cal', ZOC); for (const [a, b] of [[0.5, PIL[0]], [PIL[1], FONDO]]) { K(a, -1.2, 0, b, 1.28, 0.05, 'tidb') } if (!lod) { O.mat('cal', '#a9b5b6'); for (let i = 0; i < 3; i++) K(TRAS[i] - 0.5, 0.22, 0.05, TRAS[i] + 0.5, 1.02, 0.075, 't') }
    if (lod) K(PIL[0], -1.2, 0, PIL[1], 0, 0.05, 'tidb')
    // huecos bajos
    if (lod) { O.mat('vidrio', '#1f2726'); for (const h of [hv, ...hb]) O.cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]); O.mat('madera', '#5a4030').cuad([hp.x, 0, 0.03], [hp.x + 1.36, 0, 0.03], [hp.x + 1.36, 4.1, 0.03], [hp.x, 4.1, 0.03]) } else {
      for (const [i, h] of [hv, ...hb].entries()) O.en(h.x, h.y, 0, 0, () => ventanaBaja(O, h.w, h.h, i))
      O.en(X(PM), 0, 0, 0, () => portal(O)); O.mat('cal', FRISO); const s = X(1.08); cinta(O, [[s - 0.6, 4.45], [s, 5.02], [s + 0.6, 4.45]], 0.095, 0.03, 0.03)
      O.en(ha.x, ha.y, 0, 0, () => { O.mat('vidrio').cuad([0, 0, -0.18], [0.64, 0, -0.18], [0.64, 1.7, -0.18], [0, 1.7, -0.18]); O.mat('madera', VERDE); for (const [a, b, c, e] of [[0, 0, 0.06, 1.7], [0.58, 0, 0.64, 1.7], [0.29, 0, 0.35, 1.7], [0, 0, 0.64, 0.06], [0, 1.64, 0.64, 1.7], [0, 1.05, 0.64, 1.09]]) O.caja(a, b, -0.19, c, e, -0.14, 't'); O.mat('cal', OCRE); for (const [a, b, c, e] of [[-0.12, 0, 0, 1.82], [0.64, 0, 0.76, 1.82], [0, 1.7, 0.64, 1.82], [-0.16, -0.08, 0.8, 0]]) O.caja(a, b, 0, c, e, 0.035, 't') })
    }
    // friso en zigzag del cuerpo de atrás
    O.mat('cal', FRISO); const z = []; const n = lod ? 6 : 12; for (let i = 0; i <= n; i++) z.push([X(PIL[1] + 0.27 + (FONDO - PIL[1] - 0.32) * i / n), i % 2 ? 5.08 : 4.3]); cinta(O, d > 0 ? z : z.reverse(), 0.095, 0.03, 0.03)
    // puertas-balcón
    for (const [i, t] of [1.02, ...TRAS].entries()) O.en(X(t), PISO, 0, 0, () => puertaBalcon(O, ['vidrio', 'visillo', 'persiana', 'vidrio'][(i + (d > 0 ? 1 : 0)) % 4], 1, 0.17, 0.44, 1.05))
    // losas, ménsulas y hierros
    for (const [a, b] of [[0, PIL[0] - 0.24], [PIL[1] + 0.24, FONDO - 0.12]]) {
      O.mat('cal', CAL2); const v = VUELO; barre(O, lod ? [[0, BAJO], [v, BAJO], [v, PISO], [0, PISO]] : LOSA, Math.min(X(a), X(b)), Math.max(X(a), X(b))); for (const t of a ? [a, b] : [b]) { const x = X(t); const s = (t === a ? -1 : 1) * d; const q = [[x, BAJO, 0], [x, BAJO, v], [x, PISO, v], [x, PISO, 0]]; O.cuad(...(s > 0 ? [q[1], q[0], q[3], q[2]] : q)) }
      const W = b - a; O.en(X((a + b) / 2), PISO, v - 0.06, 0, () => { if (!a) { herraje(O, W, { aspa: true, n: 1 }) } else for (const s of [-1, 1]) O.en(s * W / 4, 0, 0, 0, () => herraje(O, W / 2 - 0.02, { n: 1 })) }); for (const t of a ? [a + 0.03, (a + b) / 2, b - 0.03] : [b - 0.03]) O.en(X(t), PISO, v - 0.06, 0, () => posteFlor(O, 0))
      if (!lod) for (const t of a ? [a + 0.03, b - 0.03] : [b - 0.03]) O.en(X(t), PISO, (v - 0.06) / 2, Math.PI / 2, () => { herraje(O, v - 0.06, { aspa: false, n: 1 }) })
      for (const t of a ? [a + 0.25, (a + b) / 2, b - 0.25] : [b - 0.2]) mensula(O, 0, X(t), -0.01)
    }
    // pilastras con farolillo que pasan del antepecho (145)
    for (const t of PIL) { O.mat('cal', CAL); const g = 0.21; K(t - g, 2.1, -0.05, t + g, PRET, 0.17, 'tab'); O.mat('cal', ZOC); K(t - g - 0.03, -1.2, 0, t + g + 0.03, 2.1, 0.22, 'tb'); O.mat('cal', CAL); K(t - g, PRET, -0.25, t + g, 10.93, 0.17, 'b'); if (lod) continue
      O.mat('cal', CAL2); K(t - g - 0.05, 5.3, 0.1, t + g + 0.05, 5.52, 0.23, 't'); K(t - g - 0.06, 10.93, -0.31, t + g + 0.06, 11.03, 0.23); O.mat('cal', '#c9b07c'); K(t - 0.13, 6.1, 0.17, t + 0.13, 9.3, 0.19, 't'); O.en(X(t), 11.03, -0.04, 0, () => { O.mat('cal', CAL); O.torno([[0.12, 0], [0.2, 0.2], [0.21, 0.36], [0.14, 0.55], [0.05, 0.66], [0.001, 0.85]], 8) }) }
    // cornisa y antepecho del cuerpo recto
    if (!lod) { O.mat('cal', CAL); antepecho(O, Math.min(0, X(FONDO)), Math.max(0, X(FONDO))); O.mat('cal', CAL2); for (const [y0, y1, s] of [[9.5, 9.62, 0.14], [PRET - 0.08, PRET + 0.03, 0.07]]) K(0, y0, -0.25, FONDO + s, y1, s, y0 > 10 ? '' : 't') }
  })
}
function antepecho (O, x0, x1) { const X = parte(x0, x1, 4); for (let i = 0; i < 4; i++) for (const [a, b] of [[9.6, 9.8], [9.8, 10], [10, PRET - 0.06]]) O.cuad([X[i], a, 0], [X[i + 1], a, 0], [X[i + 1], b, 0], [X[i], b, 0]); O.cuad([x1, TERR, -0.2], [x0, TERR, -0.2], [x0, PRET, -0.2], [x1, PRET, -0.2]) }
function ventanaBaja (O, w, h, i) { // vidriera con reja; i=0 es la de arco
  const z = -0.16; const y1 = i ? h : h - 0.62; O.mat('vidrio').cuad([-0.02, 0, z - 0.02], [w + 0.02, 0, z - 0.02], [w + 0.02, h, z - 0.02], [-0.02, h, z - 0.02]); O.mat('madera', VERDE); const li = (a, b, c, e, g = 0.035) => O.caja(a, b, z - 0.02, c, e, z + g, e - b > c - a ? 'tab' : 'tid')
  li(0, 0, 0.06, h); li(w - 0.06, 0, w, h); li(0.06, 0, w - 0.06, 0.06); li(w / 2 - 0.04, 0.06, w / 2 + 0.04, h, 0.045); li(0.06, y1 - 0.05, w - 0.06, y1 + 0.02); if (i) li(0.06, h * 0.68, w - 0.06, h * 0.68 + 0.04)
  O.mat('cal', '#d9d2c2').caja(-0.06, -0.06, z, w + 0.06, 0, 0.07, 't')
  O.mat('metal', HIERRO); const n = 5; for (let j = 0; j <= n; j++) { const x = 0.03 + (w - 0.06) * j / n; O.caja(x - 0.008, 0, -0.05, x + 0.008, y1, -0.034, 'abt') } for (const y of [0.12, y1 / 2, y1 - 0.08]) O.caja(0, y, -0.055, w, y + 0.025, -0.03, 'idt')
}
function portal (O) { // entrada del hotel, entre las pilastras: arco alto con el borde lobulado
  const w = 0.68; const cl = 4.55; const c0 = cl - 1.36 * Math.sin(Math.PI / 3); const p = []; for (const s of [-1, 1]) { const q = []; for (let i = 0; i <= 6; i++) { const t = i / 6 * Math.PI / 3; q.push([s * (-w + Math.cos(t) * 1.36), c0 + Math.sin(t) * 1.36]) } p.push(...(s < 0 ? q : q.reverse())) }
  O.mat('cal', OCRE); const u = p.filter((_, i) => i !== 6); cinta(O, [[-w - 0.09, 3.3], ...u.map(q => [q[0] * 1.13, q[1] + 0.05]), [w + 0.09, 3.3]], 0.09, 0.035, 0.035)
  O.mat('cal', CAL2); for (const [i, q] of u.entries()) if (i % 6) { const g = Math.atan2(q[0], q[1] - 3.45); const a = [q[0] * 1.02, q[1] + 0.02]; const v = (t, k) => [a[0] + Math.cos(g) * 0.115 * t - Math.sin(g) * 0.13 * k, a[1] - Math.sin(g) * 0.115 * t - Math.cos(g) * 0.13 * k, -0.06]; O.cuad(v(-0.6, 0.85), v(0.6, 0.85), v(1, 0), v(-1, 0), { n: [0, 0, 1] }); O.tri(v(-0.6, 0.85), v(0, 1.1), v(0.6, 0.85), { n: [0, 0, 1] }) } // dientes
  const z = -0.4; O.mat('vidrio').cuad([-w, 3, z], [w, 3, z], [w, 4.55, z], [-w, 4.55, z]); O.mat('metal', REJA); for (let g = -72; g <= 72; g += 24) cinta(O, g <= 0 ? [[0, 3.12], [Math.sin(g * G) * 1.3, 3.12 + Math.cos(g * G) * 1.3]].sort((a, b) => a[0] - b[0]) : [[0, 3.12], [Math.sin(g * G) * 1.3, 3.12 + Math.cos(g * G) * 1.3]], 0.026, z + 0.03); cinta(O, parte(-90, 90, 8).map(g => [Math.sin(g * G) * 0.55, 3.12 + Math.cos(g * G) * 0.55]), 0.026, z + 0.034)
  O.mat('madera', '#5b3f2a'); O.caja(-w, 2.98, z - 0.02, w, 3.12, z + 0.1, 't'); for (const s of [-1, 1]) { const a = s < 0 ? -w : 0.005; const b = a + w - 0.005; O.cuad([a, 0.03, z], [b, 0.03, z], [b, 2.98, z], [a, 2.98, z]); for (const [y0, y1] of [[0.14, 0.85], [0.97, 1.85], [1.97, 2.86]]) { O.caja(a + 0.09, y0, z, b - 0.09, y1, z + 0.03, 't'); O.caja(a + 0.17, y0 + 0.08, z + 0.03, b - 0.17, y1 - 0.08, z + 0.05, 't') } O.mat('cromo', '#9a7d43').esfera(s * 0.09, 1.05, z + 0.06, 0.03, 6); O.mat('madera', '#5b3f2a') }
  O.mat('cal', '#cfc8ba'); O.caja(-0.95, -0.02, z, 0.95, 0.05, 0.3, 'tb'); O.rotulo('HOTEL', 0, 5.0, 1.02, 0.3, 0.04, { letra: 'palo', fondo: '#e9e3d3', tinta: '#8c2f22', marco: '#8c2f22' })
  O.mat('metal', HIERRO); O.tubo([[0, 4.5, 0.04], [0, 4.57, 0.3], [0, 4.4, 0.4]], 0.014, 5); O.en(0, 4.07, 0.4, 0, () => { O.mat('vidrio', '#f3e6c4').cilindro(0, 0, 0, 0.07, 0.25, 0.11, 6, { tapa: false }); O.mat('metal', HIERRO).cilindro(0, 0.25, 0, 0.14, 0.35, 0.001, 6, { tapa: false }) })
}
function trasera (O) { // la espalda, a la calle de atrás: no hay foto; sigue el sistema de los costados con menos adorno
  const lod = O.lod; O.en(0, 0, -FONDO, Math.PI, () => {
    const c = [-4.4, -2.2, 2.2, 4.4]; const h = [...c.map(x => ({ x: x - 0.5, y: 1.4, w: 1, h: 2.1 })), { x: -0.65, y: 0, w: 1.3, h: 2.7 }]; const a = [-4.4, -1.5, 1.5, 4.4].map(x => ({ x: x - 0.5, y: 6.5, w: 1, h: 1.75 }))
    O.mat('cal', CAL); pared(O, -R, 0, R, lod ? PRET : 9.51, [...h, ...a], { mx: 0.22, my: 0.2, paso: 2.4 }); O.mat('cal', ZOC); for (const [p, q] of [[-R - 0.05, -0.75], [0.75, R + 0.05]]) O.caja(p, -1.2, 0, q, 1.28, 0.05, 'tb'); O.caja(-0.75, -1.2, 0, 0.75, 0, 0.05, 'tid')
    if (lod) { O.mat('vidrio', '#1f2726'); for (const q of [...h, ...a]) O.cuad([q.x, q.y, 0.04], [q.x + q.w, q.y, 0.04], [q.x + q.w, q.y + q.h, 0.04], [q.x, q.y + q.h, 0.04]); return }
    for (const q of h.slice(0, 4)) O.en(q.x, q.y, 0, 0, () => ventanaBaja(O, q.w, q.h, 1))
    O.mat('madera', '#4f5f52').cuad([-0.65, 0, -0.18], [0.65, 0, -0.18], [0.65, 2.7, -0.18], [-0.65, 2.7, -0.18]); for (const s of [-1, 1]) for (const [y0, y1] of [[0.15, 1.2], [1.35, 2.55]]) O.caja(s * 0.325 - 0.23, y0, -0.18, s * 0.325 + 0.23, y1, -0.15, 't'); O.caja(-0.025, 0, -0.18, 0.025, 2.7, -0.13, 't')
    for (const [i, q] of a.entries()) O.en(q.x, q.y, 0, 0, () => { const p = i === 1 || i === 2; O.mat(p ? 'persiana' : 'vidrio', p ? '#4d6555' : undefined).cuad([0, 0, -0.17], [1, 0, -0.17], [1, 1.75, -0.17], [0, 1.75, -0.17]); O.mat('madera', VERDE); for (const [x0, y0, x1, y1] of [[0, 0, 0.06, 1.75], [0.94, 0, 1, 1.75], [0.46, 0, 0.54, 1.75], [0.06, 0, 0.94, 0.06], [0.06, 1.69, 0.94, 1.75]]) O.caja(x0, y0, -0.18, x1, y1, -0.12, 't'); O.mat('cal', OCRE); for (const [x0, y0, x1, y1] of [[-0.13, 0, 0, 1.88], [1, 0, 1.13, 1.88], [0, 1.75, 1, 1.88]]) O.caja(x0, y0, 0, x1, y1, 0.035, 't'); O.mat('cal', '#d9d2c2').caja(-0.18, -0.07, -0.16, 1.18, 0, 0.08, 't') })
    O.mat('cal', CAL); antepecho(O, -R, R); O.mat('cal', CAL2); O.caja(-R - 0.12, 9.5, -0.2, R + 0.12, 9.62, 0.12, 't'); O.caja(-R - 0.07, PRET - 0.08, -0.25, R + 0.07, PRET + 0.03, 0.07); O.mat('metal', '#7b7f7a').cilindro(3.3, 0, 0.09, 0.05, 9.5, 0.05, 6, { tapa: false })
  })
}

// --- torreón: frente a la plaza y dos paños en esviaje (se cortan las visuales de la 145 y la 188); cumbrera paralela a la plaza ---
const AL = 13.42; const CUM = 16.44; const KX = 2.37; const KZ = -7.2 // alero, cumbrera, media cumbrera y su fondo
const ALERO = [[-5.6, -9.25], [-5.9, -6.1], [-3.4, -4.1], [3.4, -4.1], [5.9, -6.1], [5.6, -9.25]] // de izquierda a derecha vistos desde la plaza
const TORRE = [[-5.05, -FONDO], [-5.3, -6.37], [-3.18, -4.68], [3.18, -4.68], [5.3, -6.37], [5.05, -FONDO]]
function torreon (O) {
  const lod = O.lod; const V = { y: 12, w: 1.14, h: 0.95 }
  const hueco = [[], [{ x: -0.42, y: 11.55, w: 1, h: 0.85 }], [{ x: -0.05, ...V }], [{ x: -0.5, y: TERR, w: 0.95, h: 2.1 }], [], [{ x: -3.2, ...V }, { x: 2.1, ...V }]]
  for (let i = 0; i < 6; i++) {
    const [a, b] = [TORRE[i], TORRE[(i + 1) % 6]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const g = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); const hs = hueco[i]; const y0 = i === 5 ? PRET - 0.1 : TERR
    O.en((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, g, () => {
      O.mat('cal', '#f1ede3'); pared(O, -l / 2, y0, l / 2, AL - 0.05, hs, { prof: 0.2, paso: 2.6 })
      for (const h of hs) if (lod) O.mat('vidrio', '#232a29').cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]); else { O.mat('vidrio').cuad([h.x, h.y, -0.16], [h.x + h.w, h.y, -0.16], [h.x + h.w, h.y + h.h, -0.16], [h.x, h.y + h.h, -0.16]); O.mat('madera', VERDE); const q = (a, b, c, e) => O.caja(h.x + a, h.y + b, -0.17, h.x + c, h.y + e, -0.11, 't'); q(0, 0, 0.06, h.h); q(h.w - 0.06, 0, h.w, h.h); q(h.w / 2 - 0.035, 0, h.w / 2 + 0.035, h.h); q(0.06, h.h - 0.06, h.w - 0.06, h.h); q(0.06, 0, h.w - 0.06, h.h > 1.5 ? 0.8 : 0.06) }
    })
    if (!lod && i < 5) { const n = Math.max(2, Math.round(l / 0.8)); for (let k = 0; k <= n; k++) { const d = 0.12 + (l - 0.24) * k / n; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const i0 = O.ind.length; pon(O, 'florido_torre', { x: a[0] + u[0] * d, z: a[1] + u[1] * d, giro: g, partes: /canecillo/ }); quita(O, i0, (n, p) => n[1] > 0.9 || n[0] * Math.sin(g) + n[2] * Math.cos(g) < -0.9) } }
  }
  const i0 = O.ind.length; pon(O, 'florido_torre', { partes: lod ? /alero|remate/ : /alero|limas|remate/, lado: 2.2 }); quita(O, i0, (n, p) => (p[1] > 13.415 && p[1] < 13.425 && n[1] > 0.9) || (p[1] > 13.43 && p[1] < 16.55 && n[1] < -0.2))
  // faldones: canal oscura debajo y cobijas de teja vidriada encima, cortadas en las limas
  const y0 = AL + 0.02
  for (let i = 0; i < 6; i++) {
    const a = ALERO[i]; const b = ALERO[(i + 1) % 6]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const den = [u[1], -u[0]] // den: hacia dentro
    const ancho = i === 2 || i === 5; const ka = i === 5 ? [KX, KZ] : i < 2 ? [-KX, KZ] : i === 2 ? [-KX, KZ] : [KX, KZ]; const kb = ancho ? [-ka[0], KZ] : ka
    O.mat('azulejo', lod ? '#2b3522' : CANAL); if (ancho) O.cuad([a[0], y0, a[1]], [b[0], y0, b[1]], [kb[0], CUM, kb[1]], [ka[0], CUM, ka[1]]); else O.tri([a[0], y0, a[1]], [b[0], y0, b[1]], [ka[0], CUM, ka[1]])
    if (lod) continue
    const T2 = k => { const v = [k[0] - a[0], k[1] - a[1]]; return [v[0] * u[0] + v[1] * u[1], v[0] * den[0] + v[1] * den[1]] }; const [sa, h] = T2(ka); const [sb] = T2(kb); const H = Math.hypot(h, CUM - y0); const D = [den[0] * h / H, (CUM - y0) / H, den[1] * h / H]; const N = [-den[0] * (CUM - y0) / H, h / H, -den[1] * (CUM - y0) / H]
    const nr = Math.round(l / (i === 5 ? 0.34 : 0.235)); const r = 0.066
    for (let k = 0; k < nr; k++) {
      const d = (k + 0.5) * l / nr; const f = d < sa ? d / sa : d > sb ? (l - d) / (l - sb) : 1; const lar = H * Math.min(1, f) - 0.02; if (lar < 0.15) continue
      O.mat('azulejo', TEJA[(k * 7 + i * 3 + (k >> 2)) % 4]); const p0 = [a[0] + u[0] * d - D[0] * 0.07, y0 - D[1] * 0.07 + 0.01, a[1] + u[1] * d - D[2] * 0.07]; const pt = (g, t) => { const c = Math.cos(g) * r; const e = Math.sin(g) * r * 1.15; return [p0[0] + u[0] * c + N[0] * e + D[0] * t, p0[1] + N[1] * e + D[1] * t, p0[2] + u[1] * c + N[2] * e + D[2] * t] }
      const nn = g => [u[0] * Math.cos(g) + N[0] * Math.sin(g), N[1] * Math.sin(g), u[1] * Math.cos(g) + N[2] * Math.sin(g)]; const A = [Math.PI, Math.PI * 0.67, Math.PI * 0.33, 0]; const v0 = (k * 0.37) % 1
      for (let q = 0; q < 3; q++) O.cuad(pt(A[q], 0), pt(A[q + 1], 0), pt(A[q + 1], lar), pt(A[q], lar), { ns: [nn(A[q]), nn(A[q + 1]), nn(A[q + 1]), nn(A[q])], uv: [[0.05, v0], [0.15, v0], [0.15, v0 + lar * 0.62], [0.05, v0 + lar * 0.62]] })
      if (i !== 5) O.cuad(pt(A[0], 0), pt(A[3], 0), pt(A[2], 0), pt(A[1], 0), { n: [-D[0], -D[1], -D[2]] })
    }
  }
  // chimenea de la cocina con su tubo (145)
  O.mat('cal_vieja', '#8b857a').caja(4.3, TERR, -4.6, 4.8, 13.75, -4.1, 'b'); O.mat('metal', '#3a3632').cilindro(5.05, TERR, -4.3, 0.08, 14.9, 0.08, lod ? 4 : 7, { tapa: false })
  if (lod) return
  O.mat('cal', CAL).caja(4.22, 13.75, -4.68, 4.88, 13.85, -4.02)
  // ropa tendida (188)
  O.mat('madera', '#6d5f4c'); for (const x of [-4.9, 4.7]) O.caja(x - 0.03, TERR, 0.77, x + 0.03, TERR + 1.35, 0.83, 'b'); O.mat('metal', '#6b6a64').caja(-4.9, TERR + 1.28, 0.795, 4.7, TERR + 1.29, 0.805, 'id')
  for (const [x, w, h, c] of [[-4.2, 1.5, 1.05, '#eeeae0'], [-2.6, 0.6, 0.75, '#6e88a0'], [1.2, 1.6, 1.1, '#f0ede4'], [3, 0.55, 0.8, '#c9a27c'], [3.7, 0.7, 0.7, '#e9e4d8']]) { O.mat('tela', c); const y = TERR + 1.3; const p = [[x, y - h, 0.86], [x + w, y - h, 0.83], [x + w, y, 0.8], [x, y, 0.8]]; O.cuad(...p); O.cuad(p[1], p[0], p[3], p[2]) }
}
function azotea (O) { const p = []; const n = O.lod ? 8 : 16; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; p.push([Math.sin(a) * 5.85, Math.cos(a) * 5.85]) } p.push([5.85, -FONDO + 0.1], [-5.85, -FONDO + 0.1]); O.mat('azotea').poligono(p.reverse(), TERR) }

// --- toldos de lona, a distinta altura como en la 191 ---
function toldos (O) {
  const rs = R + 0.12; const Y = 4.62
  if (!O.lod) { O.mat('metal', HIERRO); dobla(O, 0, rs, () => cajas(O, -3 * L - 0.1, Y - 0.015, -0.015, 3 * L + 0.1, Y + 0.02, 0.02, 't', 18)) } // hierro corrido del que cuelgan
  for (const [k, vuelo, cae] of [[-5, 0, 0], [-3, 0, 0], [-1, 0, 0], [1, 0, 0], [3, 0, 0], [5, 0, 0]]) { // recogidos, como en la 145; con vuelo y caída salen echados, como en la 62 y la 191
    const a = k * T / 2; const z0 = rs * Math.cos(1.25 / rs); const w = 1.36; O.en(Math.sin(a) * z0, 0, Math.cos(a) * z0, a, () => {
      if (!vuelo) { O.mat('tela', LONA); if (O.lod) return; O.gira('z', Math.PI / 2, () => { O.cilindro(0, -w, 0, 0.065, w, 0.065, 7, { tapa: false }); disco(O, 0, w, 0, 0.065, 7); disco(O, 0, -w, 0, 0.065, 7, -1) }, [0, Y + 0.03, 0.07]); O.mat('metal', HIERRO); for (const s of [-1, 1]) O.tubo([[s * (w + 0.04), Y - 0.1, 0.1], [s * (w + 0.04), 3.05, 0.1]], 0.013, 4); return }
      const nx = O.lod ? 1 : 4; const ny = O.lod ? 1 : 4; const P = (i, j) => { const u = i / nx; const t = j / ny; const b = Math.sin(Math.PI * t); const e = 1 - Math.pow(2 * u - 1, 2); return [-w + 2 * w * u, Y - cae * t - (O.lod ? 0 : b * (0.05 + 0.05 * e)) - e * t * t * 0.03, 0.03 + (vuelo - 0.03) * t] }
      O.mat('tela', k === -3 ? '#e2d8bf' : LONA); const S = 0.17
      for (let i = 0; i < nx; i++) for (let j = 0; j <= ny; j++) { const A = P(i, j); const B = P(i + 1, j); const F = j < ny; const C = F ? P(i + 1, j + 1) : [B[0], B[1] - S - (i % 2 ? 0.02 : 0), B[2] + 0.01]; const D = F ? P(i, j + 1) : [A[0], A[1] - S - (i % 2 ? 0 : 0.02), A[2] + 0.01]; const n = F ? [0, vuelo, cae] : [0, 0, 1]; const uv = F ? [[D[0], j + 1], [C[0], j + 1], [B[0], j], [A[0], j]] : undefined; O.cuad(D, C, B, A, { n, uv }); O.cuad(C, D, A, B, { n: n.map(v => -v), uv: uv && [uv[1], uv[0], uv[3], uv[2]] }) }
      if (O.lod) return; O.mat('metal', HIERRO); const f = P(0, ny); O.caja(-w - 0.05, f[1] - 0.03, vuelo - 0.03, w + 0.05, f[1] - 0.005, vuelo - 0.005); for (const s of [-1, 1]) O.tubo([[s * (w + 0.02), 3.0, 0.0], [s * (w + 0.02), f[1] - 0.02, vuelo - 0.02]], 0.014, 4)
    })
  }
}

// --- acera en anillo de 2,5 m con bordillo ---
function acera (O) {
  const lod = O.lod; const cont = d => { const p = []; const e = 0.8 * Math.max(0, d / 2.5); const z = lod ? [-10, -5] : [-10, -7.5, -5, -2.5]; const n = lod ? 9 : 26; const r = R + d
    const m = -ACERA - d; p.push([0, m], [-r / 2, m], [-r + e, m], [-r, m + e]); for (const q of z) if (q > m + e + 0.1) p.push([-r, q]); else p.push([-r, m + e]); for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; p.push([Math.sin(a) * r, Math.cos(a) * r]) } for (const q of [...z].reverse()) p.push([r, Math.max(q, m + e)]); p.push([r, m + e], [r - e, m], [r / 2, m]); return p }
  const D = lod ? [0, 2.5] : [-0.5, 0.9, 2.26]; const an = (p, q, y, y2 = y) => { for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length; const v = [[q[i][0], y2, q[i][1]], [q[j][0], y2, q[j][1]], [p[j][0], y, p[j][1]], [p[i][0], y, p[i][1]]]; if (Math.hypot(v[0][0] - v[1][0], v[0][2] - v[1][2]) < 1e-3 && Math.hypot(v[2][0] - v[3][0], v[2][2] - v[3][2]) < 1e-3 && y === y2) continue; O.cuad(...v) } }
  O.mat('losa', '#bcb4a4'); { const p = [[-R - 0.1, -ACERA - 0.1], [R + 0.1, -ACERA - 0.1], [R + 0.1, -FONDO], [-R - 0.1, -FONDO]]; O.cuad([p[0][0], 0, p[0][1]].map(v => v), [p[3][0], 0, p[3][1]], [p[2][0], 0, p[2][1]], [p[1][0], 0, p[1][1]]) } for (let i = 0; i < D.length - 1; i++) an(cont(D[i]), cont(D[i + 1]), 0)
  O.mat('hormigon', '#b9b3a6'); if (!lod) { an(cont(2.26), cont(2.47), 0.004); an(cont(2.47), cont(2.5), 0.004, -0.03); an(cont(2.5), cont(2.51), -0.03, -1.1) } else an(cont(2.5), cont(2.51), 0, -1.1)
}

// --- terraza del café ---
function silla (O, tinte) {
  O.mat('madera', tinte); O.caja(-0.2, 0.44, -0.19, 0.2, 0.475, 0.21, 't'); for (const y of [0.62, 0.78]) O.caja(-0.19, y, -0.225, 0.19, y + 0.09, -0.2, 'idb')
  for (const s of [-1, 1]) { const x = s * 0.185; O.caja(x - 0.017, 0, -0.235, x + 0.017, 0.9, -0.2, 'b'); O.en(0, 0, 0.183, 0, () => varilla(O, x, 0, 0.44, 0.021, 1)); { const p = [[x, 0.19, -0.2], [x, 0.19, 0.165], [x, 0.22, 0.165], [x, 0.22, -0.2]]; O.cuad(...p); O.cuad(p[1], p[0], p[3], p[2]) } }
}
function velador (O, i) {
  O.mat('liso', '#ebe8e0').cilindro(0, 0.72, 0, 0.32, 0.75, 0.32, 12, { tapa: false }); disco(O, 0, 0.75, 0, 0.32, 12); disco(O, 0, 0.72, 0, 0.32, 6, -1); O.mat('metal', '#2e3432').cilindro(0, 0.06, 0, 0.028, 0.72, 0.022, 6, { tapa: false }); for (let k = 0; k < 3; k++) O.en(0, 0, 0, k * 2.094 + i, () => { O.caja(-0.018, 0, 0, 0.018, 0.035, 0.25, 'tb'); O.cuad([-0.018, 0.035, 0.25], [0.018, 0.035, 0.25], [0.018, 0.16, 0.02], [-0.018, 0.16, 0.02]) })
  if (i % 3 === 0) { O.mat('vidrio', '#6d8f86').cilindro(0.08, 0.75, 0.06, 0.032, 0.98, 0.014, 6, { tapa: false }); O.mat('azulejo', '#f4f2ea').cilindro(-0.1, 0.75, -0.03, 0.03, 0.81, 0.04, 6, { tapa: false }); disco(O, -0.1, 0.8, -0.03, 0.038, 5) } else if (i % 3 === 1) { O.mat('azulejo', '#f4f2ea'); for (const s of [-1, 1]) { O.cilindro(s * 0.12, 0.75, s * 0.05, 0.03, 0.81, 0.04, 6, { tapa: false }); disco(O, s * 0.12, 0.8, s * 0.05, 0.038, 5) } }
}
function terraza (O, azar) {
  if (O.lod) return; const e = (a, b) => a + (b - a) * azar(); const col = ['#7a5a3a', '#7a5a3a', '#6a7f70', '#8a6a45']; let i = 0
  for (const [g, r] of [[-68, 7.45], [-50, 7.55], [-33, 7.4], [6, 7.5], [21, 7.35], [38, 7.6], [55, 7.45], [72, 7.5]]) {
    const a = g * G; O.en(Math.sin(a) * r, 0, Math.cos(a) * r, a, () => { velador(O, i); const n = i % 3 === 1 ? 3 : 2; const b = e(0.4, 1.2); for (let k = 0; k < n; k++) { const t = b + k * 6.283 / n + e(-0.25, 0.25); const d = e(0.5, 0.64); O.en(Math.sin(t) * d, 0, Math.cos(t) * d, t + Math.PI + e(-0.3, 0.3), () => silla(O, col[(i + (k === 2 ? 1 : 0)) % 4])) } }); i++
  }
}

export function construye (M, { azar }) {
  const O = new Malla(M.lod)
  for (const f of [acera, arcada, proaAlta, o => { costado(o, -1); costado(o, 1) }, trasera, azotea, torreon, toldos, o => terraza(o, azar)]) f(O)
  const q = i => O.pos.slice(O.ind[i] * 3, O.ind[i] * 3 + 3); const ind = [] // fuera los triángulos sin área (esquinas de la acera, claves de los arcos)
  for (let i = 0; i < O.ind.length; i += 3) { const [a, b, c] = [q(i), q(i + 1), q(i + 2)]; const u = b.map((v, j) => v - a[j]); const w = c.map((v, j) => v - a[j]); if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) > 1e-6) ind.push(O.ind[i], O.ind[i + 1], O.ind[i + 2]) }
  O.ind = ind
  M.une(O, (m, pega) => m.en(0, ALZA, 0, 0, pega))
}
