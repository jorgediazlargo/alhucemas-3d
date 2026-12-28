import { Malla } from '../malla.mjs'
import { pon } from '../bob.mjs'
// Farola de la Plaza del Rif: haz de ocho barras sobre basamento de tres gradas, abierto arriba en ocho brazos de palmera con campana y globo.
// Medida con las personas de la foto 145 (1,68 m) y con la línea de horizonte de la 145 y la 52: unos 6,3 m, no 8,5. Si hiciera falta otra talla, basta ALTO.
// Basamento, abrazaderas, brazos y campanas: Bob (gen/bob/farola_rif_piezas.pipe). Las barras del haz son código propio: ocho prismas rectos.
export const id = 'farola_rif'
export const ALTO = 6.3
export const huella = Array.from({ length: 16 }, (_, i) => [Math.sin(i / 16 * 6.2832) * 1.85, Math.cos(i / 16 * 6.2832) * 1.85])
export const vistas = [
  { desde: [-5, 5.6, 15], a: [-0.8, 3.1, 0], fov: 32, hora: 16, foto: 145 },
  { desde: [6, 1.65, 9], a: [0, 3.2, 0], fov: 46, hora: 11, foto: 52 },
  { desde: [2.2, 1.65, 4.6], a: [0, 2.2, 0], fov: 62, hora: 16 },
  { desde: [0, 4.4, 3.6], a: [0, 5.3, 0], fov: 50, hora: 18 }
]
const F = 1.5 // cara de arriba del dado, donde arranca el fuste
const S = ALTO - 0.36 // boca del haz
const N = 8; const RB = 0.94 // brazos y su vuelo
const an = i => (i + 0.5) / N * Math.PI * 2
export const luces = Array.from({ length: N / 2 }, (_, i) => [Math.sin(an(i * 2)) * RB, S - 0.24, Math.cos(an(i * 2)) * RB, 1.5])

export function construye (M) { const O = new Malla(M.lod); dibuja(O); M.une(O) } // en malla aparte: las limpiezas de caras y los estirados van en coordenadas propias
function dibuja (M) {
  const lej = M.lod; const HIERRO = '#c9ccc6'
  const i0 = M.ind.length; pon(M, 'farola_rif_piezas', { partes: /isleta|gradas/, lado: 9 })
  const o = M.ind.splice(i0); for (let i = 0; i < o.length; i += 3) { const [A, B, C] = [0, 1, 2].map(k => M.pos.slice(o[i + k] * 3, o[i + k] * 3 + 3)); const nb = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); const y = (A[1] + B[1] + C[1]) / 3; if (y < -0.9 || (nb < 0 && y < 0.1) || (nb > 0 && y > 0.01 && y < 0.03)) continue // sin los fondos
    const t = [o[i], o[i + 1], o[i + 2]]; const n = [0, 1, 2].map(c => (M.nor[t[0] * 3 + c] + M.nor[t[1] * 3 + c] + M.nor[t[2] * 3 + c]) / 3)
    if (Math.hypot(n[0], n[2]) > 0.6) { let a0; const u = [A, B, C].map(p => { let a = Math.atan2(p[0], p[2]); if (a0 === undefined) a0 = a; while (a - a0 > 3) a -= 6.283185; while (a0 - a > 3) a += 6.283185; return [a * 1.6, p[1]] }); t.forEach((k, j) => { M.pos.push(...M.pos.slice(k * 3, k * 3 + 3)); M.nor.push(...M.nor.slice(k * 3, k * 3 + 3)); M.col.push(...M.col.slice(k * 3, k * 3 + 3)); M.capa.push(M.capa[k]); M.uv.push(...u[j]); t[j] = M.nv - 1 }) } // la textura rodea la grada en vez de repetirse en cada cara
    M.ind.push(...t) }
  if (!lej) { // enlosado de la isleta, con sus juntas radiales
    const n = 36; for (const [r0, r1] of [[1.78, 2.35], [2.35, 2.94]]) for (let i = 0; i < n; i++) { const p = (k, r) => [Math.sin(k / n * 6.28319) * r, 0.13, Math.cos(k / n * 6.28319) * r]; M.mat('losa', ['#c4bcab', '#beb6a5', '#c9c1b1'][(i * 7 + (r0 > 2 ? 1 : 0)) % 3]).cuad(p(i, r1), p(i + 1, r1), p(i + 1, r0), p(i, r0), { n: [0, 1, 0] }) }
    M.mat('hormigon', '#8f897c'); for (let i = 0; i < 18; i++) M.en(0, 0, 0, i / 18 * 6.2832, () => M.cuad([-0.01, 0.15, 2.94], [0.01, 0.15, 2.94], [0.01, 0.15, 1.8], [-0.01, 0.15, 1.8]))
  }
  // fuste: haz de barras que se estrecha hacia arriba, con dos abrazaderas caladas (145)
  const rad = y => 0.192 - 0.07 * (y - F) / (S - F)
  M.mat('metal', HIERRO)
  if (lej) M.cilindro(0, F, 0, 0.16, S, 0.11, 8, { tapa: false })
  else {
    const T = S - 0.3; for (let i = 0; i < N; i++) M.en(0, 0, 0, an(i), () => { const g = 0.024; const [a, b] = [rad(F), rad(T)]; const q = [[-g, 1], [g, 1], [g, -1], [-g, -1]]; for (let k = 0; k < 4; k++) { const [x0, s0] = q[k]; const [x1, s1] = q[(k + 1) % 4]; M.cuad([x0, F, a + s0 * 0.016], [x1, F, a + s1 * 0.016], [x1, T, b + s1 * 0.016], [x0, T, b + s0 * 0.016]) } })
    M.mat('metal', '#8f928b').cilindro(0, F, 0, 0.04, S - 0.2, 0.03, 6, { tapa: false }) // tubo de los cables
    const aro = (y, e) => { const i1 = M.nv; pon(M, 'farola_rif_piezas', { partes: /abraz/ }); const k = rad(y + 0.1) / 0.185; for (let i = i1; i < M.nv; i++) { M.pos[i * 3] *= k; M.pos[i * 3 + 2] *= k; M.pos[i * 3 + 1] = M.pos[i * 3 + 1] * e + y } }
    for (const t of [0.27, 0.38]) aro(F + (S - F) * t, 1); aro(F, 0.45); aro(S - 0.42, 0.7)
  }
  for (let i = 0; i < N; i++) pon(M, 'farola_rif_piezas', { y: S, giro: an(i), partes: lej ? /brazo|campana/ : /brazo|campana|globo/ })
}
