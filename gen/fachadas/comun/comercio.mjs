// Utilería de las fachadas con comercio. NO es una pieza (por eso vive en su carpeta): la usan singer, farmacia, navazo, bar_expres...
// Todo dibuja en z=0 de la fachada, x de 0 a w. De lejos (M.lod) sólo quedan paños.
import { Malla, azar as siembra } from '../../malla.mjs'
import { mezcla } from '../../piezas.mjs'
import * as Piezas from '../../piezas.mjs'
import { TIPO, ARABE, fuentes } from '../../rotulista/tipos.mjs'

export const CAL = ['#f6f1e5', '#f3eee2', '#f5f2ea', '#f2ead8']
export const CARPINTERIA = ['#4c6652', '#5b7480', '#5a4030', '#6a5136', '#3f5a58']
export { siembra }
export const NEGRO = '#23282a'
const FONDO = '#2b2723'

// ---- muros ----
// bandas: [[y0,y1,capa,color,z], ...] de abajo arriba (z = cuánto sale, p.ej. un zócalo de 3 cm). Jambas del color de su banda.
// rel: [[y0,y1]...] franjas tapadas por un relieve corrido (repisa, marquesina): ahí no hay muro, y se corta cerca para que la sombra no lo manche entero.
export function pared (M, w, bandas, huecos = [], { prof = 0.22, x0 = 0, paso = 4, rel = [], ys = [] } = {}) { // ys: cortes a los lados de un rótulo pintado, para que la cal de alrededor lleve su misma sombra
  M.anota?.(huecos)
  if (!M.lod) for (const [a, b] of rel) bandas = bandas.flatMap(q => q[1] <= a || q[0] >= b ? [q] : [[q[0], a, ...q.slice(2)], [b, q[1], ...q.slice(2)]].filter(r => r[1] - r[0] > 0.01))
  const cortes = [...ys, ...rel.flatMap(([a, b]) => [a - 0.22, b + 0.18])]
  if (M.lod) { for (const [a, b, c, k] of bandas) M.mat(c, k).cuad([x0, a, 0], [x0 + w, a, 0], [x0 + w, b, 0], [x0, b, 0]); return }
  const x1 = x0 + w; const e = 1e-4
  const corta = (a, b, l) => { const s = [...new Set([a, b, ...l.filter(v => v > a + e && v < b - e)].map(v => +v.toFixed(4)))].sort((p, q) => p - q); const o = [s[0]]; for (let i = 1; i < s.length; i++) { const n = Math.ceil((s[i] - s[i - 1]) / paso); for (let j = 1; j <= n; j++) o.push(s[i - 1] + (s[i] - s[i - 1]) * j / n) } return o }
  const hueco = (x, y) => huecos.some(h => x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h)
  bandas.forEach(([y0, y1, capa, color, z = 0], q) => {
    M.mat(capa, color); const H = huecos.filter(h => h.y < y1 - e && h.y + h.h > y0 + e)
    const X = corta(x0, x1, H.flatMap(h => [h.x, h.x + h.w])); const Y = corta(y0, y1, [...H.flatMap(h => [h.y, h.y + h.h]), ...cortes])
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) if (!hueco((X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2)) M.cuad([X[i], Y[j], z], [X[i + 1], Y[j], z], [X[i + 1], Y[j + 1], z], [X[i], Y[j + 1], z])
    for (const h of H) {
      const a = Math.max(h.y, y0); const b = Math.min(h.y + h.h, y1); const p = -(h.prof || prof); const l = h.x; const r = h.x + h.w
      M.cuad([l, a, z], [l, a, p], [l, b, p], [l, b, z]); M.cuad([r, a, p], [r, a, z], [r, b, z], [r, b, p])
      if (h.y + h.h <= y1 + e) M.cuad([l, b, p], [r, b, p], [r, b, z], [l, b, z]); if (h.y >= y0 - e) M.cuad([l, a, z], [r, a, z], [r, a, p], [l, a, p])
    }
    if (z > 0) { M.cuad([x1, y0, z], [x1, y0, 0], [x1, y1, 0], [x1, y1, z]); M.cuad([x0, y0, 0], [x0, y0, z], [x0, y1, z], [x0, y1, 0]) }
    const sig = bandas[q + 1]; const zs = sig && sig[0] < y1 + e ? sig[4] || 0 : z
    if (zs !== z) for (let i = 0; i < X.length - 1; i++) if (!hueco((X[i] + X[i + 1]) / 2, y1 - 0.01)) { const [a, b] = [Math.max(z, zs), Math.min(z, zs)]; z > zs ? M.cuad([X[i], y1, a], [X[i + 1], y1, a], [X[i + 1], y1, b], [X[i], y1, b]) : M.cuad([X[i], y1, b], [X[i + 1], y1, b], [X[i + 1], y1, a], [X[i], y1, a]) }
  })
}
export const peto = (M, w, y0, y1, color = CAL[0], g = 0.2, x0 = 0) => M.mat('cal', color).caja(x0, y0, -g, x0 + w, y1, 0, 'fb') // dorso, canto y testas del pretil (el frente ya es muro)
export const barra = (M, x0, x1, pts) => M.en(0, 0, 0, Math.PI / 2, () => M.perfil(pts.map(([s, y]) => [-s, y]), x0, x1)) // moldura recta con testas; pts [[saliente,y]...]
export const cornisa = (M, x0, x1, y, { sale = 0.2, alto = 0.22, color = CAL[0] } = {}) => { M.mat('cal', color); barra(M, x0, x1, M.lod ? [[0, y], [sale, y + alto * 0.6], [sale, y + alto], [0, y + alto]] : [[0, y], [sale * 0.4, y + alto * 0.12], [sale * 0.5, y + alto * 0.42], [sale, y + alto * 0.62], [sale, y + alto], [0, y + alto + 0.02]]) }
export const liston = (M, x0, x1, y0, y1, z, color = CAL[0], capa = 'cal') => { if (!M.lod) M.mat(capa, color).caja(x0, y0, 0, x1, y1, z, 't') }

// celosía de piezas cerámicas en zigzag dentro de un hueco del pretil
export function celosia (M, x, y, w, h, { color = '#e9e0cf', z = -0.1, celda = 0.23 } = {}) {
  if (M.lod) { M.mat('liso', '#8d8578').cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + h, 0.03], [x, y + h, 0.03]); return }
  const nx = Math.max(3, Math.round(w / celda)); const ny = Math.max(2, Math.round(h / celda)); const a = w / nx; const b = h / ny; const g = 0.03; M.mat('cal', color)
  for (let j = 1; j < ny; j++) M.caja(x, y + b * j - 0.018, z - 0.05, x + w, y + b * j + 0.018, z + 0.03, 'id')
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const s = (i + j) % 2; const [p, q] = [[x + a * i, y + b * (j + s)], [x + a * (i + 1), y + b * (j + 1 - s)]]; const c = [[p[0], p[1] - g * 1.4, z], [q[0], q[1] - g * 1.4, z], [q[0], q[1] + g * 1.4, z], [p[0], p[1] + g * 1.4, z]]; M.cuad(...c); M.cuad(c[1], c[0], c[3], c[2]) }
}

