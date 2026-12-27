// Portada del cuartel (IV Tercio hasta la independencia; en 1965, tropa marroquí). Fotos 82 (arco de cerca) y 128 (conjunto desde el aire).
// Torre almenada de ~9 m con gran arco de herradura lobulado, haces de medias cañas en las esquinas, pórtico de arcos a los dos lados, tapia y garitas.
// Sin lemas de la Legión. Inventado: medidas, cancela, garitas y remate de la tapia. z=0 es el paño de la torre; el patio queda en −z.
import { orejas } from '../malla.mjs'
import * as P0 from '../piezas.mjs'
export const id = 'cuartel'
export const huella = [[-26.4, -6.1], [26.4, -6.1], [26.4, 0.7], [-26.4, 0.7]]
export const vistas = [
  { desde: [2.2, 1.7, 12], a: [0, 5.4, 0], fov: 50, hora: 11, foto: 82 },
  { desde: [22, 15, 34], a: [2, 4, -2], fov: 50, hora: 11, foto: 128 },
  { desde: [-13, 1.7, 10], a: [-9, 2.8, -2], fov: 62, hora: 16.5 },
  { desde: [-14, 8, -22], a: [0, 5, -3], fov: 55, hora: 8 },
  { desde: [29, 1.7, 9], a: [21, 2.2, 0], fov: 55, hora: 11 }
]
export const luces = [[0, 5, -2.4, 1.3], [-10.6, 3.6, -3, 1], [10.6, 3.6, -3, 1]]
const BL = '#f8f5ec'; const TAU = Math.PI * 2
const W = 4.5; const FO = 4.6; const AL = 12.4 // torre: media anchura, fondo y arranque de las almenas
const PX = 16.9; const ZF = -0.9; const ZT = -5.6; const PH = 4.9; const S = 0.3 // pórticos: extremo, frente, fondo, alto y suelo
const TX = 24.6; const TH = 2.7 // tapia

// Paño vertical con un vano abierto por abajo. con: contorno de abajo-derecha a abajo-izquierda pasando por la clave
function arco (M, x0, x1, y0, y1, con, prof, { detras = true, dentro } = {}) {
  let k = 0; con.forEach((p, i) => { if (p[1] > con[k][1]) k = i }); const cx = con[k][0]
  const lado = (q) => { const f = q.filter((p, i, t) => Math.hypot(p[0] - t[(i + 1) % t.length][0], p[1] - t[(i + 1) % t.length][1]) > 1e-4); const t = orejas(f); for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [f[t[i]], f[t[i + 1]], f[t[i + 2]]]; M.tri([...a, 0], [...b, 0], [...c, 0], { n: [0, 0, 1] }); if (detras) M.tri([...a, -prof], [...c, -prof], [...b, -prof], { n: [0, 0, -1] }) } }
  const pie = p => Math.abs(p[1] - y0) < 1e-4 ? [] : [[p[0], y0]]
  lado([[x1, y0], [x1, y1], [cx, y1], ...con.slice(0, k + 1).reverse(), ...pie(con[0])]); const z = con[con.length - 1]; lado([[x0, y0], ...pie(z), z, ...con.slice(k, -1).reverse(), [cx, y1], [x0, y1]])
  const g = [M.k, M.c]; if (dentro) M.mat(...dentro); if (prof) for (let i = 0; i < con.length - 1; i++) { const a = con[i]; const b = con[i + 1]; M.cuad([...a, 0], [...b, 0], [...b, -prof], [...a, -prof]) } ;[M.k, M.c] = g
}
const almena = (M, x, y, z, a, h, g) => { const p = M.lod ? [[-a, 0], [a, 0], [a, h * 0.8], [-a, h * 0.8]] : [[-a, 0], [a, 0], [a, h * 0.62], [a * 0.6, h * 0.62], [a * 0.6, h], [-a * 0.6, h], [-a * 0.6, h * 0.62], [-a, h * 0.62]]; M.perfil(p.map(q => [q[0] + x, q[1] + y]), z - g / 2, z + g / 2) }
const fila = (M, x0, x1, y, z, cada, h, g) => { let n = Math.round((x1 - x0) / cada); if (M.lod) n = Math.max(2, n >> 1); const p = (x1 - x0) / n; for (let i = 0; i < n; i++) almena(M, x0 + p * (i + 0.5), y, z, p * 0.4, h, g) }
const media = (M, x, y0, z, r, y1, n, desde = -Math.PI / 2, arc = Math.PI) => { for (let i = 0; i < n; i++) { const a = desde + arc * i / n; const b = desde + arc * (i + 1) / n; const Q = (t, y) => [x + Math.sin(t) * r, y, z + Math.cos(t) * r]; const N = t => [Math.sin(t), 0, Math.cos(t)]; M.cuad(Q(a, y0), Q(b, y0), Q(b, y1), Q(a, y1), { ns: [N(a), N(b), N(b), N(a)] }) } }

