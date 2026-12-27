// Red tendida a secar en el suelo del muelle: una banda larga y arrugada, teñida de pardo con corteza de pino, con la relinga de corchos a un lado y la de plomos al otro (muelle de la foto 72; el tendido en el suelo es inventado, pero era lo corriente).
export const id = 'red_seca'
export const instancia = true
export const variantes = 2 // 0: parda, casi negra · 1: rojiza, más clara
export const huella = [[-3, -1.3], [3, -1.3], [3, 1.3], [-3, 1.3]]
export const vistas = [{ desde: [2.6, 1.65, 4.2], a: [0, 0, 0.1], fov: 52, hora: 10 }, { desde: [-2.6, 1.6, -2.4], a: [-0.3, 0, 0], fov: 55, hora: 17 }]
const res = (a, b) => a.map((v, i) => v - b[i]); const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const uni = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
export function construye (M, { azar, op = {} }) {
  const v = +op.variante || 0; const f = [azar() * 6, azar() * 6, azar() * 6]; const lej = M.lod; const nx = lej ? 9 : 46; const nz = lej ? 2 : 10
  const eje = x => 0.22 * Math.sin(x * 0.9 + f[0]) + 0.08 * Math.sin(x * 2.3 + f[1]); const semi = x => (0.92 + 0.14 * Math.sin(x * 1.7 + f[2]) + 0.06 * Math.sin(x * 4.1)) * Math.min(1, Math.sqrt(Math.max(0, 1 - (Math.abs(x) / 2.92) ** 9)) + 0.12)
  const alto = (x, t) => { const p = 11 * x + 2.4 * Math.sin(t * 2.6 + x * 0.8 + f[0]) + 1.2 * Math.sin(x * 2 + f[1]); const q = 11 * t + 1.6 * Math.sin(x * 1.9 + f[2]); return Math.max(0, 0.055 + 0.05 * Math.sin(p) + 0.028 * Math.sin(p * 1.9 + q) + 0.03 * Math.sin(q) + 0.05 * Math.exp(-(((x - 1.1) / 0.6) ** 2) - ((t - 0.1) / 0.5) ** 2)) * (1 - Math.abs(t) ** 6) + 0.012 }
  const P = (i, j) => { const x = -2.9 + 5.8 * i / nx; const t = -1 + 2 * j / nz; return [x + 0.05 * Math.sin(t * 5 + i), alto(x, t) * (lej ? 0.8 : 1), eje(x) + t * semi(x)] }
  const N = (i, j) => { const a = P(Math.max(0, i - 0.5), j); const b = P(Math.min(nx, i + 0.5), j); const c = P(i, Math.max(0, j - 0.4)); const d = P(i, Math.min(nz, j + 0.4)); return uni(cruz(res(d, c), res(b, a))) }
  const T = v ? [[0.30, 0.17, 0.12], [0.26, 0.15, 0.10]] : [[0.17, 0.125, 0.10], [0.17, 0.13, 0.11]]; const C = (i, j) => { const [, y] = P(i, j); const k = Math.min(1.1, y / 0.11) ** 1.4 + 0.22 * Math.sin(i * 5.3 + j * 2.9) + 0.16 * Math.sin(i * 2.1 - j * 4.7); return T[0].map((a, q) => a + T[1][q] * k) }
  M.mat('tela', '#5b4335'); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const I = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]]; const q = I.map(a => P(...a)); M.cuad(...q, { ns: I.map(a => N(...a)), cs: I.map(a => C(...a)), uv: q.map(p => [p[0] * 1.6, p[2] * 1.6]) }) }
  if (lej) return
  for (let k = 0; k < 11; k++) { const t0 = -0.85 + k * 0.17; const x0 = -2.7 + azar() * 1.6; const l = 2.2 + azar() * 2; const h = azar() * 6; const g = azar(); M.mat('tela', g > 0.6 ? '#7d5f4b' : g > 0.3 ? '#4a372c' : '#66503f').tubo(Array.from({ length: 17 }, (_, i) => { const x = Math.min(2.7, x0 + l * i / 16); const t = Math.max(-0.93, Math.min(0.93, t0 + 0.13 * Math.sin(i * 0.9 + h) + 0.05 * Math.sin(i * 2.3))); return [x, alto(x, t) + 0.006, eje(x) + t * semi(x)] }), 0.013, 3) } // dobleces de la malla, más claros
  const borde = (t, s) => Array.from({ length: 30 }, (_, i) => { const x = -2.85 + 5.7 * i / 29; return [x, 0.03, eje(x) + s * semi(x) * (0.97 + 0.03 * Math.sin(i * 1.9)) + t] })
  M.mat('tela', '#b59b6d').tubo(borde(0, 1), 0.012, 3); M.tubo(borde(0, -1), 0.013, 3)
  const c = borde(0, 1); for (let i = 1; i < 29; i += 2) M.en(c[i][0], 0.045, c[i][2], Math.PI / 2 + 0.3 * Math.sin(i * 2.1), () => M.gira('x', Math.PI / 2, () => M.mat('madera', i % 6 === 1 ? '#a8663a' : '#c79f68').cilindro(0, -0.035, 0, 0.045, 0.035, 0.045, 6, { suelo: true })))
  const p = borde(0, -1); M.mat('liso', '#5e6163'); for (let i = 1; i < 29; i += 2) M.caja(p[i][0] - 0.03, 0.02, p[i][2] - 0.018, p[i][0] + 0.03, 0.05, p[i][2] + 0.018, 'b')
  M.mat('tela', '#b59b6d').tubo(Array.from({ length: 30 }, (_, i) => { const t = i * 0.7; const r = 0.14 + 0.005 * i; return [2.35 + Math.sin(t) * r, 0.02 + (Math.floor(i / 10) % 3) * 0.03, 1.02 + Math.cos(t) * r] }), 0.018, 3) // cabo adujado
}
