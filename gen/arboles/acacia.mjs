// Acacia de copa ligera y aparasolada, tronco ladeado que se abre pronto; las del parque dejan ver el cielo entre las hojas (foto 155).
import { azar as semilla } from '../malla.mjs'
import { copa, rgb } from './laurel.mjs'
export const id = 'acacia'
export const instancia = true
export const variantes = 2 // 0: de 5 m, copa ancha · 1: joven de 3,6 m
export const huella = [[-0.2, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2]]
export const vistas = [{ desde: [2.6, 1.65, 3.4], a: [0, 2.8, 0], fov: 75, hora: 10.5, foto: 155 }, { desde: [12, 1.7, 16], a: [0, 2.6, 0], fov: 26, hora: 10.5 }, { desde: [-3, 1.65, 3.6], a: [0, 2.8, 0], fov: 75, hora: 18.5 }, { desde: [-12, 6, 14], a: [0, 2.6, 0], fov: 26, hora: 18.5 }]
export function construye (M, { azar: r, hojas: H, op = {} }) {
  const v = +(op.variante || 0); const L = M.lod; const k = v ? 0.7 : 1; const t = v ? 0.075 : 0.13; const h = v ? 1.35 : 1.7; const c = [0.32 * k, h, 0.12 * k]; const lob = []; const g = semilla('acacia' + v) // azar propio de la forma: misma silueta cerca y lejos
  M.mat('corteza', '#8a7663'); M.tubo([[0, -0.3, 0], [0.01, 0.12, 0], [0.13 * k, h * 0.5, 0.1 * k], c], i => t * [1.9, 1.25, 1.05, 0.95][i], 8)
  const n = v ? 4 : 5; for (let i = 0; i < n; i++) {
    const a = i / n * 6.2832 + g.entre(-0.35, 0.35) + 0.6; const d = g.entre(1.25, 1.75) * k; const y = h + g.entre(1.5, 2.2) * k; const m = [c[0] + Math.sin(a) * d * 0.42, h + (y - h) * 0.55, c[2] + Math.cos(a) * d * 0.42]; const e = [c[0] + Math.sin(a) * d, y, c[2] + Math.cos(a) * d]
    M.mat('corteza', '#857260'); M.tubo([[c[0], h - 0.06, c[2]], m, e], L ? 0.045 : j => t * [0.68, 0.42, 0.14][j], 5)
    if (!L) for (const s of [-1, 1]) { const b = a + s * 0.75; const q = [m[0] + Math.sin(b) * d * 0.55, m[1] + r.entre(0.5, 0.9) * k, m[2] + Math.cos(b) * d * 0.55]; M.tubo([m, q], j => t * [0.34, 0.1][j], 4) }
    lob.push([e[0], y + 0.05, e[2], g.entre(0.85, 1.15) * k, g.entre(0.42, 0.62) * k, g.entre(0.85, 1.15) * k]); lob.push([c[0] + Math.sin(a + 0.6) * d * 0.55, y + g.entre(0.25, 0.6) * k, c[2] + Math.cos(a + 0.6) * d * 0.55, 0.85 * k, 0.45 * k, 0.85 * k])
  }
  copa(H, r, { lob, hoja: 'acacia', n: L ? 42 : v ? 200 : 300, tam: L ? (v ? [1, 1.35] : [1.4, 1.9]) : v ? [0.5, 0.75] : [0.62, 0.95], hondo: 0.22, suelta: 0.85, sol: rgb('#606a44'), sombra: rgb('#343820'), brote: rgb('#85885a'), aire: L ? 0.1 : 0.4, pisa: 0.5 })
}
