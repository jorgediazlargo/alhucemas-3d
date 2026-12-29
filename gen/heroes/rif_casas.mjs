// Las casas que cierran la Plaza del Rif (foto 38, y por el hueco de la 100). A la derecha del Bar Oriente y pegadas a él: casa de dos plantas,
// casa de los dos arcos con toldo y casa de tres plantas con cinco arcos. Al otro lado de la calle, la casa baja de esquina (38, 100 y 101).
// Medidas de la 38 con el Bar Oriente como regla (9 m de ancho, cornisa a 8,05). La trasera y los colores no salen en las fotos: son del tipo.
import { pared } from './mercado.mjs'
import { letras } from '../rotulista/letras.mjs'

export const id = 'rif_casas'
const F = 11 // fondo de la hilera
const rect = w => [[-w / 2, -F], [w / 2, -F], [w / 2, 0], [-w / 2, 0]]
const R = 3.2; const CX = 7.06; const arco = n => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2 / 3; return [CX + Math.sin(a) * R, -R + Math.cos(a) * R] })
const ESQ = [[-12.29, -10.72], [-9.4, -4.31], [-6.74, 0], ...arco(5), [4, -14.9]] // la planta de la casa baja, de izquierda a derecha
const LUZ = w => [[-w / 4, 2.9, 1.2, 0.8], [w / 4, 2.9, 1.2, 0.8]]
export const variantes = {
  dos: { huella: rect(8.6), luces: [[-1.6, 2.7, 1, 0.7]] },
  arcos: { huella: rect(7.4), luces: LUZ(7.4) },
  cinco: { huella: rect(7.8), luces: LUZ(7.8) },
  esquina: { huella: ESQ, luces: [[-2.2, 2.7, 1.1, 0.8], [10.6, 2.9, -1, 0.8]] }
}
export const huella = variantes.cinco.huella
export const vistas = [{ desde: [2, 1.7, 17], a: [0, 5, 0], fov: 50, hora: 10, foto: 38 }, { desde: [9, 1.7, 9], a: [0, 4, 0], fov: 60, hora: 17, foto: 100 }, { desde: [-14, 15, -20], a: [0, 4, -5], fov: 48, hora: 11 }]

