import * as P from './piezas.mjs'
// Huecos y hierros baratos para lo que se repite en cientos de casas: mismos dibujos que piezas.mjs con cuatro o cinco veces menos triángulos.
// Un cerco es un solo paño de madera al fondo del hueco y lo demás (cristales, tableros, lamas) va por delante, a 2 cm: así cada pieza cuesta 2 triángulos.
// La variación (visillo, hoja abierta, altura de la persiana, tiesto...) sale de la posición del hueco: quien llama no pasa nada, y de cerca y de lejos sale igual.
const q = (M, x0, y0, x1, y1, z, uv, cs) => M.cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], uv || cs ? { uv, cs } : undefined)
const dos = (M, a, b, c, d) => { M.cuad(a, b, c, d); M.cuad(b, a, d, c) }
const { mezcla } = P; const osc = (c, t) => mezcla(c, '#000000', t); const HIERRO = '#23282a'
const mide = (...l) => { let h = 2166136261; for (const v of l) for (const c of String(typeof v === 'number' ? Math.round(v * 100) : v)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h }
const suerte = (h, k) => { h = Math.imul(h ^ k * 0x9e3779b1, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296 }
const delHueco = (M, h) => { const p = M.P([h.x, 0, 0]); const s = mide(p[0], p[2], h.y, h.w, h.h); return k => suerte(s, k) } // un sorteo por hueco
const deCasa = (M, ...l) => { const s = mide(...M.m.slice(0, 9), ...l); return k => suerte(s, k) } // el mismo para todos los huecos iguales de una fachada
// Madera pintada, lisa; sólo la parda enseña la veta, y 5 veces más prieta que en la foto (a tamaño natural parecía una cortina). [a, b]: cuánto se oscurece abajo y arriba
const veta = (M, x0, y0, x1, y1, z, color, [a, b] = [0, 0]) => { const [r, , t] = mezcla(color, color, 0); const parda = r > t * 1.22; M.mat(parda ? 'madera' : 'liso', color); const u = x0 * 3.7 + y0; const e = parda ? 5 : 1; const d = parda ? 0 : 0.14; q(M, x0, y0, x1, y1, z, [[u, y0], [u + (x1 - x0) * e, y0], [u + (x1 - x0) * e, y1], [u, y1]], [osc(color, a + d), osc(color, a + d), osc(color, b + d), osc(color, b + d)]) }
// Tablones de unos 15 cm, con sus juntas y clavos, ajustados al ancho de la hoja
const tablones = (M, x0, y0, x1, y1, z, color, pie = 0.3) => { M.mat('tabla_barca', color); const u = Math.max(2, Math.round((x1 - x0) / 0.15)) * 0.32; const v = x0 % 1; q(M, x0, y0, x1, y1, z, [[0, v], [u, v], [u, v + y1 - y0], [0, v + y1 - y0]], [osc(color, pie), osc(color, pie), color, color]) }
const fondoOscuro = (M, x0, y0, x1, y1, z) => { M.mat('liso', '#1a1613'); const a = '#40372d'; const b = '#14110f'; q(M, x0, y0, x1, y1, z, undefined, [a, a, b, b].map(c => mezcla(c, c, 0))) } // cuarto en penumbra, con algo de luz en el suelo
const cristal = (M, x0, y0, x1, y1, z, [a, b]) => { M.mat('vidrio', a); const [A, B] = [mezcla(a, a, 0), mezcla(b, b, 0)]; q(M, x0, y0, x1, y1, z, undefined, [A, A, B, B]) }
const OSCURO = ['#3d372e', '#1c1a18']; const VISILLO = [['#d9d0ba', '#a59d8a'], ['#cfcabd', '#99958a'], ['#d3bf98', '#998a6c'], ['#b9c0bd', '#888e8c']]

export function reja (M, x, y, w, h, z = 0.03, { color = HIERRO, cada = 0.15, doble = false } = {}) {
  if (M.lod) return; M.mat('metal', color); const n = Math.max(2, Math.round(w / cada)); const f = (a, b, c, d, e) => { q(M, a, b, c, d, e); if (doble) M.cuad([c, b, e], [a, b, e], [a, d, e], [c, d, e]) }
  for (let i = 0; i <= n; i++) { const a = x + w * i / n; f(a - 0.008, y, a + 0.008, y + h, z) } for (const t of [0.05, 0.95]) f(x - 0.02, y + h * t - 0.013, x + w + 0.02, y + h * t + 0.013, z + 0.006)
}
const cinta = (M, a, b, c, d, z, g = 0.008) => { const l = Math.hypot(c - a, d - b) || 1; const u = -(d - b) / l * g; const v = (c - a) / l * g; M.cuad([a - u, b - v, z], [c - u, d - v, z], [c + u, d + v, z], [a + u, b + v, z]) } // pletina inclinada
function adorna (M, x, y, w, h, z, k) { // el dibujo de una reja: uno o dos travesaños más, o un rombo
  if (k < 0.3) return; for (const t of k < 0.55 ? [0.36, 0.67] : [0.5]) q(M, x - 0.02, y + h * t - 0.012, x + w + 0.02, y + h * t + 0.012, z + 0.006); if (k < 0.76) return
  const c = x + w / 2; const m = y + h / 2; const a = w * 0.32; const b = h * 0.27; for (const [i, j] of [[-1, 1], [1, 1]]) { cinta(M, c + i * a, m, c, m + j * b, z + 0.012); cinta(M, c, m - j * b, c + i * a, m, z + 0.012) }
}
function tiesto (M, x, y, z, R) { // geranio en el alféizar, entre el cristal y la reja
  const c = ['#b5694a', '#a85f43', '#c2b8a2'][Math.floor(R(21) * 3)]; M.mat('liso', c); const p = [[-0.07, 0], [0.01, 0.05], [0.07, 0]]; for (const [a, b] of [[p[0], p[1]], [p[1], p[2]]]) M.cuad([x + a[0] * 0.75, y, z + a[1] * 0.75], [x + b[0] * 0.75, y, z + b[1] * 0.75], [x + b[0], y + 0.14, z + b[1]], [x + a[0], y + 0.14, z + a[1]])
  M.mat('liso', ['#4d6638', '#435c35', '#5c7040'][Math.floor(R(23) * 3)]); const n = 9; const g = i => { const t = i / n * 6.2832 + R(24); const l = i % 2 ? 0.115 : 0.15 + 0.04 * R(30 + i % n); return [x + Math.cos(t) * l, Math.max(y + 0.1, y + 0.24 + Math.sin(t) * l * 0.95), z + 0.03] }; for (let i = 0; i < n; i++) M.tri([x, y + 0.24, z + 0.06], g(i), g(i + 1)); M.mat('liso', R(22) < 0.7 ? '#c23a34' : '#d98a96'); for (const [a, b] of [[-0.08, 0.27], [0.05, 0.33], [0.04, 0.19]]) M.tri([x + a - 0.035, y + b, z + 0.075], [x + a + 0.03, y + b - 0.02, z + 0.075], [x + a, y + b + 0.045, z + 0.075])
}
export function ventana (M, h, { tipo = 'vidriera', color = '#e9e4d6', postigo = '#4f6f58', reja: r = false, prof = 0.16, alfeizar = true, bajada = 0.5, abre = 0, recerco } = {}) {
  const { x, y, w, h: a } = h; const R = delHueco(M, h); const u = R(1); const chica = a < 0.75
  // cómo está hoy cada ventana
  const pers = tipo === 'persiana'; if (pers) bajada = R(2) < 0.22 ? 1 : R(2) < 0.34 ? 0.16 : Math.min(0.92, Math.max(0.2, bajada + (R(3) - 0.5) * 0.3))
  const post = tipo === 'postigo'; const n = !post ? 2 : abre ? 2 : u < 0.56 || chica ? 0 : u < 0.8 ? 1 : 2 // hojas de postigo abiertas
  if (M.lod) { const l = (post && !n) || (pers && bajada > 0.55); M.mat(l ? 'persiana' : 'vidrio', l ? postigo : R(4) < 0.4 ? '#6d685c' : '#2b2823'); q(M, x, y, x + w, y + a, 0.03); return }
  const z = -prof; const m = 0.055; const c = x + w / 2
  if (pers && bajada === 1) { M.mat('persiana', postigo); const e = R(5) < 0.4 ? -0.02 : z + 0.05; q(M, x + 0.01, y + 0.03, x + w - 0.01, y + a, e); veta(M, x, y, x + w, y + 0.05, e + 0.02, osc(postigo, 0.2)) } else if (post && !n) {
    veta(M, x, y, x + w, y + a, z + 0.03, osc(postigo, 0.12), [0.25, 0.1]); M.mat('persiana', postigo); q(M, x + 0.07, y + 0.08, c - 0.045, y + a - 0.07, z + 0.05); q(M, c + 0.045, y + 0.08, x + w - 0.07, y + a - 0.07, z + 0.05); M.mat('liso', '#2a2824'); q(M, c - 0.008, y, c + 0.008, y + a, z + 0.05)
  } else {
    veta(M, x, y, x + w, y + a, z, color, [0.12, 0.3]); const s = R(6); const V = VISILLO[Math.floor(R(7) * 4)]; const lado = R(8) < 0.5 ? 0 : 1; const abierta = !chica && (s > 0.8 || (post && s > 0.55)); const visillo = s < 0.42; const media = R(9) < 0.4 // media: visillo sólo en los cristales de abajo
    const tapa = pers && bajada > 0.34; const yt = y + a * 0.68; const partida = a > 1.1 && !tapa; const y1 = pers ? Math.min(y + a - m, y + a * (1 - bajada) + 0.06) : y + a - m
    for (const i of [0, 1]) {
      const x0 = i ? c + 0.04 : x + m; const x1 = i ? x + w - m : c - 0.04
      if (post && n === 1 && i !== lado) { veta(M, i ? c : x, y, i ? x + w : c, y + a, z + 0.03, osc(postigo, 0.12), [0.25, 0.1]); M.mat('persiana', postigo); q(M, i ? c + 0.045 : x + 0.07, y + 0.08, i ? x + w - 0.07 : c - 0.045, y + a - 0.07, z + 0.05); continue }
      if (abierta && i === lado) { fondoOscuro(M, x0 - 0.03, y + 0.03, x1 + 0.03, y1, z + 0.02); const b = i ? x1 - 0.05 : x0 - 0.03; veta(M, b, y + 0.03, b + 0.08, y1, z + 0.04, color, [0.35, 0.45]); if (visillo || R(10) < 0.5) { const g = i ? x0 - 0.02 : x1 - 0.1; M.mat('tela', V[0]); q(M, g, y + 0.05, g + 0.12, y1, z + 0.04) } continue }
      const abajo = visillo ? V : OSCURO; const arriba = visillo && !media ? [V[1], osc(V[1], 0.3)] : ['#29251f', '#171513']
      if (partida) { cristal(M, x0, y + m, x1, yt - 0.018, z + 0.02, abajo); cristal(M, x0, yt + 0.018, x1, y1, z + 0.02, arriba) } else cristal(M, x0, y + m, x1, y1, z + 0.02, abajo)
    }
    if (pers) { const e = R(5) < 0.4 ? -0.02 : z + 0.06; M.mat('persiana', postigo); q(M, x + 0.01, y + a * (1 - bajada), x + w - 0.01, y + a, e); veta(M, x + 0.01, y + a * (1 - bajada) - 0.035, x + w - 0.01, y + a * (1 - bajada), e + 0.005, osc(postigo, 0.35)) }
    if (post && !r && !h.arco) for (const i of [0, 1]) if (n === 2 || i === lado) { const g = 1.72 + R(11 + i) * 0.5; const l = w / 2; M.mat('persiana', postigo).en(i ? x + w : x, y, 0.012, i ? g - Math.PI : -g, () => dos(M, [0, 0.01, 0], [l, 0.01, 0], [l, a - 0.01, 0], [0, a - 0.01, 0])) } // hojas echadas hacia la calle
  }
  const C = deCasa(M, postigo, tipo, w); const e = recerco ? 0 : C(1); const co = recerco || (e < 0.09 ? '#fbf9f2' : '#bdb8ac')
  if (recerco || (e < 0.2 && alfeizar && !h.arco && !chica)) { M.mat('liso', co); const g = 0.11; q(M, x - g, y, x, y + a, 0.018); q(M, x + w, y, x + w + g, y + a, 0.018); q(M, x - g, y + a, x + w + g, y + a + g, 0.018) } // cinta lisa, como en las fotos 139 y 157
  if (alfeizar && !h.arco && !chica && e > 0.2 && e < 0.42) guardapolvo(M, x - 0.13, x + w + 0.13, y + a + 0.004)
  if (alfeizar) M.mat('liso', '#d3ccbc').caja(x - 0.05, y - 0.055, 0, x + w + 0.05, y, 0.055, y < 1.7 ? 'tb' : 'ta')
  if (r) { reja(M, x - 0.02, y, w + 0.04, a, 0.035, { cada: 0.165 }); adorna(M, x - 0.02, y, w + 0.04, a, 0.035, chica ? 0 : C(2)) }
  if (alfeizar && !chica && !(pers && bajada === 1) && !(post && !n) && R(14) < (r ? 0.11 : 0.05)) tiesto(M, x + w * (0.25 + R(15) * 0.5), y, z + 0.055, R)
}
const guardapolvo = (M, x0, x1, y) => { M.mat('liso', '#f3efe4'); const s = 0.075; M.cuad([x0, y + 0.05, s], [x1, y + 0.05, s], [x1, y + 0.1, s], [x0, y + 0.1, s]); M.cuad([x0 + 0.04, y, 0.01], [x1 - 0.04, y, 0.01], [x1, y + 0.05, s], [x0, y + 0.05, s]); M.cuad([x0, y + 0.1, s], [x1, y + 0.1, s], [x1, y + 0.12, 0], [x0, y + 0.12, 0]); M.tri([x0, y + 0.1, 0], [x0 + 0.04, y, 0.01], [x0, y + 0.1, s]); M.tri([x1 - 0.04, y, 0.01], [x1, y + 0.1, 0], [x1, y + 0.1, s]) } // vierteaguas de yeso sobre el dintel

export function balcon (M, x, y, w, vuelo = 0.7, { losa = '#e8e2d4', color = HIERRO, alto = 0.98, forma = 'barrotes', cada = 0.14 } = {}) {
  if (M.lod || forma === 'antepecho') { M.mat('cal', losa).caja(x, y - 0.14, 0, x + w, y, vuelo, 't'); if (forma === 'antepecho') { M.caja(x, y, M.lod ? 0 : vuelo - 0.12, x + w, y + alto, vuelo, M.lod ? 'tb' : 'b'); if (!M.lod) for (const [a, b] of [[x, x + 0.12], [x + w - 0.12, x + w]]) M.caja(a, y, 0, b, y + alto, vuelo - 0.12, 'tfb') } return }
  // losa moldurada sobre ménsulas (fotos 157 y 181)
  M.mat('cal', losa); const v = vuelo; const X = x + w; const k = 0.07; M.cuad([x, y, v], [X, y, v], [X, y, 0], [x, y, 0]); M.cuad([x + k, y - 0.15, 0], [X - k, y - 0.15, 0], [X - k, y - 0.15, v - k], [x + k, y - 0.15, v - k])
  for (const [y0, y1, s] of [[y - 0.07, y, 0], [y - 0.15, y - 0.07, k]]) { M.cuad([x + s, y0, v - s], [X - s, y0, v - s], [X, y1, v], [x, y1, v]); M.cuad([X - s, y0, v - s], [X - s, y0, 0], [X, y1, 0], [X, y1, v]); M.cuad([x + s, y0, 0], [x + s, y0, v - s], [x, y1, v], [x, y1, 0]) }
  const nm = Math.max(2, Math.round(w / 1.5)); const g = 0.065; const hm = 0.14; for (let i = 0; i < nm; i++) { const c = x + 0.26 + (w - 0.52) * i / (nm - 1); const a = v * 0.7; const b = y - 0.15; M.cuad([c - g, b - hm, 0], [c + g, b - hm, 0], [c + g, b, a], [c - g, b, a]); M.tri([c + g, b - hm, 0], [c + g, b, 0], [c + g, b, a]); M.tri([c - g, b, 0], [c - g, b - hm, 0], [c - g, b, a]) }
  // hierro: el frente sólo tiene cara a la calle; por detrás no se ve
  const z = vuelo - 0.04; const D = deCasa(M, x, w)(3); const banda = D < 0.4 ? 0.15 : 0; const yb = y + alto - banda; M.mat('metal', color); const n = Math.max(2, Math.round(w / cada)); const A = x + 0.04; const W = w - 0.08; for (let i = 0; i <= n; i++) { const a = A + W * i / n; const e = i % n ? 0.008 : 0.016; q(M, a - e, y, a + e, i % n ? yb : y + alto + 0.05, z) }
  if (banda) { q(M, A, yb - 0.01, A + W, yb + 0.01, z + 0.006); for (let i = 0; i < n; i++) cinta(M, A + W * i / n, i % 2 ? y + alto : yb, A + W * (i + 1) / n, i % 2 ? yb : y + alto, z + 0.004) } else if (D < 0.75) { const s = Math.max(1, Math.round(w / 1.6)); for (let j = 0; j < s; j++) { const c = A + W * (j + 0.5) / s; const m = y + alto * 0.52; for (const i of [-1, 1]) { cinta(M, c + i * 0.17, m, c, m + 0.27, z + 0.008, 0.01); cinta(M, c, m - 0.27, c + i * 0.17, m, z + 0.008, 0.01) } } } // zigzag bajo el pasamanos, o un rombo en el centro
  const t = Math.max(2, Math.round(vuelo / 0.19)); for (const a of [A, A + W]) { for (let i = 0; i < t; i++) { const b = z * i / t + 0.02; dos(M, [a, y, b + 0.008], [a, y, b - 0.008], [a, y + alto, b - 0.008], [a, y + alto, b + 0.008]) } M.caja(a - 0.018, y + alto - 0.015, 0, a + 0.018, y + alto + 0.015, z, 'ft') } M.caja(x + 0.02, y + alto - 0.015, z - 0.018, X - 0.02, y + alto + 0.015, z + 0.018, 'idt'); q(M, A, y + 0.06, A + W, y + 0.09, z + 0.004)
}
// Escalera de una puerta que queda alta: de y (umbral) a suelo, con peldaños de unos 17 cm de alto y 28 de fondo. z0: por dónde asoma ya el primer escalón.
export function peldanos (M, x0, x1, y, suelo, { z0 = 0, color } = {}) {
  if (M.lod || y - suelo < 0.03) return; const d = y - suelo; const n = Math.max(1, Math.ceil((d - 0.03) / 0.19)); const p = Math.max(0, (1.2 - (x1 - x0)) / 2); const R = delHueco(M, { x: x0, y: 0, w: x1 - x0, h: 0 }); const [k0, c0] = [['revoco', '#bdb5a6'], ['hormigon', '#bcb6a9'], ['hormigon', '#cbbfa9']][Math.floor(R(1) * 3)]; M.mat(color ? 'revoco' : k0, color || c0)
  for (let k = z0 ? 1 : 0; k < n; k++) { const z = 0.3 + 0.28 * k + Math.max(0, z0 - 0.3); const v = M.nv; M.caja(x0 - p - 0.05 - 0.04 * k, suelo - 0.14, k ? z - 0.3 : 0, x1 + p + 0.05 + 0.04 * k, y - 0.02 - d * k / n, z, 'tb'); const t = M.P([0, y - 0.03 - d * k / n, 0])[1]; for (let i = v; i < M.nv; i++) if (M.pos[i * 3 + 1] < t) for (let j = 0; j < 3; j++) M.col[i * 3 + j] *= 0.8 } // la contrahuella, más sucia abajo
}
export function puerta (M, h, o = {}) {
  if (o.cristal) return P.puerta(M, h, o); const { color = '#5a4030', prof = 0.18, montante = 0, hojas = 2, paneles = 2 } = o
  const { x, y, w, h: a } = h; if (M.lod) { M.mat('madera', color); q(M, x, y, x + w, y + a, 0.03); return } const z = -prof; const H = a - montante; const R = delHueco(M, { x, y: 0, w, h: 0 }); const u = R(1); const ancha = w > 1.6; const m = 0.05; const claro = mezcla(color, '#ffffff', 0.07)
  // un solo paño de madera hace de cerco, bastidor y travesaño; delante van tableros o tablones, cristales y herrajes
  veta(M, x, y, x + w, y + a, z, claro, [0.05, -0.14])
  if (montante) { const V = R(2) < 0.35 ? ['#b7ae9a', '#8f8878'] : ['#29251f', '#171513']; for (const i of [0, 1]) cristal(M, i ? x + w / 2 + 0.02 : x + m, y + H + 0.05, i ? x + w - m : x + w / 2 - 0.02, y + a - m, z + 0.02, V) }
  const T = ancha || (hojas > 1 && u < 0.34) || (hojas === 1 && u < 0.6); const vidrio = !T && hojas > 1 && u > 0.84; const abierta = hojas > 1 && !ancha && !h.arco && R(3) < 0.13 ? (R(4) < 0.5 ? 0 : 1) : -1; const hondo = osc(color, 0.32); const np = T ? 1 : Math.max(paneles, hojas > 1 && u > 0.6 ? 3 : 1)
  for (let i = 0; i < hojas; i++) {
    const b = x + w * i / hojas + (i ? 0.012 : m); const c = x + w * (i + 1) / hojas - (i < hojas - 1 ? 0.012 : m)
    if (i === abierta) { fondoOscuro(M, b - (i ? 0 : 0.03), y + 0.01, c + (i ? 0.03 : 0), y + H - m, z + 0.02); const g = i ? c - 0.06 : b - 0.03; veta(M, g, y + 0.01, g + 0.09, y + H - m, z + 0.04, color, [0.5, 0.35]); continue }
    if (T) { tablones(M, b, y + 0.02, c, y + H - m, z + 0.02, claro); for (const t of ancha ? [0.1, 0.52, 0.9] : [0.14, 0.84]) veta(M, b, y + H * t - 0.06, c, y + H * t + 0.06, z + 0.04, osc(color, 0.12), [0.25, 0]); continue }
    const e = 0.085; const y0 = y + 0.26; const L = (H - 0.26 - m - 0.03) / np
    for (let j = 0; j < np; j++) { const p = y0 + L * j; const s = p + L - 0.08; if (vidrio && j) { if (j === 1) cristal(M, b + e, p, c - e, y + H - m - 0.08, z + 0.02, R(5) < 0.5 ? VISILLO[0] : OSCURO); break } veta(M, b + e, p, c - e, s, z + 0.02, hondo, [-0.1, 0.25]); veta(M, b + e + 0.035, p + 0.035, c - e - 0.035, s - 0.045, z + 0.04, color, [0.2, 0.06]) } // cuarterón: rebajo en sombra y tablero saliente
  }
  if (hojas > 1) { if (abierta < 0) { M.mat('liso', '#1f1c19'); q(M, x + w / 2 - 0.009, y, x + w / 2 + 0.009, y + H - m, z + 0.02) } } // junta entre hojas
  if (R(6) < 0.55 && abierta < 0) { M.mat('metal', osc(color, 0.35)); q(M, x + m, y + 0.015, x + w - m, y + (ancha ? 0.3 : 0.19), z + (T ? 0.06 : 0.04)) } // zócalo de chapa contra el agua
  const k = hojas > 1 ? x + w / 2 + (abierta === 1 ? -0.07 : 0.07) : x + w - 0.13; M.mat('liso', T ? '#2b2a28' : '#8d7440'); q(M, k - 0.016, y + 1.0, k + 0.016, y + 1.14, z + 0.06); if (R(7) < 0.5 && !ancha) M.cuad([k - 0.04, y + 1.45, z + 0.06], [k, y + 1.38, z + 0.06], [k + 0.04, y + 1.45, z + 0.06], [k, y + 1.52, z + 0.06]) // bocallave y llamador
  if (!h.arco && !ancha && w < 1.5 && hojas > 1 && R(8) < 0.22) { M.mat('liso', R(9) < 0.5 ? '#fbf9f2' : '#bdb8ac'); const g = 0.12; q(M, x - g, y, x, y + a, 0.018); q(M, x + w, y, x + w + g, y + a, 0.018); q(M, x - g, y + a, x + w + g, y + a + g, 0.018) }
  M.mat('revoco', '#bdb5a6').caja(x, y - 0.05, -prof, x + w, y, 0.02, 'tbid'); if (o.suelo === undefined) M.caja(x - 0.08, Math.min(y - 0.24, -0.16), 0, x + w + 0.08, y - 0.02, 0.3, 'tb'); else peldanos(M, x, x + w, y, o.suelo)
}
export const LIGERO = { ...P, ventana, balcon, puerta, rejaPlana: reja } // lo mismo que piezas.mjs, con lo repetido en su versión barata
