// El burro de burro-gris.glb con albarda y serones de esparto: con cántaros (variante 0) o con leña (variante 1, id «burro_cargado:1»).
import { pon, huella as huellaDe } from '../modelos.mjs'
export const id = 'burro_cargado'; export const instancia = true; export const quieto = true
export const variantes = 2
export const huellaModelo = () => huellaDe('burro')
export const vistas = [{ desde: [2.3, 1.6, 1.7], a: [0, 0.8, 0], fov: 42, hora: 10.5 }, { desde: [-2.2, 1.65, -1.6], a: [0, 0.8, 0], fov: 42, hora: 16.5 }]
const CX = -0.065 // eje del lomo
const PLEITA = [[0.62, 0.53, 0.38], [0.55, 0.47, 0.33], [0.59, 0.5, 0.35], [0.52, 0.44, 0.31]]
export function construye (M, { azar, op = {} }) {
  pon(M, 'burro'); const lena = +op.variante === 1; const L = M.lod
  // aro sobre el lomo: ángulo 0 = arriba; anchura w y altura h medidas desde el centro del cuerpo
  const lomo = (a, r, z) => [CX + Math.sin(a) * (0.2 + r), 0.765 + Math.cos(a) * (0.2 + r) * (Math.cos(a) > 0 ? 1 : 0.85), z]
  const manta = (r, z0, z1, A, franjas, n) => { const s = 2 * A / n; const nr = a => [Math.sin(a), Math.cos(a), 0]; franjas.forEach(([c, u0, u1, capa]) => { M.mat(capa || 'tela', c); const a0 = z0 + (z1 - z0) * u0; const a1 = z0 + (z1 - z0) * u1; for (let i = 0; i < n; i++) { const a = -A + i * s; const b = a + s; M.cuad(lomo(a, r, a1), lomo(b, r, a1), lomo(b, r, a0), lomo(a, r, a0), { ns: [nr(a), nr(b), nr(b), nr(a)] }) } }) 
    if (L) return; M.mat('tela', franjas[0][0]); for (let i = 0; i < n; i++) { const a = -A + i * s; const b = a + s; M.cuad(lomo(a, r - 0.05, z1), lomo(b, r - 0.05, z1), lomo(b, r, z1), lomo(a, r, z1)); M.cuad(lomo(b, r - 0.05, z0), lomo(a, r - 0.05, z0), lomo(a, r, z0), lomo(b, r, z0)) } }
  manta(0.035, -0.5, 0.13, 1.75, L ? [['#7a4339', 0, 1]] : [['#7a4339', 0, 0.12], ['#e2d8c2', 0.12, 0.2], ['#39404f', 0.2, 0.27], ['#e2d8c2', 0.27, 0.73], ['#39404f', 0.73, 0.8], ['#e2d8c2', 0.8, 0.88], ['#7a4339', 0.88, 1]], L ? 4 : 12) // manta de lana a rayas
  if (!L) { // albarda: dos rollos de paja forrados de arpillera, con los fustes delante y detrás
    manta(0.085, -0.43, 0.06, 1.05, [['#8f7f63', 0, 1]], 10)
    for (const z of [-0.43, 0.06]) M.mat('tela', '#7d6d53').tubo(Array.from({ length: 11 }, (_, i) => lomo(-1.12 + i * 0.224, 0.085, z)), i => 0.034 + 0.008 * Math.sin(i * 1.9), 6)
    M.mat('tela', '#6e5a3c').tubo(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * 6.2832; const p = lomo(a, 0.05, -0.02); return [p[0], Math.max(p[1], 0.605), p[2]] }), 0.014, 4) // cincha
    M.tubo(Array.from({ length: 11 }, (_, i) => { const a = -1.75 + i * 0.35; return [CX + 0.01 + Math.sin(a) * 0.215, 0.85 - 0.02 * Math.cos(a), -0.44 - Math.cos(a) * 0.285] }), 0.013, 4) // ataharre
  }
  if (lena) { // dos haces de leña atados y otro encima
    const haz = (x, y, z, n, r, l) => M.en(x, y, z, 0, () => { for (let i = 0; i < n; i++) { const a = i * 2.4; const q = r * Math.sqrt((i + 0.4) / n); const dl = (azar() - 0.5) * 0.24; const g = (azar() - 0.5) * 0.09; const X = Math.sin(a) * q; const Y = Math.cos(a) * q; const R = 0.021 + azar() * 0.014; const c = 0.75 + azar() * 0.45; M.mat('corteza', [0.46 * c, 0.41 * c, 0.36 * c]).tubo([[X - g, Y - g * 0.6, -l / 2 + dl], [X + (azar() - 0.5) * 0.03, Y + (azar() - 0.5) * 0.03, dl], [X + g, Y + g, l / 2 + dl]], L ? 0.05 : R, 5); if (!L) for (const s of [-1, 1]) M.mat('madera', '#cdae7c').gira('x', s * Math.PI / 2, () => M.poligono(Array.from({ length: 5 }, (_, k) => [Math.sin(k * 1.2566) * R, Math.cos(k * 1.2566) * R]), 0), [X + s * g, Y + (s > 0 ? g : -g * 0.6), s * l / 2 + dl]) }
      if (!L) for (const zz of [-0.24, 0.24]) M.mat('tela', '#a3937a').tubo(Array.from({ length: 13 }, (_, i) => [Math.sin(i * 0.5236) * (r + 0.014), Math.cos(i * 0.5236) * (r + 0.014), zz + Math.sin(i) * 0.01]), 0.009, 3) })
    const n = L ? 5 : 21; haz(CX + 0.4, 0.86, -0.18, n, 0.14, 0.95); haz(CX - 0.4, 0.85, -0.17, n, 0.14, 0.98); haz(CX, 1.17, -0.18, L ? 4 : 13, 0.11, 0.86); return }
  // serones
  const n = L ? 6 : 16; const B = L ? [0, 1] : [0, 0.2, 0.4, 0.6, 0.8, 1]
  for (const s of [-1, 1]) {
    const cx = CX + s * 0.41; const cz = -0.18; const P = (k, t, d = 0) => { const a = (k + 0.5) / n * Math.PI * 2; const q = 0.62; const f = v => Math.sign(v) * Math.abs(v) ** q; const p = Math.min(1, 0.72 + 0.34 * Math.sin(Math.min(1, t * 1.6) * 1.57)); return [cx + f(Math.sin(a)) * (0.145 * p - d), 0.53 + t * 0.47 + 0.018 * Math.cos(a * 2) * t, cz + f(Math.cos(a)) * (0.34 * p - d)] }
    const N = k => { const a = (k + 0.5) / n * Math.PI * 2; return [Math.sin(a), 0.05, Math.cos(a)] }
    for (let j = 0; j < B.length - 1; j++) for (let k = 0; k < n; k++) { const v = 0.93 + 0.14 * azar(); M.mat('tela', PLEITA[(j * 3) % 4].map(q => q * v * (0.78 + 0.06 * j))); const y0 = B[j]; const y1 = B[j + 1]; M.cuad(P(k, y0), P(k + 1, y0), P(k + 1, y1), P(k, y1), { ns: [N(k), N(k + 1), N(k + 1), N(k)] }) }
    M.mat('tela', '#8f7242').poligono(Array.from({ length: n }, (_, k) => { const p = P(k, 0); return [p[0], p[2]] }), 0.53, true)
    if (L) { M.mat('revoco', '#967053').poligono(Array.from({ length: n }, (_, k) => { const p = P(k, 1); return [p[0], p[2]] }), 0.98); for (const z of [-0.33, -0.02]) M.cilindro(cx, 0.95, z, 0.1, 1.17, 0.04, 6); continue }
    for (let j = 1; j < 5; j++) M.mat('tela', '#6f5f42').tubo(Array.from({ length: n + 1 }, (_, k) => P(k, B[j], -0.003)), 0.006, 3) // costura entre pleitas
    M.mat('tela', '#8f7d5b').tubo(Array.from({ length: n + 1 }, (_, k) => P(k, 1)), 0.017, 5) // ribete
    for (let k = 0; k < n; k++) M.cuad(P(k + 1, 0.72, 0.012), P(k, 0.72, 0.012), P(k, 1, 0.012), P(k + 1, 1, 0.012)) // por dentro
    M.mat('tela', '#6d5836').poligono(Array.from({ length: n }, (_, k) => { const p = P(k, 0.74, 0.01); return [p[0], p[2]] }), 0.885)
    M.mat('tela', '#6f5f42'); for (const z of [-0.38, 0.02]) M.tubo([[cx - s * 0.13, 1.0, z], [CX + s * 0.17, 1.05, z], [CX, 1.075, z]], 0.014, 5) // asas que cruzan el lomo
    for (const z of [-0.335, -0.03]) M.en(cx + (azar() - 0.5) * 0.02, 0.8, z + (azar() - 0.5) * 0.02, azar() * 6, () => M.gira('z', (azar() - 0.5) * 0.16, () => { // cántaro de barro
      const c = azar() < 0.5 ? '#a3714f' : '#ad8262'; M.mat('revoco', c).torno([[0.075, 0], [0.118, 0.1], [0.125, 0.18], [0.105, 0.25], [0.052, 0.305], [0.036, 0.335], [0.036, 0.37], [0.052, 0.392], [0.05, 0.4], [0.034, 0.395]], 12)
      M.mat('liso', '#2a1b13').poligono(Array.from({ length: 8 }, (_, k) => [Math.sin(k * 0.7854) * 0.036, Math.cos(k * 0.7854) * 0.036]), 0.385)
      M.mat('revoco', c).tubo([[0.036, 0.37, 0], [0.085, 0.365, 0], [0.105, 0.315, 0], [0.098, 0.245, 0]], 0.011, 5) }))
  }
}
