// Junta Municipal de Alhucemas (en 1965, Municipalidad). Foto 94: soportal corrido de arcos peraltados sobre pilares oscuros, que dobla por el
// costado izquierdo; torre a ras de fachada con ventana triple entre dos machones, terraza con barandilla y cuerpos retranqueados.
// Alturas y huecos salen de ajustar la cámara de la foto 94 (error medio 0,7 píxeles); la vista 4 es esa cámara.
import { pon } from '../bob.mjs'
export const id = 'junta'
export const huella = [[-15, -15.5], [15, -15.5], [15, 1], [-15, 1]]
export const vistas = [
  { desde: [-23, 2.2, 26], a: [-0.6, 3.6, -1], fov: 38, hora: 17, foto: 94 },
  { desde: [3, 1.7, 15], a: [2, 4.6, 0], fov: 58, hora: 11 },
  { desde: [-13.5, 1.9, -1.6], a: [0, 2, -1.6], fov: 65, hora: 17 },
  { desde: [26, 19, -34], a: [0, 3, -7], fov: 48, hora: 10 },
  { desde: [-45.3, 0.9, 46.8], a: [-32.1, 1.55, 31.8], fov: 19, hora: 17, foto: 94 },
  { desde: [-6.2, 1.65, 3.2], a: [1.2, 2.9, -0.4], fov: 60, hora: 16 }
]
export const luces = [[2.05, 4.3, -1.6, 1.3], [-6, 4.3, -1.6, 1], [-12.2, 4.3, -1.6, 1], [10, 4.3, -1.6, 1]]

const CAL = '#f6f2e8'; const RECERCO = '#fffdf6'; const PIE = '#e9e4d6'; const VERDE = '#3f6350'; const HIERRO = '#23282a'