function torre (M) {
  const L = M.lod; const cal = () => M.mat('cal', BL); cal()
  // contorno del arco: jamba, imposta en desplome, herradura de lóbulos y clave algo apuntada (foto 82)
  const R = 2.12; const cy = 5.7; const q0 = 0.5; const nl = 21; const m = L ? 0 : 4; const con = [[2.15, -1.5], [2.15, 4.05]]; const T = L ? 8 : nl * m
  for (let i = 0; i <= T; i++) { const t = i / T; const a = -q0 + t * (Math.PI + 2 * q0); const lob = L ? 0.08 : 0.15 * Math.abs(Math.sin(t * nl * Math.PI)); const r = R + lob; const pico = 0.42 * Math.pow(Math.max(0, Math.sin(a)), 7); con.push([Math.cos(a) * r, cy + Math.sin(a) * r + pico]) }
  con.push([-2.15, 4.05], [-2.15, -1.5])
  if (L) { M.cuad([-W, -1.5, 0], [W, -1.5, 0], [W, AL, 0], [-W, AL, 0]); M.mat('hormigon', '#8d857a'); const v = con.slice().reverse(); const t = orejas(con); for (let i = 0; i < t.length; i += 3) M.tri(...[0, 1, 2].map(j => [con[t[i + j]][0], con[t[i + j]][1], 0.03]), { n: [0, 0, 1] }); cal(); M.caja(-W, -1.5, -FO, W, AL, 0, 'fb') } else {
    arco(M, -W, W, -1.5, AL, con, FO); M.cuad([W, -1.5, 0], [W, -1.5, -FO], [W, AL, -FO], [W, AL, 0]); M.cuad([-W, -1.5, -FO], [-W, -1.5, 0], [-W, AL, 0], [-W, AL, -FO]); M.mat('azotea', '#d8cfbd').cuad([-W, AL + 0.02, 0], [W, AL + 0.02, 0], [W, AL + 0.02, -FO], [-W, AL + 0.02, -FO])
    // rosca del arco: los lóbulos, en resalte, y la imposta rayada
    const cin = (f, a, b, z0, z1) => { for (let i = a; i < b; i++) { const p = f(i); const q = f(i + 1); M.cuad([...p[0], z1], [...p[1], z1], [...q[1], z1], [...q[0], z1]); M.cuad([...p[1], z1], [...p[1], z0], [...q[1], z0], [...q[1], z1]); M.cuad([...p[0], z0], [...p[0], z1], [...q[0], z1], [...q[0], z0]) } }
    M.mat('cal', '#fffdf6'); const ro = (r0, r1, n) => i => { const t = i / n; const a = -q0 + t * (Math.PI + 2 * q0); const pico = 0.42 * Math.pow(Math.max(0, Math.sin(a)), 7); return [r0, r1].map(r => [Math.cos(a) * r, cy + Math.sin(a) * r + pico]) }
    cin(ro(2.62, 2.74, 34), 0, 34, 0, 0.05); cin(ro(3.12, 3.24, 34), 0, 34, 0, 0.07)
    M.mat('cal', '#d9d2c2'); for (let i = 0; i < nl; i++) { const a = -q0 + (i + 0.5) / nl * (Math.PI + 2 * q0); const pico = 0.42 * Math.pow(Math.max(0, Math.sin(a)), 7); const c = [Math.cos(a) * 2.45, cy + Math.sin(a) * 2.45 + pico]; const u = [Math.cos(a), Math.sin(a)]; const w = [-u[1], u[0]]; const V = (s, t) => [c[0] + u[0] * s + w[0] * t, c[1] + u[1] * s + w[1] * t, 0.02]; M.cuad(V(-0.1, -0.025), V(0.1, -0.025), V(0.1, 0.025), V(-0.1, 0.025)) }
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s * (2.24 + i * 0.085); M.mat('cal', i % 2 ? '#fffdf6' : '#d9d2c2'); M.caja(x - 0.035, 4.02, 0, x + 0.035, 4.62, i % 2 ? 0.06 : 0.02, 't') }
  }
  // alfiz y friso de arquillos ciegos sobre el arco
  cal(); if (!L) { M.mat('cal', '#fffdf6'); const A = 3.3; for (const s of [-1, 1]) M.caja(s * A - 0.07, 0.9, 0, s * A + 0.07, 9.3, 0.08, 't'); M.caja(-A - 0.07, 9.3, 0, A + 0.07, 9.46, 0.08, 't'); M.caja(-A - 0.07, 11.15, 0, A + 0.07, 11.31, 0.08, 't')
    for (let i = 0; i < 9; i++) { const x = -2.84 + i * 0.71; const p = []; for (let j = 0; j <= 8; j++) { const a = -0.35 + j / 8 * (Math.PI + 0.7); p.push([x + Math.cos(a) * 0.24, 10.55 + Math.sin(a) * 0.24]) } p.push([x - 0.2, 9.7], [x + 0.2, 9.7]); M.mat('cal', '#c9c1b0'); const t = orejas(p); for (let k = 0; k < t.length; k += 3) M.tri(...[0, 1, 2].map(o => [...p[t[k + o]], 0.015]), { n: [0, 0, 1] }); M.mat('cal', '#fffdf6'); if (i < 8) M.caja(x + 0.32, 9.46, 0, x + 0.39, 10.5, 0.05, 'tb') } }
  // medias cañas en haz: tres por esquina, al frente, y una en el canto
  cal(); for (const s of [-1, 1]) { if (L) { M.caja(s * 4.05 - 0.42, -1.5, 0, s * 4.05 + 0.42, AL, 0.24, 'bt'); continue } for (const x of [3.68, 4.08]) media(M, s * x, -1.5, 0, 0.2, AL - 0.55, 7); media(M, s * W, -1.5, -0.02, 0.24, AL - 0.55, 10, s > 0 ? -Math.PI / 2 : -Math.PI, Math.PI * 1.5); M.caja(s * 4.12 - 0.68, AL - 0.55, -0.35, s * 4.12 + 0.68, AL - 0.3, 0.3, ''); M.caja(s * 4.12 - 0.68, -1.5, -0.35, s * 4.12 + 0.68, 0.75, 0.3, 'b') }
  // cornisa y almenas escalonadas
  const y = AL + 0.35; cal(); M.moldura(L ? [[0, AL - 0.3], [0.3, AL], [0.3, y], [0, y]] : [[0, AL - 0.3], [0.12, AL - 0.24], [0.16, AL - 0.08], [0.32, AL], [0.32, y - 0.06], [0.24, y], [-0.3, y], [-0.3, AL + 0.02]], [[-W, 0], [W, 0], [W, -FO], [-W, -FO]], { cerrado: true })
  fila(M, -W - 0.2, W + 0.2, y, 0.05, 0.98, 1.05, 0.34); fila(M, -W - 0.2, W + 0.2, y, -FO - 0.05, 0.98, 1.05, 0.34); for (const s of [-1, 1]) M.en(s * (W + 0.05), 0, -FO / 2, Math.PI / 2, () => fila(M, -FO / 2 + 0.3, FO / 2 - 0.3, y, 0, 0.98, 1.05, 0.34))
  if (L) return
  // paso: suelo de losa, cancela de hierro abierta hacia dentro y farol
  M.mat('losa', '#a99f8d').cuad([-2.15, 0.04, 0.3], [2.15, 0.04, 0.3], [2.15, 0.04, -FO], [-2.15, 0.04, -FO])
  for (const s of [-1, 1]) M.en(s * 2.08, 0, -1.6, s > 0 ? Math.PI / 2 + 0.12 : Math.PI / 2 - 0.12, () => { P0.rejaPlana(M, 0, 0.12, 2, 2.9, 0, { cada: 0.16, r: 0.011 }); M.mat('metal', '#23282a').caja(0, 0.12, -0.005, 2, 1, 0.012, '') })
  M.mat('metal', '#23282a').tubo([[0, 8, -2.4], [0, 5.5, -2.4]], 0.012, 4); M.caja(-0.17, 5.48, -2.57, 0.17, 5.54, -2.23, ''); M.mat('liso', '#fff3d2'); M.cilindro(0, 5.05, -2.4, 0.1, 5.48, 0.16, 6, { suelo: true })
}