// ---- huecos ----
export const oscuro = (M, h, color = FONDO) => { if (M.lod) M.mat('liso', color).cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]) }
export function escalon (M, h, alto = 0.14, sale = 0.12, prof = 0.24) { if (!M.lod) M.mat('revoco', '#bdb5a6').caja(h.x - 0.04, -0.25, -prof, h.x + h.w + 0.04, alto, sale, 'tb') }
// cierre metálico enrollable: baja 0..1
export function cierre (M, h, { baja = 1, color = '#7d8583', z = -0.1, tapa = 0, tapaColor } = {}) {
  const { x, y, w, h: a } = h; const top = y + a - tapa; const b = top - (a - tapa) * baja
  if (M.lod) { if (baja > 0.4) { M.mat('persiana', color).cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + a, 0.03], [x, y + a, 0.03]) } else oscuro(M, h); return }
  if (tapa) { M.mat('madera', tapaColor || color).cuad([x, top, z], [x + w, top, z], [x + w, y + a, z], [x, y + a, z]); M.caja(x, top - 0.03, z, x + w, top + 0.04, z + 0.05, 't') }
  M.mat('persiana', color).cuad([x, b, z], [x + w, b, z], [x + w, top, z], [x, top, z])
  M.mat('metal', '#4a4f4e').caja(x + 0.02, b, z - 0.02, x + w - 0.02, b + 0.07, z + 0.03, 't'); if (a * baja > 1.4) M.caja(x + 0.02, b + 0.95, z, x + w - 0.02, b + 0.99, z + 0.025, 't')
  M.mat('metal', '#5c615f'); M.caja(x, y, z - 0.02, x + 0.045, top, z + 0.05, 'ti'); M.caja(x + w - 0.045, y, z - 0.02, x + w, top, z + 0.05, 'td')
}
// marco de escaparate; el cristal no se dibuja (se ve la tienda)
export function vitrina (M, h, { color = '#5a4030', prof = 0.14, dintel = 0, partes = 1, alfeizar = true, g = 0.055 } = {}) {
  if (M.lod) return oscuro(M, h, '#38393a')
  const { x, y, w, h: a } = h; const z = -prof; M.mat('madera', color); const li = (p, q, r, s) => M.caja(p, q, z - 0.04, r, s, z + 0.02, 't')
  li(x, y, x + g, y + a); li(x + w - g, y, x + w, y + a); li(x + g, y, x + w - g, y + g); li(x + g, y + a - g, x + w - g, y + a)
  if (dintel) { li(x + g, y + a - dintel, x + w - g, y + a - dintel + g); M.mat('vidrio').cuad([x + g, y + a - dintel + g, z], [x + w - g, y + a - dintel + g, z], [x + w - g, y + a - g, z], [x + g, y + a - g, z]); M.mat('madera', color) }
  for (let i = 1; i < partes; i++) li(x + w * i / partes - g / 2, y + g, x + w * i / partes + g / 2, y + a - g)
  if (alfeizar) M.mat('revoco', '#d8d1c2').caja(x - 0.05, y - 0.05, -0.2, x + w + 0.05, y, 0.07, 't')
}
// ventana de carpintería sencilla, con sólo las caras que se ven (para fachadas largas)
export function ventanal (M, { x, y, w, h: a }, { color = '#4a3b2e', prof = 0.2, hojas = 2, persiana, bajada = 0.4, travesano = 0.68, alfeizar = true, zocalo = 0, postigo, abre = false } = {}) { // zocalo: tablero ciego de abajo (balconeras); postigo: contraventanas
  if (M.lod) { M.mat('vidrio').cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + a, 0.03], [x, y + a, 0.03]); return }
  const z = -prof; const f = z + 0.05; const g = 0.06; M.mat('vidrio').cuad([x, y, z], [x + w, y, z], [x + w, y + a, z], [x, y + a, z]); M.mat('madera', color)
  M.caja(x, y, z, x + g, y + a, f, 'tiab'); M.caja(x + w - g, y, z, x + w, y + a, f, 'tdab'); M.caja(x + g, y, z, x + w - g, y + g, f, 'tidb'); M.caja(x + g, y + a - g, z, x + w - g, y + a, f, 'tida')
  for (let i = 1; i < hojas; i++) M.caja(x + w * i / hojas - 0.045, y + g, z, x + w * i / hojas + 0.045, y + a - g, f + 0.015, 'tab'); if (travesano) M.caja(x + g, y + a * travesano, z, x + w - g, y + a * travesano + 0.04, f - 0.012, 'tid')
  if (persiana) { M.mat('persiana', persiana).caja(x + 0.01, y + a * (1 - bajada), f + 0.03, x + w - 0.01, y + a, f + 0.05, 'taid') }
  if (zocalo) M.caja(x + g, y + g, z, x + w - g, y + zocalo, f - 0.012, 'tidb')
  if (postigo) { M.mat('persiana', postigo); const q = w / 2; for (const [p, r] of abre ? [[x - q, x - 0.01], [x + w + 0.01, x + w + q]] : [[x + 0.01, x + q - 0.006], [x + q + 0.006, x + w - 0.01]]) abre ? M.caja(p, y, 0.01, r, y + a, 0.045, 't') : M.cuad([p, y + 0.01, -0.05], [r, y + 0.01, -0.05], [r, y + a, -0.05], [p, y + a, -0.05]) }
  if (alfeizar) M.mat('revoco', '#d8d1c2').caja(x - 0.05, y - 0.05, -prof, x + w + 0.05, y, 0.07, 't')
}
export const balconera = (M, v, o) => ventanal(M, v, { prof: 0.16, alfeizar: false, zocalo: 0.5, travesano: 0.76, ...o }) // puerta vidriera
export function hojaAbierta (M, h, { color = '#5a4030', lado = 1, prof = 0.2, ancho = 0.5, cristal = false } = {}) { // hoja abierta hacia dentro, pegada a la jamba. lado −1 izquierda, 1 derecha
  if (M.lod) return; const { x, y, w, h: a } = h; const p = lado < 0 ? x : x + w - 0.045; M.mat('madera', color).caja(p, y + 0.12, -prof - ancho, p + 0.045, y + a - 0.03, -prof + 0.06, 'b')
  const s = lado < 0 ? p + 0.047 : p - 0.002; M.mat(cristal ? 'vidrio' : 'madera', cristal ? undefined : mezcla(color, '#000000', 0.25)); for (const [b, c] of [[0.3, 0.42], [0.48, 0.92]]) { const q = [[s, y + a * b, -prof - 0.02], [s, y + a * b, -prof - ancho + 0.08], [s, y + a * c, -prof - ancho + 0.08], [s, y + a * c, -prof - 0.02]]; lado < 0 ? M.cuad(...q) : M.cuad(q[1], q[0], q[3], q[2]) }
}
export function puertaMadera (M, h, { color = '#5a4030', prof = 0.16, montante = 0, hojas = 2, abierta = false } = {}) { // puerta de calle de paneles
  if (M.lod) { M.mat('madera', color).cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]); return }
  const { x, y, w, h: a } = h; const z = -prof; const H = a - montante; const osc = mezcla(color, '#000000', 0.3)
  if (montante) { M.mat('vidrio').cuad([x, y + H, z], [x + w, y + H, z], [x + w, y + a, z], [x, y + a, z]); M.mat('madera', color).caja(x, y + H - 0.03, z - 0.02, x + w, y + H + 0.05, z + 0.05, 't') }
  if (!abierta) M.mat('liso', FONDO).cuad([x, y, z - 0.035], [x + w, y, z - 0.035], [x + w, y + H, z - 0.035], [x, y + H, z - 0.035])
  for (let i = 0; i < hojas; i++) {
    const p = x + w * i / hojas + 0.006; const q = x + w * (i + 1) / hojas - 0.006; const b = Math.min(0.1, (q - p) * 0.2)
    if (abierta && i) continue
    M.mat('madera', color).caja(p, y, z - 0.03, q, y + H, z, 'tbi'); M.mat('madera', osc)
    for (const [c, d] of [[0.06, 0.3], [0.36, 0.62], [0.68, 0.94]]) M.cuad([p + b, y + H * c, z + 0.004], [q - b, y + H * c, z + 0.004], [q - b, y + H * d, z + 0.004], [p + b, y + H * d, z + 0.004])
    M.mat('madera', color); for (const [c, d] of [[0.09, 0.27], [0.39, 0.59], [0.71, 0.91]]) M.caja(p + b + 0.05, y + H * c, z, q - b - 0.05, y + H * d, z + 0.025, 't')
  }
  if (abierta) zaguan(M, h, { prof })
  M.mat('cromo', '#8d7440').caja(x + w / hojas - 0.12, y + 1, z, x + w / hojas - 0.07, y + 1.12, z + 0.05, 't')
}