const ZOC = ['revoco', '#8b9294']; const BL = '#f8f5ec'
const sup = (M, x0, y0, x1, y1, H, cal, prof = 0.2) => M.mat(...cal).muro(x0, y0, x1, y1, H, { prof, paso: 3 })
function tienda (M, h, { color = '#5f7466', fondo = true, genero = ['#b0482f', '#d0a63f', '#4f7a86', '#d8cfb8', '#7a8a52'], az } = {}) { // hueco abierto con su cuarto detrás
  const { x, y, w, h: a } = h; if (M.lod) { M.mat('liso', '#3a332b').cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + a, 0.03], [x, y + a, 0.03]); return }
  const D = 2.4; const f = -0.24; const q = (...p) => M.cuad(...p); const X = 0.5; M.mat('cal_vieja', '#a39b8b')
  q([x - X, y, -D], [x + w + X, y, -D], [x + w + X, 3.3, -D], [x - X, 3.3, -D]); q([x - X, y, f], [x - X, y, -D], [x - X, 3.3, -D], [x - X, 3.3, f]); q([x + w + X, y, -D], [x + w + X, y, f], [x + w + X, 3.3, f], [x + w + X, 3.3, -D]); q([x - X, 3.3, -D], [x + w + X, 3.3, -D], [x + w + X, 3.3, f], [x - X, 3.3, f]); M.mat('losa', '#8d857a'); q([x - X, y, f], [x + w + X, y, f], [x + w + X, y, -D], [x - X, y, -D])
  if (fondo) { M.mat('madera', '#7a6248').caja(x - 0.2, y, -1.5, x + w * 0.66, y + 1, -1.05, 'b'); for (let k = 0; k < 3; k++) { const Y = y + 1 + k * 0.45; M.mat('madera', '#6b563f').caja(x - 0.3, Y, -D + 0.02, x + w + 0.3, Y + 0.03, -D + 0.3, 't'); for (let i = 0; i < 6; i++) { const u = x - 0.2 + (w + 0.4) * i / 6; M.mat('liso', genero[Math.floor(az() * genero.length)]).caja(u, Y + 0.03, -D + 0.08, u + 0.14, Y + 0.2 + az() * 0.14, -D + 0.22, 'bt') } } }
  M.mat('madera', color); for (const s of [0, 1]) M.caja(s ? x + w - 0.04 : x, y, -0.7, s ? x + w : x + 0.04, y + a, -0.16, 'b')
}
function cierre (M, h, color) { // persiana de tablas bajada
  const { x, y, w, h: a } = h; M.mat('persiana', color).cuad([x, y, M.lod ? 0.03 : -0.13], [x + w, y, M.lod ? 0.03 : -0.13], [x + w, y + a, M.lod ? 0.03 : -0.13], [x, y + a, M.lod ? 0.03 : -0.13])
}
function vano (M, P, h, { color = '#6d5a42', hojas = 2, reja } = {}) { // ventana de medio punto con su cuarterón
  const { x, y, w, h: a } = h; const z = M.lod ? 0.03 : -0.16; const n = M.lod ? 5 : 12; const c = y + a - w / 2; const p = [[x, y], [x + w, y]]; for (let i = 0; i <= n; i++) p.push([x + w / 2 + Math.cos(i / n * Math.PI) * w / 2, c + Math.sin(i / n * Math.PI) * w / 2])
  M.mat('vidrio'); for (let i = 1; i < p.length - 1; i++) M.tri([...p[0], z], [...p[i], z], [...p[i + 1], z], { n: [0, 0, 1] }); if (M.lod) return
  M.mat('madera', color); const t = 0.06; const k = (a0, b0, a1, b1) => M.caja(a0, b0, z, a1, b1, z + 0.05, 't')
  k(x, y, x + t, c); k(x + w - t, y, x + w, c); if (w > 0.9) k(x + w / 2 - 0.045, y, x + w / 2 + 0.045, c); k(x + t, c - 0.04, x + w - t, c + 0.04); k(x + t, y, x + w - t, y + a * 0.34); k(x + t, y + a * 0.56, x + w - t, y + a * 0.56 + 0.035); k(x + w / 2 - 0.02, c + 0.04, x + w / 2 + 0.02, y + a - 0.02)
  for (let i = 0; i < 8; i++) { const [a0, a1] = [i / 8 * Math.PI, (i + 1) / 8 * Math.PI]; const r = w / 2; const q = (g, r) => [x + r + 0 * g + (w / 2 - r) + Math.cos(g) * r, c + Math.sin(g) * r, z + 0.05]; M.cuad(q(a0, r - t), q(a0, r), q(a1, r), q(a1, r - t), { n: [0, 0, 1] }) }
  if (reja) M.mat('metal', '#2a2f2e')
}
function recerco (M, h, g, z, color) { // moldura alrededor de un arco
  if (M.lod) return; const { x, y, w, h: a } = h; const r = w / 2; const c = y + a - r; M.mat('cal', color); M.caja(x - g, y, 0, x, c, z, 't'); M.caja(x + w, y, 0, x + w + g, c, z, 't'); const n = 12
  for (let i = 0; i < n; i++) { const q = (t, R, Z) => [x + r + Math.cos(t) * R, c + Math.sin(t) * R, Z]; const a0 = i / n * Math.PI; const a1 = (i + 1) / n * Math.PI; M.cuad(q(a0, r, z), q(a0, r + g, z), q(a1, r + g, z), q(a1, r, z), { n: [0, 0, 1] }); M.cuad(q(a0, r + g, 0), q(a1, r + g, 0), q(a1, r + g, z), q(a0, r + g, z)) }
}
function balaustres (M, x0, x1, y0, y1, z, color = BL) { M.mat('cal', color); M.caja(x0, y1 - 0.08, z - 0.12, x1, y1, z + 0.02, ''); if (M.lod) return M.caja(x0, y0, z - 0.08, x1, y1 - 0.08, z, 'ab'); const n = Math.round((x1 - x0) / 0.19); for (let i = 0; i < n; i++) { const u = x0 + (x1 - x0) * (i + 0.5) / n; M.caja(u - 0.05, y0, z - 0.09, u + 0.05, y1 - 0.08, z - 0.01, 'ab') } }
function cuerpo (M, P, w, alto, cal, { pret = 0.75, izq = 0, der = 0, vt = [] } = {}) { // costados, trasera, azotea y pretil. izq/der: alto de la casa de al lado (de ahí para abajo no se ve)
  const L = w / 2; const g = 0.22; const t = alto + pret; const med = ['cal', '#ece6d8']
  M.en(-L, 0, 0, -Math.PI / 2, () => M.mat(...med).muro(-F, izq || -1, 0, t, [], { paso: 3.5 })); M.en(L, 0, 0, Math.PI / 2, () => M.mat(...med).muro(0, der || -1, F, t, [], { paso: 3.5 }))
  M.en(0, 0, -F, Math.PI, () => { M.mat(...med).muro(-L, -1, L, t, vt, { paso: 3.5 }); for (const o of vt) P.ventana(M, o, { color: '#7b8b83' }) })
  M.mat('azotea', '#c0a48f').poligono([[-L, -F], [L, -F], [L, 0], [-L, 0]], alto); M.mat(...med); M.caja(-L, alto, -F, -L + g, t, -g, 'bit'); M.caja(L - g, alto, -F, L, t, -g, 'bdt'); M.caja(-L + g, alto, -F, L - g, t, -F + g, 'btid'); M.mat(...cal).caja(-L, alto, -g, L, t, 0, 'bf')
}
const ventanas = (hs, y, a) => hs.map(([x, w]) => ({ x: x - w / 2, y, w, h: a }))
function cuarto (M, P, x0, x1, z0, z1, y0, y1, hs, cal, op = {}) { // cuarto de azotea
  M.en(0, 0, z1, 0, () => { M.mat(...cal).muro(x0, y0, x1, y1, hs, { paso: 3 }); for (const h of hs) h.arco ? vano(M, P, h, op) : P.ventana(M, h, op) }); M.mat(...cal).caja(x0, y0, z0, x1, y1, z1, 'fab'); M.mat('hormigon', '#cfc8ba').poligono([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y1); P.cornisa(M, [[x0, z1], [x1, z1]], y1 - 0.06, { sale: 0.09, alto: 0.12, color: BL })
}
function ropa (M, x, z, y, az) { if (M.lod) return; M.mat('madera', '#8c7a62'); for (const X of [x, x + 3.4]) M.caja(X - 0.03, y, z - 0.03, X + 0.03, y + 1.9, z + 0.03, 'b'); M.mat('liso', '#d9d4c6').caja(x, y + 1.8, z - 0.008, x + 3.4, y + 1.815, z + 0.008, 'id'); let u = x + 0.15; while (u < x + 2.7) { const w = 0.5 + az() * 0.6; const h = 0.6 + az() * 0.6; M.mat('tela', ['#f7f5ef', '#eef1f4', '#b9cbd8', '#d8b9a8'][Math.floor(az() * 4)]); const p = [[u, y + 1.8 - h, z + 0.05], [u + w, y + 1.8 - h, z + 0.05], [u + w, y + 1.8, z], [u, y + 1.8, z]]; M.cuad(...p); M.cuad(p[1], p[0], p[3], p[2]); u += w + 0.08 } }

function dos (M, P, az) { // dos plantas lisas, bajante a la derecha y cuarto alto a la izquierda
  const W = 8.6; const L = W / 2; const cal = ['cal', '#f4efe2']; const A = 7.85
  const g = [{ x: -3.75, y: 0.12, w: 1.05, h: 2.6 }, { x: -1.95, y: 0.05, w: 1.7, h: 2.75 }, { x: 0.55, y: 1.15, w: 1.15, h: 1.5 }, { x: 2.55, y: 1.15, w: 1.55, h: 1.6 }]
  pared(M, -L, -1, L, 4.1, g, { cal, zoc: ZOC, alto: 1.25 }); P.puerta(M, g[0], { color: '#4b4138', montante: 0.45 }); tienda(M, g[1], { az }); P.ventana(M, g[2], { color: '#51605a', reja: true }); P.ventana(M, g[3], { color: '#51605a', hojas: 3 })
  const v = ventanas([[-2.35, 1.15], [1.45, 1.15]], 5.15, 1.85); sup(M, -L, 4.1, L, A, v, cal); for (const h of v) P.ventana(M, h, { tipo: 'persiana', color: '#e7e0cf', postigo: '#a59a83', bajada: 0.34 })
  M.mat('cal', BL); if (!M.lod) M.caja(-L, 4.06, 0, L, 4.2, 0.07, 't'); P.cornisa(M, [[-L, 0], [L, 0]], A - 0.1, { sale: 0.2, alto: 0.24, color: BL }); cuerpo(M, P, W, A, cal, { pret: 0.62, izq: 7.8, der: 7.8, vt: ventanas([[-2, 0.9], [2, 0.9]], 5.2, 1.3) })
  cuarto(M, P, -L, 0.15, -4.6, -0.5, A, 10.75, [{ x: -2.75, y: A + 1.05, w: 0.85, h: 1.55, arco: 'medio' }], cal); M.mat('teja', '#9d7259').cuad([0.15, A + 1.95, -0.9], [3.2, A + 1.3, -0.9], [3.2, A + 1.3, -4.4], [0.15, A + 1.95, -4.4], { n: [0.2, 1, 0] }); M.mat(...cal).caja(0.15, A, -4.3, 3.1, A + 1.3, -1, 'ab')
  if (M.lod) return; ropa(M, -3.4, -7.5, A, az); M.mat('metal', '#8a8a80').tubo([[L - 0.35, 0.3, 0.07], [L - 0.35, A - 0.1, 0.07]], 0.05, 6); M.mat('liso', '#e9e4d6').caja(1.75, 3.05, 0.02, 2.05, 3.35, 0.05, 't')
}
function arcos (M, P, az) { // las dos ventanas de medio punto sobre una repisa, y el toldo largo
  const W = 7.4; const L = W / 2; const cal = ['cal', '#f7f3e8']; const A = 8.2
  const g = [{ x: -3.3, y: 1, w: 3.5, h: 1.75 }, { x: 0.75, y: 0.05, w: 2, h: 2.85 }]
  pared(M, -L, -1, L, 4.1, g, { cal, zoc: ZOC, alto: 0.98 }); P.ventana(M, g[0], { color: '#5b4a37', hojas: 4 }); tienda(M, g[1], { az, color: '#5b4a37' })
  const v = [{ x: -2.62, y: 4.72, w: 1.22, h: 2.45, arco: 'medio' }, { x: -0.72, y: 4.72, w: 1.22, h: 2.45, arco: 'medio' }]; sup(M, -L, 4.1, L, A, v, cal); for (const h of v) { vano(M, P, h, { color: '#6a5b49' }); recerco(M, h, 0.12, 0.05, BL) }
  M.mat('cal', BL); M.caja(-3.1, 4.5, 0, 1, 4.68, 0.34, 't'); if (!M.lod) { M.caja(-2.9, 4.36, 0, 0.8, 4.5, 0.2, 'ta'); M.caja(-L, 4.06, 0, L, 4.16, 0.06, 't'); for (const x of [-3.02, 0.82]) M.caja(x, 4.68, 0, x + 0.12, 5.5, 0.05, 'tb') }
  P.cornisa(M, [[-L, 0], [L, 0]], A - 0.1, { sale: 0.18, alto: 0.22, color: BL }); cuerpo(M, P, W, A, cal, { pret: 0.7, izq: 7.8, der: 8.4, vt: ventanas([[-1.6, 0.9], [1.6, 0.9]], 5.2, 1.3) })
  P.toldo(M, -3.55, 3.55, 7.1, 2.3, { caida: 0.75, color: '#efe9d8' }); letras(M, 'CAFÉ · BAR', -1.55, 3.82, 2.5, 0.4, { letra: 'egipcia', fondo: '#efe8d6', tinta: '#7c2f26', sombra: '#b9ab93', azar: az })
  if (!M.lod) { ropa(M, -2.4, -5, A, az); M.mat('hormigon', '#b7b4ab').cilindro(2.3, A + 0.35, -2.2, 0.5, A + 1.3, 0.5, 10); M.mat('cal', '#e8e2d4').caja(1.8, A, -2.7, 2.8, A + 0.35, -1.7, 'b') }
}
function cinco (M, P, az) { // ventana, arco, galería de tres arcos volada y arco; encima, la tercera planta retranqueada
  const W = 7.8; const L = W / 2; const cal = ['cal', '#f5f0e4']; const A = 8.45; const B = 12.1
  const g = [{ x: -3.3, y: 0.05, w: 1.7, h: 2.85 }, { x: -0.75, y: 0.05, w: 1.9, h: 2.85 }, { x: 1.95, y: 0.05, w: 1.4, h: 2.75 }]
  pared(M, -L, -1, L, 4.15, g, { cal, zoc: ['revoco', '#7f8688'], alto: 1.15 }); tienda(M, g[0], { az, color: '#4f6a58' }); tienda(M, g[1], { az, color: '#4f6a58', genero: ['#c9b98f', '#8d5a3a', '#e6dfd0', '#6d5038'] }); cierre(M, g[2], '#7c8a80')
  const a = (x, w, y = 5.15, h = 2.1) => ({ x: x - w / 2, y, w, h, arco: 'medio' }); const v = [{ x: -3.62, y: 5.3, w: 1, h: 1.85 }, a(-1.75, 0.95, 4.75, 2.5), a(2.95, 0.95, 4.75, 2.5)]; const G = [-0.72, 0.72 - 0.06, 2.04 - 0.02].map((_, i) => a(-0.3 + i * 0.86, 0.66, 5.25, 2)); const s = 0.42; const g0 = -0.85; const g1 = 1.97
  sup(M, -L, 4.15, L, A, v, cal); P.ventana(M, v[0], { color: '#4d5a4d' }); for (const h of v.slice(1)) { vano(M, P, h, { color: '#56483a' }); recerco(M, h, 0.1, 0.05, BL); balaustres(M, h.x, h.x + h.w, h.y, h.y + 0.62, 0.02) }
  M.en(0, 0, s, 0, () => { sup(M, g0, 4.55, g1, 7.75, G, cal, 0.18); for (const h of G) { vano(M, P, h, { color: '#56483a' }); recerco(M, h, 0.07, 0.04, BL); if (!M.lod) { M.mat('vidrio').cuad([h.x + 0.08, 4.72, 0.005], [h.x + h.w - 0.08, 4.72, 0.005], [h.x + h.w - 0.08, 5.1, 0.005], [h.x + 0.08, 5.1, 0.005]) } } }); M.mat(...cal).caja(g0, 4.55, 0, g1, 7.75, s, 'fabt'); M.mat('cal', BL); M.caja(g0 - 0.08, 4.4, 0, g1 + 0.08, 4.55, s + 0.08, 't'); M.caja(g0 - 0.08, 7.75, 0, g1 + 0.08, 7.9, s + 0.1, 't')
  if (!M.lod) M.perfil([[g0 + 0.2, 4.4], [(g0 + g1) / 2 - 0.25, 4.08], [(g0 + g1) / 2 + 0.25, 4.08], [g1 - 0.2, 4.4]], 0, 0.3)
  P.cornisa(M, [[-L, 0], [L, 0]], A - 0.1, { sale: 0.2, alto: 0.24, color: BL }); cuerpo(M, P, W, A, cal, { pret: 0.55, izq: 8.1, der: 0, vt: ventanas([[-1.8, 0.9], [1.8, 0.9]], 5.2, 1.3) })
  M.mat('cal', BL); M.perfil([[-0.95, A + 0.5], [2.1, A + 0.5], [2.1, A + 1.05], [1.75, A + 1.1], [1.6, A + 1.35], [1.3, A + 1.25], [-0.15, A + 1.25], [-0.45, A + 1.35], [-0.6, A + 1.1], [-0.95, A + 1.05]], -0.2, 0.02)
  const h3 = ventanas([[0.45, 1.25], [2.85, 1.35]], A + 1.35, 1.25); cuarto(M, P, -1.25, L, -7.5, -1, A, B, h3, cal, { color: '#5b5143', hojas: 3 }); cuarto(M, P, -L, -1.25, -7.5, -1.3, A, 10.9, ventanas([[-2, 0.85]], A + 0.75, 1.55), cal, { color: '#5b5143' })
  P.toldo(M, -3.8, 3.6, 7.5, 2.1, { caida: 0.7, color: '#ebe3cf' }); letras(M, 'Ultramarinos Mohtar', -0.2, 3.86, 3.9, 0.5, { letra: 'redondilla', fondo: '#e9e2cf', tinta: '#2f4c3d', azar: az })
}
function esquina (M, P, az) { // una planta, zócalo oscuro, esquina redonda con puerta y altillo de gran ventanal (100); por la plaza, tienda con toldo recogido y florón en el pretil (38)
  const cal = ['cal', '#f7f3e9']; const ZO = ['revoco', '#6f7678']; const A = 3.95; const T = 4.75; const n = ESQ.length
  const cara = (i, hs, f) => { const a = ESQ[i]; const b = ESQ[(i + 1) % n]; const w = Math.hypot(b[0] - a[0], b[1] - a[1]); M.en(a[0], 0, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => { pared(M, 0, -1.2, w, A, hs, { cal, zoc: ZO, alto: 1.2 }); M.mat(...cal).caja(0, A, -0.2, w, T, 0, 'bid'); if (f) f(w) }) }
  const pu = (x, w = 1.05, h = 2.45) => ({ x, y: 0.12, w, h })
  cara(0, [pu(1.2), pu(4.4, 1.15)], () => { P.puerta(M, pu(1.2), { color: '#5f7466' }); P.puerta(M, pu(4.4, 1.15), { color: '#6d5038', montante: 0.45 }) })
  cara(1, [pu(2.3, 1.1)], () => P.puerta(M, pu(2.3, 1.1), { color: '#7892a0' }))
  { const h = [{ x: 2.2, y: 0.85, w: 3.1, h: 1.9 }, pu(7.2, 0.9), pu(9.6, 1.35, 2.6)]; cara(2, h, w => { P.ventana(M, h[0], { color: '#6b5a44', hojas: 3 }); P.puerta(M, h[1], { color: '#4f6a58' }); tienda(M, h[2], { az, color: '#4f6a58' }); P.toldo(M, 2, 3.35, 3.5, 0.9, { caida: 0.42, color: '#a9b0a4' }); letras(M, 'CASA RUBIO', 9.2, 3.35, 4.4, 0.56, { letra: 'bloque', aire: 0.12, ancha: 1.8, tinta: '#4a5254', fondo: '#efe9db', azar: az }); if (!M.lod) { M.mat('metal', '#3a3d3c'); for (let i = 0; i < 5; i++) { const t = (i - 2) * 0.24; M.caja(5.2 + t - 0.09, 4.36 - Math.abs(i - 2) * 0.03, 0, 5.2 + t + 0.09, 4.5 - Math.abs(i - 2) * 0.03, 0.03, 't') } } }) }
  const nA = 5; for (let k = 0; k < nA; k++) { const i = 3 + k; const w = Math.hypot(ESQ[i + 1][0] - ESQ[i][0], ESQ[i + 1][1] - ESQ[i][1]); const p = { x: 0.06, y: 0.12, w: w - 0.12, h: 2.45 }; cara(i, k === 2 ? [p] : [], () => { if (k === 2) { tienda(M, p, { az, color: '#3f4a44' }); M.mat('madera', '#2f3632').caja(-0.45, 2.75, 0.02, w + 0.45, 3.45, 0.1, ''); M.rotulo('بقالة الريف', w / 2, 3.1, w + 0.7, 0.56, 0.115, { letra: 'naskh', fondo: '#343b37', tinta: '#e9e2cc' }) } }) }
  { const xs = [[1.5, 1], [4.1, 1.1], [6.3, 1], [8, 0.65], [9.4, 0.95]]; const h = xs.map(([x, w]) => pu(x, w)); cara(8, h, () => h.forEach((o, i) => i === 4 ? tienda(M, o, { az }) : P.puerta(M, o, { color: ['#6b7f86', '#5f7466', '#6d5038', '#8a9a8c'][i], hojas: i === 3 ? 1 : 2 }))) }
  { const a = ESQ[9]; const b = ESQ[0]; const w = Math.hypot(b[0] - a[0], b[1] - a[1]); M.en(a[0], 0, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => M.mat('cal', '#ece6d8').muro(0, -1.2, w, T, [], { paso: 3.5 })) }
  const cam = ESQ.slice(0, 10); P.cornisa(M, cam, T - 0.1, { sale: 0.12, alto: 0.14, color: BL }); if (!M.lod) P.cornisa(M, cam, A - 0.05, { sale: 0.07, alto: 0.1, color: BL }); M.mat('hormigon', '#cfc9bb').poligono(ESQ, A + 0.02)
  // altillo (100)
  { const q = { x: 4.6, y: 4.95, w: 2.7, h: 1.9 }; const v = { x: 1.6, y: 5.2, w: 0.9, h: 1.15 }; const y1 = 7.35; const [a, b, d] = [1.5, 9.6, 4.9]
    M.en(ESQ[8][0], 0, ESQ[8][1], Math.PI * 2 / 3, () => M.en(0, 0, -0.22, 0, () => {
      M.mat(...cal).muro(a, A, b, y1, [q], { paso: 3 }); P.ventana(M, q, { color: '#4a4f4b', hojas: 6 }); if (!M.lod) { M.mat('metal', '#3a3f3d'); for (let i = 1; i < 4; i++) M.caja(q.x, q.y + q.h * i / 4 - 0.015, -0.13, q.x + q.w, q.y + q.h * i / 4 + 0.015, -0.1, 'ab') }
      M.en(a, 0, 0, -Math.PI / 2, () => { M.mat(...cal).muro(-d, A, 0, y1, [{ ...v, x: -2.4 }], { paso: 3 }); P.ventana(M, { ...v, x: -2.4 }, { color: '#5b5143' }) }); M.mat(...cal).caja(a, A, -d, b, y1, 0, 'fabi')
      M.mat('hormigon', '#cfc9bb').poligono([[a, -d], [b, -d], [b, 0], [a, 0]], y1); P.cornisa(M, [[a, -d], [a, 0], [b, 0]], y1 - 0.06, { sale: 0.08, alto: 0.1, color: BL })
    })) }
}
export function construye (M, { P, azar, op }) { ({ dos, arcos, cinco, esquina }[(op && op.variante) || 'cinco'])(M, P, azar) }
