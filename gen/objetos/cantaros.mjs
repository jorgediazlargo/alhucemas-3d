// Tinajas y cántaros de barro del Rif, con asas y alguna faja pintada, apoyados unos en otros.
import { disco } from './_mueble.mjs'
export const id = 'cantaros'
export const instancia = true
export const huella = [[-0.75, -0.4], [0.75, -0.4], [0.75, 0.5], [-0.75, 0.5]]
export const vistas = [{ desde: [1, 1.5, 2.1], a: [0, 0.35, 0], fov: 50, hora: 16 }, { desde: [-0.9, 1.3, 1], a: [0, 0.35, 0], fov: 55, hora: 11 }]
const PER = { // perfiles [radio, altura]; se escalan
  tinaja: [[0.13, 0], [0.2, 0.12], [0.285, 0.34], [0.29, 0.5], [0.22, 0.68], [0.15, 0.75], [0.15, 0.78], [0.185, 0.82], [0.175, 0.835], [0.13, 0.8], [0.12, 0.7]],
  cantaro: [[0.085, 0], [0.14, 0.08], [0.175, 0.2], [0.16, 0.31], [0.08, 0.41], [0.05, 0.46], [0.052, 0.51], [0.075, 0.545], [0.066, 0.55], [0.038, 0.5], [0.036, 0.44]],
  olla: [[0.09, 0], [0.16, 0.07], [0.18, 0.15], [0.15, 0.23], [0.125, 0.255], [0.15, 0.285], [0.14, 0.29], [0.11, 0.25], [0.12, 0.2]]
}
function suave (p, hasta) { const o = []; for (let i = 0; i < p.length - 1; i++) { o.push(p[i]); if (i >= hasta) continue; const a = p[Math.max(0, i - 1)]; const b = p[i]; const c = p[i + 1]; const d = p[i + 2]; o.push([0, 1].map(k => (9 * (b[k] + c[k]) - a[k] - d[k]) / 16)) } o.push(p[p.length - 1]); return o } // la panza, con el doble de puntos
function vasija (M, t, c, { asas = 1, faja, e = 1 } = {}) {
  const p = PER[t].map(q => q.map(v => v * e)); if (M.lod) { M.mat('liso', c).torno([p[0], p[2], [p[4][0] * 1.05, p[4][1]], p[7]], 10); return }
  const n = t === 'tinaja' ? 16 : 14; const q = suave(p, 4); M.mat('cal_vieja', c); const v0 = M.nv; M.torno(q, n)
  if (faja) { const f = [1, 3, 5].map(i => parseInt(faja.slice(i, i + 2), 16) / 255); const J = q.length - 1; for (let i = 0; i < n; i++) for (let j = 0; j < J; j++) if (q[j][1] > p[3][1] * 0.8 && q[j + 1][1] < p[3][1] * 1.2) for (let k = 0; k < 4; k++) for (let e = 0; e < 3; e++) M.col[(v0 + (i * J + j) * 4 + k) * 3 + e] = f[e] } // faja pintada: se tiñen sus vértices
  M.mat('liso', '#2b1a12'); disco(M, 0, p[p.length - 1][1] + 0.002, 0, p[p.length - 1][0], n)
  M.mat('cal_vieja', c); const top = t === 'cantaro' ? [p[6], p[4], p[3]] : [p[4], p[3], p[2]]; for (let i = 0; i < asas; i++) M.en(0, 0, 0, i * Math.PI + 0.6, () => { const [a, b, d] = top; const g = 0.05 * e; M.tubo(t === 'cantaro' ? [[0, a[1] - 0.01, a[0]], [0, a[1] + 0.005, a[0] + g], [0, b[1] + 0.02, b[0] + g * 1.6], [0, (b[1] + d[1]) / 2, d[0] + g * 0.7], [0, d[1], d[0] - 0.01]] : [[0, a[1], a[0] - 0.01], [0, a[1], a[0] + g], [0, (a[1] + b[1]) / 2, b[0] + g], [0, b[1], b[0] - 0.005]], 0.013 * e, 5) })
}
export function construye (M) {
  M.en(-0.4, 0, -0.08, 0.3, () => vasija(M, 'tinaja', '#b0673f', { asas: 2 })); M.en(0.22, 0, -0.14, 1.2, () => vasija(M, 'tinaja', '#bd7a4d', { asas: 2, e: 0.8, faja: '#7a3b22' }))
  M.en(-0.02, 0, 0.22, 0.4, () => vasija(M, 'cantaro', '#c48a5c', { faja: '#5a2d1c' })); M.en(0.56, 0, 0.12, 2.4, () => vasija(M, 'cantaro', '#b56c44', { e: 0.9 }))
  if (!M.lod) M.en(0.38, 0.14, 0.38, 1, () => M.gira('x', 1.38, () => M.en(0, -0.2, 0, 0, () => vasija(M, 'cantaro', '#a9603a', { e: 0.8 })))) // uno tumbado
  M.en(-0.32, 0, 0.38, 0, () => vasija(M, 'olla', '#9c5634', { asas: 2 }))
}
