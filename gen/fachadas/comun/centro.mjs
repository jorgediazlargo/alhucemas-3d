// Lo que se repite en las casas corrientes del centro (fotos 174, 76, 139, 47, 133, 56, 181, 145): hileras de huecos altos y juntos, impostas, guardapolvos y pretiles de varias trazas.
// Todo barato en triángulos: con estas calles se llena medio pueblo. R es el sorteo con nombre de _vivienda.mjs (V.dado): sale igual de cerca y de lejos.
import * as V from '../_vivienda.mjs'

export const BLANCO = '#fbfaf5'
export const TONOS = ['#efdfbd', '#e8cfbd', '#d6e0e2', '#e3d9c4', '#dcdccb', '#ead9b4'] // casas de color, con lo moldurado en blanco (76 izquierda)
export const ZOC = ['#8a8a88', '#7f8a92', '#8f8d88', '#93897c', '#76838d', '#9a9a96']
export const LAMA = ['#6f8a6c', '#768d94', '#8d6d50', '#66806c', '#8f9188', '#7b6249', '#5f7a70'] // persianas y contraventanas: verdes, grises y pardos apagados

// Pretil sobre la cornisa, de y a y+h. El frente del muro acaba en y. Devuelve la altura del remate más alto.
export const TRAZAS = ['balaustrada', 'celosia', 'recuadros', 'almenas', 'cresta', 'tubo', 'bandas', 'ranuras']
export function pretil (M, R, w, y, h, muro, { traza = R.de(TRAZAS, 'pretil'), blanco = BLANCO, g = 0.2 } = {}) {
  const t = y + h; const k = Math.max(1, Math.round(w / 2.5)); const a = 0.3; const s = (w - a) / k
  if (M.lod) { M.mat(...muro); V.peto(M, 0, w, y, traza === 'tubo' ? y + h * 0.5 : t, g); if (/celosia|ranuras/.test(traza) && w > 3) { M.mat('cal', '#c9c1b2'); V.rect(M, a, y + 0.16, w - a, t - 0.14, 0.03) } return t }
  const poste = (x, alto = t + 0.07, sale = 0.04) => { M.mat('cal', blanco); M.caja(x, y, -g - 0.03, x + a, alto, sale, 'b') }
  const albardilla = (x0 = 0, x1 = w, yy = t, sale = 0.05) => { M.mat('cal', blanco); M.caja(x0, yy, -g - 0.04, x1, yy + 0.07, sale, '') }
  if (traza === 'balaustrada') { // 76, 174
    M.mat('cal', blanco); M.caja(a, y, -g, w - a, y + 0.15, 0, 'idb'); M.caja(a, t - 0.11, -g - 0.02, w - a, t, 0.03, 'id'); for (let i = 0; i <= k; i++) poste(s * i)
    M.mat('cal', blanco); for (let i = 0; i < k; i++) { const x0 = s * i + a; const n = Math.max(1, Math.round((s - a) / 0.31)); const p = (s - a) / n; for (let j = 0; j < n; j++) balaustre(M, x0 + p * (j + 0.5), y + 0.15, t - 0.11, -0.1) }
  } else if (traza === 'celosia' || traza === 'ranuras') { // 133 y 56: paños calados entre machones; de cerca se ve el fondo en sombra
    M.mat(...muro); M.caja(0, y, -g, w, t - 0.001, -0.09, 'fb'); M.caja(a, y, -0.09, w - a, y + 0.14, 0, 'tidb'); M.caja(a, t - 0.14, -0.09, w - a, t, 0, 'tida'); for (let i = 0; i <= k; i++) { const x = s * i; M.caja(x, y, -0.09, x + a, t, 0, 'tab') } albardilla()
    const q0 = y + 0.14; const q1 = t - 0.14; const sombra = V.mezcla(muro[1], '#4c463d', 0.62); M.mat('cal', sombra); for (let i = 0; i < k; i++) V.rect(M, s * i + a, q0, s * (i + 1), q1, -0.09); M.mat('cal', blanco)
    for (let i = 0; i < k; i++) { const x0 = s * i + a; const l = s - a; if (traza === 'ranuras') { const n = Math.max(2, Math.round(l / 0.27)); const p = l / n; for (let j = 0; j < n; j++) V.rect(M, x0 + p * j + p * 0.22, q0, x0 + p * j + p * 0.78, q1, -0.03) } else { const n = Math.max(2, Math.round(l / 0.27)); const p = l / n; const b = (q1 - q0) / 2; const e = 0.028; for (let f = 0; f < 2; f++) for (let j = 0; j < n; j++) { const u = (j + f) % 2; const A = [x0 + p * j, q0 + b * (f + u)]; const B = [x0 + p * (j + 1), q0 + b * (f + 1 - u)]; M.cuad([A[0], A[1] - e, -0.05], [B[0], B[1] - e, -0.05], [B[0], B[1] + e, -0.05], [A[0], A[1] + e, -0.05]) } V.rect(M, x0, q0 + b - 0.02, x0 + l, q0 + b + 0.02, -0.03) } }
  } else if (traza === 'recuadros') { // liso, con machones y recuadros resaltados (139)
    M.mat(...muro); V.peto(M, 0, w, y, t, g); albardilla(); M.mat('cal', blanco); for (let i = 0; i <= k; i++) V.rect(M, s * i, y, s * i + a, t, 0.02); const o = V.mezcla(muro[1], '#8f8676', 0.2); for (let i = 0; i < k; i++) { const x0 = s * i + a + 0.16; const x1 = s * (i + 1) - 0.16; if (x1 - x0 < 0.3) continue; M.mat('cal', o); V.rect(M, x0, y + 0.17, x1, t - 0.14, 0.02); M.mat(...muro); V.rect(M, x0 + 0.045, y + 0.17, x1, t - 0.185, 0.035) }
  } else if (traza === 'almenas') { // machoncitos escalonados
    M.mat(...muro); V.peto(M, 0, w, y, t - 0.16, g); M.mat('cal', blanco); const n = Math.max(2, Math.round(w / 1.5)); for (let i = 0; i <= n; i++) { const c = Math.min(w - 0.24, Math.max(0.24, w * i / n)); M.caja(c - 0.24, t - 0.16, -g, c + 0.24, t, 0.02, 'b'); M.caja(c - 0.12, t, -g + 0.03, c + 0.12, t + 0.15, 0, 'b') } V.rect(M, 0, y + 0.1, w, y + 0.17, 0.02)
  } else if (traza === 'cresta') { // frontoncillo curvo en medio (47 izquierda, 145 derecha)
    const c = w / 2; const q = Math.min(1.7, w * 0.27); const b = t - 0.12; M.mat(...muro); V.silueta(M, [[0, y], [w, y], [w, b], [c + q, b], [c + q * 0.92, b + 0.14], [c + q * 0.6, b + 0.2], [c + q * 0.42, b + 0.4], [c, b + 0.52], [c - q * 0.42, b + 0.4], [c - q * 0.6, b + 0.2], [c - q * 0.92, b + 0.14], [c - q, b], [0, b]], g)
    for (const x of [0, w - a]) poste(x, t + 0.02); M.mat('cal', blanco); M.caja(a, b - 0.02, 0, c - q, b + 0.05, 0.05, 'tid'); M.caja(c + q, b - 0.02, 0, w - a, b + 0.05, 0.05, 'tid'); const m = V.mezcla(muro[1], '#8f8676', 0.3); M.mat('cal', m); V.rect(M, c - q * 0.55, y + 0.2, c + q * 0.55, b - 0.02, 0.02); M.mat(...muro); V.rect(M, c - q * 0.55 + 0.05, y + 0.2, c + q * 0.55, b - 0.07, 0.035)
  } else if (traza === 'tubo') { // murete y barandilla de tubo (96, 174 derecha)
    const b = y + h * 0.5; M.mat(...muro); V.peto(M, 0, w, y, b, g); albardilla(0, w, b, 0.04); for (const x of [0, w - a]) poste(x, t - 0.02, 0.02); M.mat('metal', '#6f7a7c'); for (const v of [0.55, 1]) V.listel(M, [a, b + 0.07 + (t - b - 0.1) * v, -0.1], [w - a, b + 0.07 + (t - b - 0.1) * v, -0.1], 0.02); for (let i = 1; i < k; i++) V.barrote(M, a / 2 + s * i, b, t - 0.04, -0.1, 0.02)
  } else { M.mat(...muro); V.peto(M, 0, w, y, t, g); albardilla(); M.mat('cal', blanco); for (const v of [0.3, 0.62]) M.caja(0, y + h * v, 0, w, y + h * v + 0.07, 0.035, 'tid') } // bandas (96, 145)
  return t
}
export const balaustre = (M, x, y0, y1, z, r = 0.06) => { const m = y0 + (y1 - y0) * 0.4; for (const [a, b, p, q] of [[y0, m, r * 0.62, r], [m, y1, r, r * 0.5]]) { M.cuad([x - p, a, z], [x, a, z + p], [x, b, z + q], [x - q, b, z]); M.cuad([x, a, z + p], [x + p, a, z], [x + q, b, z], [x, b, z + q]) } M.cuad([x + r * 0.8, y0, z - 0.01], [x - r * 0.8, y0, z - 0.01], [x - r * 0.8, y1, z - 0.01], [x + r * 0.8, y1, z - 0.01]) }

