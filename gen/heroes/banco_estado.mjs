// BANCO DE ESTADO DE MARRUECOS: una planta en la punta de la manzana, entre la avenida de José Antonio (a la derecha según se mira) y la calle Melilla (a la izquierda).
// La fachada, los costados y el solar salen de una foto de hacia 1957 y de la vista aérea de 1942; el patio de público, de otra foto de la misma época. Las fotos sólo se miran: no van aquí.
// Se entra andando: la puerta está abierta y el suelo queda dos peldaños por encima de la acera. De lejos (M.lod) sólo está la caja.
export const id = 'banco_estado'
const W0 = [5.43, 0]; const E0 = [-5.43, 0]; const E2 = [-18.81, -14.24]; const E2D = [-14.82, -18.02]; const J = [-7.56, -10.28]; const P1 = [-3.95, -13.64]; const W1 = [5.25, -13.77]
export const huella = [W0, W1, P1, J, E2D, E2, E0]
const FL = 0.32 // suelo de dentro
const T = 0.4 // grueso de los muros
const ZO = 0.97; const HI = 0.2967 // zócalo y alto de hilada: nueve hiladas llegan justo al recerco de los huecos
const AZ = 4.98; const PR = 5.65 // azotea y remate
export const vistas = [
  { desde: [0.6, 1.7, 28.6], a: [-0.05, 3.4, 0], fov: 32.7, hora: 11 },
  { desde: [3.2, 1.72, 7.5], a: [0.6, 2.9, 0], fov: 60, hora: 11 },
  { desde: [2.5, 1.95, -0.85], a: [-5.6, 1.85, -3.1], fov: 45, hora: 11 },
  { desde: [-3.6, 1.95, -4.4], a: [4.5, 1.6, -2.2], fov: 62, hora: 11 },
  { desde: [14, 9, 13], a: [-1, 2.5, -5], fov: 46, hora: 11 },
  { desde: [-17, 4, 6], a: [-9, 2.5, -5], fov: 56, hora: 9 }
]
export const luces = [[-0.4, 3.75, -2.6, 1.15], [2.6, 3.8, -6.3, 1], [-1.6, 3.8, -6.3, 1], [-6.3, 3.9, -3.2, 0.7], [0, 3.3, 1.3, 0.7]]

const PIEDRA = '#eee7d6'; const JUNTA = '#77726a'; const ZOCALO = '#8f8a80'; const LISO = '#f1ebdc'; const HIERRO = '#262a2b'; const CARP = '#6b4c33'; const ROBLE = '#b58a5c'; const ROBLE2 = '#94693f'; const CLARO = '#e9e0c8'; const MARMOL = '#a3a596'; const OSCURO = '#54483c'
const suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k]
const gE = Math.atan2(E2[1] - E0[1], E0[0] - E2[0]) // rumbo del costado de Melilla: +x va de E2 a E0
const uE = [Math.cos(gE), -Math.sin(gE)]
const LE = Math.hypot(E0[0] - E2[0], E0[1] - E2[1]); const LW = Math.hypot(W0[0] - W1[0], W0[1] - W1[1])
// huecos: x en cada costado; d: da al patio de público (se ve a través), si no, a los despachos
const V = (x, w, d, y = 1.267) => ({ x: x - w / 2, y, w, h: 3.47 - y, d })
const FR = [V(3.2, 1.45, 1, ZO), { x: -0.83, y: 0, w: 1.66, h: 3.47, puerta: 1, d: 1 }, V(-3.1, 1.45, 1, ZO)]
const CO = [V(1.9, 1.15, 1), V(4.05, 1.15, 1), V(6.35, 1.15, 1), V(8.95, 1.15), V(11.5, 1.15)]
const CE = [V(-3.3, 1.2, 1), V(-7.4, 1.2), V(-11, 1.2), V(-16, 1.2)]

