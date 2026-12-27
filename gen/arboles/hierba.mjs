// Mata de hierba seca de verano, de rodilla: 18 triángulos de cerca, 4 de lejos.
import { tarjeta, uni, mez, hex } from './pino.mjs'
export const id = 'hierba'
export const huella = [[-0.05, -0.05], [0.05, -0.05], [0.05, 0.05], [-0.05, 0.05]]
export const instancia = true
export const vistas = [{ desde: [0.6, 1.5, 1.9], a: [0, 0.18, 0], fov: 40, hora: 10.5 }, { desde: [9, 1.7, 18], a: [0, 0.25, 0], fov: 5, hora: 17 }]
export function construye (M, { azar, hojas: H }) {
  const e = azar.entre; const claro = hex('#c2ae78'); const medio = hex('#9a8757'); const hondo = hex('#5e5033'); H.mat('liso'); const n = M.lod ? 2 : 9
  for (let i = 0; i < n; i++) { const a = M.lod ? i * 1.57 + 0.4 : i * 2.4 + e(-0.3, 0.3); const q = M.lod ? 0 : i < 3 ? 0.03 : e(0.07, 0.17); const x = Math.sin(a) * q; const z = Math.cos(a) * q; const h = M.lod ? 0.46 : e(0.32, 0.54) * (1.1 - q * 1.6); const b = a + (M.lod ? 0 : e(-0.9, 0.9)); const s = uni([Math.sin(b) * q * 2.4, 1, Math.cos(b) * q * 2.4]); const g = e(0.86, 1.12); tarjeta(H, 'hierba', [x + s[0] * h / 2, s[1] * h / 2 - 0.05, z + s[2] * h / 2], s, [Math.sin(b), 0.2, Math.cos(b)], h * (M.lod ? 1.1 : e(0.75, 1)), h, p => uni([p[0] * 1.4, 0.5, p[2] * 1.4]), p => (p[1] > h * 0.5 ? mez(medio, claro, 0.8) : hondo).map(v => Math.min(1, v * g)), i & 1) }
}