// Banda moldurada entre plantas o bajo la cornisa: dos golpes de luz y uno de sombra con 8 triángulos.
export const imposta = (M, x0, x1, y, { alto = 0.2, sale = 0.08, color = BLANCO } = {}) => { M.mat('cal', color); if (M.lod) return; M.caja(x0, y, 0, x1, y + alto * 0.45, sale * 0.5, 'tida'); M.caja(x0, y + alto * 0.45, 0, x1, y + alto, sale, 'tid') }
// Repisa moldurada sobre un hueco. mensulas: con dos ménsulas a los lados (76 izquierda)
export function guardapolvo (M, h, { color = BLANCO, sube = 0.14, sale = 0.12, mensulas = false } = {}) {
  if (M.lod) return; M.mat('cal', color); const y = h.y + h.h + sube; M.caja(h.x - 0.17, y, 0, h.x + h.w + 0.17, y + 0.1, sale, 't')
  if (mensulas) for (const x of [h.x - 0.14, h.x + h.w + 0.02]) { M.cuad([x, y - 0.32, 0.02], [x + 0.12, y - 0.32, 0.02], [x + 0.12, y, sale * 0.8], [x, y, sale * 0.8]); for (const [X, d] of [[x, 1], [x + 0.12, 0]]) { const p = [[X, y - 0.32, 0], [X, y, sale * 0.8], [X, y, 0]]; d ? M.tri(...p) : M.tri(p[0], p[2], p[1]) } }
}
export function pilastra (M, x, y0, y1, a = 0.3, color = BLANCO) { if (M.lod) return; M.mat('cal', color); V.rect(M, x, y0, x + a, y1, 0.02); M.caja(x - 0.03, y1 - 0.14, 0, x + a + 0.03, y1, 0.06, 't') }

