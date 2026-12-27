// Pino carrasco de repoblación (fotos 135 y 147): copa cerrada y oscura, verde oliva, ramas casi desde el suelo, punta roma e inclinada.
// Se planta por centenares: barato. Con otra semilla en azar() sale otro ejemplar. op.v desplaza la semilla.
import { HUECO } from '../hojas.mjs'
export const id = 'pino'
export const huella = [[-0.25, -0.25], [0.25, -0.25], [0.25, 0.25], [-0.25, 0.25]]
export const instancia = true
export const vistas = [{ desde: [2.2, 1.65, 4.6], a: [0, 2.6, 0], fov: 70, hora: 10.5, foto: 135 }, { desde: [9, 1.7, 18], a: [0, 3.6, 0], fov: 32, hora: 17 }, { desde: [60, 22, 110], a: [0, 3.5, 0], fov: 9, hora: 10.5, foto: 147 }]

// --- utilidades de copa, que también usan sus vecinos ---
export const uni = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const mez = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const pun = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
const mota = (c, k) => { const s = Math.sin(c[0] * 127.1 + c[1] * 311.7 + c[2] * 74.7 + k * 19.19) * 43758.5; return s - Math.floor(s) - 0.5 } // ladea un poco la luz de cada tarjeta: sin esto brilla una sola mancha grande
// Tarjeta: `cen` centro, `sube` hacia dónde crece la rama, `cara` hacia dónde mira. nor(p) y col(p): normal y color de cada esquina. Siempre queda del derecho vista desde `cara`.
export function tarjeta (H, lamina, cen, sube, cara, w, h, nor, col, espejo) {
  const [u0, v0, u1, v1] = HUECO[lamina]; const s = uni(sube); let x = uni(cruz(s, cara)); if (!isFinite(x[0]) || Math.abs(pun(x, x) - 1) > 0.1) x = uni(cruz(s, [0.3, 0.2, 0.9]))
  const q = (i, j) => cen.map((v, k) => v + x[k] * w / 2 * i + s[k] * h / 2 * j); const p = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)]; const [a, b] = espejo ? [u1, u0] : [u0, u1]
  const j = [mota(cen, 1), mota(cen, 2), mota(cen, 3)].map(v => v * 0.5); H.cuad(...p, { uv: [[a, v0], [b, v0], [b, v1], [a, v1]], n: uni(cruz(x, s)), ns: p.map(e => uni(nor(e).map((v, k) => v + j[k]))), cs: p.map(col) })
}
export const alAzar = azar => { const z = azar() * 2 - 1; const a = azar() * 6.2832; const r = Math.sqrt(1 - z * z); return [Math.cos(a) * r, z, Math.sin(a) * r] }

