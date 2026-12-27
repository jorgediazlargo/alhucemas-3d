// Utilidades de las fachadas de vivienda (no es una fachada: no exporta `fachada`). Baratas en triángulos.
import { contornoHueco, orejas } from '../malla.mjs'
import { mezcla } from '../piezas.mjs'
export { mezcla }

// Sorteos con nombre: la misma tirada sale igual de cerca y de lejos, se dibuje o no el detalle.
export function dado (azar, fuerza = {}) { // fuerza: { nombre: 0-1 } fija un sorteo (para elegir variante a mano)
  const s = (azar() * 4294967296) >>> 0
  const f = (...k) => { if (k[0] in fuerza) return fuerza[k[0]]; let h = s ^ 0x9e3779b9; for (const c of k.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296 }
  f.de = (l, ...k) => l[Math.floor(f(...k) * l.length)]; f.si = (p, ...k) => f(...k) < p; f.entre = (a, b, ...k) => a + (b - a) * f(...k); return f
}
// Madera vista si el color es pardo; si está pintada, color liso (la veta grande parece una cortina).
export const pinta = (M, c) => { const [r, g, b] = Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255); return r > b * 1.22 ? M.mat('madera', c) : M.mat('liso', [r * 0.8, g * 0.8, b * 0.8]) }
export const CARP = ['#8aa58a', '#90a9b2', '#a07c5a', '#ab8c6a', '#7d9888', '#b5ad9a', '#86a3b8', '#927a66'] // verdes, azules grisáceos, marrones
export const LAMA = ['#88a484', '#94adb7', '#a58668', '#7b9a83', '#aab3ab']
export const ZOC = ['#8f8d88', '#9a9a96', '#8f9ba5', '#a39a8b', '#7f8a92']
export const CAL = ['#faf8f2', '#f8f5ec', '#f6f1e6', '#faf9f5', '#f4f2ec']
export const PASTEL = ['#f3e2b8', '#f0d5c4', '#d3e0e6', '#f1e7c9', '#dfe4d2']
export const HIERRO = '#262b2d'
export const muroColor = (R, p = 0.14) => R.si(p, 'pastel') ? ['cal', R.de(PASTEL, 'pc')] : [R.si(0.09, 'vieja') ? 'cal_vieja' : 'cal', R.de(CAL, 'cal')]
export const ejes = (w, paso, min = 1) => { const n = Math.max(min, Math.round(w / paso)); return Array.from({ length: n }, (_, i) => (i + 0.5) * w / n) }
export const hueco = (cx, y, w, h, arco, mas) => ({ x: cx - w / 2, y, w, h, arco, pasos: 8, ...mas })

