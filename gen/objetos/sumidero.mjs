// Sumidero de rejilla junto al bordillo: barrotes de fundición atravesados, marco y cerco de cemento, como el de la foto 176 (esquina de la calle del hotel España, delante de las palmeras). El lado largo (x) va paralelo al bordillo. Se apoya en la calzada. op.ras/op.r, op.semilla
import { tinta, mancha, mez, pasa, luz, num, alRas, arriba } from './_viejo.mjs'
export const id = 'sumidero'
export const instancia = true
export const huella = [[-0.4, -0.27], [0.4, -0.27], [0.4, 0.27], [-0.4, 0.27]]
export const vistas = [{ desde: [0.5, 1.6, 1.5], a: [0, 0, 0], fov: 46, hora: 16, foto: 176 }, { desde: [-0.4, 0.9, 0.6], a: [0, 0, 0], fov: 50, hora: 11 }]
export function construye (M, { op = {}, azar }) {
  if (M.lod) return; const s = num(op, 'semilla', Math.floor(azar() * 90)); const f = mancha(s); const w = 0.29; const d = 0.165; const e = 0.03; const H = 0.016; const U = { n: [0, 1, 0] }
  alRas(M, op, 0.3, () => {
    tinta(M, () => { M.mat('hormigon', '#8f877a'); const k = 0.05; const X = w + e; const Z = d + e; for (const [a, b, c, g] of [[-1, 0, 0, 1], [1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0]]) { const n = c ? 4 : 2; for (let i = 0; i < n; i++) { const t0 = i / n * 2 - 1; const t1 = (i + 1) / n * 2 - 1; const o = t => (1 + 0.25 * (f(t * 3 + a, b, s, 1) - 0.4)); const P = (t, r) => c ? [t * (X + k * r), r ? -0.022 : H - 0.003, b * (Z + k * r * o(t))] : [a * (X + k * r * o(t)), r ? -0.022 : H - 0.003, t * (Z + k * r)]; const q = [P(t0, 1), P(t1, 1), P(t1, 0), P(t0, 0)]; M.cuad(...((c ? b > 0 : a < 0) ? q : [q[1], q[0], q[3], q[2]]), U) } } }, (p, n, c) => mez(c, '#5f574b', 0.8 * f(p[0], 2, p[2], 0.14)))
    tinta(M, () => { const HI = '#5a554d'; M.mat('metal', luz(HI, 1.1)); arriba(M, -w - e, d, w + e, d + e, H, U); arriba(M, -w - e, -d - e, w + e, -d, H, U); arriba(M, -w - e, -d, -w, d, H, U); arriba(M, w, -d, w + e, d, H, U)
      const n = 11; const p = 2 * w / n; for (let i = 0; i < n; i++) { const x = -w + i * p; M.mat('metal', HI); arriba(M, x, -d, x + p * 0.42, d, H - 0.001, U); if (i === 5 && s % 3 === 0) { M.mat('tela', '#8a7a58'); arriba(M, x + p * 0.42, -d, x + p, d * 0.2, 0.01, U); M.mat('liso', '#0f0d0b'); arriba(M, x + p * 0.42, d * 0.2, x + p, d, 0.006, U); continue } M.mat('liso', '#0f0d0b'); M.cuad([x + p * 0.42, H - 0.001, d], [x + p * 0.42, 0.005, d], [x + p * 0.42, 0.005, -d], [x + p * 0.42, H - 0.001, -d]); arriba(M, x + p * 0.42, -d, x + p, d, 0.005, U) } }, (p, n, c, k) => k === 0 ? c : mez(mez(c, '#857b6b', 0.45 * f(p[0], 0, p[2], 0.15)), '#6e4c36', 0.55 * pasa(0.5, 0.72, f(p[0] + 4, 1, p[2], 0.12)))) // hojarasca en alguno
  })
}
