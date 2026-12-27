// Balón de cuero de 18 paños, como los de la época. Radio 11 cm; origen en el suelo.
export const id = 'balon'
export const instancia = true
export const huella = [[-0.11, -0.11], [0.11, -0.11], [0.11, 0.11], [-0.11, 0.11]]
export const vistas = [{ desde: [0.35, 0.45, 0.6], a: [0, 0.11, 0], fov: 40, hora: 16 }, { desde: [-1, 1.4, 1.5], a: [0, 0.1, 0], fov: 40, hora: 11 }]
export function construye (M) {
  const R = 0.11; if (M.lod) { M.mat('liso', '#96602f').esfera(0, R, 0, R, 6); return }
  const X = [-1, -0.36, -0.3, 0.3, 0.36, 1].map(v => Math.tan(v * Math.PI / 4)); const Y = [-1, -0.35, 0.35, 1].map(v => Math.tan(v * Math.PI / 4)) // cada cara del cubo, tres tiras con su costura
  const C = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]]]
  for (const [u, v, w] of C) for (const s of [1, -1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const p = (a, b) => { const q = [0, 1, 2].map(k => u[k] * a * s + v[k] * b + w[k] * s); const l = Math.hypot(...q); return q.map(e => e / l) }; const q = [p(X[i], Y[j]), p(X[i + 1], Y[j]), p(X[i + 1], Y[j + 1]), p(X[i], Y[j + 1])]; const cos = i % 2; M.mat('liso', cos ? '#3f2816' : ['#a56d38', '#9a6331', '#ad7540'][i >> 1]).cuad(...q.map(e => [e[0] * R, e[1] * R + R, e[2] * R]), { ns: q }) }
}
