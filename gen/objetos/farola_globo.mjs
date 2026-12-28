// Farola de paseo: pedestal ochavado y fuste acanalado de fundición verde oscuro, corona de hojas y globo opal. No hay foto que la avale en el Paseo de Miramar: es la hermana mayor de las del parque (122 y 158, de las que sólo se adivina el globo).
import { opal } from './_mueble.mjs'
import { tubos, tornillo, cara, mez } from './_luz.mjs'
export const id = 'farola_globo'
export const instancia = true
export const huella = [[-0.22, -0.22], [0.22, -0.22], [0.22, 0.22], [-0.22, 0.22]]
const Y = 3.2; const TAU = Math.PI * 2
export const luces = [[0, Y + 0.42, 0, 1.1]]
export const vistas = [{ desde: [2.6, 1.65, 3.4], a: [0, 1.75, 0], fov: 50, hora: 16 }, { desde: [0.9, 2.6, 1.3], a: [0, 2.95, 0], fov: 50, hora: 11 }, { desde: [0.9, 1.2, 1.3], a: [0, 0.5, 0], fov: 50, hora: 17 }, { desde: [-1.6, 1.65, -2], a: [0, 2.6, 0], fov: 55, hora: 10 }]
const V = '#33423b'; const CL = '#5d6f64'; const OX = '#6b4530'; const MI = '#8a5a3c'
export function construye (M) {
  if (M.lod) { M.mat('sillar', '#a89e8b').caja(-0.24, -0.35, -0.24, 0.24, 0.03, 0.24, 'b'); tubos(M, 'metal', [{ p: [0, 0.03, 0], r: 0.15, c: '#3b4840' }, { p: [0, 0.95, 0], r: 0.07, c: V }, { p: [0, 2.68, 0], r: 0.045, c: '#3c4c44' }, { p: [0, Y - 0.2, 0], r: 0.115, c: V }], 5); opal(M, 0, Y, 0, 0.21); return }
  // La losa va enrasada con la acera y baja medio metro: en cuesta asoma por un lado como un escalón de piedra, no como un taco en el aire
  const S = 0.27; const h = 0.026; M.mat('hormigon', '#a39b8b').caja(-S, -0.55, -S, S, h - 0.012, S, 'ab'); M.mat('sillar', '#ffffff'); const cs = ['#b3a996', '#b3a996', '#6d6555', '#6d6555'].map(k => mez(k, k, 0)); const b = 0.165
  for (let k = 0; k < 4; k++) { const r = (x, z) => k === 0 ? [x, z] : k === 1 ? [z, -x] : k === 2 ? [-x, -z] : [-z, x]; const p = (x, y, z) => { const [a, c] = r(x, z); return [a, y, c] }; cara(M, [p(-S, h - 0.012, S), p(S, h - 0.012, S), p(b, h, b), p(-b, h, b)], [0, 1, 0], { cs }) } // junto al hierro, negra de humedad y polvo
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; tornillo(M, Math.sin(a) * 0.205, h, Math.cos(a) * 0.205, 0.017, 0.045, k % 2 ? '#5d4232' : '#4c5149') }
  // pinturas: verde de ahora, verde claro de antes donde ha saltado, minio y óxido en los bajos
  const piel = (y, j, q = 0) => { const r = ((j * 7 + Math.round(y * 23)) * 0.6180339) % 1; const k = y < 0.32 ? 0.75 : y < 1 ? 0.35 : 0.2; return r < k * 0.5 ? mez(V, OX, 0.35 + 0.5 * r) : r > 0.9 ? mez(V, CL, 0.7) : mez(V, '#4b5b52', q + r * 0.4) }
  const T = l => l.map(([r, y, c]) => ({ p: [0, y, 0], r, c: c || (j => piel(y, j)) }))
  tubos(M, 'metal', T([[0.176, h], [0.176, 0.085, '#4a5a50'], [0.158, 0.1], [0.15, 0.135], [0.162, 0.155, '#4d5e53'], [0.162, 0.18], [0.136, 0.215], [0.124, 0.24]]), 8, { giro: Math.PI / 8 })
  // pedestal ochavado: marco en relieve y entrepaño hundido, con el canto gastado
  const r0 = 0.124 * Math.cos(Math.PI / 8); for (let i = 0; i < 8; i++) M.en(0, 0, 0, i * Math.PI / 4, () => { const y0 = 0.24; const y1 = 0.78; const R = y => r0 * (1 - 0.16 * (y - y0) / (y1 - y0)); const w = y => R(y) * 0.4142; const m = 0.013; const a = y0 + 0.055; const e = y1 - 0.055; const f = 0.008
    const A = [[-w(y0), y0, R(y0)], [w(y0), y0, R(y0)], [w(y1), y1, R(y1)], [-w(y1), y1, R(y1)]]; const B = [[-w(a) + m, a, R(a)], [w(a) - m, a, R(a)], [w(e) - m, e, R(e)], [-w(e) + m, e, R(e)]]; const C = B.map(([x, y, z], k) => [x * 0.86, y + (k < 2 ? 0.012 : -0.012), z - f]); M.mat('metal', V); const viva = mez(V, i % 3 ? CL : MI, 0.45)
    for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; cara(M, [A[k], A[l], B[l], B[k]], [0, 0, 1], { cs: [viva, viva, piel(0.5, i), piel(0.6, i + k)] }) } cara(M, C, [0, 0, 1], { cs: [piel(0.25, i), piel(0.28, i + 3), mez(V, '#1d2622', 0.3), mez(V, '#1d2622', 0.3)] }); for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; cara(M, [B[k], B[l], C[l], C[k]], [[0, 1, 1], [-1, 0, 1], [0, -1, 1], [1, 0, 1]][k], { cs: k ? undefined : [MI, MI, OX, OX].map(q => mez(V, q, 0.5)) }) } })
  tubos(M, 'metal', T([[0.108, 0.78], [0.13, 0.805], [0.133, 0.83, '#52645a'], [0.12, 0.85], [0.084, 0.885], [0.068, 0.945], [0.084, 0.965, '#52645a'], [0.084, 0.985], [0.058, 1.02]]), 10)
  // fuste: ocho acanaladuras de arista viva; las aristas, donde agarra la gente, enseñan la pintura vieja
  const n = 16; const f = (k, y, r) => { const q = r * (k % 2 ? 0.8 : 1); return [Math.sin(k / n * TAU) * q, y, Math.cos(k / n * TAU) * q] }; const co = (k, y) => k % 2 ? mez(V, '#1b2420', 0.4) : piel(y, k, 0.35); const P = [[1.02, 0.057], [1.75, 0.0515], [2.55, 0.043]]; M.mat('metal', '#ffffff')
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const [ya, ra] = P[j]; const [yb, rb] = P[j + 1]; M.cuad(f(i, ya, ra), f(i + 1, ya, ra), f(i + 1, yb, rb), f(i, yb, rb), { cs: [co(i, ya), co((i + 1) % n, ya), co((i + 1) % n, yb), co(i, yb)] }) }
  tubos(M, 'metal', T([[0.043, 2.545], [0.066, 2.57], [0.068, 2.6, '#52645a'], [0.05, 2.625], [0.036, 2.66], [0.036, 2.74], [0.05, 2.79], [0.088, 2.855], [0.125, 2.9], [0.142, 2.935, '#56685d'], [0.142, 2.985], [0.116, 2.995]]), 10)
  for (let i = 0; i < 5; i++) M.en(0, 0, 0, i / 5 * TAU, () => { M.mat('metal', mez(V, '#4f6156', 0.4)); const H = [[2.61, 0.056, 0.012], [2.68, 0.085, 0.026], [2.77, 0.112, 0.03], [2.85, 0.138, 0.018], [2.865, 0.152, 0.003]]; for (let j = 0; j < 4; j++) { const [ya, za, a] = H[j]; const [yb, zb, w] = H[j + 1]; for (const g of [-1, 1]) for (const s of [1, -1]) cara(M, [[0, ya, za + 0.006], [g * a, ya, za - 0.006], [g * w, yb, zb - 0.006], [0, yb, zb + 0.006]], [g * 0.4 * s, -0.3 * s, s]) } }) // hojas de la corona, con su nervio
  // casquillo de latón, globo con el polvo posado arriba y el cerco del agua abajo, y remate
  M.mat('metal', '#6e5f3d').torno([[0.112, 2.992], [0.108, 3.02], [0.098, 3.03]], 10); const g0 = M.nv; opal(M, 0, Y, 0, 0.215, 16)
  for (let i = g0; i < M.nv; i++) { const x = M.pos[i * 3] - M.m[9]; const y = (M.pos[i * 3 + 1] - M.m[10] - Y) / 0.215; const z = M.pos[i * 3 + 2] - M.m[11]; const a = Math.atan2(x, z); const s = Math.max(0, y - 0.45) * 0.55 + Math.max(0, -y - 0.55) * 0.3 + 0.05 * Math.max(0, Math.sin(a * 3 + 1) * Math.cos(y * 4)); const c = mez('#fffaf0', '#a5967b', s); for (let k = 0; k < 3; k++) M.col[i * 3 + k] = c[k] }
  tubos(M, 'metal', T([[0.056, Y + 0.2], [0.056, Y + 0.218], [0.03, Y + 0.236], [0.014, Y + 0.25], [0.022, Y + 0.27, '#56685d'], [0.012, Y + 0.292], [0.002, Y + 0.325]]), 7)
}
