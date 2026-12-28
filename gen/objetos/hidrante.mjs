// Hidrante de columna de fundición, con dos bocas y tapa de cuadradillo. Tipo de la época; no consta en las fotos. op: color, gasto, incl, semilla
import { tinta, corta, mancha, mez, pasa, suelo, num, clavo } from './_viejo.mjs'
export const id = 'hidrante'
export const instancia = true
export const huella = [[-0.17, -0.17], [0.17, -0.17], [0.17, 0.17], [-0.17, 0.17]]
export const vistas = [{ desde: [0.9, 1.4, 1.5], a: [0, 0.4, 0], fov: 42, hora: 16 }, { desde: [-0.8, 1.2, -1], a: [0, 0.4, 0], fov: 45, hora: 11 }]
export function construye (M, { op = {}, azar }) {
  if (M.lod) return; const s = num(op, 'semilla', Math.floor(azar() * 90)); const f = mancha(s); const f2 = mancha(s + 5); const S = suelo(op); const g = num(op, 'gasto', 0.5); const A = op.color || '#8f3b2f'
  M.gira('z', num(op, 'incl', 0.02), () => {
    tinta(M, () => M.mat('hormigon', '#a39a8a').torno([[0.2, Math.min(-0.06, S(0.2, 0), S(-0.2, 0), S(0, 0.2), S(0, -0.2)) - 0.03], [0.19, 0.012], [0.13, 0.024]], 9), (p, n, c) => mez(c, '#7d725e', 0.5 * f(p[0], p[1], p[2], 0.1) + 0.3 * pasa(0.03, -0.01, p[1])))
    corta(M, () => tinta(M, () => { M.mat('metal', A).torno([[0.135, 0.02], [0.135, 0.05], [0.09, 0.062], [0.08, 0.1], [0.076, 0.5], [0.098, 0.515], [0.098, 0.54], [0.09, 0.555]], 9); M.torno([[0.09, 0.555], [0.09, 0.64], [0.102, 0.65], [0.102, 0.672], [0.075, 0.715], [0.03, 0.735]], 9); M.caja(-0.02, 0.73, -0.02, 0.02, 0.775, 0.02, 'b')
      for (const a of [0.9, -0.9]) M.en(0, 0.43, 0, a, () => M.gira('x', Math.PI / 2, () => { M.torno([[0.036, 0.07], [0.036, 0.105], [0.048, 0.108], [0.048, 0.14], [0.02, 0.146], [0, 0.146]], 6); M.caja(-0.011, 0.14, -0.011, 0.011, 0.168, 0.011, 'b') })) }, (p, n, c) => mez(mez(c, '#b98a74', 0.12 + 0.4 * f2(p[0], p[1], p[2], 0.2) * Math.max(0.2, n[1])), '#5c4636', 0.6 * pasa(0.2, 0.03, p[1]))), p => f(p[0], p[1], p[2], 0.055) - 0.98 + g * 0.32 + 0.22 * pasa(0.2, 0.04, p[1]) + 0.1 * pasa(0.5, 0.6, p[1]), 'metal', p => mez('#4b3a30', '#77492f', f2(p[0], p[1], p[2], 0.05)), { fino: 0.17, tope: 1 })
    M.mat('metal', '#5a4838'); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; clavo(M, Math.sin(a) * 0.112, 0.05, Math.cos(a) * 0.112, 0.013, 0.012, 3) }
  })
}