function mastil (M) { // Marruecos: roja con el sello verde, sobre la torre
  const x = 0; const z = -FO + 1.2; const b = AL; const top = AL + 6.4; M.mat('metal', '#e2ddd0').tubo([[x, b, z], [x, top, z]], M.lod ? 0.07 : 0.05, 6); const w = 2.7; const h = 1.8; const n = M.lod ? 2 : 10
  const p = (t, v) => [x + 0.05 + w * t, top - 0.15 - h + h * v - 0.18 * t * t, z + Math.sin(t * 7) * 0.14 * t]; M.mat('tela', '#b3202a'); for (let i = 0; i < n; i++) { const q = [p(i / n, 0), p((i + 1) / n, 0), p((i + 1) / n, 1), p(i / n, 1)]; M.cuad(...q); M.cuad(q[1], q[0], q[3], q[2]) }
  if (M.lod) return
  M.mat('cromo', '#b49a52').esfera(x, top + 0.05, z, 0.09, 6); M.mat('tela', '#0f5b38'); const E = k => { const a = Math.PI / 2 + k * TAU * 2 / 5; return [0.5 + Math.cos(a) * 0.47 / w, 0.5 + Math.sin(a) * 0.47 / h] }
  for (let k = 0; k < 5; k++) { const a = E(k); const c = E(k + 1); const l = Math.hypot((c[0] - a[0]) * w, (c[1] - a[1]) * h); const nx = -(c[1] - a[1]) * h / l * 0.04; const ny = (c[0] - a[0]) * w / l * 0.04; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const f = (t, d) => { const o = p(a[0] + (c[0] - a[0]) * t + nx * d / w, a[1] + (c[1] - a[1]) * t + ny * d / h); return [o[0], o[1], o[2] + s * 0.02] }; const q = [f(i / 4, -1), f((i + 1) / 4, -1), f((i + 1) / 4, 1), f(i / 4, 1)]; s > 0 ? M.cuad(...q) : M.cuad(q[1], q[0], q[3], q[2]) } }
}