// --- utilidades que comparten los tres edificios oficiales (las usan también correos.mjs y mezquita.mjs) ---
// Alero o tejadillo de teja sobre canecillos, en el plano z=0 de un muro: el borde vuela `vuelo` a la altura y, y la teja sube `sube` hasta el muro.
export function alero (M, x0, x1, y, { vuelo = 0.7, sube = 0.35, teja = '#a9674a', madera = '#4a3222', cada = 0.42, grueso = 0.07, can = true, lados = 'id', boca = true, bi = 0, bd = 0, boquilla = '#2b1a12' } = {}) { // bi, bd: lo que el borde dobla la esquina por cada lado (limatesa); boquilla: color del hueco de las cobijas (claro si van tapadas con mortero)
  const X0 = x0 - bi; const X1 = x1 + bd
  const g = M.lod ? 0 : grueso
  M.mat('teja', teja).cuad([X0, y + g, vuelo], [X1, y + g, vuelo], [x1, y + g + sube, 0], [x0, y + g + sube, 0])
  M.mat('madera', madera).cuad([x0, y, 0], [x1, y, 0], [X1, y, vuelo], [X0, y, vuelo])
  if (M.lod) return
  M.cuad([X0, y, vuelo], [X1, y, vuelo], [X1, y + g, vuelo], [X0, y + g, vuelo])
  M.mat('teja', teja)
  if (!bd && lados.includes('d')) M.cuad([x1, y, vuelo], [x1, y, 0], [x1, y + g + sube, 0], [x1, y + g, vuelo])
  if (!bi && lados.includes('i')) M.cuad([x0, y, 0], [x0, y, vuelo], [x0, y + g, vuelo], [x0, y + g + sube, 0])
  if (boca) { // bocas de las cobijas: medio cañón que asoma en el borde
    const n = Math.max(2, Math.round((X1 - X0) / 0.2)); const p = (X1 - X0) / n; const r = p * 0.36; const s = sube / vuelo
    for (let i = 0; i < n; i++) {
      const c = X0 + p * (i + 0.5); const q = [[-r, 0], [-r * 0.6, r * 0.85], [r * 0.6, r * 0.85], [r, 0]]; const L = 0.34; const z1 = vuelo + 0.05; const z0 = z1 - L; const yy = z => y + g + (vuelo - z) * s
      M.mat('teja', teja); for (let j = 0; j < 3; j++) { const [a, b] = [q[j + 1], q[j]]; M.cuad([c + b[0], yy(z1) + b[1], z1], [c + b[0], yy(z0) + b[1] * 0.3, z0], [c + a[0], yy(z0) + a[1] * 0.3, z0], [c + a[0], yy(z1) + a[1], z1], { n: [j === 0 ? -0.8 : j === 2 ? 0.8 : 0, 0.7, 0.2] }) }
      M.mat('madera', boquilla).cuad(...q.map(v => [c + v[0], yy(z1) + v[1], z1 - 0.002]).reverse())
    }
  }
  if (can) { M.mat('madera', madera); const n = Math.max(1, Math.round((x1 - x0) / cada)); for (let i = 0; i <= n; i++) { const c = x0 + 0.07 + (x1 - x0 - 0.14) * i / n; const h = 0.16; M.caja(c - 0.05, y - h, 0, c + 0.05, y, vuelo * 0.55, 'at'); M.caja(c - 0.05, y - h * 0.55, vuelo * 0.55, c + 0.05, y, vuelo * 0.88, 'at') } }
}
// Recerco en relieve que sigue el contorno de un hueco de medio punto o herradura (banda de ancho g, saliente s)
export function arquivolta (M, h, { g = 0.1, s = 0.019, color = RECERCO, jambas = true, n = 12, q = h.arco === 'herradura' ? 0.42 : 0 } = {}) {
  if (M.lod) return
  M.mat('cal', color); const r = h.w / 2; const cx = h.x + r; const cy = h.y + h.h - r; const v = r * Math.cos(q)
  const L = []; for (let i = 0; i <= n; i++) { const t = -q + i / n * (Math.PI + 2 * q); L.push([[cx + Math.cos(t) * r, cy + Math.sin(t) * r], [cx + Math.cos(t) * (r + g), cy + Math.sin(t) * (r + g)]]) }
  if (jambas) { L.unshift([[cx + v, h.y], [cx + r + g, h.y]]); L.push([[cx - v, h.y], [cx - r - g, h.y]]) }
  for (let i = 0; i < L.length - 1; i++) { const [a, A] = L[i]; const [b, B] = L[i + 1]; M.cuad([...a, s], [...A, s], [...B, s], [...b, s], { n: [0, 0, 1] }); M.cuad([...A, s], [...A, 0], [...B, 0], [...B, s]) }
}
// (los relieves pegados al muro se quedan en 19 mm: con más, la sombra de contacto del muro de debajo sale negra)
// Corre un perfil [[saliente,y]...] (de abajo arriba) por un camino [[x,z]...]; fuera = derecha del avance (de frente: de izquierda a derecha)
export function corre (M, pts, camino, cerrado = false) {
  const n = camino.length; const d = i => { const a = camino[(i + n) % n]; const b = camino[(i + 1 + n) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  const q = camino.map((p, i) => { const a = cerrado || i > 0 ? d(i - 1) : d(i); const b = cerrado || i < n - 1 ? d(i) : d(i - 1); const s = [a[0] + b[0], a[1] + b[1]]; const k = 2 / Math.max(0.3, s[0] * s[0] + s[1] * s[1]); return s => [p[0] + (a[0] + b[0]) * k * s, p[1] + (a[1] + b[1]) * k * s] })
  for (let i = 0; i < (cerrado ? n : n - 1); i++) for (let j = 0; j < pts.length - 1; j++) { const [A, B] = [q[i], q[(i + 1) % n]]; const V = (f, [s, y]) => { const p = f(s); return [p[0], y, p[1]] }; M.cuad(V(A, pts[j]), V(B, pts[j]), V(B, pts[j + 1]), V(A, pts[j + 1])) }
}
export const vuelta = R => [R[0], R[3], R[2], R[1]] // planta [x0z0,x1z0,x1z1,x0z1] recorrida con lo de fuera a la derecha
export const cornisa = (M, camino, y, { sale = 0.12, alto = 0.2, color = CAL, cerrado = false } = {}) => { M.mat('cal', color); corre(M, M.lod ? [[0, y], [sale, y + alto * 0.6], [sale, y + alto], [0, y + alto]] : [[0, y], [sale * 0.35, y + alto * 0.15], [sale * 0.45, y + alto * 0.4], [sale, y + alto * 0.65], [sale, y + alto], [-0.02, y + alto + 0.012]], camino, cerrado) }
// Muro con huecos; de lejos se parte en dos franjas y empieza en el zócalo (pie), para que la sombra del alero o del suelo no tiña todo el paño
export function pared (M, color, a, y0, b, y1, H = [], { pie = 0, ...o } = {}) {
  M.mat('cal', color); if (!M.lod) return M.muro(a, y0, b, y1, H, o)
  const y = pie ? pie + 0.01 : y0; const c = y1 - y > 2.4 ? [y, y1 - 1.2, y1] : [y, y1]; for (let i = 1; i < c.length; i++) M.cuad([a, c[i - 1], 0], [b, c[i - 1], 0], [b, c[i], 0], [a, c[i], 0]); return M
}
// Marco liso rectangular en relieve alrededor de un hueco
export function marco (M, x, y, w, h, { g = 0.12, s = 0.019, color = RECERCO, capa = 'cal' } = {}) {
  if (M.lod) return; M.mat(capa, color)
  for (const [a, b, c, d] of [[x - g, y - g, x, y + h + g], [x + w, y - g, x + w + g, y + h + g], [x, y + h, x + w, y + h + g], [x, y - g, x + w, y]]) M.caja(a, b, 0, c, d, s, 't')
}
export const paño = (M, h, z = 0.03) => M.cuad([h.x, h.y, z], [h.x + h.w, h.y, z], [h.x + h.w, h.y + h.h, z], [h.x, h.y + h.h, z])

// Celosía: rejilla de listones en diagonal sobre un paño de x,y,w,h en el plano z (sólo la cara de fuera, con canto fingido)
export function celosia (M, x, y, w, h, z, { color = '#4a3222', paso = 0.17, g = 0.026, fondo = true } = {}) {
  if (M.lod) return
  if (fondo) M.mat('liso', '#15181a').cuad([x, y, z - 0.05], [x + w, y, z - 0.05], [x + w, y + h, z - 0.05], [x, y + h, z - 0.05])
  M.mat('madera', color); const d = g * 0.71
  for (const s of [1, -1]) for (let k = paso / 2; k < w + h; k += paso) { // recta u + v = k, espejada para la otra diagonal
    const u0 = Math.max(0, k - h); const u1 = Math.min(w, k); if (u1 - u0 < 0.03) continue
    const p = u => [x + (s > 0 ? u : w - u), y + k - u]; const a = p(u0); const b = p(u1); const zz = z + (s > 0 ? 0 : 0.012)
    const q = [[b[0] - d * s, b[1] - d, zz], [b[0] + d * s, b[1] + d, zz], [a[0] + d * s, a[1] + d, zz], [a[0] - d * s, a[1] - d, zz]]; M.cuad(...(s > 0 ? q : q.reverse()), { n: [0, 0, 1] })
  }
}
// Barandilla de la foto 94: tramos de barrotes que alternan con recuadros de rombo. De (x0) a (x1) en el plano z=0, suelo en y
export function barandaRombos (M, x0, x1, y, { alto = 0.92, color = HIERRO, modulo = 1.75 } = {}) {
  M.mat('metal', color); const b = (a, c, d, e, g = 0.016) => M.caja(a, c, -g, d, e, g)
  b(x0, y + alto - 0.045, x1, y + alto, 0.026); if (M.lod) { b(x0, y + 0.3, x1, y + 0.34); return }
  b(x0, y + 0.1, x1, y + 0.13); b(x0, y + alto - 0.2, x1, y + alto - 0.175, 0.012)
  const n = Math.max(1, Math.round((x1 - x0) / modulo)); const p = (x1 - x0) / n
  for (let i = 0; i < n; i++) {
    const a = x0 + p * i; const m = p * 0.5; const t = y + alto - 0.2; const f = y + 0.12
    for (const c of [a + 0.02, a + 0.14, a + m - 0.14, a + m]) M.caja(c - 0.012, y, -0.012, c + 0.012, y + alto - 0.03, 0.012, 'ab')
    for (let k = 1; k < 4; k++) { const yy = f + (t - f) * k / 4; b(a + m, yy - 0.01, a + p, yy + 0.01, 0.01) } // recuadro de barras tendidas
    const X = a + 0.14; const X1 = a + m - 0.14; const cx = (X + X1) / 2; const cy = (t + f) / 2 // rombo
    for (const [u, v, w, q] of [[X, cy, cx, t], [cx, t, X1, cy], [X1, cy, cx, f], [cx, f, X, cy]]) M.tubo([[u, v, 0], [w, q, 0]], 0.0121, 4)
  }
  M.caja(x1 - 0.02, y, -0.02, x1 + 0.02, y + alto, 0.02, 'b')
}

// Soportal: muro de arcos con grueso (cara de fuera, jambas y cara de dentro)
function arcada (M, x0, x1, alto, H, grueso) {
  pared(M, CAL, x0, -1, x1, alto - 0.15, H, { prof: grueso, paso: 2.6, pie: 0.42 }) // la cornisa tapa los últimos 15 cm
  if (M.lod) { M.mat('liso', '#3a3630'); for (const h of H) { const r = h.w * 0.29; paño(M, { x: h.x, y: h.y, w: h.w, h: h.h - r }); M.cuad([h.x, h.y + h.h - r, 0.03], [h.x + h.w, h.y + h.h - r, 0.03], [h.x + h.w - r, h.y + h.h, 0.03], [h.x + r, h.y + h.h, 0.03]) } return }
  M.en(0, 0, -grueso, Math.PI, () => M.mat('cal', '#efeadd').muro(-x1, 0, -x0, alto - 0.35, H.map(h => ({ ...h, x: -h.x - h.w })), { prof: 0.01, paso: 2.6 }))
}
// Soportal de la calle: murete, extremos macizos y, por encima de los pilares, el muro de arcos modelado con Bob
function soportal (M, H, S, T) {
  const a = H[0].x; const u = H[H.length - 1]; const b = u.x + u.w; const c = H.find(h => h.puerta); const Y = 2.95
  if (M.lod) { pared(M, CAL, -15, -1, 15, T - 0.15, [], { pie: 0.42 }); M.mat('liso', '#59665f'); paño(M, { x: a, y: 0.55, w: b - a, h: Y - 0.55 }); M.mat('liso', '#a29d92'); for (const h of H) { const r = h.w * 0.29; const y = h.y + h.h; M.cuad([h.x, Y, 0.03], [h.x + h.w, Y, 0.03], [h.x + h.w, y - r, 0.03], [h.x, y - r, 0.03]); M.cuad([h.x, y - r, 0.03], [h.x + h.w, y - r, 0.03], [h.x + h.w - r, y, 0.03], [h.x + r, y, 0.03]) } return }
  const o = { prof: 0.5, paso: 2.6 }; M.mat('cal', CAL); M.muro(-15, -1, 15, S, [], o); M.muro(-15, S, a, Y, [], o); M.muro(b, S, 15, Y, [], o); M.muro(a, S, c.x, 0.52, [], o); M.muro(c.x + c.w, S, b, 0.52, [], o)
  M.cuad([a, S, 0], [a, S, -0.5], [a, Y, -0.5], [a, Y, 0]); M.cuad([b, S, -0.5], [b, S, 0], [b, Y, 0], [b, Y, -0.5])
  M.en(0, 0, -0.5, Math.PI, () => { M.mat('cal', '#efeadd'); M.muro(-a, S, 15, Y, [], o); M.muro(-15, S, -b, Y, [], o); M.muro(-c.x, S, -a, 0.52, [], o); M.muro(-b, S, -c.x - c.w, 0.52, [], o) })
  M.mat('hormigon', '#d8d1c0'); for (const [p, q] of [[a, c.x], [c.x + c.w, b]]) M.caja(p, 0.5, -0.53, q, 0.55, 0.035, p === a ? 'bi' : 'bd')
  M.mat('cal', CAL); for (const x of [c.x, c.x + c.w]) M.caja(x - 0.004, S, -0.5, x + 0.004, 0.5, 0, 'abft')
  pon(M, 'junta_arcada', { lado: 2.6 })
  for (let i = 0; i < H.length - 1; i++) { const x = (H[i].x + H[i].w + H[i + 1].x) / 2; pon(M, 'junta_pilar', { x, y: 0.55, z: -0.25, partes: H[i].puerta || H[i + 1].puerta ? /^b_/ : /^a_/ }) }
}

export function construye (M, { P }) {
  const cerca = !M.lod; const T = 5.55; const S = 0.3 // terraza, suelo del soportal
  // Ritmo medido en la foto 94: arco grande en la esquina, cuatro medianos, arco central mayor y otros cuatro medianos
  const H = [{ w: 2.3, h: 4.72 }]; const X = [-13.1]; let x = -13.1 + 2.3 + 0.75
  for (let i = 0; i < 4; i++) { X.push(x); H.push({ w: 1.85, h: 4.26 }); x += 1.85 + 0.7 } x += 0.45
  X.push(x); H.push({ w: 2.9, h: 4.67, puerta: 1 }); x += 2.9 + 1.15
  for (let i = 0; i < 4; i++) { X.push(x); H.push({ w: 1.85, h: 4.26 }); x += 1.85 + 0.7 }
  H.forEach((h, i) => { h.x = X[i]; h.y = h.puerta ? S : 0.55; h.h -= h.y; h.arco = 'medio'; h.pasos = 16 })
  const cx = H[5].x + 1.45 // eje de la torre
  soportal(M, H, S, T)
  if (cerca) {
    M.mat('hormigon', '#c9c1b0'); for (let i = 0; i < 2; i++) M.caja(cx - 1.75 - 0.3 * i * -1 - 0.3, -0.6, 0, cx + 1.75 + 0.3 - 0.3 * i, 0.15 * (i + 1), 0.72 - 0.34 * i, 'bt')
  }
  M.mat('cal', PIE).caja(-15.03, -1, 0, cx - 1.75, 0.42, 0.04, 'bt'); M.caja(cx + 1.75, -1, 0, 15.03, 0.42, 0.04, 'bt')
  // costado izquierdo: el soportal da la vuelta
  const HL = [-12.1, -9.9, -7.7, -5.5].map(x => ({ x, y: 0.55, w: 1.16, h: 3.64, arco: 'medio', pasos: 14 })); HL.push({ x: -2.5, y: 0.55, w: 1.7, h: 4.06, arco: 'medio', pasos: 16 })
  M.en(-15, 0, 0, -Math.PI / 2, () => { arcada(M, -15, 0, T, HL, 0.5); M.mat('cal', PIE).caja(-15, -1, 0, 0.04, 0.42, 0.04, 'bt'); if (cerca) for (const h of HL) { M.mat('hormigon', '#cfc8b8').caja(h.x, 0.55, -0.54, h.x + h.w, 0.6, 0.05, ''); P.rejaPlana(M, h.x, 0.6, h.w, 0.62, -0.25) } })
  // costado derecho y trasera, cerrados
  const vent = (l, y, w, h) => l.map(x => ({ x, y, w, h }))
  const HR = [...vent([1.8, 5.2, 8.6, 12], 1.35, 1.1, 1.7)]
  M.en(15, 0, 0, Math.PI / 2, () => { pared(M, CAL, 0, -1, 15, T, HR, { pie: 0.42 }); for (const h of HR) P.ventana(M, h, { tipo: 'persiana', postigo: VERDE, reja: true, bajada: 0.5 }); for (const h of HR) marco(M, h.x, h.y, h.w, h.h); M.mat('cal', PIE).caja(-0.03, -1, 0, 15, 0.42, 0.04, 'bt') })
  const HB = [...vent([-13, -9.6, -6.2, 3.4, 6.8, 10.2], 1.35, 1.1, 1.7), { x: -1.3, y: 0.1, w: 1.5, h: 2.7 }]
  M.en(0, 0, -15, Math.PI, () => { pared(M, CAL, -15, -1, 15, T, HB); HB.forEach(h => h.y > 1 ? P.ventana(M, h, { tipo: 'persiana', postigo: VERDE, reja: true, bajada: 0.35 }) : P.puerta(M, h, { color: VERDE, montante: 0.6, reja: true })) })
  // interior del soportal: suelo, techo y fachada de dentro
  const F = -3.4; const I = -12.2
  if (cerca) {
    M.mat('losa', '#c7b8a2'); for (let i = 0; i < 6; i++) M.cuad([-15 + i * 5, S, -0.0], [-10 + i * 5, S, 0], [-10 + i * 5, S, F], [-15 + i * 5, S, F]); M.cuad([-15, S, F], [I, S, F], [I, S, -15], [-15, S, -15])
    M.mat('cal', '#eee9dc'); for (let i = 0; i < 6; i++) M.cuad([-15 + i * 5, T - 0.35, F], [-10 + i * 5, T - 0.35, F], [-10 + i * 5, T - 0.35, -0.5], [-15 + i * 5, T - 0.35, -0.5]); M.cuad([-15, T - 0.35, -15], [I, T - 0.35, -15], [I, T - 0.35, F], [-15, T - 0.35, F])
    M.en(0, S, F, 0, () => {
      const D = [{ x: cx - 1.1, y: 0, w: 2.2, h: 3.5, arco: 'medio' }]; for (const q of [-10.4, -5.0, 6.7, 11.8]) D.push({ x: q, y: 0, w: 1.25, h: 2.6 }); for (const q of [-7.9, -2.5, 4.2 + 0.2, 9.2]) D.push({ x: q, y: 1, w: 1.2, h: 1.6 })
      M.mat('cal', '#f1ecdf').muro(I, 0, 15, T - S - 0.35, D, { paso: 3 })
      D.forEach((h, i) => i === 0 ? P.puerta(M, h, { color: '#5b3b24', montante: 0.95, paneles: 4 }) : h.y ? P.ventana(M, h, { tipo: 'vidriera', color: VERDE, reja: true }) : P.puerta(M, h, { color: VERDE, montante: 0.5, cristal: i % 2 === 0 }))
      // zócalo alto y oscuro hasta la línea de los capiteles (foto 94: por debajo de ella todo el fondo del soportal es oscuro)
      const Z = 2.25; const orden = [...D].sort((p, q) => p.x - q.x); M.mat('azulejo', '#5f766c'); let a = I; const paños = []; for (const h of orden) { paños.push([a, 0, h.x - 0.05, Z]); if (h.y) paños.push([h.x - 0.05, 0, h.x + h.w + 0.05, h.y - 0.06]); a = h.x + h.w + 0.05 } paños.push([a, 0, 15, Z])
      for (const [p, y, q, t] of paños) { M.mat('azulejo', '#5f766c').caja(p, y, 0, q, t, 0.019, 'tb'); if (t === Z) M.mat('azulejo', '#39473f').caja(p, t, 0, q, t + 0.07, 0.03, 't') }
      M.rotulo('SECRETARÍA', -9.77, 2.99, 1.5, 0.26, 0.03, { letra: 'palo', fondo: '#e9e2cf', tinta: '#2b3a4a', marco: '#2b3a4a' }); M.rotulo('الكتابة العامة', -9.77, 3.28, 1.5, 0.26, 0.03, { letra: 'naskh', fondo: '#e9e2cf', tinta: '#2b3a4a' })
      M.rotulo('ESTADO CIVIL', 7.32, 2.99, 1.5, 0.26, 0.03, { letra: 'palo', fondo: '#e9e2cf', tinta: '#2b3a4a', marco: '#2b3a4a' }); M.rotulo('الحالة المدنية', 7.32, 3.28, 1.5, 0.26, 0.03, { letra: 'naskh', fondo: '#e9e2cf', tinta: '#2b3a4a' })
    })
    M.en(I, S, F, -Math.PI / 2, () => { const D = [{ x: -10.6, y: 0, w: 1.2, h: 2.6 }, { x: -7.4, y: 1, w: 1.2, h: 1.6 }, { x: -3.6, y: 1, w: 1.2, h: 1.6 }]; M.mat('cal', '#f1ecdf').muro(-11.6, 0, 0, T - S - 0.35, D); D.forEach(h => h.y ? P.ventana(M, h, { color: VERDE, reja: true }) : P.puerta(M, h, { color: VERDE, montante: 0.5 })) })
    M.en(14.98, S, 0, -Math.PI / 2, () => M.mat('cal', '#efeadd').cuad([F, 0, 0], [0, 0, 0], [0, T - S - 0.35, 0], [F, T - S - 0.35, 0])); M.en(0, S, -14.98, 0, () => M.cuad([-15, 0, 0], [I, 0, 0], [I, T - S - 0.35, 0], [-15, T - S - 0.35, 0])) // testeros
    for (const q of [-12.2, -6, cx, 10]) { M.mat('metal', HIERRO).tubo([[q, T - 0.35, -1.9], [q, T - 0.85, -1.9]], 0.012, 4); M.en(q, T - 1.15, -1.9, 0, () => { M.mat('liso', '#fff3d2').torno([[0.02, 0], [0.13, 0.08], [0.15, 0.2], [0.05, 0.32]], 8) }) } // globos
  }
  // terraza y su barandilla (retirada 12 cm del borde)
  const tx0 = cx - 4.92; const tx1 = cx + 4.92; const a0 = -10.95; const a1 = 12.7; const zc = -2.6 // cuerpos altos retranqueados
  M.mat('azotea', '#b58a70').poligono([[-15, -15], [15, -15], [15, 0], [-15, 0]], T)
  cornisa(M, [[-15, -15], [-15, 0], [tx0, 0]], T - 0.15, { sale: 0.1, alto: 0.16 }), cornisa(M, [[tx1, 0], [15, 0], [15, -15]], T - 0.15, { sale: 0.1, alto: 0.16 })
  const ba = (p, g, l) => M.en(p[0], T, p[1], g, () => barandaRombos(M, 0, l, 0))
  ba([-14.88, -0.12], 0, tx0 + 14.88); ba([tx1, -0.12], 0, 14.88 - tx1); ba([-14.88, -14.88], -Math.PI / 2, 14.76); ba([14.88, -0.12], Math.PI / 2, 14.76)
  // cuerpos altos: muro, alero de teja con canecillos y pretil liso por encima
  const alto = 8.8; const pret = 9.72; const canes = (p, q) => { if (!cerca) return; const n = Math.round((q - p) / 0.46); for (let i = 0; i <= n; i++) pon(M, 'junta_canecillo', { x: p + 0.08 + (q - p - 0.16) * i / n, y: alto, partes: /chico/ }) }
  const cuerpo = (x0, x1, izq) => {
    const D = (izq ? [x0 + 1.1, x0 + 3.4, x0 + 5.65] : [x0 + 0.9, 10.75]).map(x => ({ x, y: T, w: 1.12, h: 2.68, arco: 'medio' }))
    M.en(0, 0, zc, 0, () => { pared(M, CAL, x0, T, x1, alto, D); D.forEach(h => { P.puerta(M, h, { color: VERDE, cristal: true, montante: 0.55, escalon: false }); arquivolta(M, h, { g: 0.06 }) }); canes(x0, x1); alero(M, x0, x1, alto, { vuelo: 0.55, sube: 0.07, can: false, boca: false, teja: '#b07a5c', lados: '', bi: izq ? 0.55 : 0, bd: izq ? 0 : 0.55 }) })
    const l = 15 + zc; const g = izq ? -1 : 1; const D2 = (izq ? [2.35, 6.3, 8.5] : [1.3, 4.0, 7.6]).map(q => { const w = 1.12; return { x: izq ? -q - w : q, y: T, w, h: 2.68, arco: 'medio' } })
    M.en(izq ? x0 : x1, 0, zc, g * Math.PI / 2, () => { const [p, q] = izq ? [-l, 0] : [0, l]; pared(M, CAL, p, T, q, alto, D2); D2.forEach(h => { h.y > T ? P.ventana(M, h, { color: VERDE }) : P.puerta(M, h, { color: VERDE, cristal: true, montante: 0.5, escalon: false }); arquivolta(M, h, { g: 0.06 }) }); canes(p, q); alero(M, p, q, alto, { vuelo: 0.55, sube: 0.07, can: false, boca: false, teja: '#b07a5c', bi: izq ? 0 : 0.55, bd: izq ? 0.55 : 0 }) })
  }
  cuerpo(a0, tx0, true); cuerpo(tx1, a1, false)
  const HT = vent([-11.4, -7.8, -4.2, 2, 5.6, 9.2], T + 0.95, 1, 1.5)
  M.en(0, 0, -15, Math.PI, () => { pared(M, CAL, -a1, T, -a0, alto + 0.02, HT); HT.forEach(h => P.ventana(M, h, { tipo: 'persiana', postigo: VERDE, bajada: 0.45 })) })
  const R = [[a0, -15], [a1, -15], [a1, zc], [a0, zc]]
  P.pretil(M, R, alto + 0.0, pret - alto, { color: CAL }); M.mat('azotea', '#b0866c').poligono(R, alto + 0.12)
  if (cerca) { const f = [[0, pret - 0.12], [0.019, pret - 0.11], [0.019, pret + 0.004], [-0.22, pret + 0.004]]; M.mat('cal', RECERCO); corre(M, f, [[a1, -15], [a0, -15], [a0, zc], [tx0, zc]]); corre(M, f, [[tx1, zc], [a1, zc], [a1, -15]]) }
  // torre a ras de fachada
  const hm = 11.3; const hp = 11.72; const wp = 2.74; const zt = -4.6; const ya = 6.55; const rh = 0.1 // la calle central se rehúnde 10 cm entre los dos machones, desde el alféizar
  const m0 = tx0 + wp; const m1 = tx1 - wp; const vx = cx - 1.98; const vt = 2.72
  const lat = [tx0, m1].map(x => ({ x: x + wp / 2 - 0.53, y: 5.85, w: 1.06, h: 2.68 })); const oj = [tx0, m1].map(x => ({ x: x + wp / 2 - 0.2, y: 9.72, w: 0.4, h: 0.4 }))
  ;[[tx0, m0], [m1, tx1]].forEach(([p, q], i) => {
    pared(M, CAL, p, T - 0.15, q, hp, [lat[i], oj[i]], { prof: 0.26, paso: 2.6 }); const h = lat[i]; P.ventana(M, h, { color: '#3b3a34', prof: 0.24 }); marco(M, h.x, h.y, h.w, h.h, { g: 0.09 }); const o = oj[i]; if (cerca) { P.ventana(M, o, { color: '#3b3a34', prof: 0.16, hojas: 1, alfeizar: false }); M.mat('madera', '#3b3a34').caja(o.x + 0.18, o.y, -0.16, o.x + 0.22, o.y + o.h, -0.11, 't'); M.caja(o.x, o.y + 0.18, -0.16, o.x + o.w, o.y + 0.22, -0.11, 't') }
    M.mat('cal', CAL).caja(p, hm - 0.36, -wp, q, hp, 0, 'bf'); if (cerca) M.mat('cal', RECERCO).caja(p - 0.04, hp, -wp - 0.04, q + 0.04, hp + 0.07, 0.04, '')
  })
  pared(M, CAL, m0, T - 0.15, m1, ya, [], { paso: 2.6 })
  M.en(0, 0, -rh, 0, () => {
    pared(M, CAL, m0, ya, m1, hm, [{ x: vx, y: ya, w: 3.96, h: vt }], { prof: 0.26, paso: 2.6 })
    if (cerca) {
      M.mat('cal', CAL).cuad([m0, ya, rh], [m0, ya, 0], [m0, hm, 0], [m0, hm, rh]); M.cuad([m1, ya, 0], [m1, ya, rh], [m1, hm, rh], [m1, hm, 0])
      M.mat('hormigon', '#e6dfcf').caja(m0, ya - 0.06, -0.26, m1, ya + 0.012, rh + 0.05, 'tid')
      pon(M, 'junta_triple', { x: cx, y: ya, lado: 2 })
      M.mat('vidrio').cuad([vx, ya, -0.255], [vx + 3.96, ya, -0.255], [vx + 3.96, ya + vt, -0.255], [vx, ya + vt, -0.255]); M.mat('madera', '#3b3a34')
      for (const [x, w, h] of [[cx - 1.98, 1.03, 2.05], [cx - 0.605, 1.21, 2.58], [cx + 0.95, 1.03, 2.05]]) { for (const q of [x + 0.03, x + w / 2, x + w - 0.03]) M.caja(q - 0.035, ya, -0.25, q + 0.035, ya + (q === x + w / 2 ? h : h - w / 2), -0.2, 'tab'); for (const y of [0.03, 0.62, 1.42]) M.caja(x, ya + y, -0.25, x + w, ya + y + 0.05, -0.205, 'tid') }
      const n = 12; for (let i = 0; i <= n; i++) pon(M, 'junta_canecillo', { x: m0 + 0.1 + (m1 - m0 - 0.2) * i / n, y: 10.32, partes: /grande/ })
    } else { M.mat('vidrio'); for (const [x, w, h] of [[cx - 1.98, 1.05, 2], [cx - 0.75, 1.5, 2.5], [cx + 0.93, 1.05, 2]]) paño(M, { x, y: ya, w, h }) }
    alero(M, m0, m1, 10.32, { vuelo: 0.62, sube: 0.24, can: false, boquilla: '#f3ecdc', teja: '#a9674a' })
  })
  pon(M, 'junta_letras', { x: cx, y: 5.14 })
  M.rotulo('البلدية', cx, 5.98, 1.5, 0.52, 0.019, { letra: 'naskh', fondo: '#f7f4ee', tinta: '#23272c', marco: '#3f5a52', cuerpo: 0.72 }) // placa
  // costados de la torre: vuelan hasta la fachada con dos arcos altos sobre la terraza
  for (const [xx, g] of [[tx0, -1], [tx1, 1]]) {
    const D = [0.52, 1.7].map(q => ({ x: g < 0 ? -q - 0.8 : q, y: T, w: 0.8, h: 2.68, arco: 'medio' })); const [p, q] = g < 0 ? [zt, 0] : [0, -zt]
    M.en(xx, 0, 0, g * Math.PI / 2, () => { pared(M, CAL, p, T, q, hm, D); D.forEach(h => { P.puerta(M, h, { color: VERDE, hojas: 1, cristal: true, montante: 0.55, escalon: false }); arquivolta(M, h, { g: 0.06 }) }) })
  }
  M.en(0, 0, zt, Math.PI, () => pared(M, CAL, -tx1, alto, -tx0, hm))
  M.mat('azotea', '#b0866c').poligono([[tx0, zt], [tx1, zt], [tx1, 0], [tx0, 0]], hm - 0.35)
  P.pretil(M, [[tx0, zt], [tx1, zt], [tx1, 0], [tx0, 0]], hm - 0.35, 0.36, { color: CAL })
  // mástil con la bandera de Marruecos
  M.mat('metal', '#d8d4c8').tubo([[cx, hm - 0.3, -1], [cx, hm + 4.2, -1]], 0.035, 6); if (cerca) M.mat('cromo', '#b08d3c').esfera(cx, hm + 4.25, -1, 0.07, 6)
  const n = M.lod ? 1 : 7; const f = i => { const t = i / n; return [cx + 0.04 + 1.5 * t, -1 + Math.sin(t * 6) * 0.1 * t] }
  M.mat('tela', '#b3202a'); for (let i = 0; i < n; i++) { const [a, b] = [f(i), f(i + 1)]; const y0 = hm + 3.1; const y1 = hm + 4.1; const q = [[a[0], y0 - 0.1 * i / n, a[1]], [b[0], y0 - 0.1 * (i + 1) / n, b[1]], [b[0], y1 - 0.1 * (i + 1) / n, b[1]], [a[0], y1 - 0.1 * i / n, a[1]]]; M.cuad(...q); M.cuad(q[1], q[0], q[3], q[2]) }
  if (!cerca) return
  M.mat('tela', '#1f6b3a'); const e = k => [0.76 + Math.sin(k * 0.8 * Math.PI) * 0.3, hm + 3.55 + Math.cos(k * 0.8 * Math.PI) * 0.3] // estrella verde de cinco puntas, a trazos
  for (let k = 0; k < 5; k++) { const A = e(k); const B = e(k + 1); const l = Math.hypot(B[0] - A[0], B[1] - A[1]); const ux = -(B[1] - A[1]) / l * 0.022; const uy = (B[0] - A[0]) / l * 0.022; const q = [[A, 1], [B, 1], [B, -1], [A, -1]].map(([p, g]) => { const [X, Z] = f((p[0] + ux * g) / 1.5 * n); return [X, p[1] + uy * g, Z] }); for (const s of [1, -1]) { const c = q.map(p => [p[0], p[1], p[2] + 0.03 * s]); const v = (c[1][0] - c[0][0]) * (c[2][1] - c[0][1]) - (c[1][1] - c[0][1]) * (c[2][0] - c[0][0]); M.cuad(...(v * s > 0 ? c : c.reverse())) } }
}
