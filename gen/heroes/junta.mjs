// Junta Municipal de Alhucemas (en 1965, Municipalidad). Foto 94: soportal corrido de arcos de medio punto que dobla por el
// costado izquierdo, torre a ras de fachada con ventana triple y dos machones más altos, terraza con barandilla y cuerpos retranqueados.
export const id = 'junta'
export const huella = [[-15, -15.5], [15, -15.5], [15, 1], [-15, 1]]
export const vistas = [
  { desde: [-23, 2.2, 26], a: [-0.6, 3.6, -1], fov: 38, hora: 17, foto: 94 },
  { desde: [3, 1.7, 15], a: [2, 4.6, 0], fov: 58, hora: 11 },
  { desde: [-13.5, 1.9, -1.6], a: [0, 2, -1.6], fov: 65, hora: 17 },
  { desde: [26, 19, -34], a: [0, 3, -7], fov: 48, hora: 10 }
]
export const luces = [[2.05, 3.7, -1.6, 1.3], [-6, 3.7, -1.6, 1], [-12.2, 3.7, -1.6, 1], [10, 3.7, -1.6, 1]]

const CAL = '#f6f2e8'; const RECERCO = '#fffdf6'; const PIE = '#b9b4a8'; const VERDE = '#3f6350'; const HIERRO = '#23282a'