export function construye (M, { azar, hojas: H }) {
  const e = azar.entre; const alto = 7.4; const cx = e(-0.35, 0.35); const cz = e(-0.35, 0.35); const eje = y => { const t = Math.max(0, y / alto); return [cx * t * t * 1.6 + Math.sin(y * 0.9) * 0.07, y, cz * t * t * 1.6 + Math.cos(y * 0.8) * 0.06 - 0.06] }
  const radio = y => { const t = (y - 0.9) / (alto - 0.9); return t < 0 ? 1.1 : 2.45 * Math.min(1, 0.66 + t * 1.3) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 1.7))) + 0.1 } // ancho abajo, cono romo
  const claro = hex('#5a623f'); const medio = hex('#3c4730'); const hondo = hex('#1b231a'); H.mat('liso'); M.mat('corteza', '#8a7565')
  const ncopa = p => { const c = eje(p[1]); return uni([p[0] - c[0], (p[1] - 2.9) * 0.42 + 0.35, p[2] - c[2]]) }
  const tinte = (p, k) => { const c = eje(p[1]); const r = Math.min(1.1, Math.hypot(p[0] - c[0], p[2] - c[2]) / (radio(p[1]) + 0.25)); const t = Math.max(0, Math.min(1, r * 0.75 + (p[1] / alto) * 0.42 - 0.1 + k)); return t < 0.55 ? mez(hondo, medio, t / 0.55) : mez(medio, claro, (t - 0.55) / 0.45) }
  if (M.lod) {
    M.cilindro(0, -0.3, 0, 0.14, 2.4, 0.08, 6, { tapa: false })
    let i = 0; for (const [y, n, q, w] of [[1.75, 5, 0.72, 3], [3.7, 5, 0.66, 3.3], [5.45, 4, 0.5, 2.8]]) for (let k = 0; k < n; k++, i++) { const a = k / n * 6.2832 + y * 1.3 + e(-0.15, 0.15); const yy = y + e(-0.3, 0.3); const c = eje(yy); const r = radio(yy) * q * e(0.85, 1.12); const d = [Math.sin(a), 0.3, Math.cos(a)]; tarjeta(H, 'pino', [c[0] + d[0] * r, yy, c[2] + d[2] * r], [d[0] * -0.2 + d[2] * e(-0.9, 0.9), 1, d[2] * -0.2 - d[0] * e(-0.9, 0.9)], d, w, w * 0.95, ncopa, p => tinte(p, e(-0.2, -0.02)), i & 1) }
    const c = eje(6.2); tarjeta(H, 'pino', c, [1, 0.25, 0.3], [0, 1, 0], 2.4, 2.4, ncopa, p => tinte(p, -0.05))
    return
  }
  M.tubo([-0.4, 0.5, 1.6, 3, 4.6, 6.4].map(eje), i => [0.19, 0.145, 0.12, 0.095, 0.06, 0.025][i], 6)
  // ramas en espiral, cada una con dos o tres mechones de brotes
  const R = 22; for (let i = 0; i < R; i++) {
    const t = i / (R - 1); const y = 0.95 + Math.pow(t, 0.92) * 5.5; const a = i * 2.4 + e(-0.35, 0.35); const L = radio(y) * e(0.84, 1.16); const o = eje(y - 0.12 - 0.22 * L); const sube = e(0.05, 0.3) + t * 0.35
    const en = k => [o[0] + Math.sin(a + (k - 0.5) * 0.18) * L * k, o[1] + L * (k * sube + k * k * 0.12), o[2] + Math.cos(a + (k - 0.5) * 0.18) * L * k]
    if (t < 0.9) M.tubo([o, en(0.75)], j => j ? 0.012 : 0.042 * (1.1 - t * 0.6), 3)
    const moch = L > 1.3 ? [[1, 0.66, 6], [0.58, 0.72, 4], [0.84, 0.62, 5, 0.75]] : L > 0.75 ? [[0.95, 0.66, 7], [0.42, 0.6, 5]] : [[0.75, 0.5, 8]]
    for (const [k, r, n, lado] of moch) {
      const c = en(k); if (lado) { const s = i & 1 ? 1 : -1; c[0] += Math.cos(a) * lado * s; c[2] -= Math.sin(a) * lado * s; c[1] += e(-0.15, 0.2) }
      const nor = p => uni(mez(ncopa(p), uni([p[0] - c[0], p[1] - c[1] + 0.12, p[2] - c[2]]), 0.35)); const g = e(-0.09, 0.09)
      for (let j = 0; j < n; j++) { const d = alAzar(azar); const f = uni([Math.sin(a) * 0.75 + d[0], 0.4 + d[1] * 0.8, Math.cos(a) * 0.75 + d[2]]); const w = r * e(1.35, 1.85); const cen = [0, 1, 2].map(q => c[q] + d[q] * r * [0.78, 0.5, 0.78][q]); tarjeta(H, 'pino', cen, [Math.sin(a) * 0.8 + d[2] * 0.9, 0.75 + d[0] * 0.5, Math.cos(a) * 0.8 - d[0] * 0.9], f, w, w, nor, p => tinte(p, g + (p[1] - c[1]) * 0.28), azar.si(0.5)) }
    }
  }
  const c = eje(alto - 0.65); for (let j = 0; j < 9; j++) { const a = j * 2.4; const y = c[1] - 0.45 + j * 0.13; const d = [Math.sin(a), 0.2, Math.cos(a)]; tarjeta(H, 'pino', [c[0] + d[0] * 0.17, y, c[2] + d[2] * 0.17], [d[0] * 0.4, 1, d[2] * 0.4], d, 0.8, 0.95, ncopa, p => tinte(p, 0), j & 1) }
}
