// Ciprés: huso apretado de penachos que suben, con bultos y algún mechón suelto; alma oscura para que no se vea el cielo a través.
import { tarjeta, uni, mez, hex } from './pino.mjs'
export const id = 'cipres'
export const huella = [[-0.35, -0.35], [0.35, -0.35], [0.35, 0.35], [-0.35, 0.35]]
export const instancia = true
export const vistas = [{ desde: [1.6, 1.65, 3.2], a: [0, 2.2, 0], fov: 68, hora: 10.5 }, { desde: [9, 1.7, 18], a: [0, 4.2, 0], fov: 32, hora: 17 }, { desde: [60, 22, 110], a: [0, 4, 0], fov: 9, hora: 10.5 }]
export function construye (M, { azar, hojas: H }) {
  const e = azar.entre; const alto = 8.6; const f0 = azar() * 6; const eje = y => [Math.sin(y * 0.5 + f0) * 0.05, y, Math.cos(y * 0.43 + f0) * 0.05]
  const radio = (y, a = 0) => { const t = Math.max(0, Math.min(1, (y - 0.35) / (alto - 0.35))); return 0.72 * Math.pow(Math.sin(Math.min(1, t * 1.9 + 0.36) * 1.5708), 0.9) * Math.pow(1 - t, 0.55) * (1 + 0.17 * Math.sin(a * 3 + y * 1.7 + f0) + 0.1 * Math.sin(a * 5 - y * 2.9)) + 0.03 }
  const claro = hex('#4a5842'); const medio = hex('#324031'); const hondo = hex('#172018'); H.mat('liso')
  const nor = p => { const c = eje(p[1]); return uni([p[0] - c[0], 0.12, p[2] - c[2]]) }
  const tinte = (p, k) => { const c = eje(p[1]); const t = Math.max(0, Math.min(1, Math.hypot(p[0] - c[0], p[2] - c[2]) / (radio(p[1]) + 0.12) * 0.7 + p[1] / alto * 0.22 + k)); return t < 0.5 ? mez(hondo, medio, t * 2) : mez(medio, claro, t * 2 - 1) }
  M.mat('corteza', '#85705c'); M.cilindro(0, -0.4, 0, 0.17, 0.9, 0.13, 7, { tapa: false })
  M.mat('liso', '#111810').torno([[0.12, 0.55], [0.4, 1.1], [0.44, 3], [0.36, 5], [0.2, 7], [0.01, 8.1]], M.lod ? 10 : 8)
  const N = M.lod ? 22 : 236; for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N; const y = 0.62 + Math.pow(t, 1.12) * (alto - 1.15); const a = i * 2.39996 + e(-0.25, 0.25); const r = radio(y, a); const d = [Math.sin(a), 0, Math.cos(a)]; const c = eje(y); const w = M.lod ? 0.75 + r * 0.95 : (0.34 + r * 0.5) * e(0.85, 1.2); const h = M.lod ? 2.1 : e(0.8, 1.2) * (0.62 + r * 0.72); const fuera = M.lod ? 0.82 : azar.si(0.12) ? e(0.98, 1.05) : e(0.72, 0.97); const g = e(-0.17, 0.15)
    tarjeta(H, 'cipres', [c[0] + d[0] * r * fuera, y + h * 0.12, c[2] + d[2] * r * fuera], [d[0] * e(-0.12, 0.26) + d[2] * e(-0.16, 0.16), 1, d[2] * e(-0.12, 0.26) - d[0] * e(-0.16, 0.16)], uni([d[0] + d[2] * e(-0.6, 0.6), 0.1, d[2] - d[0] * e(-0.6, 0.6)]), w, h, nor, p => tinte(p, g + (p[1] - y) * (M.lod ? 0.05 : 0.22)), azar.si(0.5))
  }
}