// --- utilidades que comparten los tres edificios oficiales (las usan también correos.mjs y mezquita.mjs) ---
// Alero o tejadillo de teja sobre canecillos, en el plano z=0 de un muro: el borde vuela `vuelo` a la altura y, y la teja sube `sube` hasta el muro.
export function alero (M, x0, x1, y, { vuelo = 0.7, sube = 0.35, teja = '#a9674a', madera = '#4a3222', cada = 0.42, grueso = 0.07, can = true, lados = 'id', boca = true, bi = 0, bd = 0 } = {}) { // bi, bd: lo que el borde dobla la esquina por cada lado (limatesa)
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
      M.mat('madera', '#2b1a12').cuad(...q.map(v => [c + v[0], yy(z1) + v[1], z1 - 0.002]).reverse())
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
// Pilar revestido de azulejo oscuro con imposta, entre dos arcos (foto 94: franja oscura bajo la línea de arranque)
function pilar (M, a, b, y0, y1, g) {
  M.mat('azulejo', '#4c5550').caja(a - 0.02, y0, -g - 0.02, b + 0.02, y1, 0.02, 'ab')
  M.mat('hormigon', '#7d766a').caja(a - 0.07, y1, -g - 0.06, b + 0.07, y1 + 0.13, 0.07)
  if (!M.lod) M.caja(a - 0.05, y0, -g - 0.045, b + 0.05, y0 + 0.08, 0.05, 'b')
}

export function construye (M, { P }) {
  const cerca = !M.lod; const T = 4.7; const S = 0.3 // terraza, suelo del soportal
  // Ritmo medido en la foto 94: arco grande en la esquina, cuatro medianos, arco central mayor y otros cuatro medianos
  const H = [{ w: 2.3, h: 3.97 }]; const X = [-13.1]; let x = -13.1 + 2.3 + 0.75
  for (let i = 0; i < 4; i++) { X.push(x); H.push({ w: 1.85, h: 3.7 }); x += 1.85 + 0.7 } x += 0.45
  X.push(x); H.push({ w: 2.9, h: 4.05, puerta: 1 }); x += 2.9 + 1.15
  for (let i = 0; i < 4; i++) { X.push(x); H.push({ w: 1.85, h: 3.7 }); x += 1.85 + 0.7 }
  H.forEach((h, i) => { h.x = X[i]; h.y = h.puerta ? S : 0.55; h.h -= h.y; h.arco = 'medio'; h.pasos = 16 })
  const cx = H[5].x + 1.45 // eje de la torre
  arcada(M, -15, 15, T, H, 0.5)
  if (cerca) {
    for (let i = 0; i < H.length - 1; i++) pilar(M, H[i].x + H[i].w, H[i + 1].x, H[i].puerta || H[i + 1].puerta ? 0.55 : 0.55, 2.55, 0.5)
    for (const h of H) if (!h.puerta) M.mat('hormigon', '#cfc8b8').caja(h.x, 0.55, -0.54, h.x + h.w, 0.6, 0.05, '')
    M.mat('hormigon', '#c9c1b0'); for (let i = 0; i < 2; i++) M.caja(cx - 1.75 - 0.3 * i * -1 - 0.3, -0.6, 0, cx + 1.75 + 0.3 - 0.3 * i, 0.15 * (i + 1), 0.72 - 0.34 * i, 'bt')
  }
  M.mat('cal', PIE).caja(-15.03, -1, 0, cx - 1.75, 0.42, 0.04, 'bt'); M.caja(cx + 1.75, -1, 0, 15.03, 0.42, 0.04, 'bt')
  // costado izquierdo: el soportal da la vuelta
  const HL = [0, 1, 2, 3, 4].map(i => ({ x: -12.6 + i * 2.35, y: 0.55, w: 1.35, h: 3.1, arco: 'medio', pasos: 14 })); HL.push({ x: -3.0 + 0.35, y: 0.55, w: 1.9, h: 3.35, arco: 'medio', pasos: 16 })
  HL.pop(); HL[4] = { ...HL[4], x: -3.1, w: 2, h: 3.35 }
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
      const D = [{ x: cx - 1.1, y: 0, w: 2.2, h: 3.2, arco: 'medio' }]; for (const q of [-10.4, -5.0, 6.7, 11.8]) D.push({ x: q, y: 0, w: 1.25, h: 2.6 }); for (const q of [-7.9, -2.5, 4.2 + 0.2, 9.2]) D.push({ x: q, y: 1, w: 1.2, h: 1.6 })
      M.mat('cal', '#f1ecdf').muro(I, 0, 15, T - S - 0.35, D, { paso: 3 })
      D.forEach((h, i) => i === 0 ? P.puerta(M, h, { color: '#5b3b24', montante: 0.95, paneles: 4 }) : h.y ? P.ventana(M, h, { tipo: 'vidriera', color: VERDE, reja: true }) : P.puerta(M, h, { color: VERDE, montante: 0.5, cristal: i % 2 === 0 }))
      M.mat('azulejo', '#7f9a90'); let a = I; for (const h of [...D].sort((p, q) => p.x - q.x)) { M.caja(a, 0, 0, h.x - 0.06, 0.9, 0.025, 'tb'); a = h.x + h.w + 0.06 } M.caja(a, 0, 0, 15, 0.9, 0.025, 'tb')
      M.rotulo('SECRETARÍA', -9.77, 2.95, 1.5, 0.26, 0.03, { letra: 'palo', fondo: '#e9e2cf', tinta: '#2b3a4a', marco: '#2b3a4a' }); M.rotulo('الكتابة العامة', -9.77, 3.24, 1.5, 0.26, 0.03, { letra: 'naskh', fondo: '#e9e2cf', tinta: '#2b3a4a' })
      M.rotulo('ESTADO CIVIL', 7.32, 2.95, 1.5, 0.26, 0.03, { letra: 'palo', fondo: '#e9e2cf', tinta: '#2b3a4a', marco: '#2b3a4a' }); M.rotulo('الحالة المدنية', 7.32, 3.24, 1.5, 0.26, 0.03, { letra: 'naskh', fondo: '#e9e2cf', tinta: '#2b3a4a' })
    })
    M.en(I, S, F, -Math.PI / 2, () => { const D = [{ x: -10.6, y: 0, w: 1.2, h: 2.6 }, { x: -7.4, y: 1, w: 1.2, h: 1.6 }, { x: -3.6, y: 1, w: 1.2, h: 1.6 }]; M.mat('cal', '#f1ecdf').muro(-11.6, 0, 0, T - S - 0.35, D); D.forEach(h => h.y ? P.ventana(M, h, { color: VERDE, reja: true }) : P.puerta(M, h, { color: VERDE, montante: 0.5 })) })
    M.en(14.98, S, 0, -Math.PI / 2, () => M.mat('cal', '#efeadd').cuad([F, 0, 0], [0, 0, 0], [0, T - S - 0.35, 0], [F, T - S - 0.35, 0])); M.en(0, S, -14.98, 0, () => M.cuad([-15, 0, 0], [I, 0, 0], [I, T - S - 0.35, 0], [-15, T - S - 0.35, 0])) // testeros
    for (const q of [-12.2, -6, cx, 10]) { M.mat('metal', HIERRO).tubo([[q, T - 0.35, -1.9], [q, T - 0.85, -1.9]], 0.012, 4); M.en(q, T - 1.15, -1.9, 0, () => { M.mat('liso', '#fff3d2').torno([[0.02, 0], [0.13, 0.08], [0.15, 0.2], [0.05, 0.32]], 8) }) } // globos
  }
  // terraza y su barandilla (retirada 12 cm del borde)
  const tx0 = cx - 4.85; const tx1 = cx + 4.85; const a0 = -12.7; const a1 = 12.7; const zc = -3.4 // cuerpos altos retranqueados
  M.mat('azotea', '#b58a70').poligono([[-15, -15], [15, -15], [15, 0], [-15, 0]], T)
  cornisa(M, [[-15, -15], [-15, 0], [tx0, 0]], T - 0.15, { sale: 0.1, alto: 0.16 }), cornisa(M, [[tx1, 0], [15, 0], [15, -15]], T - 0.15, { sale: 0.1, alto: 0.16 })
  const ba = (p, g, l) => M.en(p[0], T, p[1], g, () => barandaRombos(M, 0, l, 0))
  ba([-14.88, -0.12], 0, tx0 + 14.88); ba([tx1, -0.12], 0, 14.88 - tx1); ba([-14.88, -14.88], -Math.PI / 2, 14.76); ba([14.88, -0.12], Math.PI / 2, 14.76)
  // cuerpos altos: muro, alero de teja con canecillos y pretil liso por encima
  const alto = 7.72; const pret = 8.45
  const cuerpo = (x0, x1, izq) => {
    const D = izq ? [0, 1, 2].map(i => ({ x: x0 + 1.25 + i * 2.75, y: T, w: 1.05, h: 2.35, arco: 'medio' })) : [{ x: x0 + 1.0, y: T, w: 1.05, h: 2.35, arco: 'medio' }, { x: x0 + 3.5, y: T, w: 1.05, h: 2.35, arco: 'medio' }]
    M.en(0, 0, zc, 0, () => { pared(M, CAL, x0, T, x1, alto, D); D.forEach(h => { P.puerta(M, h, { color: VERDE, cristal: true, montante: 0.55, escalon: false }); arquivolta(M, h, { g: 0.09 }) }); alero(M, x0, x1, alto, { vuelo: 0.55, sube: 0.26, lados: '', bi: izq ? 0.55 : 0, bd: izq ? 0 : 0.55 }) })
    const l = 15 + zc; const g = izq ? -1 : 1; const D2 = [1.3, 4.0, 7.6].map((q, i) => { const w = 0.95; const X = izq ? -q - w : q; return { x: X, y: i === 2 ? T + 0.9 : T, w, h: i === 2 ? 1.4 : 2.3, arco: 'medio' } })
    M.en(izq ? x0 : x1, 0, zc, g * Math.PI / 2, () => { const [p, q] = izq ? [-l, 0] : [0, l]; pared(M, CAL, p, T, q, alto, D2); D2.forEach(h => { h.y > T ? P.ventana(M, h, { color: VERDE }) : P.puerta(M, h, { color: VERDE, cristal: true, montante: 0.5, escalon: false }); arquivolta(M, h, { g: 0.09 }) }); alero(M, p, q, alto, { vuelo: 0.55, sube: 0.26, bi: izq ? 0 : 0.55, bd: izq ? 0.55 : 0 }) })
  }
  cuerpo(a0, tx0, true); cuerpo(tx1, a1, false)
  const HT = vent([-11.4, -7.8, -4.2, 2, 5.6, 9.2], T + 0.95, 1, 1.4)
  M.en(0, 0, -15, Math.PI, () => { pared(M, CAL, -a1, T, -a0, alto + 0.02, HT); HT.forEach(h => P.ventana(M, h, { tipo: 'persiana', postigo: VERDE, bajada: 0.45 })) })
  const R = [[a0, -15], [a1, -15], [a1, zc], [a0, zc]]
  P.pretil(M, R, alto + 0.0, pret - alto, { color: CAL }); M.mat('azotea', '#b0866c').poligono(R, alto + 0.12)
  if (cerca) { const f = [[0, pret - 0.12], [0.019, pret - 0.11], [0.019, pret + 0.004], [-0.22, pret + 0.004]]; M.mat('cal', RECERCO); corre(M, f, [[a1, -15], [a0, -15], [a0, zc], [tx0, zc]]); corre(M, f, [[tx1, zc], [a1, zc], [a1, -15]]) }
  // torre a ras de fachada
  const hm = 10; const hp = 10.65; const wp = 2.55; const zt = -4.6
  M.en(0, 0, 0.0, 0, () => {
    const tri = [{ x: cx - 1.82, y: 5.95, w: 1.12, h: 1.8, arco: 'medio' }, { x: cx - 0.62, y: 5.95, w: 1.24, h: 2.28, arco: 'medio' }, { x: cx + 0.7, y: 5.95, w: 1.12, h: 1.8, arco: 'medio' }]
    const lat = [{ x: tx0 + 1.05, y: 4.98, w: 0.82, h: 2.5 }, { x: tx1 - 1.87, y: 4.98, w: 0.82, h: 2.5 }]; const oj = [{ x: tx0 + 1.3, y: 8.8, w: 0.3, h: 0.32 }, { x: tx1 - 1.6, y: 8.8, w: 0.3, h: 0.32 }]
    pared(M, CAL, tx0, T - 0.15, tx1, hm, [...tri, ...lat, ...oj], { prof: 0.26, paso: 2.6 })
    tri.forEach((h, i) => { P.ventana(M, h, { color: '#3b3a34', prof: 0.24, alfeizar: false }); arquivolta(M, h, { g: 0.05, jambas: false }) })
    if (cerca) { M.mat('hormigon', '#ddd6c6').caja(cx - 2, 5.84, 0, cx + 2, 5.95, 0.12, 't'); M.mat('madera', '#4a3a2c'); for (const q of [-0.66, 0.66]) M.caja(cx + q - 0.065, 5.95, -0.12, cx + q + 0.065, 7.15, 0.019, 'tb') }
    lat.forEach(h => { P.ventana(M, h, { color: '#3b3a34', hojas: 1, prof: 0.24 }); marco(M, h.x, h.y, h.w, h.h, { g: 0.09 }) })
    oj.forEach(h => { if (cerca) { M.mat('vidrio').cuad([h.x, h.y, -0.2], [h.x + h.w, h.y, -0.2], [h.x + h.w, h.y + h.h, -0.2], [h.x, h.y + h.h, -0.2]); P.rejaPlana(M, h.x, h.y, h.w, h.h, -0.05, { cada: 0.1 }) } })
    alero(M, cx - 2.15, cx + 2.15, 9.0, { vuelo: 0.6, sube: 0.42, cada: 0.36 })
    for (const s of [tx0, tx1 - wp]) { M.mat('cal', CAL).caja(s, hm, -wp, s + wp, hp, 0, 'b'); if (cerca) M.mat('cal', RECERCO).caja(s - 0.05, hp, -wp - 0.05, s + wp + 0.05, hp + 0.09, 0.05, '') }
    M.rotulo('M U N I C I P A L I D A D', cx, 4.62, 5.4, 0.62, 0.019, { letra: 'palo', fondo: '#f7f4ee', tinta: '#23272c', cuerpo: 0.86 })
    M.rotulo('البلدية', cx, 5.36, 1.6, 0.56, 0.019, { letra: 'naskh', fondo: '#f1ece2', tinta: '#23272c', cuerpo: 0.8 })
  })
  // costados de la torre: vuelan hasta la fachada con dos arcos altos sobre la terraza
  for (const [xx, g] of [[tx0, -1], [tx1, 1]]) {
    const D = [0.55, 1.95].map(q => ({ x: g < 0 ? -q - 0.8 : q, y: T, w: 0.8, h: 2.7, arco: 'medio' })); const [p, q] = g < 0 ? [zt, 0] : [0, -zt]
    M.en(xx, 0, 0, g * Math.PI / 2, () => { pared(M, CAL, p, T, q, hm, D); D.forEach(h => { P.puerta(M, h, { color: VERDE, hojas: 1, cristal: true, montante: 0.55, escalon: false }); arquivolta(M, h, { g: 0.08 }) }) })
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