function portico (M, s) { // cinco arcos al frente y uno al costado, sobre columnas; detrás, cuerpo de guardia. s=1 derecha, −1 izquierda
  const L = M.lod; const cal = () => M.mat('cal', BL); const a = s > 0 ? W : -PX; const b = s > 0 ? PX : -W; const n = 5; const p = (b - a) / n; const yc = S + 2.05; const D = ZF - ZT
  M.mat('piedra', '#a39a88').caja(a, -1.5, ZT, b, S, ZF + 0.2, 'b' + (s > 0 ? 'i' : 'd')); M.mat('losa', '#b8a68c').cuad([a, S + 0.02, ZF + 0.2], [b, S + 0.02, ZF + 0.2], [b, S + 0.02, ZT], [a, S + 0.02, ZT])
  const ojo = (x, w) => { const r = w / 2 - 0.2; const c = []; const cy = yc + 0.25; const N = L ? 4 : 14; c.push([x + r * 0.94, yc]); for (let i = 0; i <= N; i++) { const t = -0.3 + i / N * (Math.PI + 0.6); c.push([x + Math.cos(t) * r, cy + Math.sin(t) * r + 0.2 * Math.pow(Math.max(0, Math.sin(t)), 5)]) } c.push([x - r * 0.94, yc]); return c }
  const pano = (x0, k, w) => { for (let i = 0; i < k; i++) { const c = x0 + w * (i + 0.5); cal(); arco(M, c - w / 2, c + w / 2, yc, PH, ojo(c, w), L ? 0 : 0.3, { detras: !L }) } }
  const col = (x, z) => { cal(); M.cilindro(x, S + 0.2, z, 0.15, yc - 0.22, 0.13, 10, { tapa: false }); if (L) return; M.caja(x - 0.21, S, z - 0.21, x + 0.21, S + 0.2, z + 0.21, 'b'); M.cilindro(x, yc - 0.24, z, 0.15, yc - 0.08, 0.22, 10, { tapa: false }); M.caja(x - 0.23, yc - 0.08, z - 0.2, x + 0.23, yc, z + 0.2, '') }
  const xe = s > 0 ? b : a // costado libre
  if (L) { M.en(0, 0, ZF, 0, () => pano(a, n, p)); cal().caja(Math.min(xe, xe - s * 0.3), yc + 0.9, ZT, Math.max(xe, xe - s * 0.3), PH, ZF - 0.3, 'f') } else {
    M.en(0, 0, ZF, 0, () => pano(a, n, p)); M.en(xe, 0, 0, s * Math.PI / 2, () => pano(s > 0 ? -ZF : ZT, 2, D / 2)) }
  for (let i = s > 0 ? 1 : 0; i <= (s > 0 ? n : n - 1); i++) col(i === (s > 0 ? n : 0) ? xe - s * 0.15 : a + p * i, ZF - 0.15); col(xe - s * 0.15, ZF - D / 2)
  cal(); M.caja(xe - 0.16 - s * 0.15, S, ZT, xe + 0.16 - s * 0.15, yc, ZT + 0.3, 'ab'); M.caja(Math.min(s * W, s * (W + 0.2)), S, ZF - 0.3, Math.max(s * W, s * (W + 0.2)), yc, ZF, 'ab')
  // pared del fondo con puerta y dos ventanas
  const h = [{ x: a + 1.6, y: S + 1, w: 1.1, h: 1.4 }, { x: (a + b) / 2 - 0.6, y: S, w: 1.2, h: 2.5 }, { x: b - 2.7, y: S + 1, w: 1.1, h: 1.4 }]
  const BR = '#54705c'; M.en(0, 0, ZT + 0.02, 0, () => { cal(); M.muro(a, S, b, PH, h, { prof: 0.2 }); if (L) { M.mat('madera', BR); for (const q of h) M.cuad([q.x, q.y, 0.03], [q.x + q.w, q.y, 0.03], [q.x + q.w, q.y + q.h, 0.03], [q.x, q.y + q.h, 0.03]); return } P0.puerta(M, h[1], { color: BR }); for (const i of [0, 2]) P0.ventana(M, h[i], { tipo: 'persiana', color: BR, reja: true }) })
  cal(); M.caja(a, -1.5, ZT - 0.3, b, PH + 0.55, ZT - 0.02, L ? 'fb' : 'b'); if (!L) { M.mat('cal', '#e6dfcf').cuad([a, PH, ZT], [b, PH, ZT], [b, PH, ZF], [a, PH, ZF], { n: [0, -1, 0] }); M.mat('pintura', '#8aa0a8').caja(a, S, ZT + 0.02, h[1].x - 0.1, S + 0.9, ZT + 0.035, 'tb'); M.caja(h[1].x + h[1].w + 0.1, S, ZT + 0.02, b, S + 0.9, ZT + 0.035, 'tb') }
  // tejaroz corrido, azotea y peto de dientes
  const y = PH + 0.55; const cam = s > 0 ? [[a, ZF], [b, ZF], [b, ZT]] : [[a, ZT], [a, ZF], [b, ZF]]; M.mat('cal', '#fffdf6').moldura(L ? [[0, PH - 0.1], [0.2, PH]] : [[0, PH - 0.22], [0.08, PH - 0.2], [0.1, PH - 0.08], [0.24, PH]], cam); M.mat('teja', '#9a6449').moldura([[L ? 0.2 : 0.24, PH], [0.5, PH + 0.03], [0.5, PH + 0.1], [0, PH + 0.42]], cam)
  cal(); M.moldura([[0, PH + 0.4], [0, y], [-0.25, y], [-0.25, PH + 0.1]], cam); M.caja(a, PH + 0.1, ZT, b, y, ZT + 0.25, 'b' + (s > 0 ? 'i' : 'd')); M.mat('azotea', '#d3c8b4').cuad([a, PH + 0.12, ZF], [b, PH + 0.12, ZF], [b, PH + 0.12, ZT], [a, PH + 0.12, ZT])
  cal(); fila(M, a + (s > 0 ? 0.4 : 0), b - (s > 0 ? 0 : 0.4), y, ZF - 0.12, L ? 1.5 : 0.62, 0.42, 0.24)
}