// Paño de muro en z con huecos. tramos: [[y0,y1,capa,color]...] de abajo arriba; así zócalo y cenefa van pintados, sin relieve.
export function pano (M, x0, x1, tramos, huecos = [], { prof = 0.18, z = 0, jamba, ys = [], xs = [], corte = true } = {}) { M.anota?.(huecos, z) // ys, xs: cortes donde empieza o acaba un relieve (si no, su sombra de contacto mancha el paño entero)
  const e = 1e-4; if (!M.lod) tramos = tramos.flatMap(([a, b, ...m]) => { const c = [a, ...[...(corte ? [0] : []), ...ys].filter(y => y > a + 0.02 && y < b - 0.02).sort((p, q) => p - q), b]; return c.slice(1).map((y, i) => [c[i], y, ...m]) }); else tramos = tramos.reduce((l, t) => { const u = l[l.length - 1]; if (u && u[2] === t[2] && u[3] === t[3]) u[1] = t[1]; else l.push([...t]); return l }, []); tramos = tramos.filter(t => t[1] > t[0] + e)
  M.en(0, 0, z, 0, () => {
    if (M.lod) { tramos.forEach(([a, b, k, c], i) => { const Y = [a, ...(b - a > 1.8 && a < 0 ? [0] : []), ...(i === tramos.length - 1 && b - a > 1.4 ? [b - 0.55] : []), b]; M.mat(k, c); for (let j = 1; j < Y.length; j++) M.cuad([x0, Y[j - 1], 0], [x1, Y[j - 1], 0], [x1, Y[j], 0], [x0, Y[j], 0]) }); return } // corte bajo la cornisa: si no, su sombra oscurece todo el muro
    const corta = (a, b, l) => { const s = [...new Set([a, b, ...l.filter(v => v > a + e && v < b - e)].map(v => +v.toFixed(4)))].sort((p, q) => p - q); const o = [s[0]]; for (let i = 1; i < s.length; i++) { const n = Math.ceil((s[i] - s[i - 1]) / 4.2); for (let j = 1; j <= n; j++) o.push(s[i - 1] + (s[i] - s[i - 1]) * j / n) } return o }
    const dentro = h => h.x < x1 && h.x + h.w > x0
    for (const [y0, y1, k, c] of tramos) {
      M.mat(k, c); const H = huecos.filter(h => dentro(h) && h.y < y1 - e && h.y + h.h > y0 + e); const X = corta(x0, x1, [...xs, ...H.flatMap(h => [h.x, h.x + h.w])]); const Y = corta(y0, y1, H.flatMap(h => [h.y, h.y + h.h]))
      for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) { const cx = (X[i] + X[i + 1]) / 2; const cy = (Y[j] + Y[j + 1]) / 2; if (H.some(h => cx > h.x && cx < h.x + h.w && cy > h.y && cy < h.y + h.h)) continue; const y = j || y0 === tramos[0][0] ? Y[j] : Y[j] - 0.005; M.cuad([X[i], y, 0], [X[i + 1], y, 0], [X[i + 1], Y[j + 1], 0], [X[i], Y[j + 1], 0]) }
    }
    for (const h of huecos.filter(dentro)) {
      const c = contornoHueco(h); const top = h.y + h.h; const t = tramos.find(t => top > t[0] + e && top <= t[1] + e) || tramos[tramos.length - 1]; M.mat(t[2], t[3])
      if (h.arco) {
        const cx = h.x + h.w / 2; const cur = c.slice(2); let k = 0; cur.forEach((p, i) => { if (p[1] > cur[k][1]) k = i })
        const medio = (l, X) => { const q = [...(h.arco === 'herradura' ? [[X, h.y]] : []), [X, top], ...l].filter((p, i, t) => Math.hypot(p[0] - t[(i + 1) % t.length][0], p[1] - t[(i + 1) % t.length][1]) > e); const r = orejas(q); for (let i = 0; i < r.length; i += 3) M.tri(...[0, 1, 2].map(j => [...q[r[i + j]], 0]), { n: [0, 0, 1] }) }
        medio([...cur.slice(0, k + 1).reverse(), ...(h.arco === 'herradura' ? [c[1]] : [])], h.x + h.w); medio([...cur.slice(k), ...(h.arco === 'herradura' ? [c[0]] : [])], h.x)
      }
      if (jamba) M.mat(...jamba)
      for (let i = 0; i < c.length; i++) { const a = c[i]; const b = c[(i + 1) % c.length]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > e) M.cuad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], -(h.prof || prof)], [a[0], a[1], -(h.prof || prof)]) }
    }
  })
}
export const rect = (M, x0, y0, x1, y1, z) => M.cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
export const listel = (M, a, b, r = 0.01) => M.tubo([a, b], r, 3) // barra de hierro (6 triángulos; de lejos nada)
export const barrote = (M, x, y0, y1, z, r = 0.01) => { M.cuad([x - r, y0, z - r * 0.6], [x, y0, z + r], [x, y1, z + r], [x - r, y1, z - r * 0.6]); M.cuad([x, y0, z + r], [x + r, y0, z - r * 0.6], [x + r, y1, z - r * 0.6], [x, y1, z + r]) } // barra vertical sin la cara de dentro

