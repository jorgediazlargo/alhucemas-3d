// Papelera de listones colgada de su poste. INVENTADA para 1965: la única que sale en las fotos es de 2018 (32), también de listones. op: color, lleno 0-1, incl, semilla
import { tinta, mancha, mez, pasa, suelo, num, clavo, luz } from './_viejo.mjs'
import { disco } from './_mueble.mjs'
export const id = 'papelera'
export const instancia = true
export const huella = [[-0.2, -0.12], [0.2, -0.12], [0.2, 0.4], [-0.2, 0.4]]
export const vistas = [{ desde: [1, 1.5, 1.7], a: [0, 0.55, 0.1], fov: 42, hora: 16, foto: 32 }, { desde: [-0.8, 1.6, -0.9], a: [0, 0.55, 0.1], fov: 48, hora: 11 }]
const TAU = Math.PI * 2
export function construye (M, { op = {}, azar }) {
  if (M.lod) return; const s = num(op, 'semilla', Math.floor(azar() * 90)); const f = mancha(s); const f2 = mancha(s + 5); const S = suelo(op); const V = op.color || '#5f7a60'; const N = '#3c4340'
  const hierro = (p, n, c) => mez(mez(c, '#7c7d72', 0.4 * f(p[0], p[1], p[2], 0.15)), '#74492f', 0.7 * pasa(0.16, 0.01, p[1] - S(0, 0)) + 0.5 * pasa(0.52, 0.72, f2(p[0], p[1], p[2], 0.08)))
  M.gira('z', num(op, 'incl', 0.02), () => {
    tinta(M, () => M.mat('hormigon', '#a39a8a').torno([[0.12, Math.min(0, S(0.1, 0), S(-0.1, 0), S(0, 0.1), S(0, -0.1)) - 0.04], [0.105, 0.012], [0.03, 0.024]], 8), (p, n, c) => mez(c, '#7d725e', 0.6 * f(p[0], p[1], p[2], 0.09)))
    tinta(M, () => { M.mat('metal', N).tubo([[0, -0.05, 0], [0, 0.2, 0], [0, 0.98, 0]], 0.026, 7); M.torno([[0.027, 0.975], [0.034, 0.985], [0.024, 1.005], [0, 1.012]], 7); for (const y of [0.46, 0.8]) { M.caja(-0.034, y - 0.02, -0.032, 0.034, y + 0.02, 0.045, ''); clavo(M, 0, y, -0.033, 0.012, 0.007, 4, '-z') } }, hierro)
    M.en(0, 0, 0.215, 0, () => M.gira('x', num(op, 'cae', 0.03), () => { const n = 12; const r = y => 0.142 + (y - 0.42) * 0.07
      for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; const y0 = 0.41 + (azar() - 0.5) * 0.012; const y1 = 0.865 + (azar() - 0.5) * 0.016; const w = 0.031 - azar() * 0.003; const t = azar(); M.en(0, 0, 0, a, () => { const c = p => mez(luz(mez(V, '#b9bda6', 0.1 + 0.35 * t), 0.95), '#a1937c', 0.75 * pasa(0.5, 0.72, f(p[0] * 3 + i, p[1] * 0.7, i, 0.16) + 0.2 * pasa(0.8, 0.87, p[1]))); M.mat('madera'); const q = (x, y, z) => [x, y, r(y) + z]; const cq = (A, B, C, D) => M.cuad(A, B, C, D, { cs: [A, B, C, D].map(c) }); for (const [a0, a1] of [[y0, 0.64], [0.64, y1]]) cq(q(-w, a0, 0.012), q(w, a0, 0.012), q(w, a1, 0.012), q(-w, a1, 0.012)); cq(q(w, y0, 0), q(-w, y0, 0), q(-w, y1, 0), q(w, y1, 0)); cq(q(-w, y1, 0.012), q(w, y1, 0.012), q(w, y1, 0), q(-w, y1, 0)); cq(q(w, y0, 0.012), q(w, y0, 0), q(w, y1, 0), q(w, y1, 0.012)); cq(q(-w, y0, 0), q(-w, y0, 0.012), q(-w, y1, 0.012), q(-w, y1, 0)) }) }
      tinta(M, () => { M.mat('metal', N); for (const y of [0.48, 0.79]) { const R = r(y) + 0.016; M.torno([[R, y - 0.014], [R, y + 0.014]], 12, { desde: TAU / 24 }) } }, hierro); M.mat('liso', '#2a251e'); disco(M, 0, 0.44, 0, 0.14, 12)
      const l = num(op, 'lleno', 0.5); for (let i = 0; i < Math.round(l * 7); i++) M.en((azar() - 0.5) * 0.14, 0.52 + l * 0.2 + i * 0.012, (azar() - 0.5) * 0.14, azar() * 6, () => M.gira('x', (azar() - 0.5) * 1.2, () => { M.mat('liso', ['#cfc7b2', '#b9ad90', '#a8563f', '#d8d2c0', '#7f8f93'][i % 5]); const a = [-0.06, 0, 0.05]; const b = [0.055, 0.012, 0.06]; const c = [0.05, -0.012, -0.05]; const d = [-0.05, 0.014, -0.045]; M.cuad(a, b, c, d); M.cuad(d, c, b, a) }))
    }))
  })
}
