// Buganvilla pegada a una pared en z=0: tronco retorcido que sube, masa fucsia con vuelo (hasta 0,6 m) y varas que descuelgan.
// op.flor cambia el color ('#c2452f' teja, '#7d3f9c' morada). Ancho ~2,6 m, alto ~3,1 m.
import { tarjeta, uni, mez, hex } from './pino.mjs'
export const id = 'buganvilla'
export const huella = [[-0.3, 0], [0.3, 0], [0.3, 0.35], [-0.3, 0.35]]
export const instancia = true
export const vistas = [{ desde: [1.3, 1.65, 3.2], a: [0, 1.7, 0], fov: 62, hora: 13 }, { desde: [9, 1.7, 18], a: [0, 1.7, 0], fov: 18, hora: 15 }, { desde: [40, 22, 120], a: [0, 1.5, 0], fov: 5, hora: 13 }]
export function construye (M, { azar, hojas: H, op = {} }) {
  const e = azar.entre; const f0 = azar() * 6; const flor = typeof op.flor === 'string' ? hex(op.flor) : hex('#b51e66'); const viva = mez(flor, [1, 0.62, 0.86], 0.08); const honda = flor.map(v => v * 0.4); const verde = hex('#6f8147'); const verdeH = hex('#26321d')
  // masa: mancha irregular en el muro; grosor(x,y) en metros o <0 fuera
  const G = [[-0.15, 2.5, 1.12, 0.5], [0.72, 2.15, 0.6, 0.75], [-0.85, 2.05, 0.5, 0.62], [0.02, 1.72, 0.55, 0.6], [0.98, 1.42, 0.3, 0.55], [-0.12, 1.05, 0.26, 0.5], [-1.02, 1.5, 0.22, 0.42]] // dintel arriba, faldas que caen a los lados y pie estrecho
  const grosor = (x, y) => { let r = -9; for (const [a, b, w, h] of G) { const d = 1 - ((x - a) / w) ** 2 - ((y - b) / h) ** 2; r = Math.max(r, d) } r += 0.12 * Math.sin(x * 6.1 + f0) + 0.1 * Math.sin(y * 7.7 + f0 * 2) + 0.05 * Math.sin((x + y) * 13); return r <= 0 ? -1 : 0.1 + 0.4 * Math.sqrt(Math.min(1, r)) * (0.8 + 0.3 * Math.sin(x * 5 + y * 3 + f0)) * (0.65 + 0.35 * Math.min(1, y / 2.4)) }
  const nor = p => { const h = 0.12; const g = (x, y) => Math.max(0, grosor(x, y)); return uni([-(g(p[0] + h, p[1]) - g(p[0] - h, p[1])) / h * 0.55 + p[0] * 0.22, 0.32 - (g(p[0], p[1] + h) - g(p[0], p[1] - h)) / h * 0.4 + (p[1] - 1.9) * 0.18, 0.85]) }
  if (!M.lod) {
    M.mat('corteza', '#8f7a64'); const T = [[0.1, -0.2, 0.14], [0.03, 0.35, 0.12], [0.12, 0.75, 0.1], [0, 1.2, 0.09], [-0.1, 1.8, 0.09]]; M.tubo(T, i => [0.055, 0.042, 0.036, 0.028, 0.02][i], 6); M.tubo([[0.17, -0.2, 0.12], [0.16, 0.3, 0.15], [0.02, 0.62, 0.13], [0.2, 1.05, 0.08], [0.55, 1.6, 0.08]], i => [0.034, 0.03, 0.026, 0.02, 0.014][i], 5); M.tubo([[-0.02, 1.1, 0.09], [-0.4, 1.5, 0.07], [-0.8, 1.8, 0.08]], i => [0.024, 0.017, 0.01][i], 4)
  }
  else M.mat('corteza', '#8f7a64').cilindro(0.06, -0.2, 0.12, 0.07, 1.2, 0.04, 8, { tapa: false })
  H.mat('liso'); const N = M.lod ? 32 : 262; let n = 0; for (let i = 0; n < N && i < N * 6; i++) {
    const x = ((i * 0.7549 + 0.13) % 1) * 2.9 - 1.45; const y = 0.55 + ((i * 0.5698 + 0.41) % 1) * 2.75; const g = grosor(x, y); if (g < 0) continue; n++
    const hondo = !M.lod && n % 4 === 0; const hoja = M.lod ? n % 5 === 0 : hondo ? n % 8 === 0 : n % 4 === 1; const z = M.lod ? g * 0.7 : g * (hondo ? e(0.3, 0.6) : hoja ? e(0.72, 0.98) : e(0.75, 1.1)); const c = [x, y, Math.max(0.05, z)]; const m = nor(c); const w = M.lod ? (hoja ? 0.55 : 0.92) : e(0.33, 0.52) * (hoja ? 0.66 : 1); const k = e(-0.18, 0.18)
    const col = p => { const t = Math.max(0, Math.min(1, 0.18 + p[2] / (Math.max(0.2, g) + 0.06) * 0.62 + (p[1] - c[1]) * 0.7 + (p[1] - 1.9) * 0.06 + k)); return hoja ? mez(verdeH, verde, t) : mez(honda, viva, t) }
    tarjeta(H, hoja ? 'laurel' : 'buganvilla', c, [e(-0.9, 0.9), 1, 0], uni(M.lod ? [m[0] * 0.3, 0.1, 1] : [m[0] + e(-0.75, 0.75), m[1] + e(-0.6, 0.7), m[2]]), w, w, nor, col, azar.si(0.5))
  }
  if (M.lod) return
  for (let v = 0; v < 13; v++) { // varas que se escapan: arriba suben y se doblan, a los lados cuelgan
    const x0 = -1.15 + v / 12 * 2.3 + e(-0.1, 0.1); const alta = v % 2; const y0 = alta ? 2.75 - x0 * x0 * 0.35 : 1.5 + e(-0.35, 0.2); const L = e(0.35, 0.75); const s = Math.sign(x0 || 1) * e(0.05, 0.35); const z0 = 0.3; const P = k => alta ? [x0 + s * k, y0 + L * k - L * 0.5 * k * k, z0 + 0.35 * k * k] : [x0 + s * k * 0.5, y0 - L * k * k, z0 + 0.32 * Math.sin(k * 2.2)]
    M.mat('corteza', '#7f7a52'); M.tubo([P(0), P(0.5), P(1)], 0.006, 3); const m = Math.round(L * 9); for (let j = 1; j <= m; j++) { const c = P(j / m); const w = 0.27 - j / m * 0.11; const hoja = (j + v) % 3 === 0; const k = e(-0.25, 0.2); tarjeta(H, hoja ? 'laurel' : 'buganvilla', [c[0] + e(-0.04, 0.04), c[1], c[2] + e(-0.04, 0.04)], [s + e(-0.5, 0.5), alta ? 1 : -1, 0.1], uni([e(-0.9, 0.9), 0.3, 1]), w, w * 1.15, nor, () => hoja ? mez(verdeH, verde, 0.8 + k) : mez(honda, viva, Math.min(1, 0.75 + k)), azar.si(0.5)) }
  }
}