function garita (M, x, z) { // torrecilla ochavada de mampostería encalada con cúpula y mirillas
  const L = M.lod; const oc = (r, y) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) / 8 * TAU; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r] }); const tr = (r0, y0, r1, y1, n = 1) => { const p = oc(r0, y0); const q = oc(r1, y1); for (let i = 0; i < 8; i++) { const j = (i + 7) % 8; M.cuad(p[j], p[i], q[i], q[j]) } }
  M.mat('cal', BL); tr(1.05, -1.5, 1.05, 0.7); tr(1.05, 0.7, 0.92, 0.76); tr(0.92, 0.76, 0.92, 3.3); tr(0.92, 3.3, 1.12, 3.42); tr(1.12, 3.42, 1.12, 3.56); tr(1.12, 3.56, 0.9, 3.6)
  const c = L ? [[0.9, 3.6], [0.55, 4.25], [0.02, 4.5]] : [[0.9, 3.6], [0.86, 3.9], [0.7, 4.2], [0.42, 4.42], [0.02, 4.52]]; for (let i = 0; i < c.length - 1; i++) tr(c[i][0], c[i][1], c[i + 1][0], c[i + 1][1]); if (L) return
  M.cilindro(x, 4.45, z, 0.07, 4.95, 0.02, 6); const ap = 0.92 * Math.cos(Math.PI / 8); for (let k = 0; k < 8; k++) if (k !== 4) M.en(x, 0, z, k / 8 * TAU, () => { M.mat('liso', '#1b1a18').cuad([-0.09, 1.55, ap + 0.012], [0.09, 1.55, ap + 0.012], [0.09, 2.3, ap + 0.012], [-0.09, 2.3, ap + 0.012]); M.mat('cal', '#fffdf6'); M.caja(-0.15, 2.3, ap - 0.01, 0.15, 2.37, ap + 0.04, 't'); M.caja(-0.15, 1.48, ap - 0.01, 0.15, 1.55, ap + 0.05, 't') })
  M.en(x, 0, z, Math.PI, () => { M.mat('liso', '#1b1a18').cuad([-0.32, 0.05, 1.0], [0.32, 0.05, 1.0], [0.32, 2.05, 1.0], [-0.32, 2.05, 1.0]) })
}

function tapia (M, s) {
  const L = M.lod; const a = Math.min(s * PX, s * TX); const b = Math.max(s * PX, s * TX); const z = ZF - 0.4; const g = 0.32; M.mat('cal', BL).caja(a, -1.5, z - g, b, TH, z, 'b'); M.mat('pintura', '#9aa3a2'); if (!L) M.caja(a, -1.5, z, b, 0.7, z + 0.015, 'tb')
  M.mat('cal', '#fffdf6').caja(a, TH, z - g - 0.05, b, TH + 0.1, z + 0.05, 'b'); fila(M, a, b, TH + 0.1, z - g / 2, L ? 2 : 1.1, 0.5, 0.26)
  if (!L) for (const t of [0.33, 0.67]) { const x = a + (b - a) * t; M.mat('cal', BL).caja(x - 0.2, -1.5, z, x + 0.2, TH, z + 0.12, 'bt') }
  garita(M, s * (TX + 0.6), z - 0.1)
}

export function construye (M) { torre(M); mastil(M); for (const s of [1, -1]) { portico(M, s); tapia(M, s) } }