export function zaguan (M, { x, y, w, h }, { prof = 0.2, fondo = 1.4, color = '#b9ab90' } = {}) { // pasillo oscuro tras una puerta abierta
  if (M.lod) return; const [a, b, c, d] = [x - 0.05, x + w + 0.05, y, y + h]; const z = -prof - 0.02; const f = -fondo; M.mat('cal', color)
  M.cuad([a, c, f], [b, c, f], [b, d, f], [a, d, f]); M.cuad([a, c, z], [a, c, f], [a, d, f], [a, d, z]); M.cuad([b, c, f], [b, c, z], [b, d, z], [b, d, f]); M.cuad([a, d, f], [b, d, f], [b, d, z], [a, d, z]); M.mat('losa', '#8d7a68').cuad([a, c, z], [b, c, z], [b, c, f], [a, c, f])
}

// ---- la tienda por dentro (llega a z = -fondo; el edificio debe estar hueco ahí) ----
export function tienda (M, x0, x1, y1, { y0 = 0.1, fondo = 1.5, genero = 'latas', azar = Math.random, color = '#cbbd9f', suelo = '#9a7f66', mostrador, luz = [] } = {}) {
  if (M.lod) return; const z = -0.2; const f = -fondo; M.mat('cal', color)
  M.cuad([x0, y0, f], [x1, y0, f], [x1, y1, f], [x0, y1, f]); M.cuad([x0, y0, z], [x0, y0, f], [x0, y1, f], [x0, y1, z]); M.cuad([x1, y0, f], [x1, y0, z], [x1, y1, z], [x1, y1, f]); M.cuad([x0, y1, f], [x1, y1, f], [x1, y1, z], [x0, y1, z])
  M.mat('losa', suelo).cuad([x0, y0, z], [x1, y0, z], [x1, y0, f], [x0, y0, f])
  const n = Math.max(1, Math.round((x1 - x0) / 1.6)); const h = Math.min(2.3, y1 - y0 - 0.3); const a = (x1 - x0) / n
  for (let i = 0; i < n; i++) { const v = Math.floor(azar() * 3); M.rotulo(genero + v, x0 + a * (i + 0.5), y0 + 0.25 + h / 2, Math.min(a, 1.6) - 0.06, h, f + 0.03, { que: genero, v, molde: 1, pinta: (g, w, H) => (ESTANTE[genero] || ESTANTE.latas)(g, w, H, siembra(genero + v)) }) }
  if (mostrador) { const [p, q, col] = mostrador; M.mat('madera', col || '#e6e1d4').caja(p, y0, f + 0.35, q, y0 + 0.95, f + 0.7, 'tb'); M.mat('losa', '#d8d2c6').caja(p - 0.04, y0 + 0.95, f + 0.3, q + 0.04, y0 + 1, f + 0.76, 'tb') }
}
const baldas = (g, w, h, n, fondo = '#6f5638', tabla = '#a98a5e') => { g.fillStyle = fondo; g.fillRect(0, 0, w, h); const l = []; for (let i = 0; i < n; i++) { const y = h * (i + 1) / n; g.fillStyle = tabla; g.fillRect(0, y - h * 0.018, w, h * 0.018); l.push([y - h * 0.018, h / n - h * 0.018]) } g.fillRect(0, 0, w * 0.03, h); g.fillRect(w * 0.97, 0, w * 0.03, h); return l }
const LATA = ['#c9402f', '#e0b63c', '#e9e2cf', '#3c6e8f', '#4f8a55', '#d57b2e', '#8f2f2a', '#f1ead8', '#a9c0b8']
const rec = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h) }
const ova = (g, c, x, y, a, b, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill() }
export const ESTANTE = { // lo que se ve al fondo de cada tienda, por ramo
  pan (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 5, '#8a6f4c', '#c4a273')) { let x = w * 0.07; const barra = a.si(0.4); while (x < w * 0.88) { const q = barra ? w * 0.3 : w * a.entre(0.11, 0.16); const c = a.de(['#c98d4a', '#b87a3b', '#d6a05c', '#c08542']); if (x + q > w * 0.95) break; ova(g, c, x + q / 2, y - H * 0.18, q / 2, H * 0.18); if (!barra) ova(g, c, x + q / 2, y - H * 0.44, q * 0.44, H * 0.17); g.strokeStyle = '#8a5526'; g.lineWidth = 1; for (const k of [0.3, 0.5, 0.7]) { g.beginPath(); g.moveTo(x + q * k - 2, y - H * 0.26); g.lineTo(x + q * k + 2, y - H * 0.12); g.stroke() } x += q + 2 } } },
  dulces (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 5, '#d8cbb0', '#f3ecd9')) for (let x = w * 0.06; x < w * 0.8; x += w * 0.3) { rec(g, '#f6f3ea', x, y - H * 0.12, w * 0.26, H * 0.12); for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) ova(g, a.de(['#c98a45', '#e6c070', '#a5522f', '#f0dcb0', '#d98a8f']), x + w * (0.05 + j * 0.08 + i * 0.04), y - H * (0.2 + i * 0.16), w * 0.038, H * 0.09) } },
  carne (g, w, h, a) { rec(g, '#e9e6dc', 0, 0, w, h); g.strokeStyle = '#cfcabd'; for (let i = 0; i < 9; i++) { g.strokeRect(-1, h * i / 9, w + 2, h / 9); g.strokeRect(w * i / 9, -1, w / 9, h + 2) } rec(g, '#54585a', 0, h * 0.1, w, h * 0.018); for (let i = 0; i < 4; i++) { const x = w * (0.15 + i * 0.235); const t = h * a.entre(0.3, 0.42); rec(g, '#54585a', x - 1, h * 0.1, 2, h * 0.05); ova(g, '#a53a30', x, h * 0.14 + t / 2, w * 0.085, t / 2); ova(g, '#e4cdb8', x - w * 0.025, h * 0.14 + t * 0.55, w * 0.03, t * 0.38); rec(g, '#c9695a', x + w * 0.02, h * 0.18, w * 0.02, t * 0.7) } rec(g, '#dcd8cd', 0, h * 0.68, w, h * 0.03); for (let i = 0; i < 6; i++) ova(g, a.de(['#b5473c', '#c97a66', '#8f3029']), w * (0.1 + i * 0.16), h * 0.66, w * 0.06, h * 0.025) },
  pescado (g, w, h, a) { rec(g, '#dfe6e6', 0, 0, w, h); g.strokeStyle = '#b9c8cc'; for (let i = 0; i < 9; i++) { g.strokeRect(-1, h * i / 9, w + 2, h / 9); g.strokeRect(w * i / 9, -1, w / 9, h + 2) } for (const y of [0.42, 0.6, 0.78]) { rec(g, '#8a7454', w * 0.04, h * y, w * 0.92, h * 0.07); for (let i = 0; i < 8; i++) { const x = w * (0.1 + i * 0.11); ova(g, a.de(['#9fb0b8', '#7f929c', '#c4ccd0', '#c98a80']), x, h * (y - 0.012), w * 0.065, h * 0.018, 0.3); rec(g, '#5f7078', x + w * 0.05, h * (y - 0.02), w * 0.018, h * 0.025) } } },
  relojes (g, w, h, a) { rec(g, '#5a4632', 0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = w * (0.18 + i * 0.32); const y = h * (0.12 + j * 0.21); const R = w * a.entre(0.08, 0.13); if (a.si(0.35)) rec(g, '#7d4f2a', x - R * 1.25, y - R * 1.4, R * 2.5, R * 3.4); ova(g, a.de(['#c9a24c', '#8d9094', '#3b2f26']), x, y, R * 1.15, R * 1.15); ova(g, '#f5f1e4', x, y, R * 0.92, R * 0.92); g.strokeStyle = '#222'; g.lineWidth = 1.3; const t = a.entre(0, 6); g.beginPath(); g.moveTo(x + Math.cos(t) * R * 0.5, y + Math.sin(t) * R * 0.5); g.lineTo(x, y); g.lineTo(x + Math.cos(t * 2.3) * R * 0.75, y + Math.sin(t * 2.3) * R * 0.75); g.stroke() } rec(g, '#2c3a4a', w * 0.05, h * 0.86, w * 0.9, h * 0.11); for (let i = 0; i < 12; i++) ova(g, a.de(['#d8b45c', '#e6e6e2']), w * (0.1 + i * 0.073), h * 0.91, 2, 2) },
  zapatos (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 6, '#8d7a5c', '#c2a87c')) { const caja = a.si(0.4); for (let x = w * 0.06; x < w * 0.84; x += w * 0.22) { if (caja) { for (let k = 0; k < 3; k++) { rec(g, a.de(['#e9e2cf', '#c9b48c', '#b9c4c6', '#d6c0a8']), x, y - H * 0.28 * (k + 1), w * 0.2, H * 0.25) } continue } const c = a.de(['#3a2418', '#6d3f22', '#1d1b1a', '#8a2f2a', '#efe9da', '#a9743f']); for (const d of [0, w * 0.1]) { ova(g, c, x + d + w * 0.045, y - H * 0.13, w * 0.05, H * 0.12); rec(g, c, x + d, y - H * 0.36, w * 0.04, H * 0.34); ova(g, '#1118', x + d + w * 0.02, y - H * 0.36, w * 0.018, H * 0.05) } } } },
  libros (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 6, '#4d3b28', '#8a6a45')) { let x = w * 0.05; while (x < w * 0.93) { const q = w * a.entre(0.018, 0.045); const t = H * a.entre(0.6, 0.9); rec(g, a.de(['#7a2a22', '#24405a', '#3c5a3a', '#e6dcc2', '#b98a3a', '#4a3a52', '#1f1f22', '#c9bfa6']), x, y - t, q, t); rec(g, '#fff4', x, y - t * 0.8, q, 1.5); x += q + 0.6 } } },
  barberia (g, w, h, a) { rec(g, '#d9dcd4', 0, 0, w, h); rec(g, '#7d4f2a', w * 0.1, h * 0.12, w * 0.8, h * 0.5); rec(g, '#a9bcc2', w * 0.14, h * 0.145, w * 0.72, h * 0.45); g.fillStyle = '#d5e2e4'; g.beginPath(); g.moveTo(w * 0.2, h * 0.58); g.lineTo(w * 0.5, h * 0.15); g.lineTo(w * 0.66, h * 0.15); g.lineTo(w * 0.36, h * 0.58); g.fill(); rec(g, '#efece2', 0, h * 0.68, w, h * 0.04); for (let i = 0; i < 8; i++) { const t = h * a.entre(0.05, 0.1); rec(g, a.de(['#3f7a5a', '#c9a24c', '#e9e6dc', '#7aa3b8', '#a5402f']), w * (0.08 + i * 0.11), h * 0.68 - t, w * 0.05, t) } rec(g, '#f7f5ef', w * 0.7, h * 0.76, w * 0.18, h * 0.16) },
  ferreteria (g, w, h, a) { rec(g, '#8d7a5c', 0, 0, w, h); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { rec(g, '#a98d63', w * (0.04 + i * 0.19), h * (0.52 + j * 0.115), w * 0.17, h * 0.1); ova(g, '#3a3632', w * (0.125 + i * 0.19), h * (0.57 + j * 0.115), 2, 2) } for (let i = 0; i < 7; i++) { const x = w * (0.09 + i * 0.135); const t = h * a.entre(0.18, 0.34); rec(g, a.de(['#b08a58', '#6d5236']), x - 1.2, h * 0.08, 2.6, t); rec(g, '#4a4e50', x - w * 0.04, h * 0.08 + t, w * 0.08, h * a.entre(0.03, 0.07)) } g.strokeStyle = '#c4b48c'; g.lineWidth = 3; g.beginPath(); g.arc(w * 0.8, h * 0.4, w * 0.1, 0, 7); g.stroke() },
  tabaco (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 7, '#5f4a30', '#a58a5c')) for (let x = w * 0.05; x < w * 0.92; x += w * 0.085) { const c = a.de(['#b8332a', '#e9e2cf', '#2f5f86', '#d0a23c', '#3f7a4c']); for (let k = 0; k < 2; k++) { rec(g, c, x, y - H * 0.4 * (k + 1), w * 0.075, H * 0.36); rec(g, '#f4eedc', x + 1, y - H * 0.4 * (k + 1) + 2, w * 0.05, H * 0.1) } } },
  leche (g, w, h, a) { rec(g, '#e6e8e2', 0, 0, w, h); for (const y of [0.36, 0.62]) rec(g, '#f7f6f0', 0, h * y, w, h * 0.025); for (let i = 0; i < 6; i++) { const x = w * (0.08 + i * 0.155); rec(g, '#f4f2e9', x, h * 0.23, w * 0.07, h * 0.13); rec(g, '#f4f2e9', x + w * 0.018, h * 0.18, w * 0.034, h * 0.06); rec(g, '#b8332a', x + w * 0.015, h * 0.175, w * 0.04, h * 0.015) } for (let i = 0; i < 4; i++) ova(g, a.de(['#e8cf8c', '#d9b65e', '#f0e2b8']), w * (0.16 + i * 0.23), h * 0.585, w * 0.09, h * 0.038); for (let i = 0; i < 3; i++) { const x = w * (0.1 + i * 0.3); rec(g, '#a4abac', x, h * 0.74, w * 0.2, h * 0.24); rec(g, '#8a9294', x + w * 0.045, h * 0.69, w * 0.11, h * 0.06); rec(g, '#c9cfd0', x + w * 0.03, h * 0.75, w * 0.03, h * 0.22) } },
  hilos (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 7, '#6a5338', '#b39465')) for (let x = w * 0.06; x < w * 0.92; x += w * 0.07) { const c = a.de(['#c8462f', '#2f5f86', '#e3c04a', '#f4efe2', '#487a5b', '#8c4f77', '#d98a8f', '#2b2a2c']); rec(g, c, x, y - H * 0.42, w * 0.055, H * 0.42); ova(g, '#efe6cd', x + w * 0.027, y - H * 0.44, w * 0.026, H * 0.06); if (a.si(0.3)) rec(g, c, x, y - H * 0.85, w * 0.055, H * 0.34) } },
  muebles (g, w, h, a) { rec(g, '#b5a486', 0, 0, w, h); const m = a.de(['#6d4528', '#7d5532', '#583720']); rec(g, m, w * 0.08, h * 0.2, w * 0.44, h * 0.74); rec(g, '#94693f', w * 0.11, h * 0.24, w * 0.18, h * 0.6); rec(g, '#94693f', w * 0.31, h * 0.24, w * 0.18, h * 0.6); for (const y of [0.42, 0.66]) { rec(g, m, w * 0.6, h * y, w * 0.3, h * 0.03); rec(g, m, w * 0.6, h * (y - 0.16), w * 0.035, h * 0.36); rec(g, m, w * 0.62, h * (y - 0.15), w * 0.2, h * 0.03); rec(g, m, w * 0.86, h * y, w * 0.035, h * 0.2) } },
  bazar (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 5, '#7a5f42', '#b08f62')) { let x = w * 0.06; while (x < w * 0.86) { const q = w * a.entre(0.1, 0.16); const c = a.de(['#b87a3b', '#c9a24c', '#2f6f86', '#a5402f', '#e9e2cf', '#4c7a52']); const u = a(); if (u < 0.4) { ova(g, c, x + q / 2, y - H * 0.25, q / 2, H * 0.25); rec(g, c, x + q * 0.38, y - H * 0.7, q * 0.24, H * 0.3); rec(g, c, x + q * 0.25, y - H * 0.74, q * 0.5, H * 0.06) } else if (u < 0.7) { ova(g, c, x + q / 2, y - H * 0.4, q / 2, H * 0.36); ova(g, '#f1ead8', x + q / 2, y - H * 0.4, q * 0.3, H * 0.22); ova(g, c, x + q / 2, y - H * 0.4, q * 0.14, H * 0.1) } else { rec(g, c, x, y - H * 0.5, q, H * 0.5); rec(g, '#f1ead8', x + q * 0.2, y - H * 0.36, q * 0.6, H * 0.2) } x += q + 3 } } },
  radios (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 4, '#8a7a5e', '#bca57c')) for (let x = w * 0.08; x < w * 0.7; x += w * 0.46) { const q = w * 0.38; rec(g, a.de(['#6d3f22', '#8a5a30', '#e6dcc2', '#5a3a26']), x, y - H * 0.62, q, H * 0.6); rec(g, '#d6c79c', x + q * 0.08, y - H * 0.52, q * 0.5, H * 0.32); rec(g, '#e8d48c', x + q * 0.64, y - H * 0.5, q * 0.28, H * 0.12); for (const k of [0.7, 0.86]) ova(g, '#efe6cd', x + q * k, y - H * 0.2, q * 0.05, q * 0.05) } },
  latas (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 6)) { let x = w * 0.05; while (x < w * 0.92) { const c = a.de(LATA); const q = w * a.entre(0.05, 0.11); const t = H * a.entre(0.4, 0.82); const n = a.si(0.5) ? 2 : 1; for (let i = 0; i < n && x < w * 0.92; i++) { g.fillStyle = c; g.fillRect(x, y - t, q, t); g.fillStyle = '#f4eedc'; g.fillRect(x, y - t * 0.66, q, t * 0.28); g.fillStyle = '#0003'; g.fillRect(x + q * 0.8, y - t, q * 0.2, t); x += q + 1 } } } },
  botellas (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 5, '#4d3a28', '#8c6d47')) for (let x = w * 0.06; x < w * 0.92; x += w * 0.075) { const t = H * a.entre(0.68, 0.86); g.fillStyle = a.de(['#2f5a38', '#5d3a1c', '#a9682a', '#d9d6c4', '#7a2a22', '#24402c']); g.fillRect(x, y - t * 0.65, w * 0.055, t * 0.65); g.fillRect(x + w * 0.018, y - t, w * 0.02, t * 0.4); g.fillStyle = '#efe6cd'; g.fillRect(x, y - t * 0.45, w * 0.055, t * 0.22) } },
  frascos (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 6, '#b9ad93', '#f0eadb')) { let x = w * 0.05; while (x < w * 0.92) { const q = w * a.entre(0.04, 0.09); const t = H * a.entre(0.4, 0.75); g.fillStyle = a.de(['#f6f2e6', '#6d3d1f', '#e7efe8', '#9fbccb', '#d8584a', '#f6f2e6', '#e8c85a']); g.fillRect(x, y - t, q, t); g.fillStyle = '#3a6b52'; g.fillRect(x, y - t * 0.55, q, t * 0.15); x += q + 2 } } },
  telas (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 5)) { const n = 4; for (let i = 0; i < n; i++) { let c = a.de(['#b8433a', '#2f5f86', '#e5d7b3', '#d99a35', '#487a5b', '#8c4f77', '#f0ebdc', '#355', '#c97f6a']); for (let x = w * 0.05; x < w * 0.94; x += w * 0.3) { if (a.si(0.6)) c = a.de(['#b8433a', '#2f5f86', '#e5d7b3', '#d99a35', '#487a5b', '#8c4f77', '#f0ebdc', '#c97f6a']); g.fillStyle = c; g.fillRect(x, y - H * 0.2 * (i + 1), w * 0.28, H * 0.18); g.fillStyle = '#fff3'; g.fillRect(x, y - H * 0.2 * (i + 1), w * 0.28, H * 0.05) } } } },
  maquinas (g, w, h, a) { for (const [y, H] of baldas(g, w, h, 4, '#8d7a5a', '#6a5033')) for (let x = w * 0.08; x < w * 0.8; x += w * 0.45) { const q = w * 0.36; g.fillStyle = '#7a4c28'; g.fillRect(x - q * 0.05, y - H * 0.14, q * 1.1, H * 0.14); g.fillStyle = '#17181a'; g.fillRect(x, y - H * 0.24, q, H * 0.1); g.fillRect(x, y - H * 0.6, q * 0.16, H * 0.4); g.fillRect(x, y - H * 0.6, q * 0.8, H * 0.15); g.fillRect(x + q * 0.66, y - H * 0.6, q * 0.16, H * 0.38); g.beginPath(); g.arc(x + q * 0.92, y - H * 0.5, H * 0.13, 0, 7); g.fill(); g.fillStyle = '#d6ab4c'; g.fillRect(x + q * 0.2, y - H * 0.55, q * 0.42, H * 0.04) } },
  fotos (g, w, h, a) { g.fillStyle = '#8a7a62'; g.fillRect(0, 0, w, h); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const x = w * (0.06 + i * 0.235); const y = h * (0.03 + j * 0.195); const q = w * 0.2; const t = h * a.entre(0.13, 0.17); g.fillStyle = '#efe8d6'; g.fillRect(x, y, q, t); g.fillStyle = a.de(['#8d877b', '#6d665b', '#a59c8a']); g.fillRect(x + 2, y + 2, q - 4, t - 4); g.fillStyle = '#d8cfbd'; g.beginPath(); g.arc(x + q / 2, y + t * 0.42, q * 0.17, 0, 7); g.fill(); g.fillStyle = a.de(['#2e2b28', '#e9e2d2']); g.fillRect(x + q * 0.24, y + t * 0.62, q * 0.52, t * 0.38 - 2) } },
  taller (g, w, h, a) { g.fillStyle = '#9b917e'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b4630'; g.fillRect(0, h * 0.72, w, h * 0.05); for (let i = 0; i < 9; i++) { g.fillStyle = a.de(['#2c2c2c', '#565b5c', '#7a2f26']); g.fillRect(w * (0.08 + i * 0.1), h * 0.3, w * 0.03, h * a.entre(0.1, 0.24)) } g.lineWidth = w * 0.07; g.strokeStyle = '#1b1b1b'; for (const [x, y] of [[0.25, 0.14], [0.62, 0.14], [0.3, 0.88], [0.72, 0.88]]) { g.beginPath(); g.arc(w * x, h * y, w * 0.13, 0, 7); g.stroke() } }
}

