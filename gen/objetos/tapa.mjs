// Tapas de registro de fundición, al ras: 0 redonda de alcantarilla con marco y collarín de cemento (calzada), 1 cuadrada de agua, 2 rectangular de luz (acera), 3 boca de riego de caja (acera). Tipos corrientes de la época; en las fotos no se distinguen.
// El marco asoma 1-1,5 cm sobre el suelo que se ve y lleva faldón hacia abajo. op.ras/op.r: suelo medido en las cuatro esquinas (herramientas/muebles.mjs). op.semilla
import { tinta, mancha, mez, pasa, luz, num, alRas, arriba, trozo } from './_viejo.mjs'
import { variante } from './_mueble.mjs'
export const id = 'tapa'
export const instancia = true
export const variantes = 4
export const huella = [[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]]
export const vistas = [{ desde: [0.5, 1.6, 1.5], a: [0, 0, 0], fov: 46, hora: 16 }, { desde: [-0.4, 0.9, 0.6], a: [0, 0, 0], fov: 50, hora: 11 }]
const TAU = Math.PI * 2; const H = 0.013
export function construye (M, { op = {}, azar }) {
  if (M.lod) return; const v = variante(op, 4); const s = num(op, 'semilla', Math.floor(azar() * 90)); const f = mancha(s); const HI = '#47423c'; const RA = '#25221e'
  const usada = (p, n, c) => mez(mez(c, '#7b7264', 0.5 * f(p[0], 0, p[2], 0.18)), '#6e4c36', 0.5 * pasa(0.52, 0.75, f(p[0] + 4, 1, p[2], 0.11)))
  const cemento = (p, n, c) => mez(c, '#6f675a', 0.75 * f(p[0], 2, p[2], 0.16))
  if (!v) return alRas(M, op, 0.4, () => {
    const n = 16; const R = 0.335; tinta(M, () => { M.mat('hormigon', '#958d7e'); for (let i = 0; i < n; i++) { const a = i / n * TAU; const b = (i + 1) / n * TAU; const q = t => 0.455 + 0.035 * f(Math.sin(t) * 3, 0, Math.cos(t) * 3, 1); const p = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; M.cuad(p(a, q(a), -0.022), p(b, q(b), -0.022), p(b, R + 0.05, H - 0.003), p(a, R + 0.05, H - 0.003), { n: [0, 1, 0] }) } }, cemento)
    tinta(M, () => { M.mat('metal', luz(HI, 1.1)); for (let i = 0; i < n; i++) trozo(M, i / n * TAU, (i + 1) / n * TAU, R, R + 0.05, H, H, { n: [0, 1, 0] }); M.mat('metal', RA); for (let i = 0; i < n; i++) trozo(M, i / n * TAU, (i + 1) / n * TAU, R - 0.014, R, H - 0.004, H, { n: [0, 1, 0] })
      const m = 8; const F = [0.085, 0.2, R - 0.014]; const g = 0.018; const U = { n: [0, 1, 0] }; const q = TAU / (m * 2); for (let j = 0; j < 2; j++) for (let i = 0; i < m; i++) { const a = (i * 2 + j) * q; const [r0, r1] = [F[j], F[j + 1]]; const d = g / r1; M.mat('metal', RA); for (const k of [0, 1]) trozo(M, a + k * q, a + (k + 1) * q, r0, r0 + g, H - 0.001, H, U); trozo(M, a, a + d, r0 + g, r1, H, H, U); M.mat('metal', HI); trozo(M, a + d, a + q, r0 + g, r1, H, H, U); trozo(M, a + q, a + 2 * q, r0 + g, r1, H, H, U) } // tacos entre surcos llenos de polvo
      M.mat('metal', HI); for (let i = 0; i < m * 2; i++) { const p = t => [Math.sin(t) * F[0], H, Math.cos(t) * F[0]]; M.tri(p(i * q), p((i + 1) * q), [0, H, 0], U) } }, usada)
  })
  const [w, d, nx, nz, txt] = [null, [0.2, 0.2, 5, 5, 'AGUA'], [0.27, 0.19, 7, 5, 'LUZ'], [0.17, 0.12, 5, 3, 'RIEGO']][v]
  alRas(M, op, 0.3, () => {
    const c = 0.045; const e = 0.022; tinta(M, () => { M.mat('hormigon', '#a0978a'); const o = [[-w - e - c, -d - e - c], [w + e + c, -d - e - c], [w + e + c, d + e + c], [-w - e - c, d + e + c]]; const i = [[-w - e, -d - e], [w + e, -d - e], [w + e, d + e], [-w - e, d + e]]; for (let k = 0; k < 4; k++) { const q = (k + 1) % 4; for (let t = 0; t < 3; t++) { const l = (A, B, u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]; const j = u => u > 0.01 && u < 0.99 ? 1 + 0.09 * (f(u * 9, k, 0, 1) - 0.4) : 1; const p = (P, y, s = 1) => [P[0] * s, y, P[1] * s]; const [u0, u1] = [t / 3, (t + 1) / 3]; M.cuad(p(l(o[q], o[k], u0), -0.022, j(1 - u0)), p(l(o[q], o[k], u1), -0.022, j(1 - u1)), p(l(i[q], i[k], u1), H - 0.003), p(l(i[q], i[k], u0), H - 0.003), { n: [0, 1, 0] }) } } }, cemento)
    const U = { n: [0, 1, 0] }; tinta(M, () => { M.mat('metal', luz(HI, 1.1)); arriba(M, -w - e, d + 0.006, w + e, d + e, H, U); arriba(M, -w - e, -d - e, w + e, -d - 0.006, H, U); arriba(M, -w - e, -d - 0.006, -w - 0.006, d + 0.006, H, U); arriba(M, w + 0.006, -d - 0.006, w + e, d + 0.006, H, U)
      M.mat('metal', RA); arriba(M, -w - 0.006, d - 0.008, w + 0.006, d + 0.006, H - 0.003, U); arriba(M, -w - 0.006, -d - 0.006, w + 0.006, -d + 0.008, H - 0.003, U); arriba(M, -w - 0.006, -d + 0.008, -w + 0.008, d - 0.008, H - 0.003, U); arriba(M, w - 0.008, -d + 0.008, w + 0.006, d - 0.008, H - 0.003, U) // junta
      const X = w - 0.008; const Z = d - 0.008; const px = 2 * X / nx; const pz = 2 * Z / nz; const mz = nz >> 1; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (j === mz && i > 0 && i < nx - 1) continue; const x = -X + i * px; const z = -Z + j * pz; const k = (i + j) % 2; M.mat('metal', k ? HI : luz(HI, 0.78)); arriba(M, x, z, x + px, z + pz, k ? H : H - 0.004, U) } }, usada)
    const X = w - 0.008; const Z = d - 0.008; const px = 2 * X / nx; const pz = 2 * Z / nz; M.gira('x', -Math.PI / 2, () => M.rotulo(txt, 0, 0, 2 * X - 2 * px, pz, 0, { letra: 'palo', fondo: '#4a453f', tinta: '#8d8475', cuerpo: 0.85 }), [0, H, 0])
  })
}
