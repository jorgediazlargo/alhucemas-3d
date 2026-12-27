// Señales de los 60 sobre tubo: 0 dirección prohibida (foto 157, disco rojo con barra blanca), 1 STOP de antes de 1968 (disco de borde rojo con triángulo invertido), 2 flechas a PLAYA y PUERTO.
import { variante } from './_mueble.mjs'
export const id = 'senal'
export const instancia = true
export const variantes = 3
export const huella = [[-0.08, -0.08], [0.08, -0.08], [0.08, 0.08], [-0.08, 0.08]]
export const vistas = [{ desde: [0.9, 1.65, 2.9], a: [0, 1.4, 0], fov: 52, hora: 16, foto: 157 }, { desde: [-1.1, 1.8, -1.9], a: [0, 1.7, 0], fov: 50, hora: 11 }]
export function construye (M, { op }) {
  const v = variante(op, 3); const R = '#a8261f'; const B = '#f1efe6'; const n = M.lod ? 10 : 24; const Y = 2.05; const Z = 0.045; const G = '#8b8f8a'
  M.mat('metal', '#9a9d97'); if (M.lod) M.caja(-0.025, -0.2, -0.025, 0.025, v === 2 ? 2.5 : 2.2, 0.025, 'ab'); else { M.cilindro(0, -0.2, 0, 0.03, v === 2 ? 2.52 : 2.32, 0.03, 8); M.torno([[0.05, 0], [0.045, 0.05], [0.03, 0.07]], 8) }
  if (v === 2) { for (const [t, ar, y, s] of [['PLAYA', 'الشاطئ', 2.28, 1], ['PUERTO', 'الميناء', 1.94, -1]]) flecha(M, t, ar, y, s, G); return }
  const p = (i, r, z) => [Math.sin(i / n * 6.28319) * r, Y + Math.cos(i / n * 6.28319) * r, z]; const q = 0.3
  const aro = (r0, r1, z, c) => { M.mat('liso', c); for (let i = 0; i < n; i++) r0 ? M.cuad(p(i + 1, r1, z), p(i, r1, z), p(i, r0, z), p(i + 1, r0, z), { n: [0, 0, 1] }) : M.tri(p(i + 1, r1, z), p(i, r1, z), [0, Y, z], { n: [0, 0, 1] }) }
  M.mat('metal', G); for (let i = 0; i < n; i++) { M.tri(p(i, q, Z - 0.012), p(i + 1, q, Z - 0.012), [0, Y, Z - 0.012], { n: [0, 0, -1] }); if (!M.lod) M.cuad(p(i + 1, q, Z - 0.012), p(i, q, Z - 0.012), p(i, q, Z), p(i + 1, q, Z)) }
  if (!M.lod) { for (const y of [Y - 0.15, Y + 0.13]) M.caja(-0.05, y, -0.04, 0.05, y + 0.03, 0.036, '') }
  if (!v) { // barra embutida: el rojo se corta a su alrededor
    aro(q - 0.018, q, Z, B); M.mat('liso', R); const r = q - 0.018; const a = 0.19; const b = 0.045; const alto = x => Math.sqrt(Math.max(0, r * r - x * x)); const m = M.lod ? 6 : 14
    for (const s of [-1, 1]) for (let i = 0; i < m; i++) { const x0 = -r + 2 * r * i / m; const x1 = -r + 2 * r * (i + 1) / m; const f = x => Math.max(b, alto(x)); if (alto(x0) < b && alto(x1) < b) continue; const c = [[x0, Y + s * b, Z], [x1, Y + s * b, Z], [x1, Y + s * f(x1), Z], [x0, Y + s * f(x0), Z]]; M.cuad(...(s > 0 ? c : [c[1], c[0], c[3], c[2]]), { n: [0, 0, 1] }) }
    for (const s of [-1, 1]) { const e = alto(b); const c = [[s * a, Y - b, Z], [s * e, Y - b, Z], [s * r, Y, Z], [s * e, Y + b, Z], [s * a, Y + b, Z]]; const t = s > 0 ? c : [...c].reverse(); for (let i = 1; i < 4; i++) M.tri(t[0], t[i], t[i + 1], { n: [0, 0, 1] }) }
    M.mat('liso', B).cuad([-a, Y - b, Z], [a, Y - b, Z], [a, Y + b, Z], [-a, Y + b, Z]); if (!M.lod) { M.mat('metal', '#5a5c58'); for (const x of [0]) M.esfera(x, Y, Z, 0.009, 5) } return
  }
  aro(q - 0.045, q, Z, R); aro(0, q - 0.045, Z, B); const T = (r, z, c) => { M.mat('liso', c); const t = [0, 1, 2].map(i => [Math.sin(i * 2.0944 + Math.PI) * r, Y - 0.0 + Math.cos(i * 2.0944 + Math.PI) * r, z]); M.tri(t[2], t[1], t[0], { n: [0, 0, 1] }) }
  T(0.258, Z + 0.006, R); T(0.19, Z + 0.012, B); if (M.lod) { M.mat('liso', '#1d1c1a').cuad([-0.1, Y + 0.01, Z + 0.02], [0.1, Y + 0.01, Z + 0.02], [0.1, Y + 0.07, Z + 0.02], [-0.1, Y + 0.07, Z + 0.02]); return }
  M.rotulo('STOP', 0, Y + 0.04, 0.2, 0.085, Z + 0.018, { letra: 'palo', fondo: B, tinta: '#1b1a19', cuerpo: 1.05 })
}
function flecha (M, t, ar, y, s, G) { // tablero en punta hacia s·x, con letrero por las dos caras
  const w = 0.44; const h = 0.135; const c = [[-w, -h], [w, -h], [w + 0.17, 0], [w, h], [-w, h]].map(([a, b]) => [a * s + s * 0.12, y + b]); M.mat('liso', '#e9e6da').perfil(c, 0.034, 0.052); if (M.lod) { M.mat('liso', '#33404c').cuad([s * 0.12 - 0.3, y - 0.04, 0.06], [s * 0.12 + 0.3, y - 0.04, 0.06], [s * 0.12 + 0.3, y + 0.05, 0.06], [s * 0.12 - 0.3, y + 0.05, 0.06]); return }
  const e = { letra: 'palo', fondo: '#e9e6da', tinta: '#1f2c3a' }; for (const [z, g] of [[0.057, 0], [0.029, Math.PI]]) M.en(s * 0.12, 0, z, g, () => { M.rotulo(t, 0, y + 0.028, 0.8, 0.17, 0, { ...e, cuerpo: 0.98 }); M.rotulo(ar, 0, y - 0.09, 0.8, 0.075, 0, { ...e, letra: 'arabe', cuerpo: 0.8 }) })
  M.mat('metal', G); for (const d of [-0.05, 0.05]) M.caja(-0.045, y + d - 0.012, -0.036, 0.045, y + d + 0.012, 0.036, 'f')
  M.mat('liso', '#1f2c3a'); for (const [z, n] of [[0.0555, 1], [0.0305, -1]]) { const q = [[s * (w + 0.125), y - 0.055, z], [s * (w + 0.255), y, z], [s * (w + 0.125), y + 0.055, z]]; const o = s * n > 0 ? q : [q[2], q[1], q[0]]; M.tri(...o, { n: [0, 0, n] }) }
}
