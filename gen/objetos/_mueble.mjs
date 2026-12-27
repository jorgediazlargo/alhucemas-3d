// Lo que comparten los muebles de esta carpeta: telas, frutas, cestos, sillas, vasos. No es una pieza (empieza por _).
// OJO: la caché de gen/todo.mjs no mira este fichero. Si se cambia algo aquí, borra gen/salida/cache/o_*.v8.
const TAU = Math.PI * 2
export const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const norma = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const entre = (r, a, b) => a + (b - a) * r()
export const de = (r, l) => l[Math.floor(r() * l.length) % l.length]
export const variante = (op, n) => (((+(op && op.variante) || 0) % n) + n) % n
export function veta (M, f, k = 1.6) { const a = M.nv; f(); for (let i = a; i < M.nv; i++) { const u = M.uv[i * 2]; M.uv[i * 2] = M.uv[i * 2 + 1] * k; M.uv[i * 2 + 1] = u } } // la veta corre a lo largo de x
export function doble (M, a, b, c, d) { M.cuad(a, b, c, d); M.cuad(b, a, d, c) }
export function disco (M, x, y, z, r, n = 10, abajo) { if (M.lod) n = Math.max(5, n >> 1); M.poligono(Array.from({ length: n }, (_, i) => [x + Math.sin(i / n * TAU) * r, z + Math.cos(i / n * TAU) * r]), y, abajo) }
export function barra (M, a, b, g, h = g, sin = '') { // listón recto de a a b, de ancho 2g y canto 2h, con las testas si no se quitan ('t')
  const t = norma(res(b, a)); const u = norma(Math.abs(t[1]) > 0.95 ? cruz([0, 0, 1], t) : cruz([0, 1, 0], t)); const w = cruz(t, u)
  const p = (o, i, j) => [0, 1, 2].map(k => o[k] + u[k] * g * i + w[k] * h * j); const l = Math.hypot(...res(b, a)); const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  for (let k = 0; k < 4; k++) { const [i, j] = q[k]; const [m, n] = q[(k + 1) % 4]; const s = 2 * (k % 2 ? h : g); M.cuad(p(a, i, j), p(a, m, n), p(b, m, n), p(b, i, j), { n: [0, 1, 2].map(e => u[e] * (i + m) / 2 + w[e] * (j + n) / 2), uv: [[0, 0], [s, 0], [s, l], [0, l]] }) }
  if (!sin.includes('t')) { M.cuad(p(a, -1, -1), p(a, -1, 1), p(a, 1, 1), p(a, 1, -1)); M.cuad(p(b, -1, -1), p(b, 1, -1), p(b, 1, 1), p(b, -1, 1)) }
}
// Tela: f(u,v) -> punto, u y v de 0 a 1; se ve por las dos caras. color(i,j): color de cada celda (listas). La cara buena es du x dv.
export function tela (M, f, nu, nv, color, { capa = 'tela', una } = {}) {
  const d = 0.02; const N = (U, V) => { const u = Math.min(0.97, Math.max(0.03, U)); const v = Math.min(0.97, Math.max(0.03, V)); return norma(cruz(res(f(Math.min(1, u + d), v), f(Math.max(0, u - d), v)), res(f(u, Math.min(1, v + d)), f(u, Math.max(0, v - d))))) } // sin tocar los bordes: en las puntas se anularía
  const L = Math.hypot(...res(f(1, 0.5), f(0, 0.5))); const H = Math.hypot(...res(f(0.5, 1), f(0.5, 0)))
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const q = [[i / nu, j / nv], [(i + 1) / nu, j / nv], [(i + 1) / nu, (j + 1) / nv], [i / nu, (j + 1) / nv]]; const p = q.map(k => f(...k)); const n = q.map(k => N(...k)); const uv = q.map(k => [k[0] * L, k[1] * H]); M.mat(capa, color(i, j))
    M.cuad(...p, { ns: n, uv }); if (!una) { const g = [1, 0, 3, 2]; M.cuad(...g.map(k => p[k]), { ns: g.map(k => n[k].map(v => -v)), uv: g.map(k => uv[k]) }) }
  }
}
export function bola (M, x, y, z, r, n = 5, sy = 1, giro = 0) { // fruta, sin el culo que no se ve. 5n triángulos
  const F = [-0.55, 0.18, 0.85]; const p = (t, a) => [Math.cos(a) * Math.sin(t), Math.sin(a), Math.cos(a) * Math.cos(t)]; const P = q => [x + q[0] * r, y + q[1] * r * sy, z + q[2] * r]
  for (let i = 0; i < n; i++) { const a = giro + i / n * TAU; const b = giro + (i + 1) / n * TAU; for (let j = 0; j < 2; j++) { const q = [p(a, F[j]), p(b, F[j]), p(b, F[j + 1]), p(a, F[j + 1])]; M.cuad(...q.map(P), { ns: q }) } const t = [p(a, F[2]), p(b, F[2]), [0, 1, 0]]; M.tri(...t.map(P), { ns: t }) }
}
export function monton (M, x, y, z, R, r, colores, azar, { n = 6, sy = 1, capas = 3 } = {}) { // pirámide de fruta sobre un círculo de radio R
  M.mat('liso', colores[0]); if (M.lod) { M.en(x, y, z, 0, () => M.torno([[R, 0], [R * 0.6, r * 2.2], [0, r * 1.5 * capas + r]], 10)); return }
  for (let k = 0; k < capas; k++) { const q = R - r * (0.9 + k * 1.15); if (q < r * 0.4) { bola(M, x, y + r * (0.7 + k * 1.45), z, r, n, sy); break } const m = Math.max(3, Math.floor(q * TAU / (r * 2.02))); for (let i = 0; i < m; i++) { const a = (i + k * 0.5) / m * TAU + k; M.mat('liso', de(azar, colores)); bola(M, x + Math.sin(a) * q, y + r * (0.7 + k * 1.45) + azar() * r * 0.15, z + Math.cos(a) * q, r * entre(azar, 0.92, 1.06), n, sy, azar() * 3) } if (k === capas - 1) for (let s = q - r * 1.9; ; s -= r * 1.95) { const h = y + r * (0.7 + (k + 0.35) * 1.45); const c = s > r * 0.7 ? Math.max(3, Math.floor(s * TAU / (r * 2.02))) : 1; for (let i = 0; i < c; i++) { const a = i / c * TAU; M.mat('liso', de(azar, colores)); bola(M, x + (c > 1 ? Math.sin(a) * s : 0), h + (c > 1 ? 0 : r * 0.35), z + (c > 1 ? Math.cos(a) * s : 0), r, n, sy, a) } if (c === 1) break } }
  M.mat('liso', colores[0]); M.en(x, y, z, 0, () => M.torno([[R - r * 0.8, r * 0.5], [r * 0.3, r * 1.5 * capas]], n + 3)) // lo de dentro
}
export function trenza (M, perfil, n, c, { capa = 'tela' } = {}) { // vasija de esparto o mimbre: perfil [[r,y]...] de abajo arriba, con los colores al tresbolillo
  if (M.lod) { M.mat(capa, c[0]).torno([perfil[0], perfil[perfil.length - 1]], n); return }
  for (let j = 0; j < perfil.length - 1; j++) for (let i = 0; i < n; i++) { const [r0, y0] = perfil[j]; const [r1, y1] = perfil[j + 1]; const a = i / n * TAU; const b = (i + 1) / n * TAU; const l = Math.hypot(r1 - r0, y1 - y0) || 1; const ny = -(r1 - r0) / l; const nr = (y1 - y0) / l; const N = t => [Math.sin(t) * nr, ny, Math.cos(t) * nr]; const A = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; M.mat(capa, c[(i + j) % c.length]).cuad(A(a, r0, y0), A(b, r0, y0), A(b, r1, y1), A(a, r1, y1), { ns: [N(a), N(b), N(b), N(a)], uv: [[i * 0.05, y0], [i * 0.05 + 0.05, y0], [i * 0.05 + 0.05, y1], [i * 0.05, y1]] }) }
}
export const ESPARTO = ['#c6a562', '#b9975a', '#cbac6c', '#b4924f']
export function cesto (M, R, h, { n = 16, filas = 5, c = ESPARTO, fondo = 0.25, asas = 0, panza = 0.08, pie = 0.76 } = {}) { // cesto abierto; fondo: hasta dónde está lleno o vacío (0-1). asas: alto de las asas
  const p = t => [R * (pie + (1 - pie) * t + panza * Math.sin(t * Math.PI)), h * t]; trenza(M, Array.from({ length: filas + 1 }, (_, i) => p(i / filas)), n, c)
  if (M.lod) { M.mat('tela', '#6d552f'); disco(M, 0, h * 0.9, 0, R * 0.97, n); return }
  const b = 0.022; M.mat('tela', c[1]).torno([[R, h - 0.005], [R + 0.012, h + 0.012], [R - b * 0.3, h + 0.02], [R - b, h + 0.004], [p(fondo)[0] - b, h * fondo]], n); M.mat('tela', '#8a6c3c'); disco(M, 0, h * fondo, 0, p(fondo)[0] - b + 0.004, n)
  if (asas) for (const s of [-1, 1]) { M.mat('tela', c[3 % c.length]).tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6 * Math.PI; return [Math.cos(t) * R * 0.42, h + Math.sin(t) * asas - 0.03, s * (R * (0.9 - 0.25 * Math.sin(t)))] }), 0.011, 4) }
}
export function saco (M, R, h, color, altoFruta = 0.05) { // saco de yute abierto y remangado, lleno hasta la boca
  M.mat('tela', '#c9b388'); if (M.lod) { M.torno([[R * 0.85, 0], [R, h]], 10); M.mat('liso', color); disco(M, 0, h - 0.01, 0, R, 10); return }
  M.torno([[R * 0.84, 0], [R * 1.02, h * 0.16], [R * 1.04, h * 0.45], [R * 0.94, h * 0.8], [R * 1.04, h * 0.84], [R * 1.07, h * 0.93], [R * 1.01, h], [R * 0.9, h * 0.97], [R * 0.88, h * 0.86]], 14); M.mat('liso', color).torno([[R * 0.9, h * 0.88], [R * 0.55, h * 0.9 + altoFruta * 0.7], [0, h * 0.9 + altoFruta]], 14)
}
// Silla: centro en el origen, el que se sienta mira a +z. tipo: 'enea' (palo y asiento de anea), 'hierro' (tubo y contrachapado, foto 124), 'tijera' (plegable de listones)
export function silla (M, tipo = 'enea', { madera = '#7a5230', asiento = '#cfae6a', metal = '#39423f' } = {}) {
  if (M.lod) { M.mat('madera', tipo === 'hierro' ? '#b07a43' : madera); doble(M, [-0.19, 0.46, -0.2], [0.19, 0.46, -0.2], [0.19, 0.84, -0.25], [-0.19, 0.84, -0.25]); if (tipo === 'hierro') M.mat('madera', metal); for (const x of [-0.18, 0.18]) for (const z of [-0.19, 0.18]) doble(M, [x - 0.018, 0, z], [x + 0.018, 0, z - 0.012], [x + 0.018, 0.45, z - 0.012], [x - 0.018, 0.45, z]); M.mat('tela', tipo === 'enea' ? asiento : '#a9793f').cuad([-0.2, 0.45, 0.2], [0.2, 0.45, 0.2], [0.2, 0.45, -0.2], [-0.2, 0.45, -0.2]); return }
  if (tipo === 'enea') {
    M.mat('madera', madera); const g = 0.017
    for (const s of [-1, 1]) { barra(M, [s * 0.185, 0, 0.18], [s * 0.18, 0.47, 0.175], g); barra(M, [s * 0.175, 0, -0.2], [s * 0.17, 0.45, -0.175], g, g, 't'); barra(M, [s * 0.17, 0.45, -0.175], [s * 0.175, 0.87, -0.235], g); for (const y of [0.13, 0.28]) barra(M, [s * 0.182, y, 0.17], [s * 0.174, y, -0.185], 0.009, 0.009, 't') }
    for (const [y, z] of [[0.17, 0.18], [0.32, 0.178], [0.2, -0.19]]) barra(M, [-0.18, y, z], [0.18, y, z], 0.009, 0.009, 't')
    for (const [y, z, h] of [[0.6, -0.195, 0.022], [0.7, -0.21, 0.022], [0.81, -0.226, 0.034]]) { const p = [-0.17, 0, 0.17].map((x, i) => [x, y, z - (i === 1 ? 0.022 : 0)]); barra(M, p[0], p[1], 0.008, h, 't'); barra(M, p[1], p[2], 0.008, h, 't') }
    const y = 0.455; const c = [0, y - 0.012, 0]; const q = [[-0.2, y, 0.2], [0.2, y, 0.2], [0.19, y, -0.19], [-0.19, y, -0.19]]; for (let i = 0; i < 4; i++) { M.mat('tela', i % 2 ? asiento : '#bd9a57').tri(q[i], q[(i + 1) % 4], c) } // las cuatro aguas del trenzado
    M.mat('tela', '#b08d4d'); for (let i = 0; i < 4; i++) { const a = q[i]; const b = q[(i + 1) % 4]; M.cuad([a[0], y - 0.032, a[2]], [b[0], y - 0.032, b[2]], b, a) } M.mat('tela', '#7c6233').cuad(...[3, 2, 1, 0].map(i => [q[i][0], y - 0.03, q[i][2]])); return
  }
  if (tipo === 'hierro') {
    M.mat('metal', metal); for (const s of [-1, 1]) { M.tubo([[s * 0.19, 0, 0.2], [s * 0.175, 0.43, 0.17], [s * 0.175, 0.44, -0.16]], 0.011, 5); M.tubo([[s * 0.19, 0, -0.24], [s * 0.175, 0.44, -0.17], [s * 0.165, 0.66, -0.2], [s * 0.15, 0.81, -0.235]], 0.011, 5) } M.tubo([[-0.18, 0.2, 0.187], [0.18, 0.2, 0.187]], 0.008, 4); M.tubo([[-0.18, 0.2, -0.207], [0.18, 0.2, -0.207]], 0.008, 4)
    M.mat('madera', '#b07a43'); veta(M, () => { M.caja(-0.195, 0.442, -0.18, 0.195, 0.456, 0.2); tela(M, (u, v) => [-0.18 + 0.36 * u, 0.62 + 0.19 * v, -0.18 - 0.05 * v - 0.03 * Math.sin(u * Math.PI)], 3, 1, () => '#b07a43', { capa: 'madera' }) }); return
  }
  M.mat('madera', madera); for (const s of [-1, 1]) { barra(M, [s * 0.18, 0, 0.21], [s * 0.18, 0.86, -0.25], 0.009, 0.019); barra(M, [s * 0.155, 0, -0.22], [s * 0.155, 0.44, 0.17], 0.009, 0.017) } veta(M, () => { for (let i = 0; i < 5; i++) M.caja(-0.18, 0.435, -0.17 + i * 0.075, 0.18, 0.452, -0.11 + i * 0.075, '') }); for (const [y, z] of [[0.66, -0.137], [0.79, -0.207]]) barra(M, [-0.19, y, z], [0.19, y, z], 0.008, 0.04); barra(M, [-0.17, 0.15, 0.13], [0.17, 0.15, 0.13], 0.009, 0.012, 't')
}
export function vaso (M, x, y, z, { liquido = '#9a5a1c', hoja = true, r = 0.027, h = 0.085 } = {}) { if (M.lod) return; M.en(x, y, z, x * 9, () => { M.mat('vidrio', liquido).torno([[r * 0.8, 0.004], [r * 0.92, h * 0.78]], 7); M.mat('cromo', '#c9d4d2').torno([[r * 0.92, h * 0.78], [r, h]], 7); M.torno([[r * 0.96, h], [r * 0.86, h * 0.74]], 7); M.mat('liso', hoja ? '#5f7d35' : liquido); disco(M, 0, h * 0.8, 0, r * 0.9, 7) }) } // té con hierbabuena
export function tetera (M, x, y, z, giro = 0) { if (M.lod) return; M.en(x, y, z, giro, () => { M.mat('cromo', '#cfd1cc').torno([[0.045, 0], [0.066, 0.02], [0.07, 0.05], [0.05, 0.085], [0.036, 0.1], [0.04, 0.106], [0.026, 0.13], [0.006, 0.145], [0.011, 0.155], [0, 0.165]], 9); M.tubo([[0.055, 0.035, 0], [0.095, 0.06, 0], [0.105, 0.1, 0], [0.128, 0.122, 0]], i => 0.013 - i * 0.0028, 5); M.tubo([[-0.045, 0.1, 0], [-0.09, 0.105, 0], [-0.105, 0.07, 0], [-0.064, 0.03, 0]], 0.006, 4) }) }
export function botella (M, x, y, z, c = '#5b2f14', h = 0.24, r = 0.031) { if (M.lod) return; M.en(x, y, z, 0, () => { M.mat('vidrio', c).torno([[r, 0], [r, h * 0.55], [r * 0.45, h * 0.78], [r * 0.4, h * 0.95]], 7); M.mat('liso', '#d8d2c4').torno([[r * 0.48, h * 0.95], [r * 0.48, h], [0, h]], 6) }) }
export function opal (M, x, y, z, r, n = 12, sesgo = [0, 1, 0], sy = 1) { // globo de cristal lechoso: las normales miran casi todas hacia `sesgo`, donde está la luz del módulo, para que de noche brille entero
  const h = M.lod ? 3 : 6; const m = M.lod ? 5 : n; const f = (a, b) => [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; M.mat('liso', '#fffaf0')
  for (let i = 0; i < m; i++) for (let j = 0; j < h; j++) { const a = i / m * TAU; const b = (i + 1) / m * TAU; const c = j / h * Math.PI - Math.PI / 2; const d = (j + 1) / h * Math.PI - Math.PI / 2; const q = [f(a, c), f(b, c), f(b, d), f(a, d)]; const P = q.map(p => [x + p[0] * r, y + p[1] * r * sy, z + p[2] * r]); const N = q.map(p => norma(p.map((v, k) => v * 0.55 + sesgo[k] * 0.9))); if (!j) M.tri(P[0], P[2], P[3], { ns: [N[0], N[2], N[3]] }); else if (j === h - 1) M.tri(P[0], P[1], P[2], { ns: [N[0], N[1], N[2]] }); else M.cuad(...P, { ns: N }) }
}
export function azulejos (M, x0, y0, w, h, nx, ny, z, a, b, { rombo = 0.5 } = {}) { // paño de azulejos con un rombo dentro de cada uno, sin nada superpuesto. a: color de fondo (o lista), b: del rombo
  const A = [].concat(a); const B = [].concat(b); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const X = x0 + w * i / nx; const Y = y0 + h * j / ny; const p = w / nx; const q = h / ny; const e = [[X, Y, z], [X + p, Y, z], [X + p, Y + q, z], [X, Y + q, z]]; const s = (1 - rombo) / 2; const U = l => ({ uv: l.map(t => [((t[0] - X) / p + i) * 0.2, ((t[1] - Y) / q + j) * 0.2]) }); const c = [[X + p / 2, Y + q * s, z], [X + p * (1 - s), Y + q / 2, z], [X + p / 2, Y + q * (1 - s), z], [X + p * s, Y + q / 2, z]]; M.mat('azulejo', B[(i + j) % B.length]).cuad(...c, U(c)); M.mat('azulejo', A[(i + j) % A.length]); for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; M.tri(e[k], e[l], c[k], U([e[k], e[l], c[k]])); M.tri(e[l], c[l], c[k], U([e[l], c[l], c[k]])) } }
}