// Moldura horizontal con testas. pts: [[saliente,y]...] de abajo arriba
export function banda (M, x0, x1, pts, { lejos = true, z = 0 } = {}) {
  if (M.lod) { if (!lejos) return; const s = Math.max(...pts.map(p => p[0])); const y = pts.map(p => p[1]); M.caja(x0, Math.min(...y), z, x1, Math.max(...y), z + s, 'tid'); return }
  M.moldura(pts, [[x0, z], [x1, z]])
  for (let i = 1; i < pts.length - 1; i++) { const [a, b, c] = [pts[0], pts[i], pts[i + 1]]; M.tri([x1, a[1], z + a[0]], [x1, b[1], z + b[0]], [x1, c[1], z + c[0]], { n: [1, 0, 0] }); M.tri([x0, a[1], z + a[0]], [x0, c[1], z + c[0]], [x0, b[1], z + b[0]], { n: [-1, 0, 0] }) }
}
export const gola = (y, s = 0.16, a = 0.22) => [[0, y], [s * 0.4, y + a * 0.18], [s * 0.45, y + a * 0.42], [s, y + a * 0.68], [s, y + a], [0, y + a + 0.02]]
export const filete = (y, s = 0.05, a = 0.08) => [[0, y], [s, y + a * 0.35], [s, y + a], [0, y + a]]
export function barre (M, pts, camino) { // como moldura, pero con el giro suavizado (esquinas curvas racionalistas)
  const n = camino.length; const d = i => { const a = camino[Math.max(0, Math.min(n - 2, i))]; const b = camino[Math.max(0, Math.min(n - 2, i)) + 1]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  const m = camino.map((p, i) => { const a = d(i - 1); const b = d(i); const l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; const u = [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; const k = 1 / Math.max(0.5, u[0] * b[0] + u[1] * b[1]); return { u, k } })
  let L = 0
  for (let i = 0; i < n - 1; i++) { const [a, b] = [camino[i], camino[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let j = 0; j < pts.length - 1; j++) { const [s0, y0] = pts[j]; const [s1, y1] = pts[j + 1]; const g = Math.hypot(s1 - s0, y1 - y0) || 1; const A = (p, q, s, y) => [p[0] + q.u[0] * q.k * s, y, p[1] + q.u[1] * q.k * s]; const N = q => { const v = [q.u[0] * (y1 - y0) / g, -(s1 - s0) / g, q.u[1] * (y1 - y0) / g]; return v }; const llano = Math.abs(y1 - y0) < Math.abs(s1 - s0); M.cuad(A(a, m[i], s0, y0), A(b, m[i + 1], s0, y0), A(b, m[i + 1], s1, y1), A(a, m[i], s1, y1), { ns: [N(m[i]), N(m[i + 1]), N(m[i + 1]), N(m[i])], uv: llano ? undefined : [[L, y0], [L + l, y0], [L + l, y1], [L, y1]] }) } L += l }
}
export function alfeizar (M, h, { sale = 0.08, alto = 0.06, color = '#efeadf', capa = 'cal' } = {}) { if (!M.lod) M.mat(capa, color).caja(h.x - 0.005, h.y - alto, 0, h.x + h.w + 0.005, h.y + 0.004, sale, 't') } // sin vuelo a los lados: su sombra de contacto mancharía la franja entera
export function recerco (M, h, { color = '#fbfaf6', g = 0.12, z = 0.02, pie = false } = {}) { if (M.lod) return; const { x, y, w, h: a } = h; M.mat('cal', color); rect(M, x - g, y - (pie ? g : 0), x, y + a + g, z); rect(M, x + w, y - (pie ? g : 0), x + w + g, y + a + g, z); rect(M, x, y + a, x + w, y + a + g, z); if (pie) rect(M, x, y - g, x + w, y, z) }
export function guardapolvo (M, h, { sale = 0.1, sube = 0.16, color = '#f6f2e8' } = {}) { if (!M.lod) { M.mat('cal', color); banda(M, h.x - 0.16, h.x + h.w + 0.16, gola(h.y + h.h + sube, sale, 0.13)) } }

// --- Carpinterías. Todas dentro del hueco h; el vidrio al fondo.
const Z = -0.17
export function lejano (M, h, capa, color) { capa === 'madera' ? pinta(M, color) : M.mat(capa, color); rect(M, h.x, h.y, h.x + h.w, h.y + h.h, 0.03) }
export function vidriera (M, h, { color = '#e9e4d6', hojas = 2, trav = [0.68], zoc = 0, z = Z } = {}) {
  if (M.lod) return lejano(M, h, 'vidrio'); const { x, y, w, h: a } = h; const f = 0.06; const zz = z + 0.035
  M.mat('vidrio'); rect(M, x, y + zoc, x + w, y + a, z); pinta(M, color)
  rect(M, x, y, x + f, y + a, zz); rect(M, x + w - f, y, x + w, y + a, zz); rect(M, x + f, y + zoc, x + w - f, y + zoc + f, zz); if (!h.arco) rect(M, x + f, y + a - f, x + w - f, y + a, zz)
  for (let i = 1; i < hojas; i++) M.caja(x + w * i / hojas - 0.045, y, z, x + w * i / hojas + 0.045, y + a, z + 0.055, 'tab')
  for (const t of trav) rect(M, x + f, y + zoc + (a - zoc) * t - 0.017, x + w - f, y + zoc + (a - zoc) * t + 0.017, zz - 0.012)
  if (zoc) { pinta(M, mezcla(color, '#000000', 0.22)); rect(M, x + f, y, x + w - f, y + zoc, zz - 0.012); pinta(M, color); for (let i = 0; i < hojas; i++) rect(M, x + w * i / hojas + 0.13, y + 0.12, x + w * (i + 1) / hojas - 0.13, y + zoc - 0.1, zz + 0.012) }
}
const hojaLamas = (M, w, a, color) => { pinta(M, color).caja(0, 0, -0.02, w, a, 0.018, 'b'); M.mat('persiana', mezcla(color, '#000000', 0.06)); for (const [p, q] of [[0.07, a * 0.5 - 0.035], [a * 0.5 + 0.035, a - 0.07]]) { rect(M, 0.07, p, w - 0.07, q, 0.036); M.cuad([w - 0.07, p, -0.038], [0.07, p, -0.038], [0.07, q, -0.038], [w - 0.07, q, -0.038]) } }
export function lamas (M, h, { color = LAMA[0], hojas = 2, z = -0.08, abre = 0 } = {}) { // contraventanas de lamas. abre: 0 cerradas · 1 abiertas sobre el muro · 2 entornadas hacia la calle
  if (M.lod) return lejano(M, h, abre ? 'vidrio' : 'persiana', abre ? undefined : color); const { x, y, w, h: a } = h
  if (!abre) { pinta(M, mezcla(color, '#000000', 0.12)); rect(M, x, y, x + w, y + a, z); for (let i = 0; i < hojas; i++) { const p = x + w * i / hojas; const q = x + w * (i + 1) / hojas; pinta(M, color); rect(M, p + 0.012, y + 0.01, q - 0.012, y + a - 0.01, z + 0.02); M.mat('persiana', color); for (const [s, t] of [[0.08, a * 0.5 - 0.035], [a * 0.5 + 0.035, a - 0.08]]) rect(M, p + 0.075, y + s, q - 0.075, y + t, z + 0.04) } return }
  const l = w / 2 - 0.01; if (abre === 1) { M.en(x - l - 0.01, y, 0.045, 0, () => hojaLamas(M, l, a, color)); M.en(x + w + 0.01, y, 0.045, 0, () => hojaLamas(M, l, a, color)); return }
  M.en(x, y, 0.01, -1.15, () => hojaLamas(M, l, a, color)); M.en(x + w - Math.cos(1.0) * l, y, 0.01 + Math.sin(1.0) * l, 1.0, () => hojaLamas(M, l, a, color))
}
export function persiana (M, h, { color = LAMA[0], baja = 0.5, z = Z + 0.07 } = {}) { // enrollable de madera
  if (M.lod) { M.mat('persiana', color); rect(M, h.x, h.y + h.h * (1 - baja), h.x + h.w, h.y + h.h, 0.05); return } const y = h.y + h.h * (1 - baja)
  M.mat('persiana', color); rect(M, h.x + 0.01, y, h.x + h.w - 0.01, h.y + h.h, z); pinta(M, color).caja(h.x + 0.01, y - 0.05, z - 0.02, h.x + h.w - 0.01, y, z + 0.015, 'tid')
}
export function cordel (M, h, { color = '#7f9c6c', baja = 0.6, vuelo = 0, apoya = 0 } = {}) { // persiana de cordel por fuera, recogida en rollo; con vuelo, echada por encima de la barandilla
  if (M.lod) { M.mat('persiana', color); rect(M, h.x, h.y + h.h * (1 - baja), h.x + h.w, h.y + h.h, 0.05); return }
  const a = [h.x - 0.03, h.x + h.w + 0.03]; const y1 = h.y + h.h + 0.02; const y0 = vuelo ? h.y + apoya : h.y + h.h * (1 - baja); const z1 = 0.04; const z0 = vuelo || 0.06; M.mat('persiana', color)
  const p = [[a[0], y0, z0], [a[1], y0, z0], [a[1], y1, z1], [a[0], y1, z1]]; M.cuad(...p); M.cuad(p[1], p[0], p[3], p[2])
  if (vuelo) { const q = [[a[0], y0 - 0.42, z0 + 0.02], [a[1], y0 - 0.42, z0 + 0.02], p[1], p[0]]; M.cuad(...q); M.cuad(q[1], q[0], q[3], q[2]) }
  const yr = vuelo ? y0 - 0.42 : y0; M.tubo([[a[0], yr, z0 + 0.03], [a[1], yr, z0 + 0.03]], 0.05, 5)
}
export function puerta (M, h, { color = CARP[2], hojas = 2, montante = 0, paneles = 3, tablas = false, z = Z, pomo = true } = {}) {
  if (M.lod) return lejano(M, h, 'madera', color); const { x, y, w, h: a } = h; const H = a - montante; const osc = mezcla(color, '#000000', 0.3)
  if (montante) { M.mat('vidrio'); rect(M, x, y + H, x + w, y + a, z - 0.02); pinta(M, color).caja(x, y + H - 0.04, z - 0.02, x + w, y + H + 0.04, z + 0.05, 'tid'); if (h.arco) { for (const t of [-0.75, 0, 0.75]) M.gira('z', t, () => rect(M, -0.016, 0, 0.016, w * 0.62, z), [x + w / 2, y + H, 0]) } else rect(M, x + w / 2 - 0.02, y + H, x + w / 2 + 0.02, y + a, z) }
  pinta(M, osc); rect(M, x, y, x + w, y + H, z); pinta(M, color)
  for (let i = 0; i < hojas; i++) {
    const p = x + w * i / hojas + 0.02; const q = x + w * (i + 1) / hojas - 0.02
    if (tablas) { const n = Math.max(2, Math.round((q - p) / 0.17)); for (let j = 0; j < n; j++) rect(M, p + (q - p) * j / n + 0.006, y + 0.02, p + (q - p) * (j + 1) / n - 0.006, y + H - 0.02, z + 0.02) } else {
      for (let j = 0; j < paneles; j++) rect(M, p + 0.07, y + 0.1 + (H - 0.12) * j / paneles, q - 0.07, y + 0.1 + (H - 0.12) * (j + 1) / paneles - 0.08, z + 0.022)
    }
  }
  if (hojas > 1 && !tablas) M.caja(x + w / 2 - 0.035, y, z, x + w / 2 + 0.035, y + H, z + 0.04, 'tab')
  if (pomo) M.mat('metal', '#a08850').caja(x + w / 2 + (hojas > 1 ? 0.07 : w * 0.34), y + 1.0, z, x + w / 2 + (hojas > 1 ? 0.11 : w * 0.34 + 0.04), y + 1.12, z + 0.07, 't')
}
export function umbral (M, h, { sale = 0.24, color = '#bdb5a6' } = {}) { M.mat('revoco', color); if (M.lod) return; M.caja(h.x - 0.08, Math.min(-0.16, h.y - 0.16), 0, h.x + h.w + 0.08, h.y + 0.004, sale, 'tb') } // casas.mjs lo baja hasta la acera y, si queda alto, añade peldaños

// --- Hierros
export function anillo (M, x, y, z, r, g = 0.016, n = 6) { for (let i = 0; i < n; i++) { const [a, b] = [i / n, (i + 1) / n].map(t => (t + 0.5 / n) * Math.PI * 2); const p = (t, q) => [x + Math.cos(t) * q, y + Math.sin(t) * q, z]; M.cuad(p(a, r - g), p(a, r), p(b, r), p(b, r - g)) } }
export function reja (M, h, { cada = 0.14, z = 0.035, color = HIERRO, dibujo = 'lisa', sale = 0 } = {}) { // dibujo: lisa | anillos | rombos. sale: reja volada
  if (M.lod) return; const x0 = h.x - 0.03; const x1 = h.x + h.w + 0.03; const y0 = h.y - 0.02; const y1 = h.y + h.h + 0.04; const Zr = z + sale; M.mat('metal', color); const n = Math.max(3, Math.round((x1 - x0) / cada))
  for (let i = 0; i <= n; i++) { barrote(M, x0 + (x1 - x0) * i / n, y0, y1, Zr) }
  const T = dibujo === 'lisa' ? [0.05, 0.5, 0.95] : [0.02, 0.35, 0.65, 0.98]; for (const t of T) listel(M, [x0 - 0.02, y0 + (y1 - y0) * t, Zr + 0.008], [x1 + 0.02, y0 + (y1 - y0) * t, Zr + 0.008], 0.013)
  if (sale) for (const t of [0.05, 0.95]) for (const x of [x0, x1]) listel(M, [x, y0 + (y1 - y0) * t, 0], [x, y0 + (y1 - y0) * t, Zr], 0.012)
  if (dibujo === 'anillos') { const m = Math.max(2, Math.round(n / 2)); const s = (x1 - x0) / m; const r = Math.min(s, (y1 - y0) / 3) * 0.44; for (let i = 0; i < m; i++) for (const t of [0.185, 0.5, 0.815]) anillo(M, x0 + s * (i + 0.5), y0 + (y1 - y0) * t, Zr + 0.014, r) }
  if (dibujo === 'rombos') { const m = Math.max(2, Math.round(n / 2)); const s = (x1 - x0) / m; const a = (y1 - y0) / 3; for (let i = 0; i < m; i++) for (const t of [0.5]) { const cx = x0 + s * (i + 0.5); const cy = y0 + (y1 - y0) * t; listel(M, [cx - s / 2, cy - a / 2, Zr + 0.012], [cx + s / 2, cy + a / 2, Zr + 0.012]); listel(M, [cx - s / 2, cy + a / 2, Zr + 0.012], [cx + s / 2, cy - a / 2, Zr + 0.012]) } }
}
export function losa (M, x, y, w, v, { perfil = 'moldura', color = '#f4f0e6' } = {}) { // losa de balcón; perfil: moldura | repisa (cuarto de caña hasta el muro) | plana. y = cara de arriba
  M.mat('cal', color); if (M.lod) { M.caja(x, y - 0.14, 0, x + w, y, v, 'tbid'); return }
  const p = perfil === 'repisa' ? [[-v, y - 0.52], [-v * 0.55, y - 0.4], [-v * 0.2, y - 0.2], [-0.05, y - 0.15], [0, y - 0.12], [0, y]] : perfil === 'plana' ? [[-v, y - 0.13], [0, y - 0.13], [0, y]] : [[-v, y - 0.17], [-0.09, y - 0.17], [-0.06, y - 0.09], [0, y - 0.07], [0, y]]
  const C = [[x, 0], [x, v], [x + w, v], [x + w, 0]]; M.moldura(p, C); M.cuad([x, y, v], [x + w, y, v], [x + w, y, 0], [x, y, 0])
}
export function hierro (M, x, y, w, v, { alto = 0.95, cada = 0.13, color = HIERRO, dibujo = 'lisa', lados = 'id', bola = false } = {}) { // antepecho de hierro. dibujo: lisa | anillos | greca
  if (M.lod) return; M.mat('metal', color); const z = v - 0.05; const a = x + 0.05; const b = x + w - 0.05; const c = [...(lados.includes('i') ? [[a, 0]] : []), [a, z], [b, z], ...(lados.includes('d') ? [[b, 0]] : [])]
  for (const [h, r] of [[alto, 0.021], [0.09, 0.014], ...(dibujo === 'anillos' ? [[alto - 0.17, 0.012]] : [])]) for (let i = 0; i < c.length - 1; i++) listel(M, [c[i][0], y + h, c[i][1]], [c[i + 1][0], y + h, c[i + 1][1]], r)
  const tope = dibujo === 'anillos' ? alto - 0.17 : alto; const n = Math.max(2, Math.round((b - a) / cada)); for (let i = 0; i <= n; i++) { const X = a + (b - a) * i / n; const g = i === 0 || i === n; g ? listel(M, [X, y, z], [X, y + alto + (bola ? 0.09 : 0), z], 0.017) : barrote(M, X, y, y + tope, z) }
  const m = Math.max(1, Math.round(z / cada)); for (const [k, X] of [['i', a], ['d', b]]) if (lados.includes(k)) for (let i = 0; i < m; i++) listel(M, [X, y, z * (i + 0.15) / m], [X, y + tope, z * (i + 0.15) / m], 0.0095)
  if (dibujo === 'anillos') { const k = Math.max(2, Math.min(9, Math.round((b - a) / 0.2))); for (let i = 0; i < k; i++) anillo(M, a + (b - a) * (i + 0.5) / k, y + alto - 0.085, z + 0.012, 0.075) }
}

// --- Azotea
export const peto = (M, x0, x1, y0, y1, g = 0.2, sin = 'b', z = 0) => M.caja(x0, y0, -g, x1, y1, z, sin)
export function silueta (M, pts, g = 0.18, z = 0) { M.perfil(M.lod ? pts.filter((p, i) => !p[2]) : pts, z - g, z) } // peto recortado; p[2]=1: punto que sobra de lejos
export function bola (M, x, y, z = -0.1, r = 0.15) { if (!M.lod) M.en(x, y, z, 0, () => M.torno([[0.05, 0], [r, r * 0.95], [0.012, r * 2.1]], 6)) }
export function floron (M, x, y, z = -0.09, e = 1) { if (M.lod) return; M.en(x, y, z, 0, () => M.torno([[0.05, 0], [0.12, 0.13], [0.09, 0.22], [0.005, 0.36]], 5), e) }
export function balaustres (M, x0, x1, y0, y1, { cada = 0.3, g = 0.1, grueso = 0.14, forma = 'recta', z = -0.05 } = {}) { // calado del pretil entre dos machones
  const l = x1 - x0; if (M.lod) { M.caja(x0, y0, z - grueso, x1, y1, z, 'bid'); return }
  const n = Math.max(1, Math.round(l / cada)); const s = l / n; const f = z; const t = z - grueso
  if (forma === 'zigzag') { for (let i = 0; i < n; i++) { const a = x0 + s * i; const k = g * 0.55; for (const [p, q] of [[a + k, a + s / 2], [a + s - k, a + s / 2]]) { const P = [[p - k, y0], [p + k, y0], [q + k * 0.6, y1], [q - k * 0.6, y1]]; M.cuad(...P.map(v => [v[0], v[1], f])); M.cuad(...[1, 0, 3, 2].map(j => [P[j][0], P[j][1], t])); M.cuad([P[1][0], y0, f], [P[1][0], y0, t], [P[2][0], y1, t], [P[2][0], y1, f]); M.cuad([P[0][0], y0, t], [P[0][0], y0, f], [P[3][0], y1, f], [P[3][0], y1, t]) } } return }
  for (let i = 0; i < n; i++) { const c = x0 + s * (i + 0.5); if (forma === 'jarron') { const m = (y0 + y1) / 2 - 0.05; M.en(c, 0, (f + t) / 2, Math.PI / 4, () => M.torno([[g * 0.4, y0], [g * 0.75, m], [g * 0.32, y1 - 0.06], [g * 0.6, y1]], 4)) } else M.caja(c - g / 2, y0, t, c + g / 2, y1, f, 'ab') }
}

// --- Vida
export function macetas (M, x, y, z, R, k, { ancho = 1 } = {}) { // geranios en fila, apoyados en (x,y,z)
  if (M.lod) return; const n = 1 + Math.floor(R('mn', k) * ancho * 1.99)
  for (let i = 0; i < n; i++) {
    const s = R.entre(0.85, 1.2, 'me', k, i); M.en(x + (i - (n - 1) / 2) * 0.3 + R.entre(-0.03, 0.03, 'mx', k, i), y, z, R.entre(0, 1.5, 'mg', k, i), () => {
      M.mat('liso', R.de(['#b5694a', '#a85f43', '#c2b8a2', '#5f7f98'], 'mc', k, i)).cilindro(0, 0, 0, 0.055, 0.14, 0.08, 5); M.mat('liso', R.de(['#56753c', '#4b6b3a', '#64803f'], 'mv', k, i))
      const o = (cx, cy, cz, r, a) => { const v = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([p, q]) => [cx + p * r, cy, cz + q * r]); const N = p => { const d = [p[0] - cx, p[1] - cy + 0.03, p[2] - cz]; const l = Math.hypot(...d) || 1; return d.map(t => t / l) }; const T = [cx + 0.02, cy + a, cz]; const S = [cx, cy - a * 0.75, cz]; for (let j = 0; j < 4; j++) { const [p, q] = [v[j], v[(j + 1) % 4]]; M.tri(q, p, T, { ns: [N(q), N(p), N(T)] }); M.tri(p, q, S, { ns: [N(p), N(q), N(S)] }) } }
      o(-0.03, 0.22, 0, 0.12, 0.12); o(0.06, 0.25, 0.03, 0.1, 0.13); M.mat('liso', R.de(['#c23a34', '#d0453a', '#d46a7e', '#e8e0d8'], 'mf', k, i)); for (let j = 0; j < 4; j++) { const a = j * 1.9 + 0.4; const q = [Math.cos(a) * 0.1, 0.3 + (j % 2) * 0.06, Math.sin(a) * 0.1]; const e = 0.035; M.tri([q[0] + e, q[1], q[2]], [q[0] - e, q[1], q[2] + e], [q[0], q[1] + e * 1.6, q[2]], { n: [0, 0.7, 0.7] }); M.tri([q[0] - e, q[1], q[2] + e], [q[0] + e, q[1], q[2]], [q[0], q[1] + e * 1.6, q[2]], { n: [0, 0.7, -0.7] }) }
    }, s)
  }
}
export function bajante (M, x, y0, y1, color = '#b9b6ac') { if (!M.lod) M.mat('chapa', color).tubo([[x, y0 - 0.2, 0.06], [x, y1, 0.06]], 0.042, 5) }
export function cable (M, x0, x1, y, R, k) { if (M.lod) return; M.mat('goma', '#3a3937'); const n = Math.max(2, Math.round((x1 - x0) / 2.6)); M.tubo(Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, y + R.entre(-0.05, 0.03, 'cb', k, i), 0.03]), 0.012, 3) }
export function farol (M, x, y, { brazo = 0.45, fuerza = 0.7 } = {}) { // farol de brazo en la pared; devuelve su luz
  if (!M.lod) { M.mat('metal', HIERRO).tubo([[x, y, 0], [x, y + 0.16, brazo * 0.5], [x, y + 0.1, brazo]], 0.014, 3); M.cilindro(x, y - 0.02, brazo, 0.13, y + 0.1, 0.03, 6, { tapa: false }); M.mat('liso', '#f2ead0').esfera(x, y - 0.05, brazo, 0.055, 4) } return [x, y - 0.16, brazo + 0.1, fuerza]
}
export function numero (M, x, y, R, k = '') { if (!M.lod) M.rotulo(String(1 + Math.floor(R('num', k) * 48)), x, y, 0.19, 0.14, 0.02, { letra: 'romana', fondo: '#f4f2ea', tinta: '#2f5583', marco: '#2f5583', cuerpo: 0.62 }) }

// Tres casas seguidas con cuerpo detrás, para la foto. Devuelve las luces en coordenadas de la muestra.
export function muestra (M, { P, azar }, casas, fachada, { fondo = 9, medianera = '#efe9dc' } = {}) { // casas: [{w,plantas,textos}]
  const W = casas.reduce((s, c) => s + c.w, 0); let x = -W / 2; const L = []
  for (const c of casas) { M.en(x, 0, 0, 0, () => { const r = fachada(M, { P, azar, ...c }); if (!(r.alto > 0)) throw Error('falta alto'); const y = r.alto; M.mat('cal', medianera).caja(0, -1, -fondo, c.w, y, 0, 'fab'); M.mat('azotea').poligono([[0, -fondo], [c.w, -fondo], [c.w, 0], [0, 0]], y); M.mat('cal', medianera); M.caja(0, y, -fondo, c.w, y + 0.5, -fondo + 0.2, 'b'); M.caja(0, y, -fondo + 0.2, 0.2, y + 0.5, -0.2, 'bft'); M.caja(c.w - 0.2, y, -fondo + 0.2, c.w, y + 0.5, -0.2, 'bft'); for (const l of r.luces) L.push([l[0] + x, l[1], l[2], l[3]]) }); x += c.w }
  return L
}
