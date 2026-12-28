// Mojón kilométrico de carretera, de hormigón encalado y cabeza redonda pintada, como los franceses que se extendieron a todo Marruecos. Va FIJO. op: a, b = textos de las dos caras (clave de CARA); cab: color de la cabeza; s, uso, inc
import { azar as semilla } from '../malla.mjs'
import { Lienzo, opera, mancha, palabra, mezcla, letrero, texto, vejez, rect } from './_chapa.mjs'
export const id = 'mojon'
export const instancia = true
export const huella = [[-0.2, -0.14], [0.2, -0.14], [0.2, 0.14], [-0.2, 0.14]]
export const vistas = [{ desde: [0.7, 1.5, 1.7], a: [0, 0.4, 0], fov: 40, hora: 16 }, { desde: [-0.9, 1.4, 1.3], a: [0, 0.35, 0], fov: 40, hora: 10 }]
const CARA = { alhucemas: ['الحسيمة', 'AL HOCEIMA', '1 km'], ajdir: ['أجدير', 'AJDIR', '7 km'] }
const pinta = t => (g, w, h) => { const [ar, la, km] = CARA[t]; const T = '#2b2d2e'; g.fillStyle = CAL; g.fillRect(0, 0, w, h); texto(g, ar, w * 0.16, h * 0.09, w * 0.68, h * 0.26, 'kufi', T); texto(g, la, w * 0.09, h * 0.44, w * 0.82, h * 0.2, 'palo', T); texto(g, km, w * 0.28, h * 0.71, w * 0.44, h * 0.17, 'fina', T); vejez(g, w, h, semilla('moj' + t), { n: 0, claro: '#f4f0e4' }); const q = g.createLinearGradient(0, h * 0.6, 0, h); q.addColorStop(0, '#8a735200'); q.addColorStop(1, '#8a735238'); g.fillStyle = q; g.fillRect(0, h * 0.6, w, h * 0.4) }
const CAL = '#e6e3da'; const W = 0.19; const D = 0.12; const YC = 0.6
export function construye (M, { op = {} }) {
  const cab = op.cab || '#a33226'; const az = semilla(op.s || 'mojon'); const uso = +(op.uso ?? 0.5); const inc = op.inc || [az.entre(-2, 2), az.entre(-2.5, 2.5)]; const gr = Math.PI / 180
  const n = M.lod ? 4 : 8; const arco = Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI; return [Math.cos(a) * W, YC + Math.sin(a) * W] }); const b = [[-W, -0.15], [W, -0.15], ...arco]; const YR = 0.5
  M.gira('x', inc[0] * gr, () => M.gira('z', inc[1] * gr, () => {
    if (M.lod) { for (const g of [0, Math.PI]) M.en(0, 0, 0, g, () => { M.mat('cal', '#ddd8ca').cuad([-W, -0.1, D], [W, -0.1, D], [W, YR, D], [-W, YR, D]); M.mat('cal', cab).cuad([-W, YR, D], [W, YR, D], [W * 0.7, YC + W * 0.75, D], [-W * 0.7, YC + W * 0.75, D]); M.mat('cal', '#ddd8ca').cuad([W, -0.1, D], [W, -0.1, -D], [W, YR, -D], [W, YR, D]); M.mat('cal', cab).cuad([W, YR, D], [W, YR, -D], [W * 0.7, YC + W * 0.75, -D], [W * 0.7, YC + W * 0.75, D]) }); M.mat('cal', cab).cuad([-W * 0.7, YC + W * 0.75, D], [W * 0.7, YC + W * 0.75, D], [W * 0.7, YC + W * 0.75, -D], [-W * 0.7, YC + W * 0.75, -D]); return }
    const e = 0.014; const B = b.map(([x, y]) => { const l = y > YC ? 1 - e / W : 1; return y > YC ? [x * l, YC + (y - YC) * l] : [x - Math.sign(x) * e, y] }); const roto = [az() * 1.2 + 0.3, az() < 0.5 ? -1 : 1] // una esquina comida
    const tono = (c, x, y) => mezcla(c, '#8a7352', Math.max(0, 1 - Math.max(0, y) / 0.28) ** 1.5 * 0.75)
    for (const [g, t] of [[0, op.a ?? 'alhucemas'], [Math.PI, op.b ?? 'ajdir']]) M.en(0, 0, 0, g, () => {
      const L = new Lienzo([B], CAL); L.encima(opera('intersection', rect(-1, YR, 1, 2), [B]), cab);  if (!g && op.num !== 0) L.encima(palabra('P 39', 0, YC + 0.035, 0.1, { ancho: 0.8, s: 0.105 }), CAL); const k = Math.round(1 + uso * 2); for (let i = 0; i < k; i++) { const p = i ? B[2 + Math.floor(az() * (B.length - 2))] : [B[2][0] * roto[1] * (g ? -1 : 1), 0.1 + roto[0] * 0.25]; L.encima(opera('intersection', mancha(az, p[0], p[1], 0.022 + az() * 0.04, 8, 0.45), [B]), '#9b9384') }
      const m = [-W + e, 0.17, W - e, YR]; if (t) L.quita(rect(...m)); M.mat('cal', '#ffffff'); L.pon(M, (x, y) => [[x, y, D], [0, 0, 1], [x, y]], tono); if (t) letrero(M, [[m[0], m[1], D], [m[2], m[1], D], [m[2], m[3], D], [m[0], m[3], D]], 'mojon ' + t, 1.05, pinta(t), '#fbfaf6')
    })
    M.mat('cal', '#ffffff'); const c = (y, k) => tono(k ? cab : CAL, 0, y); const lado = (p, q, k) => { const N = v => { const a = v[1] > YC ? [v[0] / W, (v[1] - YC) / W] : [Math.sign(v[0]), 0]; return a }; const [np, nq] = [N(p), N(q)]; const P = v => { const a = N(v); return [v[0] - a[0] * e, v[1] - a[1] * e] }; const [P1, Q1] = [P(p), P(q)]; const cs = [c(p[1], k), c(q[1], k), c(q[1], k), c(p[1], k)]; const f = (z0, z1, a, b, d, h, s0, s1) => M.cuad([...a, z0], [...b, z0], [...d, z1], [...h, z1], { cs, ns: [[...np, s0], [...nq, s0], [...nq, s1], [...np, s1]] }); f(-D + e, D - e, p, q, q, p, 0, 0); f(D - e, D, p, q, Q1, P1, 0, 1); f(-D, -D + e, P1, Q1, q, p, -1, 0) }
    lado([W, -0.15], [W, 0.25], 0); lado([W, 0.25], [W, YR], 0); lado([W, YR], [W, YC], 1); for (let i = 0; i < n; i++) lado(arco[i], arco[i + 1], 1); lado([-W, YC], [-W, YR], 1); lado([-W, YR], [-W, 0.25], 0); lado([-W, 0.25], [-W, -0.15], 0)
  }))
}