// ---- letreros ----
// Letras de rotulista pintadas en el propio muro (sin placa detrás): trazos quebrados, como NARCISA CASTAÑO y CASA NAVAZO.
const OCT = { ar: [0.27, 1], al: [0.73, 1], d1: [1, 0.8], d0: [1, 0.2], ab: [0.73, 0], bb: [0.27, 0], i0: [0, 0.2], i1: [0, 0.8] }; const { ar, al, d1, d0, ab, bb, i0, i1 } = OCT
const O_ = [ar, i1, i0, bb, ab, d0, d1, al, ar]
const TIZA = {
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.32], [0.8, 0.32]]], B: [[[0, 0], [0, 1], al, d1, [0.8, 0.53], d0, ab, [0, 0]], [[0, 0.53], [0.8, 0.53]]], C: [[[1, 0.76], d1, al, ar, i1, i0, bb, ab, d0]], D: [[[0, 0], [0, 1], al, d1, d0, ab, [0, 0], [0, 0.1]]], E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.52], [0.8, 0.52]]], F: [[[1, 1], [0, 1], [0, 0]], [[0, 0.52], [0.8, 0.52]]],
  G: [[d1, al, ar, i1, i0, bb, ab, d0, [1, 0.46], [0.55, 0.46]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.52], [1, 0.52]]], I: [[[0.5, 0], [0.5, 1]]], J: [[[1, 1], d0, ab, bb, i0]], K: [[[0, 0], [0, 1]], [[1, 1], [0, 0.42]], [[0.34, 0.6], [1, 0]]], L: [[[0, 1], [0, 0], [1, 0]]], M: [[[0, 0], [0, 1], [0.5, 0.3], [1, 1], [1, 0]]], N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], O: [O_], P: [[[0, 0], [0, 1], al, d1, [1, 0.62], [0.73, 0.44], [0, 0.44]]], Q: [O_, [[0.6, 0.28], [1.02, -0.06]]],
  R: [[[0, 0], [0, 1], al, d1, [1, 0.64], [0.73, 0.46], [0, 0.46]], [[0.45, 0.46], [1, 0]]], S: [[d1, al, ar, i1, [0, 0.62], [0.27, 0.5], [0.73, 0.5], [1, 0.36], d0, ab, bb, i0]], T: [[[0, 1], [1, 1]], [[0.5, 0], [0.5, 1]]], U: [[[0, 1], i0, bb, ab, d0, [1, 1]]], V: [[[0, 1], [0.5, 0], [1, 1]]], W: [[[0, 1], [0.25, 0], [0.5, 0.75], [0.75, 0], [1, 1]]], X: [[[0, 0], [1, 1]], [[0, 1], [1, 0]]], Y: [[[0, 1], [0.5, 0.48], [1, 1]], [[0.5, 0], [0.5, 0.48]]], Z: [[[0, 1], [1, 1], [0, 0], [1, 0]]], '·': [[[0.5, 0.42], [0.5, 0.56]]], '-': [[[0.1, 0.5], [0.9, 0.5]]], '.': [[[0.5, 0], [0.5, 0.08]]]
}
export function pintado (M, texto, x, y, w, h, { tinta = '#4b4f52', grosor = 0.2, sombra, z = 0.012, capa = 'revoco' } = {}) { // texto centrado en (x,y), de ancho w y alto h
  if (M.lod) return M.rotulo(texto, x, y, w, h * 1.3, 0.03, { tinta, fondo: CAL[1], cuerpo: 0.95 })
  const L = [...texto.toUpperCase()]; const an = l => l === ' ' ? 0.55 : /[I·.]/.test(l) ? 0.45 : /[MW]/.test(l) ? 1.3 : 1; const tot = L.reduce((s, l) => s + an(l), 0); const paso = w / tot; const g = Math.min(h * grosor, paso * 0.24)
  const pinta = (color, dx, dy, Z) => { M.mat(capa, color); let c = x - w / 2; for (const l0 of L) {
    const A = an(l0) * paso; const l = l0.normalize('NFD'); const T = TIZA[l[0]] || []; const a = A * (l[0] === 'I' ? 0.44 : 0.84); const X = c + (A - a) / 2 + g / 2; const q = p => [X + p[0] * (a - g) + dx, y - h / 2 + g / 2 + p[1] * (h - g) + dy]
    for (const t of T) trazo(M, t.map(q), g, Z)
    if (l[1] === '\u0303') trazo(M, [[0.15, 1.2], [0.4, 1.28], [0.6, 1.2], [0.85, 1.28]].map(q), g * 0.6, Z); else if (l[1]) trazo(M, [[0.42, 1.18], [0.66, 1.36]].map(q), g * 0.7, Z); c += A } }
  if (sombra) pinta(sombra, h * 0.05, -h * 0.05, z - 0.004); pinta(tinta, 0, 0, z)
}
function trazo (M, p, g, z) { // línea quebrada con grosor, a inglete
  const n = p.length; const cer = n > 3 && Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < 1e-6; const N = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  const o = p.map((v, i) => { const a = i ? N(p[i - 1], v) : cer ? N(p[n - 2], v) : N(v, p[1]); const b = i < n - 1 ? N(v, p[i + 1]) : cer ? N(v, p[1]) : a; const s = [a[0] + b[0], a[1] + b[1]]; const k = g / Math.max(0.45, s[0] * s[0] + s[1] * s[1]); return [[v[0] + s[0] * k, v[1] + s[1] * k, z], [v[0] - s[0] * k, v[1] - s[1] * k, z]] })
  for (let i = 0; i < n - 1; i++) M.cuad(o[i][1], o[i + 1][1], o[i + 1][0], o[i][0], { n: [0, 0, 1] })
}
const hex = c => '#' + c.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('')
export const enCal = c => hex(mezcla(c, '#6e675a', 0.06)) // color de placa que se confunde con la cal de alrededor
const FU = Object.fromEntries(Object.entries(TIPO).map(([k, q]) => [k, [q[1], q[2]]]))
export function escribe (g, t, x, y, w, h, letra, tinta, sombra) { // centra t en la caja (x,y,w,h) lo más grande que quepa
  fuentes(); const [f, p] = FU[letra]; const ar = ARABE.has(letra); const til = !ar && /[ÁÉÍÓÚÑÜ]/.test(t); let s = h * (letra === 'palo' ? 1.15 : ar ? 0.78 : 0.95) * (til ? 0.86 : 1); // con tilde hace falta aire arriba
  g.font = `${p} ${s}px ${f}`; const m = g.measureText(t).width; if (m > w) { s *= w / m; g.font = `${p} ${s}px ${f}` }
  g.textAlign = 'center'; g.textBaseline = 'middle'; const cy = y + h / 2 + s * ((letra === 'palo' ? 0.06 : ar ? 0.02 : 0.07) + (til ? 0.05 : 0)); if (sombra) { g.fillStyle = sombra; g.fillText(t, x + w / 2 + s * 0.055, cy + s * 0.055) } g.fillStyle = tinta; g.fillText(t, x + w / 2, cy)
}
// letrero a dos lenguas. reparto: 'lado' (español izda., árabe dcha.), 'pila' (árabe encima); sub: línea menor debajo
export function letrero (M, x, y, w, h, z, { es, ar, sub, letra = 'palo', letraAr = 'naskh', fondo = '#ece6d8', tinta = '#1d2a3a', sombra, marco, reparto = 'lado', parte = 0.62, espejo = false } = {}) { // espejo: árabe a la izquierda
  M.rotulo([es, ar, sub].join('|'), x, y, w, h, z, { letra, letraAr, fondo, tinta, sombra, marco, reparto, parte, espejo, pinta: (g, W, H) => {
    if (marco) { g.strokeStyle = marco; g.lineWidth = Math.max(1.5, H * 0.05); g.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12) }
    const m = H * (marco ? 0.16 : 0.06); const b = sub ? H * 0.68 : H - m
    if (ar && reparto === 'lado' && espejo) { const q = W * (1 - parte); escribe(g, ar, m, m, q - m * 1.5, b - m, letraAr, tinta, sombra); escribe(g, es, q + m * 0.5, m, W * parte - m * 1.5, b - m, letra, tinta, sombra) } else if (ar && reparto === 'lado') { escribe(g, es, m, m, W * parte - m * 1.5, b - m, letra, tinta, sombra); escribe(g, ar, W * parte + m * 0.5, m, W * (1 - parte) - m * 1.5, b - m, letraAr, tinta, sombra) } else if (ar) { escribe(g, ar, m, m, W - 2 * m, (b - m) * 0.42, letraAr, tinta, sombra); escribe(g, es, m, m + (b - m) * 0.44, W - 2 * m, (b - m) * 0.56, letra, tinta, sombra) } else escribe(g, es, m, m, W - 2 * m, b - m, letra, tinta, sombra)
    if (sub) escribe(g, sub, m, H * 0.7, W - 2 * m, H * 0.22, 'fina', tinta)
  } })
}
export function placa (M, x, y, w, h, z, texto, pinta, extra = {}) { M.rotulo(texto, x, y, w, h, z, { ...extra, pinta }) } // cartel dibujado a mano
export function bandera (M, x, y, w, h, { sale = 0.12, texto, pinta, fondo = '#ece6d8', disco = false } = {}) { // rótulo en bandera, perpendicular a la fachada, visible por los dos lados
  if (M.lod) return; const c = sale + w / 2; M.mat('metal', NEGRO); M.caja(x - 0.012, y + h / 2 + 0.05, 0, x + 0.012, y + h / 2 + 0.075, sale + w, 't'); for (const z of [sale + 0.08, sale + w - 0.08]) M.caja(x - 0.006, y + h / 2 - 0.02, z - 0.006, x + 0.006, y + h / 2 + 0.05, z + 0.006, 'ab')
  M.mat('metal', '#8b8a80'); if (disco) M.gira('z', Math.PI / 2, () => M.cilindro(0, -0.025, 0, w / 2, 0.025, w / 2, 14, { suelo: true }), [x, y, c]); else M.caja(x - 0.025, y - h / 2, sale, x + 0.025, y + h / 2, sale + w)
  const k = disco ? 0.7 : 1; for (const s of [1, -1]) M.en(x + 0.045 * s, y, c, Math.PI / 2 * s, () => M.rotulo(texto, 0, 0, w * k - 0.03, h * k - 0.03, 0, { fondo, id: 'b', pinta }))
}

