import * as P from './piezas.mjs'
// Huecos y hierros baratos para lo que se repite en cientos de casas: mismos dibujos que piezas.mjs con cuatro o cinco veces menos triángulos.
const q = (M, x0, y0, x1, y1, z) => M.cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
const dos = (M, a, b, c, d) => { M.cuad(a, b, c, d); M.cuad(b, a, d, c) }
export function reja (M, x, y, w, h, z = 0.03, { color = '#23282a', cada = 0.15, doble = false } = {}) {
  if (M.lod) return; M.mat('metal', color); const n = Math.max(2, Math.round(w / cada)); const f = (a, b, c, d, e) => { q(M, a, b, c, d, e); if (doble) M.cuad([c, b, e], [a, b, e], [a, d, e], [c, d, e]) }
  for (let i = 0; i <= n; i++) { const a = x + w * i / n; f(a - 0.008, y, a + 0.008, y + h, z) } for (const t of [0.05, 0.95]) f(x - 0.02, y + h * t - 0.013, x + w + 0.02, y + h * t + 0.013, z + 0.006)
}
export function ventana (M, h, { tipo = 'vidriera', color = '#e9e4d6', postigo = '#4f6f58', reja: r = false, prof = 0.16, alfeizar = true, bajada = 0.5, abre = 0, recerco } = {}) {
  const { x, y, w, h: a } = h; const cie = tipo === 'postigo' && !abre
  if (M.lod) { M.mat(cie ? 'persiana' : 'vidrio', cie ? postigo : undefined); q(M, x, y, x + w, y + a, 0.03); return }
  const z = -prof; const m = 0.06
  if (cie) { M.mat('persiana', postigo); q(M, x, y, x + w / 2 - 0.012, y + a, z + 0.06); q(M, x + w / 2 + 0.012, y, x + w, y + a, z + 0.06); M.mat('liso', '#2a2824'); q(M, x + w / 2 - 0.012, y, x + w / 2 + 0.012, y + a, z + 0.05) } else {
    M.mat('vidrio'); q(M, x, y, x + w, y + a, z); M.mat('madera', color); for (const [a0, b0, a1, b1] of [[0, 0, m, a], [w - m, 0, w, a], [w / 2 - 0.045, 0, w / 2 + 0.045, a], [m, 0, w - m, m], [m, a - m, w - m, a]]) q(M, x + a0, y + b0, x + a1, y + b1, z + 0.02)
    if (a > 1.1) q(M, x + m, y + a * 0.68, x + w - m, y + a * 0.68 + 0.035, z + 0.02)
    if (tipo === 'persiana') { M.mat('persiana', postigo); q(M, x + 0.01, y + a * (1 - bajada), x + w - 0.01, y + a, z + 0.06) }
  }
  if (abre && tipo === 'postigo') { M.mat('persiana', postigo); for (const b of [x - w / 2, x + w]) M.caja(b, y, 0.005, b + w / 2, y + a, 0.04, 't') }
  if (recerco) { M.mat('cal', recerco); const e = 0.12; for (const [x0, y0, x1, y1] of [[-e, 0, 0, a + e], [w, 0, w + e, a + e], [0, a, w, a + e]]) M.caja(x + x0, y + y0, 0, x + x1, y + y1, 0.03, 't') }
  if (alfeizar) M.mat('sillar', '#d9d2c2').caja(x - 0.05, y - 0.05, 0, x + w + 0.05, y, 0.055, 't')
  if (r) reja(M, x - 0.02, y, w + 0.04, a, 0.035)
}
export function balcon (M, x, y, w, vuelo = 0.7, { losa = '#e8e2d4', color = '#23282a', alto = 0.98, forma = 'barrotes', cada = 0.14 } = {}) {
  M.mat('cal', losa).caja(x, y - 0.14, 0, x + w, y, vuelo, 't'); if (forma === 'antepecho') { M.caja(x, y, M.lod ? 0 : vuelo - 0.12, x + w, y + alto, vuelo, M.lod ? 'tb' : 'b'); if (!M.lod) for (const [a, b] of [[x, x + 0.12], [x + w - 0.12, x + w]]) M.caja(a, y, 0, b, y + alto, vuelo - 0.12, 'tfb'); return }
  if (M.lod) return; const z = vuelo - 0.04; M.mat('metal', color); const n = Math.round(w / cada); for (let i = 0; i <= n; i++) { const a = x + 0.04 + (w - 0.08) * i / n; dos(M, [a - 0.008, y, z], [a + 0.008, y, z], [a + 0.008, y + alto, z], [a - 0.008, y + alto, z]) }
  const k = Math.max(2, Math.round(vuelo / cada)); for (const a of [x + 0.04, x + w - 0.04]) { for (let i = 0; i < k; i++) { const b = z * i / k; dos(M, [a, y, b + 0.008], [a, y, b - 0.008], [a, y + alto, b - 0.008], [a, y + alto, b + 0.008]) } M.caja(a - 0.018, y + alto - 0.015, 0, a + 0.018, y + alto + 0.015, z, 'ft') } M.caja(x + 0.02, y + alto - 0.015, z - 0.018, x + w - 0.02, y + alto + 0.015, z + 0.018, 'id'); q(M, x + 0.04, y + 0.06, x + w - 0.04, y + 0.09, z + 0.004)
}
// Escalera de una puerta que queda alta: de y (umbral) a suelo, con peldaños de unos 17 cm de alto y 28 de fondo. z0: por dónde asoma ya el primer escalón.
export function peldanos (M, x0, x1, y, suelo, { z0 = 0, color = '#bdb5a6' } = {}) {
  if (M.lod || y - suelo < 0.03) return; const d = y - suelo; const n = Math.max(1, Math.ceil((d - 0.03) / 0.19)); const p = Math.max(0, (1.2 - (x1 - x0)) / 2); M.mat('revoco', color)
  for (let k = z0 ? 1 : 0; k < n; k++) { const z = 0.3 + 0.28 * k + Math.max(0, z0 - 0.3); M.caja(x0 - p - 0.05 - 0.04 * k, suelo - 0.14, k ? z - 0.3 : 0, x1 + p + 0.05 + 0.04 * k, y - 0.02 - d * k / n, z, 'tb') }
}
export function puerta (M, h, o = {}) {
  if (o.cristal) return P.puerta(M, h, o); const { color = '#5a4030', prof = 0.18, montante = 0, hojas = 2, paneles = 2 } = o
  const { x, y, w, h: a } = h; if (M.lod) { M.mat('madera', color); q(M, x, y, x + w, y + a, 0.03); return } const z = -prof; const H = a - montante
  if (montante) { M.mat('vidrio'); q(M, x, y + H, x + w, y + a, z); M.mat('madera', color); q(M, x, y + H - 0.04, x + w, y + H + 0.04, z + 0.03) }
  for (let i = 0; i < hojas; i++) { const b = x + w * i / hojas + (i ? 0.008 : 0); const c = x + w * (i + 1) / hojas - (i < hojas - 1 ? 0.008 : 0); M.mat('madera', color); q(M, b, y, c, y + H, z); for (let j = 0; j < paneles; j++) { const y0 = y + 0.14 + (H - 0.2) * j / paneles; M.caja(b + 0.1, y0, z, c - 0.1, y0 + (H - 0.2) / paneles - 0.12, z + 0.025, 't') } }
  if (hojas > 1) { M.mat('liso', '#2a2824'); q(M, x + w / 2 - 0.008, y, x + w / 2 + 0.008, y + H, z + 0.002) } M.mat('revoco', '#bdb5a6').caja(x, y - 0.05, -prof, x + w, y, 0.02, 'tbid'); if (o.suelo === undefined) M.caja(x - 0.08, Math.min(y - 0.24, -0.16), 0, x + w + 0.08, y - 0.02, 0.3, 'tb'); else peldanos(M, x, x + w, y, o.suelo)
}
export const LIGERO = { ...P, ventana, balcon, puerta, rejaPlana: reja } // lo mismo que piezas.mjs, con lo repetido en su versión barata