export function construye (M, { P, azar, hojas }) {
  const cerca = !M.lod; const g90 = Math.atan2(W0[1] - W1[1], W0[0] - W1[0]) // normal del costado de la avenida, casi +x
  const LADOS = [{ o: [0, 0], g: 0, a: W0[0] * -1, b: W0[0], H: FR, largo: 0.92 }, { o: W0, g: g90, a: 0, b: LW, H: CO, largo: 1.35 }, { o: E0, g: gE, a: -LE, b: 0, H: CE, largo: 1.35 }]
  for (const l of LADOS) M.en(l.o[0], 0, l.o[1], l.g, () => fuera(M, P, l, azar))
  // --- medianeras y azotea ---
  const pared2 = (a, b, y0, y1) => M.cuad([b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]])
  M.mat('cal_vieja', '#e6dfcf'); for (const [a, b] of [[E2, E2D], [E2D, J], [J, P1], [P1, W1]]) pared2(b, a, -1, PR)
  M.mat('azotea', '#b08c72').poligono(huella, AZ)
  if (cerca) { const n = huella.length; const q = mete(huella, 0.24); M.mat('cal', LISO); for (let i = 0; i < n; i++) { const j = (i + 1) % n; pared2(q[i], q[j], AZ, PR); M.cuad([huella[i][0], PR, huella[i][1]], [q[i][0], PR, q[i][1]], [q[j][0], PR, q[j][1]], [huella[j][0], PR, huella[j][1]]) } } else M.mat('cal', LISO).poligono(huella, PR - 0.02)
  mastil(M)
  if (!cerca) return
  for (const [p, s] of [[W0, 1], [E0, -1]]) palomilla(M, p, s)
  dentro(M, P)
}
const recorta = (p, c) => { let s = 0; c.forEach((a, i) => { const b = c[(i + 1) % c.length]; s += a[0] * b[1] - b[0] * a[1] }); const k = Math.sign(s); c.forEach((a, i) => { const b = c[(i + 1) % c.length]; const f = q => k * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])); const o = []; p.forEach((q, j) => { const r = p[(j + 1) % p.length]; const u = f(q); const v = f(r); if (u >= 0) o.push(q); if (u * v < 0) o.push([q[0] + (r[0] - q[0]) * u / (u - v), q[1] + (r[1] - q[1]) * u / (u - v)]) }); p = o }); return p } // p, recortado por el polígono convexo c
const mete = (p, d) => { let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1] }); const k = s > 0 ? 1 : -1; return p.map((v, i) => { const a = p[(i + p.length - 1) % p.length]; const b = p[(i + 1) % p.length]; const u = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [-(r[1] - q[1]) / l * k, (r[0] - q[0]) / l * k] }; const m = u(a, v); const n = u(v, b); const t = [m[0] + n[0], m[1] + n[1]]; const e = 2 * d / (t[0] * t[0] + t[1] * t[1]); return [v[0] + t[0] * e, v[1] + t[1] * e] }) }

