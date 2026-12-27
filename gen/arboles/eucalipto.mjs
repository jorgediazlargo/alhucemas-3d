// Eucalipto alto y desgarbado: tronco claro que se pela a tiras, ramas a la vista y copa en matas que cuelgan (fotos 73, 124, 155).
import { azar as semilla } from '../malla.mjs'
import { copa, rgb, mezcla } from './laurel.mjs'
export const id = 'eucalipto'
export const instancia = true
export const variantes = 2 // 0: grande de 12 m · 1: joven de 8 m, de varios pies inclinados
export const huella = [[-0.35, -0.35], [0.35, -0.35], [0.35, 0.35], [-0.35, 0.35]]
export const vistas = [{ desde: [2.5, 1.65, 3.4], a: [0, 3.4, 0], fov: 75, hora: 10.5, foto: 73 }, { desde: [12, 1.7, 17], a: [0, 6.6, 0], fov: 48, hora: 10.5, foto: 124 }, { desde: [-3, 1.65, 6], a: [0, 5.5, 0], fov: 75, hora: 18.5 }, { desde: [-14, 5, 16], a: [0, 6.6, 0], fov: 46, hora: 18.5 }]
const uni = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const CLARO = ['#d8cdb9', '#cfc2ab', '#c3b8a6', '#d9c7a8'].map(rgb); const VIEJO = ['#7d6753', '#6b5846', '#8f7258'].map(rgb)

function palo (M, r, pts, R, n, vieja) { // tronco o rama con el color a parches por vértice; vieja(t): 0 piel lisa .. 1 corteza vieja
  M.mat('corteza'); const L = pts.length - 1; let u = null; let h = 0
  const an = pts.map((p, i) => { const t = uni([0, 1, 2].map(j => pts[Math.min(L, i + 1)][j] - pts[Math.max(0, i - 1)][j])); u = u ? uni(cruz(cruz(t, u), t)) : uni(cruz(t, [0.01, 0.02, 1])); const w = cruz(t, u); const f = r() * 9; if (i) h += Math.hypot(...p.map((v, j) => v - pts[i - 1][j])); const q = R(i / L); return { h, q, v: Array.from({ length: n }, (_, k) => { const a = k / n * 6.2832; const d = [0, 1, 2].map(j => u[j] * Math.cos(a) + w[j] * Math.sin(a)); const m = q * (1 + 0.09 * Math.sin(a * 3 + f)); const c = r() < vieja(i / L) ? r.de(VIEJO) : r.de(CLARO); return { p: p.map((v, j) => v + d[j] * m), d, c: mezcla(c, r.de(CLARO), 0.15) } }) } })
  for (let i = 0; i < L; i++) for (let k = 0; k < n; k++) { const A = an[i]; const B = an[i + 1]; const l = (k + 1) % n; const q = [A.v[k], A.v[l], B.v[l], B.v[k]]; const U = R(0) * 6.28 / n; M.cuad(q[0].p, q[1].p, q[2].p, q[3].p, { ns: q.map(o => o.d), cs: q.map(o => o.c), uv: [[k * U, A.h / 2], [(k + 1) * U, A.h / 2], [(k + 1) * U, B.h / 2], [k * U, B.h / 2]] }) }
}
export function construye (M, { azar: r, hojas: H, op = {} }) {
  const v = +(op.variante || 0); const L = M.lod; const lob = []; const g = semilla('eucalipto' + v) // azar propio de la forma: misma silueta cerca y lejos
  const pies = v ? [[0.1, 0.05, 0.6, 5.6, 0.11], [-0.18, 0.1, 2.3, 4.9, 0.09], [0.05, -0.2, 4.4, 5.2, 0.1]] : [[0, 0, 0.7, 8.6, 0.27]] // x, z, rumbo, alto, radio
  for (const [x0, z0, rum, alto, R0] of pies) {
    const f = g() * 6; const incl = v ? 1.75 : 0.7; const eje = t => { const d = incl * Math.pow(t, 1.4) + 0.16 * Math.sin(t * 7 + f) * t; return [x0 + Math.sin(rum) * d + Math.cos(rum) * 0.15 * Math.sin(t * 5), -0.3 + t * (alto + 0.3), z0 + Math.cos(rum) * d] }
    const nt = L ? 2 : v ? 5 : 9; const RT = t => R0 * (1 - 0.66 * t) * (1 + 0.55 * Math.exp(-t * 16)); palo(M, r, Array.from({ length: nt + 1 }, (_, i) => eje(L ? i / nt : Math.pow(i / nt, 1.25))), RT, L ? 3 : v ? 6 : 9, t => L ? 0.25 : 0.95 - t * 1.25)
    // ramas que suben abiertas; de cada una cuelgan matas
    const nr = v ? 3 : 7; for (let i = 0; i < nr; i++) {
      const t = v ? 0.55 + i * 0.2 : 0.47 + i / nr * 0.52; const b = eje(Math.min(1, t)); const a = f + i * 2.4 + g.entre(-0.3, 0.3); const l = (v ? g.entre(1.1, 1.8) : g.entre(1.9, 3) * (1.12 - t * 0.35)); const s = (v ? g.entre(0.9, 1.5) : g.entre(1.7, 2.9)) * (0.75 + t * 0.35); const P = (k, h) => [b[0] + Math.sin(a) * l * k, b[1] + s * h, b[2] + Math.cos(a) * l * k]; const fin = P(1, 1)
      if (!L || (i % 2 && !v)) palo(M, r, [b, P(0.42, 0.55), fin], q => RT(Math.min(1, t)) * (0.62 - 0.5 * q), L ? 3 : v ? 4 : 5, () => 0.1)
      const k = v ? 0.72 : 1; lob.push([fin[0], fin[1] - 0.35 * k, fin[2], g.entre(1.05, 1.5) * k, g.entre(1.15, 1.7) * k, g.entre(1.05, 1.5) * k]); if (!v || i % 2) { const q = P(0.72, v ? 0.75 : 0.5); lob.push([q[0] + g.entre(-0.7, 0.7) * k, q[1] - 0.75 * k, q[2] + g.entre(-0.7, 0.7) * k, g.entre(0.7, 1) * k, g.entre(1, 1.4) * k, g.entre(0.7, 1) * k]) } }
    const c = eje(1); lob.push([c[0], c[1] + (v ? 0.8 : 1.7), c[2], v ? 0.85 : 1.35, v ? 1 : 1.7, v ? 0.85 : 1.35])
  }
  copa(H, r, { lob, hoja: 'eucalipto', n: L ? 58 : v ? 380 : 450, tam: L ? (v ? [1.7, 2.3] : [2.5, 3.3]) : v ? [0.85, 1.25] : [1.15, 1.7], hondo: L ? 0.1 : 0.24, suelta: 1, cuelga: 0.85, sol: rgb('#626c50'), sombra: rgb('#30321f'), brote: rgb('#8a8560'), aire: 0.3, pisa: 0.5 })
}
