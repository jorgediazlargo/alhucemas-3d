// Caseta de baño de lona a rayas sobre armazón de palos, con techo a cuatro aguas, faldón en ondas y cortina recogida.
import { variante, tela, disco } from './_mueble.mjs'
export const id = 'caseta_playa'
export const instancia = true
export const variantes = 3
export const huella = [[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]]
export const vistas = [{ desde: [2.2, 1.6, 3.6], a: [0, 1.15, 0], fov: 50, hora: 16 }, { desde: [-2.4, 2.4, -2.6], a: [0, 1.2, 0], fov: 50, hora: 11 }]
export function construye (M, { op }) {
  const [A, B] = [['#2f6ea6', '#f4eedd'], ['#c2402e', '#f4eedd'], ['#3f8b62', '#f3e6bd']][variante(op, 3)]; const W = 0.68; const H = 1.92; const lej = M.lod; const n = lej ? 3 : 10
  const ray = i => i % 2 ? B : A
  for (let k = 0; k < 4; k++) M.en(0, 0, 0, k * Math.PI / 2, () => {
    if (k) tela(M, (u, v) => { const s = Math.sin(v * Math.PI) * Math.sin(u * Math.PI); return [(u * 2 - 1) * W, 0.02 + (H - 0.02) * v, W - 0.05 * s + (1 - v) * 0.04] }, n, lej ? 1 : 3, ray)
    else { // delante: paño fijo a la derecha, cortina recogida a la izquierda y el fondo oscuro
      const g = (x0, x1, m, o) => tela(M, (u, v) => [x0 + (x1 - x0) * u - o * Math.sin(v * Math.PI) * u, 0.02 + (H - 0.02) * v, W - 0.015 + 0.028 * Math.sin(u * m * Math.PI)], m, lej ? 1 : 4, ray); if (lej) { g(-W, -0.3, 1, 0); g(0.2, W, 2, 0); M.mat('liso', '#3a352c').cuad([-0.3, 0.02, W - 0.12], [0.2, 0.02, W - 0.12], [0.2, H, W - 0.12], [-0.3, H, W - 0.12]) } else { g(-W, -0.26, 6, 0.2); g(0.22, W, 4, 0) }
    }
    if (lej) { M.mat('tela', [1, 3, 5].map(i => (parseInt(A.slice(i, i + 2), 16) * 0.42 + parseInt(B.slice(i, i + 2), 16) * 0.58) / 255)).tri([-W - 0.05, H, W + 0.05], [W + 0.05, H, W + 0.05], [0, H + 0.52, 0]); M.mat('tela', A).caja(-W - 0.05, H - 0.13, W + 0.03, W + 0.05, H, W + 0.05, 'idatb'); return }
    for (let i = 0; i < n; i++) { // techo: rayas que suben hasta la limatesa
      const P = (t, q) => { const w = (W + 0.05) * (1 - q); return [t, H + 0.52 * q - 0.05 * Math.sin(q * Math.PI), w] }; const x = i => (W + 0.05) * (i / n * 2 - 1); const a = x(i); const b = x(i + 1); const q = t => 1 - Math.abs(t) / (W + 0.05); M.mat('tela', ray(i)); const L = 3; for (let j = 0; j < L; j++) { const c = [P(a, q(a) * j / L), P(b, q(b) * j / L), P(b, q(b) * (j + 1) / L), P(a, q(a) * (j + 1) / L)]; if (i === 0) { M.tri(c[0], c[1], c[2]); M.tri(c[1], c[0], c[2]) } else if (i === n - 1) { M.tri(c[0], c[1], c[3]); M.tri(c[1], c[0], c[3]) } else { M.cuad(...c); M.cuad(c[1], c[0], c[3], c[2]) } }
      tela(M, (u, v) => [a + (b - a) * u, H - 0.13 * (0.45 + 0.55 * Math.sin(Math.min(1, Math.max(0, u)) * Math.PI)) * (1 - v) + 0.002, W + 0.055], 3, 1, () => ray(i + 1))
    }
    M.mat('madera', '#c8b48a').cilindro(W - 0.03, -0.2, W - 0.03, 0.02, H, 0.018, 5, { tapa: false }); M.mat('tela', '#cbb88c').tubo([[W, H - 0.02, W], [W + 0.42, 0.02, W + 0.42]], 0.006, 3); M.mat('madera', '#8a6a42').cilindro(W + 0.42, -0.1, W + 0.42, 0.014, 0.1, 0.018, 4)
  })
  if (lej) return; M.mat('madera', '#c8b48a').torno([[0.025, H + 0.49], [0.03, H + 0.56], [0, H + 0.64]], 6); M.mat('tela', '#cdb27a'); M.cuad([-0.55, 0.02, 0.6], [0.55, 0.02, 0.6], [0.55, 0.02, -0.55], [-0.55, 0.02, -0.55]); M.mat('madera', '#8f6d45').caja(-0.4, 0.4, -0.6, 0.4, 0.44, -0.3); for (const s of [-0.34, 0.3]) M.caja(s, 0, -0.55, s + 0.04, 0.4, -0.35, 'ab'); void disco
}