// Una cara de la calle: muro con la junta oscura, y encima los sillares de uno en uno
function fuera (M, P, { a, b, H, largo }, azar) {
  if (M.lod) {
    M.mat('cal', '#ddd6c6').cuad([a, ZO, 0], [b, ZO, 0], [b, PR, 0], [a, PR, 0]); M.mat('sillar', ZOCALO).cuad([a, -1, 0], [b, -1, 0], [b, ZO, 0], [a, ZO, 0]); M.mat('vidrio'); for (const h of H) M.cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03])
    if (largo < 1) M.mat('cal', '#f4f1e6').cuad([-1.6, 3.73, 0.05], [1.6, 3.73, 0.05], [1.6, 4.77, 0.05], [-1.6, 4.77, 0.05]); return
  }
  const R = 0.17; const arr = ZO + 13 * HI
  M.mat('liso', JUNTA).muro(a, ZO, b, arr, H, { prof: T, paso: 2.2, jamba: ['cal', LISO] })
  M.mat('hormigon', ZOCALO); M.muro(a, -1, b, ZO, H, { prof: T, paso: 2.4, jamba: ['cal', LISO] })
  M.mat('hormigon', '#a19c91'); { let x = a; for (const h of [...H.filter(h => h.puerta), { x: b, w: 0 }]) { M.caja(x, ZO - 0.05, 0, h.x, ZO, 0.018, 'tb'); x = h.x + h.w } }
  M.mat('cal', LISO).cuad([a, arr, 0], [b, arr, 0], [b, PR, 0], [a, PR, 0])
  // sillares
  M.mat('cal', PIEDRA); const jn = 0.036
  for (let f = 0; f < 13; f++) {
    const y0 = ZO + f * HI + jn / 2; const y1 = y0 + HI - jn; const cor = H.filter(h => h.y - 0.02 < (y0 + y1) / 2 && h.y + h.h + R > (y0 + y1) / 2).map(h => [h.x - R, h.x + h.w + R]).sort((p, q) => p[0] - q[0]); let x = a; const T_ = []
    for (const [p, q] of [...cor, [b, b]]) { if (p - x > 0.1) T_.push([x, p]); x = q }
    for (const [p, q] of T_) { const n = Math.max(1, Math.round((q - p) / largo)); const c = []; for (let i = 1; i < n; i++) c.push(p + (q - p) * i / n); if (n > 1 ? f % 2 : q - p > largo * 0.6 && f % 2) { const m = (q - p) / n / 2; c.length = 0; for (let x = p + m; x < q - 0.12; x += (q - p) / n) c.push(x) } const L = [p, ...c, q]; for (let i = 0; i < L.length - 1; i++) { const t = 0.94 + 0.09 * azar(); M.c = [0.933 * t, 0.906 * t, 0.84 * t]; const u = L[i] + (i ? jn / 2 : 0); const w = L[i + 1] - (i < L.length - 2 ? jn / 2 : 0); M.cuad([u, y0, 0.012], [w, y0, 0.012], [w, y1, 0.012], [u, y1, 0.012]) } }
  }
  // recercos lisos, cornisa y antepecho
  M.mat('cal', LISO); for (const h of H) { const y = h.puerta ? ZO : h.y; M.caja(h.x - R, y, 0, h.x, h.y + h.h + R, 0.019, 'tb'); M.caja(h.x + h.w, y, 0, h.x + h.w + R, h.y + h.h + R, 0.019, 'tb'); M.caja(h.x, h.y + h.h, 0, h.x + h.w, h.y + h.h + R, 0.019, 'tid') }
  M.mat('cal', '#e4dcc9').caja(a - 0.05, 4.86, 0, b + 0.05, 4.93, 0.06, 't'); M.caja(a - 0.1, 4.93, 0, b + 0.1, 5.01, 0.13, 't'); M.caja(a - 0.06, 5.55, 0, b + 0.06, PR + 0.01, 0.07, 't')
  M.mat('metal', '#5d5a54'); const n = Math.round((b - a) / 1.04); for (let i = 0; i <= n; i++) { const x = a + 0.12 + (b - a - 0.24) * i / n; M.caja(x - 0.018, 5.01, 0.02, x + 0.018, 5.5, 0.055, 'tb'); M.caja(x - 0.09, 5.5, 0.01, x + 0.09, 5.55, 0.07, 't') }
  for (const h of H) {
    if (h.puerta) { entrada(M, h); continue }
    M.mat('sillar', '#bdb5a4').caja(h.x - 0.02, h.y - 0.04, -T, h.x + h.w + 0.02, h.y + 0.005, 0.05, 't')
    P.rejaPlana(M, h.x, h.y + 0.02, h.w, h.h - 0.03, -0.12, { color: HIERRO, cada: 0.145, r: 0.009 })
    if (!h.d) P.ventana(M, h, { color: CARP, prof: 0.26, alfeizar: false }); else hojasVentana(M, h)
  }
  if (largo < 1) {
    M.mat('madera', '#3b362f'); M.caja(-1.68, 3.7, 0, 1.68, 4.8, 0.075, 't'); M.rotulo('البنك المخزني المغربي', 0, 4.58, 3.2, 0.3, 0.1, { letra: 'naskh', fondo: '#f4f1e6', tinta: '#26241f', cuerpo: 0.95 }); M.rotulo('BANCO DE ESTADO\nDE MARRUECOS', 0, 4.09, 3.2, 0.68, 0.1, { letra: 'romana', fondo: '#f4f1e6', tinta: '#26241f', cuerpo: 0.84 })
    M.mat('madera', '#6d6a60').caja(4.18, 1.45, 0, 5.16, 2.17, 0.05, 't'); M.rotulo('aviso banco', 4.78, 1.86, 0.44, 0.32, 0.075, { fondo: '#f3f0e6', pinta: aviso })
  }
}
const aviso = (g, w, h) => { g.fillStyle = '#4a4a48'; for (let i = 0; i < 7; i++) g.fillRect(w * 0.12, h * (0.16 + i * 0.105), w * (0.76 - (i * 37 % 20) / 100), h * 0.03) }
function entrada (M, h) { // peldaños, montante acristalado y las dos hojas abiertas del todo, contra la pared de dentro
  M.mat('sillar', '#bcb4a3'); M.caja(h.x - 0.12, -0.3, 0, h.x + h.w + 0.12, FL / 2, 0.36, 'tb'); M.caja(h.x, -0.3, -T - 0.02, h.x + h.w, FL + 0.004, 0.02, 'tbid')
  const y = 2.85; const z = -0.3; M.mat('madera', CARP); M.caja(h.x, y - 0.05, z - 0.03, h.x + h.w, y + 0.04, z + 0.03, 'id'); M.caja(h.x, h.y + h.h - 0.06, z - 0.025, h.x + h.w, h.y + h.h, z + 0.025, 'ida'); for (let i = 0; i <= 4; i++) { const x = h.x + h.w * i / 4; M.caja(x - 0.025, y, z - 0.025, x + 0.025, h.y + h.h, z + 0.025, 'ab') }
  for (const s of [-1, 1]) { M.caja(s * 0.83 - 0.03, FL, z - 0.03, s * 0.83 + 0.03, y, z + 0.03, 'ab'); const x = s > 0 ? 0.85 : -1.67; M.mat('madera', CARP).caja(x, FL + 0.01, -T - 0.075, x + 0.82, y - 0.05, -T - 0.03, 'b'); for (const [a, b] of [[0.12, 0.85], [0.97, 2.32]]) M.mat('madera', '#7b583c').caja(x + 0.12, FL + a, -T - 0.09, x + 0.7, FL + b, -T - 0.075, 'f') }
}
function hojasVentana (M, h) { // ventana del patio de público: abierta, con las hojas de cristal metidas hacia dentro
  const z = -T + 0.03; M.mat('madera', CARP); const li = (x0, y0, x1, y1) => M.caja(x0, y0, z - 0.03, x1, y1, z + 0.03); li(h.x, h.y, h.x + 0.05, h.y + h.h); li(h.x + h.w - 0.05, h.y, h.x + h.w, h.y + h.h); li(h.x, h.y + h.h - 0.05, h.x + h.w, h.y + h.h); li(h.x, h.y + h.h - 0.62, h.x + h.w, h.y + h.h - 0.56); li(h.x + h.w / 2 - 0.02, h.y + h.h - 0.56, h.x + h.w / 2 + 0.02, h.y + h.h - 0.05)
  const w = h.w / 2 - 0.05; const a = h.h - 0.64; for (const s of [0, 1]) M.en(s ? h.x + h.w - 0.03 : h.x + 0.03, h.y + 0.02, z, s ? Math.PI / 2 + 0.25 : Math.PI / 2 - 0.25, () => { M.mat('madera', CARP); const b = (x0, y0, x1, y1) => M.caja(x0, y0, -0.02, x1, y1, 0.02); b(0, 0, 0.06, a); b(w - 0.06, 0, w, a); for (const y of [0, a * 0.3, a * 0.64, a - 0.06]) b(0.06, y, w - 0.06, y + 0.05) })
}
function mastil (M) {
  const z = -0.5; M.mat('metal', '#6a675f'); M.cilindro(0.33, AZ, z, 0.05, 10, 0.03, 6); if (M.lod) return; M.mat('cromo', '#a08a4a').esfera(0.33, 10.03, z, 0.06, 6)
  const X = 7; const w = 1.35; const p = (i, a) => { const t = i / X; return [0.36 + w * t * 0.62, 9.62 - a * 0.9 - 0.75 * t * t - 0.2 * t, z + Math.sin(t * 7) * 0.09 * t] }
  M.mat('tela', '#a3262b'); for (let i = 0; i < X; i++) { const q = [p(i, 1), p(i + 1, 1), p(i + 1, 0), p(i, 0)]; M.cuad(...q); M.cuad(q[1], q[0], q[3], q[2]) }
  M.mat('tela', '#1f5a3c'); const c = [3.3, 0.5]; const e = [...Array(5).keys()].map(k => [Math.sin(k * 2.5133) * 1.7, -Math.cos(k * 2.5133) * 0.3]); const at = ([u, v], s) => { const q = p(c[0] + u, c[1] + v); q[2] += s * 0.012; return q }; for (let k = 0; k < 5; k++) { const [a, b] = [e[k], e[(k + 1) % 5]]; const n = [(b[1] - a[1]) * 0.9, -(b[0] - a[0]) * 0.03]; for (const s of [1, -1]) { const q = [at(a, s), at(b, s), at(suma(b, n), s), at(suma(a, n), s)]; M.cuad(...q); M.cuad(q[1], q[0], q[3], q[2]) } }
}
function palomilla (M, p, s) { // hierros de los hilos, en cada esquina de la azotea
  const x = p[0] + s * 0.1; const z = p[1] + 0.06; M.mat('metal', HIERRO).caja(x - 0.03, 4.4, z - 0.03, x + 0.03, 6.35, z + 0.03, 'b')
  for (const y of [5.75, 6.1]) { M.mat('metal', HIERRO).caja(x - 0.42, y, z - 0.02, x + 0.42, y + 0.04, z + 0.02); for (const d of [-0.36, 0.36]) M.mat('liso', '#d9d5ca').cilindro(x + d, y + 0.04, z, 0.032, y + 0.15, 0.026, 5) }
}

