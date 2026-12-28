// Noray de fundición sobre dado de hormigón, con el cuello pulido por las maromas, dos vueltas de estacha que baja al agua (+z) y el cabo sobrante adujado en el suelo. Fotos 147 (norays del cantil del muelle), 33 y 88.
import { tinta, mancha, mez, pasa, clavo } from './_viejo.mjs'
export const id = 'noray'
export const instancia = true
export const huella = [[-0.35, -0.35], [0.35, -0.35], [0.35, 0.35], [-0.35, 0.35]]
export const copias = [[0, 0, 0, 0, 1], [3.2, 0, 0, 0.3, 1]]
export const vistas = [{ desde: [1.3, 1.6, 2.7], a: [0.3, 0.2, 0], fov: 52, hora: 10 }, { desde: [-1.4, 0.9, 1], a: [0, 0.25, 0], fov: 55, hora: 17 }]
export function construye (M) {
  const f = mancha(4); const f2 = mancha(21)
  if (M.lod) { M.mat('hormigon', '#a79f8f').caja(-0.33, -0.2, -0.33, 0.33, 0.04, 0.33, 'b'); M.mat('metal', '#58493f'); M.torno([[0.2, 0.04], [0.13, 0.2], [0.21, 0.44], [0, 0.55]], 10); return }
  tinta(M, () => { const b = 0.36; const t = 0.325; const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; M.mat('hormigon', '#aca392'); for (let i = 0; i < 4; i++) { const A = q[i]; const B = q[(i + 1) % 4]; M.cuad([A[0] * b, -0.15, A[1] * b], [B[0] * b, -0.15, B[1] * b], [B[0] * t, 0.04, B[1] * t], [A[0] * t, 0.04, A[1] * t]); M.cuad([A[0] * t, 0.04, A[1] * t], [B[0] * t, 0.04, B[1] * t], [B[0] * 0.17, 0.045, B[1] * 0.17], [A[0] * 0.17, 0.045, A[1] * 0.17], { n: [0, 1, 0] }) } }, (p, n, c) => mez(mez(c, '#6f6757', 0.7 * f(p[0], p[1], p[2], 0.25)), '#7a4e35', 0.6 * pasa(0.27, 0.16, Math.max(Math.abs(p[0]), Math.abs(p[2]))))) // el óxido mancha el dado
  tinta(M, () => { M.mat('metal', '#4a433d').torno([[0.245, 0.04], [0.24, 0.075], [0.15, 0.11], [0.122, 0.2], [0.13, 0.33], [0.2, 0.42], [0.222, 0.46], [0.17, 0.52], [0, 0.55]], 9) }, (p, n, c) => { const cuello = pasa(0.11, 0.18, p[1]) * pasa(0.4, 0.33, p[1]); const canto = pasa(0.38, 0.43, p[1]) * pasa(0.5, 0.45, p[1]); return mez(mez(c, '#7b4a31', (0.75 * pasa(0.4, 0.65, f(p[0], p[1], p[2], 0.12)) + 0.3 * pasa(0.14, 0.05, p[1])) * (1 - cuello)), '#96938b', 0.75 * cuello * (0.5 + 0.7 * f2(p[0], p[1], p[2], 0.1)) + 0.45 * canto * f2(p[0], p[1], p[2], 0.15) * 1.6) })
  M.mat('metal', '#5b3d2c'); for (let i = 0; i < 4; i++) { const t = Math.PI / 4 + i * Math.PI / 2; clavo(M, Math.sin(t) * 0.2, 0.082, Math.cos(t) * 0.2, 0.022, 0.018, 3) }
  const cabo = (p, n, c) => mez(mez(c, '#7d6a4a', 0.75 * f(p[0] * 2, p[1] * 2, p[2] * 2, 0.12)), '#4f4636', p[1] < 0 ? pasa(0, -0.5, p[1]) : 0) // estacha: vuelta y media al cuello, baja al canto y cuelga
  const v = Array.from({ length: 11 }, (_, i) => { const t = 0.5 + i / 10 * Math.PI * 3.2; const r = 0.15 + (i > 8 ? (i - 8) * 0.008 : 0); return [Math.sin(t) * r, 0.17 + i * 0.011, Math.cos(t) * r] })
  tinta(M, () => { M.mat('tela', '#ab9468'); M.tubo([[0.4, 0.022, 0.6], [0.3, 0.03, 0.4], ...v, [0.1, 0.27, 0.26], [0.05, 0.1, 0.75], [0.02, 0.01, 1.05], [0.01, -0.5, 1.12]], 0.022, 3); M.tubo(Array.from({ length: 15 }, (_, i) => { const t = 3.7 + i * 0.86; const r = 0.27 - 0.009 * i; return [0.62 + Math.sin(t) * r, 0.022 + (i > 8 ? 0.034 : 0), 0.55 + Math.cos(t) * r] }), 0.022, 3) }, cabo)
}