// Barandilla ligera. v: vuelo; con v = 0 va a haces del hueco, sin losa. losa: null si ya está puesta.
export function barandal (M, x, y, w, v = 0.5, { alto = 0.92, cada = 0.17, color = V.HIERRO, losa = '#f1ede2', mensulas = true, dibujo = false } = {}) {
  if (v && losa) { M.mat('cal', losa); M.caja(x, y - 0.13, 0, x + w, y, v, M.lod ? 'tida' : 't'); if (M.lod) return; if (mensulas) for (const X of [x + 0.14, x + w - 0.26]) { M.cuad([X, y - 0.42, 0], [X + 0.12, y - 0.42, 0], [X + 0.12, y - 0.13, v * 0.75], [X, y - 0.13, v * 0.75]); M.tri([X, y - 0.42, 0], [X, y - 0.13, v * 0.75], [X, y - 0.13, 0], { n: [-1, 0, 0] }); M.tri([X + 0.12, y - 0.42, 0], [X + 0.12, y - 0.13, 0], [X + 0.12, y - 0.13, v * 0.75], { n: [1, 0, 0] }) } }
  if (M.lod) return; const z = v ? v - 0.04 : 0.03; const a = x + 0.04; const b = x + w - 0.04; M.mat('metal', color); const n = Math.max(2, Math.round((b - a) / cada)); for (let i = 0; i <= n; i++) V.barrote(M, a + (b - a) * i / n, y + (v ? 0 : 0.06), y + alto, z, 0.0095)
  M.caja(a - 0.02, y + alto - 0.012, z - 0.02, b + 0.02, y + alto + 0.016, z + 0.02, v ? 'id' : 't'); V.rect(M, a, y + 0.07, b, y + 0.1, z + 0.014); if (dibujo) V.rect(M, a, y + alto - 0.2, b, y + alto - 0.18, z + 0.014)
  if (v) { const m = Math.max(1, Math.round(z / cada)); for (const [X, d] of [[a, -1], [b, 1]]) { for (let i = 0; i < m; i++) V.barrote(M, X, y, y + alto, z * (i + 0.2) / m, 0.0095); const p = [[X, y + alto - 0.02, 0], [X, y + alto - 0.02, z], [X, y + alto + 0.016, z], [X, y + alto + 0.016, 0]]; M.cuad(...p); M.cuad(p[1], p[0], p[3], p[2]); M.cuad([X - 0.02, y + alto + 0.016, z], [X + 0.02, y + alto + 0.016, z], [X + 0.02, y + alto + 0.016, 0], [X - 0.02, y + alto + 0.016, 0]); void d } }
}