// ---- toldos y hierros ----
export function toldo (M, x, y, w, vuelo = 1.5, { caida = 0.6, color = '#d9cda9', raya, faldon = 0.24, ondas = true, letras, ancho = 0.3, costados = false, bajo } = {}) { // (x,y) extremo izquierdo de arriba; bajo: color del faldón si es otro
  const n = M.lod || !raya ? 1 : Math.min(11, Math.max(3, Math.round(w / ancho) | 1)); const c0 = M.lod && raya ? mezcla(color, raya, 0.45) : color; const zf = vuelo; const yf = y - caida
  for (let i = 0; i < n; i++) {
    const a = x + w * i / n; const b = x + w * (i + 1) / n; M.mat('tela', raya && i % 2 ? raya : c0); const p = [[a, yf, zf], [b, yf, zf], [b, y, 0.04], [a, y, 0.04]]; M.cuad(...p); M.cuad(p[1], p[0], p[3], p[2])
    if (M.lod) { M.cuad([a, yf - faldon, zf], [b, yf - faldon, zf], p[1], p[0]); continue }
    if (bajo) M.mat('tela', bajo); const m = raya ? 1 : Math.min(8, Math.max(4, Math.round(w / 0.62))); for (let j = 0; j < m; j++) { const s = a + (b - a) * j / m; const t = a + (b - a) * (j + 1) / m; const q = ondas ? [[s, yf - faldon * 0.72, zf], [(s + t) / 2, yf - faldon, zf], [t, yf - faldon * 0.72, zf], [t, yf, zf], [s, yf, zf]] : null; if (q) { M.cuad(q[0], q[2], q[3], q[4]); M.tri(q[0], q[1], q[2]); M.tri(q[2], q[1], q[0]); M.cuad(q[2], q[0], q[4], q[3]) } else { const r = [[s, yf - faldon, zf], [t, yf - faldon, zf], [t, yf, zf], [s, yf, zf]]; M.cuad(...r); M.cuad(r[1], r[0], r[3], r[2]) } }
  }
  if (M.lod) return
  if (costados) { M.mat('tela', color); for (const a of [x, x + w]) { M.tri([a, yf, zf], [a, y, 0.04], [a, yf, 0.04]); M.tri([a, yf, 0.04], [a, y, 0.04], [a, yf, zf]) } }
  M.mat('metal', '#5b5a54'); M.caja(x - 0.05, y - 0.02, 0, x + w + 0.05, y + 0.06, 0.08, 't'); M.caja(x, yf - 0.015, zf - 0.035, x + w, yf + 0.012, zf - 0.008, ''); for (const a of [x + 0.04, x + w - 0.04]) M.tubo([[a, y - caida - 0.75, 0.02], [a, yf - 0.01, zf - 0.03]], 0.013, 4)
  if (letras) M.rotulo(letras, x + w / 2, yf - faldon * 0.36, w * 0.62, faldon * 0.64, zf + 0.022, { letra: bajo ? 'grotesca' : 'romana', fondo: bajo || (typeof color === 'string' ? color : '#d9cda9'), tinta: raya || (bajo ? '#2f2a26' : '#5b3a2a'), cuerpo: 0.8 })
}
export function toldoRecogido (M, x, y, w, { color = '#cdbf98', brazos = 3, largo = 1.6 } = {}) { // barra del toldo enrollado y tijeras colgando (foto 39)
  if (M.lod) return; M.mat('metal', '#5e4a38').caja(x, y - 0.03, 0.2, x + w, y + 0.03, 0.26, ''); M.mat('tela', color).tubo([[x + 0.05, y + 0.07, 0.17], [x + w - 0.05, y + 0.07, 0.17]], 0.055, 6, { tapas: true })
  M.mat('metal', '#3a3632'); for (let i = 0; i < brazos; i++) { const a = x + 0.12 + (w - 0.24) * i / Math.max(1, brazos - 1); M.caja(a - 0.015, y - 0.02, 0, a + 0.015, y + 0.02, 0.2, 'tf'); M.tubo([[a, y, 0.23], [a + 0.03, y - largo * 0.35, 0.1], [a - 0.02, y - largo * 0.92, 0.06], [a - 0.06, y - largo, 0.09]], 0.014, 4) }
}
export function tuberia (M, x, y1, y0 = 0) { if (M.lod) return; M.mat('hormigon', '#cfc8ba').tubo([[x, y0 - 0.2, 0.07], [x, y1, 0.07]], 0.045, 6); for (const y of [y0 + 0.6, (y0 + y1) / 2, y1 - 0.5]) M.caja(x - 0.06, y - 0.02, 0, x + 0.06, y + 0.02, 0.12, 't') }
export function farolito (M, x, y, z = 0.32) { if (M.lod) return; M.mat('metal', NEGRO).tubo([[x, y, 0], [x, y + 0.12, z * 0.5], [x, y + 0.08, z]], 0.012, 4); M.en(x, y - 0.1, z, 0, () => { M.mat('metal', '#3d5b50').torno([[0.15, 0], [0.05, 0.12], [0.02, 0.18]], 8); M.mat('liso', '#fff3d6').esfera(0, 0.0, 0, 0.05, 6) }) } // tulipa esmaltada
export function bola (M, x, y, z, r) { // fruta: media bola de pocas caras
  const p = [0, 1, 2, 3, 4].map(i => { const a = i * 1.2566; return [Math.sin(a), Math.cos(a)] }); for (let i = 0; i < 5; i++) { const [a, b] = [p[i], p[(i + 1) % 5]]; M.tri([x + a[0] * r, y, z + a[1] * r], [x + b[0] * r, y, z + b[1] * r], [x, y + r, z], { ns: [[a[0], 0.3, a[1]], [b[0], 0.3, b[1]], [0, 1, 0]] }) }
}
export function maceta (M, x, y, z, { s = 1, flor = '#c23b34' } = {}) { if (M.lod) return; M.en(x, y, z, 0, () => { M.mat('teja', '#b4694a').cilindro(0, 0, 0, 0.07, 0.16, 0.1, 6); M.mat('liso', '#4d6b38').torno([[0.06, 0.15], [0.15, 0.24], [0.1, 0.36], [0, 0.41]], 6); M.mat('liso', flor); for (const [a, b, c] of [[0.09, 0.3, 0.08], [-0.08, 0.34, 0.07], [0, 0.24, 0.14]]) M.caja(a - 0.02, b - 0.02, c - 0.02, a + 0.02, b + 0.02, c + 0.02, 'tb') }, s) }
export function balconHierro (M, x, y, w, vuelo = 0.6, { cada = 0.15, alto = 0.95, losa = CAL[0], color = NEGRO, grueso = 0.13 } = {}) { // losa moldurada y barandilla de barrotes
  M.mat('cal', losa); if (M.lod) { M.caja(x, y - grueso, 0, x + w, y, vuelo, 'tid'); return }
  M.caja(x, y - grueso * 0.55, 0, x + w, y, vuelo, 't'); M.caja(x + 0.06, y - grueso, 0, x + w - 0.06, y - grueso * 0.55, vuelo - 0.06, 'ta'); M.mat('metal', color); const z = vuelo - 0.05; const r = 0.008
  const b = (a, c) => M.caja(a - r, y + 0.08, c - r, a + r, y + alto, c + r, 'ab'); const n = Math.round((w - 0.1) / cada); for (let i = 0; i <= n; i++) b(x + 0.05 + (w - 0.1) * i / n, z); const m = Math.max(1, Math.round(z / cada)); for (let i = 1; i < m; i++) for (const a of [x + 0.05, x + w - 0.05]) b(a, z * i / m)
  for (const h of [0.08, alto]) { M.caja(x + 0.03, y + h - 0.014, z - 0.02, x + w - 0.03, y + h + 0.014, z + 0.02, ''); for (const a of [x + 0.05, x + w - 0.05]) M.caja(a - 0.018, y + h - 0.014, 0, a + 0.018, y + h + 0.014, z, 'ft') }
}