// --- por dentro: el patio de público, con el mostrador en ángulo y la cabina de la caja ---
const TE = FL + 3.95 // techo
const Y0 = FL + 1.72; const Y1 = FL + 3.33 // cenefas
const D0 = [-5.258, -T]; const Q = [-8.499, -3.842]; const Q2 = [-4.508, -7.6]; const Q3 = [4.93, -7.6]; const D1 = [5.025, -T]
const greca = (g, w, h) => { g.fillStyle = '#4d5a52'; g.fillRect(0, 0, w, h * 0.09); g.fillRect(0, h * 0.91, w, h * 0.09); const n = Math.max(1, Math.round(w / h / 1.5)); const p = w / n; g.strokeStyle = '#5f6b60'; g.lineWidth = h * 0.085; for (let i = 0; i < n; i++) { const x = i * p; const X = t => x + p * t; const Y = t => h * (0.2 + 0.6 * t); g.beginPath(); g.moveTo(X(0), Y(1)); g.lineTo(X(0.12), Y(1)); g.lineTo(X(0.12), Y(0)); g.lineTo(X(0.86), Y(0)); g.lineTo(X(0.86), Y(1)); g.lineTo(X(0.38), Y(1)); g.lineTo(X(0.38), Y(0.42)); g.lineTo(X(0.62), Y(0.42)); g.moveTo(X(0.86), Y(1)); g.lineTo(X(1), Y(1)); g.stroke() } }
function banda (M, a, b, y, h, z) { M.mat('liso', '#c9c4ae').cuad([a, y, z - 0.004], [b, y, z - 0.004], [b, y + h, z - 0.004], [a, y + h, z - 0.004]); let r = b - a; let x = a; const L = []; for (const w of [1.8, 0.9, 0.3]) while (r >= w - 1e-6) { L.push(w); r -= w } x += r / 2; for (const w of L) { M.rotulo('greca', x + w / 2, y + h / 2, w, h, z, { fondo: '#cfc9b2', pinta: greca }); x += w } }
function tabique (M, a, b, H, pinta) { // pared de dentro, de a a b [x,z] vista desde la sala (+x a la derecha); pinta: lo que cuelga de ella
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const g = Math.atan2(-(b[1] - a[1]), b[0] - a[0])
  M.en(a[0], 0, a[1], g, () => {
    M.mat('liso', OSCURO); const corte = (y, f) => { let x = 0; for (const h of [...H.filter(h => h.y < y && h.y + h.h > y).sort((p, q) => p.x - q.x), { x: L, w: 0 }]) { if (h.x - x > 0.02) f(x, h.x); x = h.x + h.w } }
    M.mat('cal_vieja', MARMOL).muro(0, FL, L, Y0, H, { prof: 0, paso: 1.1 }); M.mat('cal', CLARO).muro(0, Y0, L, TE, H, { prof: 0, paso: 1.1 })
    M.mat('liso', OSCURO); corte(FL + 0.08, (p, q) => M.caja(p, FL, 0, q, FL + 0.14, 0.018, 'tb')); corte(Y0 + 0.1, (p, q) => banda(M, p, q, Y0, 0.2, 0.012)); banda(M, 0, L, Y1, 0.24, 0.012); if (pinta) pinta(L)
  })
}
function dentro (M, P) {
  const inv = (H, o, L) => H.filter(h => h.d).map(h => ({ ...h, x: L - (h.x - o) - h.w })) // los huecos de la calle, vistos desde dentro
  tabique(M, D1, D0, inv(FR, D0[0], D1[0] - D0[0]).map(h => h.puerta ? { ...h, y: FL, h: h.y + h.h - FL } : h))
  { const L = Math.hypot(Q[0] - D0[0], Q[1] - D0[1]); const desde = (D0[0] - E0[0]) * uE[0] + (D0[1] - E0[1]) * uE[1]; tabique(M, D0, Q, CE.filter(h => h.d).map(h => ({ ...h, x: desde - h.x - h.w })), () => 0); void L }
  const puertas = [{ x: 0.3, y: FL, w: 0.82, h: 2.75 }, { x: 4.15, y: FL, w: 0.95, h: 2.75 }]
  tabique(M, Q, Q2, puertas, () => { for (const h of puertas) puertaDentro(M, P, h); M.mat('madera', ROBLE2).caja(5.22, FL + 1.55, 0, 5.4, FL + 1.85, 0.03, 't'); M.rotulo('LUNES\n21', 5.31, FL + 1.7, 0.15, 0.24, 0.034, { fondo: '#f6f3ea', tinta: '#2a2a2a', letra: 'romana', nitido: 3.5 }) })
  const pt = [{ x: 4.4, y: FL, w: 0.95, h: 2.75 }]; tabique(M, Q2, Q3, pt, () => { for (const h of pt) puertaDentro(M, P, h); M.mat('madera', ROBLE2); M.caja(1.3, FL, 0, 3.5, FL + 1.9, 0.38, 'tb'); for (let i = 0; i < 4; i++) for (const y of [0.1, 1]) M.mat('madera', ROBLE).caja(1.35 + i * 0.535, FL + y, 0.38, 1.35 + i * 0.535 + 0.5, FL + y + 0.8, 0.395, 't') })
  tabique(M, Q3, D1, CO.filter(h => h.d).map(h => ({ ...h, x: 7.2 - (h.x - T) - h.w })))
  // techo: paño liso, moldura escalonada alrededor y viga sobre el mostrador
  const sala = [D1, D0, Q, Q2, Q3]; const paso = 1.9; M.mat('cal', '#f6f2e6'); for (let x = -8.6; x < 5.1; x += paso) for (let z = -7.7; z < -0.3; z += paso) { const p = recorta([[x, z], [x + paso, z], [x + paso, z + paso], [x, z + paso]], sala); if (p.length > 2) M.poligono(p, TE, true) }
  const L = sala; const molde = (color, pts) => M.mat('cal', color).moldura(pts, [...L].reverse(), { cerrado: true }); molde('#f7f3e8', [[0, TE - 0.3], [0.1, TE - 0.22], [0.1, TE - 0.16]]); molde('#6d665a', [[0.1, TE - 0.16], [0.13, TE - 0.14], [0.13, TE - 0.1]]); molde('#f7f3e8', [[0.13, TE - 0.1], [0.3, TE - 0.07], [0.3, TE - 0.02]]); molde('#6d665a', [[0.3, TE - 0.02], [0.46, TE - 0.018]])
  M.mat('cal', '#f3eee0').caja(-4.72, TE - 0.32, -5.6, 5, TE, -5.2, 'aid'); M.caja(-5.12, TE - 0.32, -5.6, -4.72, TE, -0.4, 'aft'); M.mat('cal', '#6d665a'); for (const z of [-5.601, -5.199]) M.caja(-4.72, TE - 0.32, z - 0.002, 5, TE - 0.24, z + 0.002, 'idab')
  // suelo: baldosa hidráulica clara y oscura puesta a cartabón en la zona de público; detrás, lisa
  const B = 0.25; const D = B * Math.SQRT2; const z1 = -5.35
  for (let i = 0; i * D / 2 < 11.4; i++) for (let j = i % 2; j * D / 2 < 5.3; j += 2) { const x = -5.45 + i * D / 2; const z = -0.4 - j * D / 2; if (z < z1 - 0.1 || x > 5.25 || (x < -5.1 && z < -0.9)) continue; const t = 0.94 + ((i * 7 + j * 13) % 10) * 0.009; M.mat('liso', i % 2 ? [0.47 * t, 0.43 * t, 0.37 * t] : [0.84 * t, 0.81 * t, 0.72 * t]); M.cuad([x - D / 2, FL, z], [x, FL, z + D / 2], [x + D / 2, FL, z], [x, FL, z - D / 2]) }
  M.mat('madera', '#8d6f50'); M.cuad([-4.9, FL, -7.7], [5.1, FL, -7.7], [5.1, FL, -5.3], [-4.9, FL, -5.3]); M.poligono([[-4.9, -0.35], [-5.3, -0.35], [-8.75, -3.85], [-4.9, -7.45]], FL)
  mostrador(M); caja(M); muebles(M); lamparas(M)
}
function puertaDentro (M, P, h) { // hoja de tablero con montante, cerrada, y su recerco de cenefa oscura
  M.mat('madera', CARP); const z = -0.05; const y = h.y + 2.15; M.caja(h.x, y, z, h.x + h.w, y + 0.07, z + 0.06, 'tid'); for (const x of [h.x, h.x + h.w - 0.05]) M.caja(x, h.y, z, x + 0.05, h.y + h.h, z + 0.07, 'tab'); M.caja(h.x, h.y + h.h - 0.05, z, h.x + h.w, h.y + h.h, z + 0.07, 'tid'); M.caja(h.x + h.w / 2 - 0.02, y + 0.07, z, h.x + h.w / 2 + 0.02, h.y + h.h - 0.05, z + 0.05, 'tab')
  M.mat('vidrio', '#5a6a6c').cuad([h.x, y, z + 0.005], [h.x + h.w, y, z + 0.005], [h.x + h.w, h.y + h.h, z + 0.005], [h.x, h.y + h.h, z + 0.005]); M.mat('madera', ROBLE2).cuad([h.x, h.y, z], [h.x + h.w, h.y, z], [h.x + h.w, y, z], [h.x, y, z]); for (const [a, b] of [[0.12, 0.8], [0.92, 2.02]]) M.mat('madera', ROBLE).caja(h.x + 0.14, h.y + a, z, h.x + h.w - 0.14, h.y + b, z + 0.02, 't'); M.mat('metal', '#8a7448').esfera(h.x + 0.1, h.y + 1.02, z + 0.05, 0.026, 6)
  M.mat('liso', '#8a8f7e'); const r = 0.13; M.caja(h.x - r, h.y, 0, h.x, h.y + h.h + r, 0.018, 'tb'); M.caja(h.x + h.w, h.y, 0, h.x + h.w + r, h.y + h.h + r, 0.018, 'tb'); M.caja(h.x, h.y + h.h, 0, h.x + h.w, h.y + h.h + r, 0.018, 'tid')
}
const MX = -4.72; const MZ = -5.2; const MH = FL + 1.08 // esquina del mostrador (cara del público) y su altura
function frenteMostrador (M, L) { // de x=0 a L, mirando a +z
  M.mat('liso', '#d6cfb9').caja(0, FL, 0, L, FL + 0.13, 0.03, 'tb'); M.mat('madera', ROBLE).cuad([0, FL + 0.13, 0], [L, FL + 0.13, 0], [L, MH - 0.06, 0], [0, MH - 0.06, 0])
  const n = Math.round(L / 0.82); for (let i = 0; i < n; i++) { const a = L * i / n; const w = L / n; M.mat('madera', ROBLE2); M.caja(a + 0.06, FL + 0.22, 0, a + w - 0.06, FL + 0.9, 0.012, 't'); M.mat('madera', '#c0976a').caja(a + 0.15, FL + 0.31, 0.012, a + w - 0.15, FL + 0.81, 0.026, 't'); M.mat('madera', ROBLE2).caja(a - 0.03, FL + 0.13, 0, a + 0.03, MH - 0.06, 0.035, 'tb') }
  M.mat('madera', ROBLE2).caja(0, MH - 0.13, 0, L, MH - 0.05, 0.05, 't')
}
function mostrador (M) {
  M.en(MX, 0, MZ, 0, () => frenteMostrador(M, 5 - MX)); M.en(MX, 0, -1.62, Math.PI / 2, () => frenteMostrador(M, -1.62 - MZ))
  M.mat('madera', '#9c7045'); M.caja(MX - 0.62, MH - 0.05, MZ - 0.6, 5, MH, MZ + 0.09); M.caja(MX - 0.62, MH - 0.05, MZ + 0.09, MX + 0.09, MH, -1.6, 't')
  M.mat('madera', ROBLE2); M.cuad([5, FL, MZ - 0.5], [MX, FL, MZ - 0.5], [MX, MH - 0.05, MZ - 0.5], [5, MH - 0.05, MZ - 0.5]); M.caja(MX - 0.52, FL, MZ - 0.5, MX - 0.5, MH - 0.05, -1.62, 'dfab')
  // armario que cierra entre el mostrador y la fachada, con sus dos puertas lisas
  M.mat('madera', '#bd9566').caja(MX - 0.5, FL, -1.62, MX, FL + 1.95, -0.42, 'b'); M.mat('madera', ROBLE2); M.caja(MX, FL + 0.1, -1.025, MX + 0.012, FL + 1.9, -1.01, 'i'); M.caja(MX - 0.52, FL + 1.95, -1.65, MX + 0.03, FL + 2, -0.42, 'b')
  // papeles, tampón y libros sobre la tabla
  M.mat('liso', '#efeadb'); for (const [x, z, g] of [[-2.2, -5.45, 0.2], [0.4, -5.5, -0.3], [2.6, -5.42, 0.1], [-4.95, -2.4, 0.4]]) M.en(x, MH, z, g, () => M.caja(-0.11, 0, -0.15, 0.11, 0.012, 0.15, 'b')); M.mat('liso', '#5b2f2a').caja(1.1, MH, -5.7, 1.5, MH + 0.05, -5.42, 'b'); M.mat('liso', '#2e3b46').caja(1.14, MH + 0.05, -5.68, 1.46, MH + 0.09, -5.44, 'b')
}
function caja (M) { // cabina acristalada del cajero sobre el brazo corto del mostrador, y el pilar que sale de ella
  const x0 = MX - 1.35; const x1 = MX + 0.02; const z0 = MZ + 0.02; const z1 = -2.95; const y0 = MH; const y1 = FL + 2.12
  M.mat('madera', ROBLE); const po = (x, z) => M.caja(x - 0.03, y0, z - 0.03, x + 0.03, y1, z + 0.03, 'ab'); const n = 4; for (let i = 0; i <= n; i++) po(x1, z0 + (z1 - z0) * i / n); for (let i = 1; i <= 2; i++) { po(x1 + (x0 - x1) * i / 2, z1); po(x1 + (x0 - x1) * i / 2, z0) }
  M.mat('madera', ROBLE2); M.caja(x0 - 0.05, y1, z0 - 0.06, x1 + 0.06, y1 + 0.09, z1 + 0.06, ''); M.mat('madera', ROBLE); for (const z of [z0, z1]) M.caja(x0, y0, z - 0.02, x1, y0 + 0.08, z + 0.02, 'b'); M.caja(x0, FL, z1 - 0.02, MX - 0.5, y0, z1 + 0.02, 'b')
  // cristales fijos: sólo se dibujan los perfiles y un velo claro arriba; las ventanillas quedan abiertas abajo
  for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n; const b = z0 + (z1 - z0) * (i + 1) / n; M.mat('madera', ROBLE).caja(x1 - 0.02, y0 + 0.42, a + 0.03, x1 + 0.02, y0 + 0.46, b - 0.03, 'ft') }
  M.en(x1 + 0.035, 0, z0 + (z1 - z0) * 0.375, Math.PI / 2, () => M.rotulo('CAJA\nPAGOS Y COBROS\nDE 9 A 13 HORAS', 0, y0 + 0.74, 0.46, 0.5, 0, { fondo: '#23211d', tinta: '#e9e2cc', letra: 'romana', cuerpo: 0.7, nitido: 3.5 }))
  const cx = MX - 0.62; const cz = -4; const r = 0.21; M.mat('cal_vieja', MARMOL).caja(cx - r, FL, cz - r, cx + r, Y0, cz + r, 'ab'); M.mat('cal', CLARO).caja(cx - r, Y0, cz - r, cx + r, TE, cz + r, 'ab'); for (let k = 0; k < 4; k++) M.en(cx, 0, cz, k * Math.PI / 2, () => M.rotulo('greca', 0, TE - 0.5, 0.42, 0.24, r + 0.01, { fondo: '#cfc9b2', pinta: greca }))
}
function silla (M, x, z, g) { M.en(x, FL, z, g, () => { M.mat('madera', ROBLE2); for (const a of [-0.19, 0.19]) { M.caja(a - 0.02, 0, 0.16, a + 0.02, 0.44, 0.2, 'ab'); M.caja(a - 0.02, 0, -0.21, a + 0.02, 0.92, -0.17, 'b') } M.caja(-0.22, 0.42, -0.22, 0.22, 0.46, 0.22, ''); M.caja(-0.19, 0.82, -0.205, 0.19, 0.92, -0.175, 'id'); M.caja(-0.19, 0.56, -0.2, 0.19, 0.6, -0.18, 'id'); for (const a of [-0.08, 0, 0.08]) M.caja(a - 0.018, 0.6, -0.198, a + 0.018, 0.82, -0.182, 'ab') }) }
function muebles (M) { // la mesa ovalada de las sillas, con el cenicero y unos impresos
  M.en(-0.7, FL, -2.75, 0.12, () => {
    const n = 18; const o = (a, b) => Array.from({ length: n }, (_, i) => [Math.sin(i / n * 6.2832) * a, Math.cos(i / n * 6.2832) * b]); M.mat('madera', '#97683c').prisma(o(0.86, 0.52), 0.72, 0.76, { suelo: true }); M.mat('madera', ROBLE2).prisma(o(0.74, 0.42), 0.61, 0.72, { tapa: false });
  })
  M.en(-0.7, FL, -2.75, 0.12, () => { for (const [a, b] of [[-0.52, -0.24], [0.52, -0.24], [-0.52, 0.24], [0.52, 0.24]]) M.en(a, 0, b, 0, () => { M.mat('madera', ROBLE2).torno([[0.03, 0], [0.045, 0.08], [0.03, 0.14], [0.05, 0.36], [0.03, 0.56], [0.05, 0.62]], 7) }); M.mat('liso', '#efe9d8').caja(-0.5, 0.76, -0.1, -0.29, 0.768, 0.2, 'b'); M.mat('liso', '#e3dcc6').caja(0.12, 0.76, -0.25, 0.42, 0.765, -0.03, 'b'); M.mat('metal', '#5b5348').torno([[0.07, 0.76], [0.08, 0.79], [0.055, 0.792], [0.045, 0.768], [0.001, 0.768]], 9) })
  silla(M, -0.95, -1.95, Math.PI + 0.1); silla(M, 0.62, -2.75, -Math.PI / 2 + 0.3); silla(M, -0.4, -3.6, 0.1); silla(M, -2.1, -2.95, Math.PI / 2 - 0.2)
}
function lamparas (M) {
  M.en(-0.4, 0, -2.6, 0, () => { M.mat('metal', '#8a7448').cilindro(0, TE - 0.12, 0, 0.13, TE, 0.1, 10, { tapa: false }); M.mat('liso', '#f7f1dc').torno([[0.001, TE - 0.36], [0.07, TE - 0.33], [0.12, TE - 0.25], [0.13, TE - 0.17], [0.1, TE - 0.12]], 10) })
  for (const [x, z, g] of [[2.9, -5.9, 0], [-1.6, -5.9, 0], [-5.9, -5.0, 0.82], [2.9, -0.62, 0]]) M.en(x, 0, z, g, () => { const y = z > -1 ? TE - 0.42 : TE - 0.05; M.mat('chapa', '#d9d8d2').caja(-0.62, y, -0.05, 0.62, y + 0.05, 0.05, 'a'); M.mat('liso', '#ffffff').caja(-0.58, y - 0.045, -0.02, 0.58, y - 0.005, 0.02, '') })
}
