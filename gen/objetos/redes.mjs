// Redes a secar: un paño echado sobre un varal entre dos caballetes de palos cruzados y, al pie, el montón de red con corchos y cabo.
// En la foto 72 la red del «Virgen del Remedio» se ve casi negra: algodón teñido con corteza de pino.
export const id = 'redes'
export const instancia = true
export const huella = [[-2.4, -0.8], [2.4, -0.8], [2.4, 2], [-2.4, 2]]
export const copias = [[0, 0, 0, 0, 1], [4.6, 0, -3.4, 0.5, 1]]
export const vistas = [{ desde: [3.4, 1.65, 6], a: [0, 0.7, 0.3], fov: 48, hora: 10 }, { desde: [-2.6, 1.6, 3.6], a: [0, 0.6, 0.6], fov: 52, hora: 17 }]
const TINTE = k => [0.2 + 0.1 * k, 0.15 + 0.075 * k, 0.125 + 0.06 * k] // de casi negro (seno del pliegue) a pardo (lomo)
const resta = (a, b) => a.map((v, i) => v - b[i]); const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const uni = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
const CORCHO = '#c79f68'
export function construye (M, { azar }) {
  const L = 1.95; const hv = 1.42; const n = M.lod ? 5 : 26
  // caballetes y varal
  M.mat('madera', '#a18a6b'); for (const x of [-L - 0.12, L + 0.12]) { M.tubo([[x, 0, -0.52], [x, hv + 0.16, 0.06]], 0.032, 6); M.tubo([[x + 0.05, 0, 0.52], [x + 0.05, hv + 0.16, -0.06]], 0.032, 6) } M.tubo([[-L - 0.35, hv - 0.03, 0], [0, hv - 0.08, 0], [L + 0.35, hv - 0.03, 0]], 0.034, 6)
  // paño: por cada x, un corte que baja por detrás, pasa el varal y cae por delante
  const f1 = azar() * 6; const f2 = azar() * 6; const pl = x => 0.5 * Math.sin(x * 9 + f1) + 0.3 * Math.sin(x * 17 + f2) + 0.2 * Math.sin(x * 4.1)
  const S = M.lod ? [-1, 0, 1] : [-1, -0.5, -0.06, 0.06, 0.4, 1]
  const pt = (i, s) => { const x = -L + 2 * L * i / n; const y0 = hv - 0.045 - 0.05 * (1 - (x / L) ** 2); const a = Math.abs(s); const largo = s < 0 ? 0.95 + 0.12 * Math.sin(x * 2 + f2) : 1.16 + 0.1 * Math.sin(x * 2.7 + f1); const y = y0 + 0.045 - largo * a; const z = (s < 0 ? -1 : 1) * (a === 0 ? 0 : 0.045 + a * 0.15 + pl(x) * 0.13 * Math.min(1, a * 1.6)); return [x + pl(x + 1) * 0.02 * a, Math.max(0.03, y), z] }
  M.mat('tela', '#5b4335')
  const np = (i, j) => { const a = pt(i - 0.5, S[j]); const b = pt(i + 0.5, S[j]); const c = pt(i, S[Math.max(0, j - 1)]); const d = pt(i, S[Math.min(S.length - 1, j + 1)]); return uni(cruz(resta(d, c), resta(b, a))) } // normal hacia fuera del paño
  const tono = (i, j) => { const x = -L + 2 * L * i / n; return TINTE(Math.max(0, Math.min(1, 0.45 + 0.6 * pl(x) + 0.12 * Math.sin(i * 5.3 + j * 2.1)))) }
  for (let i = 0; i < n; i++) for (let j = 0; j < S.length - 1; j++) {
    const I = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]]; const q = I.map(([a, b]) => pt(a, S[b])); const N = I.map(([a, b]) => np(a, b)); const C = I.map(([a, b]) => tono(a, b)); M.cuad(...q, { ns: N, cs: C })
    if (!M.lod && (j === 0 || j >= S.length - 3)) { const r = l => [l[1], l[0], l[3], l[2]]; M.cuad(...r(q), { ns: r(N).map(v => v.map(w => -w)), cs: r(C) }) }
  }
  // montón
  const m = M.lod ? 6 : 18; const an = M.lod ? 2 : 5; const cx = 0.35; const cz = 1.15; const R = (t) => 1 + 0.16 * Math.sin(t * 3 + f1) + 0.1 * Math.sin(t * 7 + f2)
  const P = (k, r) => { const t = k / m * Math.PI * 2; const q = r / an; const h = r === an ? 0 : 0.42 * (1 - q * q) ** 0.8 * (1 + 0.24 * Math.sin(t * 6 + q * 9 + f1) + 0.16 * Math.cos(t * 2 - q * 14)); return [cx + Math.sin(t) * 1.15 * q * R(t), Math.max(0.005, h), cz + Math.cos(t) * 0.68 * q * R(t)] }
  M.mat('tela', '#5b4335'); const nm = (k, r) => r ? uni(cruz(resta(P(k, Math.min(an, r + 0.5)), P(k, r - 0.5)), resta(P(k + 0.5, r), P(k - 0.5, r)))) : [0, 1, 0]; const tm = (k, r) => TINTE(0.5 + 0.4 * Math.sin((k % m) * 2.4 + r * 1.9) + 0.1 * Math.sin((k % m) * 5 - r))
  for (let k = 0; k < m; k++) for (let r = 0; r < an; r++) { const I = r ? [[k, r], [k, r + 1], [k + 1, r + 1], [k + 1, r]] : [[k, 1], [k + 1, 1], [k + 1, 0], [k, 0]]; M.cuad(...I.map(([a, b]) => P(a, b)), { ns: I.map(([a, b]) => nm(a, b)), cs: I.map(([a, b]) => tm(a, b)) }) }
  if (M.lod) return
  // relinga de corchos, que asoma del montón y corre por el borde del paño
  const co = (p, g) => M.en(...p, g, () => M.gira('x', Math.PI / 2, () => M.mat('madera', CORCHO).cilindro(0, -0.035, 0, 0.045, 0.035, 0.045, 5, { suelo: true })))
  for (let i = 0; i < 9; i++) { const t = 0.6 + i * 0.5; const q = 3.2 + 1.3 * Math.sin(i * 0.8); const k = t / 6.2832 * m; const p = P(k, q); co([p[0], p[1] + 0.035, p[2]], t + 1.4) }
  M.mat('tela', '#b59b6d').tubo(Array.from({ length: 17 }, (_, i) => { const p = pt(i * n / 16, 1); return [p[0], p[1], p[2] + 0.015] }), 0.012, 3); for (let i = 1; i < 16; i += 3) { const p = pt(i * n / 16, 1); co([p[0], p[1], p[2] + 0.02], Math.PI / 2) }
  M.mat('tela', '#b59b6d').tubo(Array.from({ length: 28 }, (_, i) => { const t = i * 0.72; const r = 0.13 + 0.006 * i; return [-1.35 + Math.sin(t) * r, 0.02 + 0.028 * Math.floor(i / 12) % 0.06, 1.05 + Math.cos(t) * r] }), 0.019, 3) // cabo adujado
}
