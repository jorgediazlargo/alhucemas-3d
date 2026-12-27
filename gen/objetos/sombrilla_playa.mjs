// Sombrilla de playa de gajos de colores, un poco inclinada, con toalla a rayas y capazo de palma. Cuatro combinaciones de color.
import { variante, tela, cesto, bola, doble } from './_mueble.mjs'
export const id = 'sombrilla_playa'
export const instancia = true
export const variantes = 4
export const huella = [[-1.1, -1.1], [1.1, -1.1], [1.1, 1.2], [-1.1, 1.2]]
export const vistas = [{ desde: [2.4, 1.6, 3.4], a: [0, 0.95, 0.1], fov: 52, hora: 16 }, { desde: [-1.6, 1.2, 2], a: [0, 1.2, 0], fov: 55, hora: 11 }]
const C = [['#c23b2a', '#f3ead2', '#c23b2a', '#f3ead2'], ['#2f6ea6', '#f3ead2', '#e0b13c', '#f3ead2'], ['#e39a2e', '#f3ead2', '#3b8a6a', '#f3ead2'], ['#3b8a6a', '#efe3b8', '#c23b2a', '#efe3b8']]
export function construye (M, { op }) {
  const v = variante(op, 4); const c = C[v]; const n = 8; const R = 1.02
  M.gira('z', 0.13, () => M.gira('x', -0.08, () => {
    M.mat('madera', '#e4dcc8'); if (M.lod) M.caja(-0.018, -0.1, -0.018, 0.018, 1.95, 0.018, 'ab'); else { M.cilindro(0, -0.15, 0, 0.018, 1.05, 0.018, 7, { tapa: false }); M.mat('cromo', '#b9bbb5').cilindro(0, 1, 0, 0.022, 1.12, 0.022, 7, { tapa: false }); M.mat('madera', '#e4dcc8').cilindro(0, 1.05, 0, 0.014, 2.02, 0.012, 6, { tapa: false }) }
    const f = (a, t) => { const e = 1 - 0.045 * Math.sin((a * n % 1) * Math.PI) * t; const r = R * t * e; const s = (a) * Math.PI * 2; return [Math.sin(s) * r, 1.98 - 0.46 * Math.pow(t, 1.75) + 0.02 * Math.sin((a * n % 1) * Math.PI) * t, Math.cos(s) * r] }
    for (let i = 0; i < n; i++) { const g = (u, w) => f((i + Math.min(0.9999, u)) / n, 1 - w); const m = M.lod ? 1 : 3
      if (M.lod) { M.mat('tela', c[i % 4]); const p = [f(i / n, 1), f((i + 1) / n, 1), f(0, 0)]; M.tri(...p); M.tri(p[1], p[0], p[2]); continue }
      tela(M, g, 2, m, () => c[i % 4]); tela(M, (u, w) => { const p = f((i + Math.min(0.9999, u)) / n, 1); return [p[0] * 1.004, p[1] - 0.1 * (1 - w) * (0.35 + 0.65 * Math.sin(Math.min(1, Math.max(0, u)) * Math.PI)), p[2] * 1.004] }, 4, 1, () => c[(i + 1) % 4]) // fleco en ondas
      const a = i / n * Math.PI * 2; M.mat('metal', '#c9c8be').tubo([[0, 1.62, 0], [Math.sin(a) * R * 0.5, 1.83, Math.cos(a) * R * 0.5]], 0.006, 3); M.tubo([[0, 1.955, 0], ...[0.5, 1].map(t => { const p = f(i / n, t); return [p[0], p[1] - 0.014, p[2]] })], 0.006, 3) }
    if (!M.lod) M.mat('madera', '#e4dcc8').torno([[0.02, 1.97], [0.025, 2.01], [0.012, 2.05], [0, 2.07]], 6)
  }))
  // toalla y capazo
  const T = [['#d8a53c', '#f2ead6'], ['#c9503a', '#f2ead6'], ['#3f78a8', '#f2ead6'], ['#e7c9b8', '#8f4b5c']][v]
  M.en(-0.35, 0, 0.35, 0.35, () => { if (M.lod) { M.mat('tela', T[0]).cuad([-0.38, 0.03, 0.85], [0.38, 0.03, 0.85], [0.38, 0.03, -0.85], [-0.38, 0.03, -0.85]); return } tela(M, (u, w) => [-0.4 + 0.8 * u, 0.028 + 0.012 * Math.sin(u * 9 + w * 7) + 0.012 * Math.sin(w * 13), 0.88 - 1.76 * w], 4, 13, (i, j) => T[j < 2 || j > 10 || j % 3 === 0 ? 0 : 1], { una: true }) })
  M.en(0.5, 0, 0.42, 0.5, () => { M.en(0, 0, 0, 0, () => cesto(M, 0.2, 0.27, {  asas: 0.17, fondo: 0.7 })); if (M.lod) return; M.mat('liso', '#d08a2c'); bola(M, 0.05, 0.22, 0.03, 0.045, 6); bola(M, -0.05, 0.22, -0.02, 0.045, 6); M.mat('tela', T[0]); M.caja(-0.13, 0.17, -0.13, 0.05, 0.255, -0.05, 'b') })
}