// ---- reparto y banco de fotos ----
export const ejes = (x0, x1, n) => Array.from({ length: n }, (_, i) => x0 + (x1 - x0) * (i + 0.5) / n)
export const de = (azar, l) => l[Math.min(l.length - 1, Math.floor(azar() * l.length))]
export const hijo = azar => siembra(1 + Math.floor(azar() * 1e9)) // azar aparte para adornos que sólo existen de cerca: así cerca y lejos eligen lo mismo
export const entre = (azar, a, b) => a + (b - a) * azar()
export function monta (id, fachada, { w, plantas, fondo = 7, textos }) { // {construye, luces} para fotografiar la fachada sola con un cuerpo simple detrás
  const construye = (M, { P, azar }) => {
    M.en(-w / 2, 0, 0, 0, () => {
      const { alto } = fachada(M, { w, plantas, P, azar, textos }); const c = '#efe8da'; const g = 0.2; const t = alto + 0.6
      M.mat('cal_vieja', c).caja(0, -1, -fondo, w, alto, 0, 'fab'); M.mat('azotea').cuad([0, alto, 0], [w, alto, 0], [w, alto, -fondo], [0, alto, -fondo]); M.mat('cal', c)
      M.caja(0, alto, -fondo, g, t, -g, 'bf'); M.caja(w - g, alto, -fondo, w, t, -g, 'bf'); M.caja(g, alto, -fondo, w - g, t, -fondo + g, 'bid')
    })
  }
  const { luces } = fachada(new Malla(1), { w, plantas, P: Piezas, azar: siembra(id), textos })
  return { construye, luces: luces.map(([x, y, z, i]) => [x - w / 2, y, z, i]) }
}