// Hoja y media de siempre: puerta alta de dos hojas con montante de cristal, o vidriera con persiana, contraventanas o reja.
export function puerta (M, h, { color, montante = 0.5, paneles = 2 } = {}) { V.puerta(M, h, { color, montante, paneles, pomo: false }) }
export function ventana (M, h, R, k, { color, lam, reja = false, zoc = 0, cierra = 0.4, baja } = {}) {
  V.vidriera(M, h, { color, trav: h.h > 1.4 ? [0.7] : [], zoc }); const u = R('cie', k); const g = zoc ? { ...h, y: h.y + zoc, h: h.h - zoc } : h
  if (u < cierra) V.lamas(M, h, { color: lam }); else if (u < cierra + 0.34 && !h.arco) V.persiana(M, g, { color: lam, baja: baja ?? R.entre(0.15, 0.9, 'baj', k) })
  if (reja) V.reja(M, h, { cada: 0.17 })
}

export const CIERRES = ['#a5a69f', '#9a9f9a', '#8f9a98', '#a39a86', '#93a08f']
export const cierre = (M, h, color, baja = 1) => V.persiana(M, M.lod ? h : { ...h, x: h.x - 0.015, w: h.w + 0.03 }, { color, baja, z: -0.1 }) // enrollable metido en las jambas, sin rendija por donde se vea el otro lado

// Llagueado: rayas horizontales entre hueco y hueco, como en el Hotel Oriente (181 y 145). A más de 3,5 cm del muro para que casas.mjs no tome su color por el de la casa.
export function llagas (M, w, y0, y1, huecos, muro, paso = 0.42) {
  if (M.lod) return; M.mat('cal', V.mezcla(muro[1], '#7d7468', 0.34)); const n = Math.max(1, Math.round((y1 - y0) / paso))
  for (let i = 1; i < n; i++) { const y = y0 + (y1 - y0) * i / n; let a = 0; for (const h of [...huecos.filter(h => h.y < y + 0.03 && h.y + h.h > y - 0.03).sort((p, q) => p.x - q.x), { x: w, w: 0 }]) { if (h.x - a > 0.06) V.rect(M, a, y - 0.013, h.x, y + 0.013, 0.036); a = h.x + h.w } }
}
// Regueros de lluvia bajo la cornisa y los alféizares: tiras que se apagan hacia abajo. sitios: [[x, y, largo máximo]...]
export function regueros (M, R, sitios, muro, p = 0.4) {
  if (M.lod) return; const c = V.mezcla(muro[1], '#8d8068', 0.3); const f = V.mezcla(muro[1], '#8d8068', 0); M.mat('cal', c)
  sitios.forEach(([x, y, l], i) => { if (!R.si(p, 'rg', i) || y < 2.2) return; const a = R.entre(0.03, 0.09, 'ra', i); const b = l * R.entre(0.45, 1, 'rb', i); M.cuad([x + a * 0.3, y - b, 0.02], [x + a * 0.7, y - b, 0.02], [x + a, y, 0.02], [x, y, 0.02], { cs: [f, f, c, c] }) })
}

// Años de sol y lluvia: lo alto del muro y el pie del pretil, un poco más tostados. No añade geometría: sólo apaga el color de los vértices que ya hay entre y0 e y1.
export function patina (M, v0, R, y0, y1, fuerza = 0.05) {
  if (M.lod) return; const oy = M.m[10]; const f = fuerza * R.entre(0.5, 1.3, 'patina'); for (let i = v0; i < M.nv; i++) { const y = M.pos[i * 3 + 1] - oy; if (y < y0 || y > y1 || M.col[i * 3] < 0.7) continue; const s = Math.sin(M.pos[i * 3] * 1.9 + M.pos[i * 3 + 2] * 3) * 0.35 + 0.65; M.col[i * 3] *= 1 - f * s; M.col[i * 3 + 1] *= 1 - f * s * 1.08; M.col[i * 3 + 2] *= 1 - f * s * 1.2 }
}
