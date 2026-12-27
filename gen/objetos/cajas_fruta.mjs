// Cajas de tablilla con naranjas, tomates y uvas, unas sobre otras, y una vacía de pie.
import { bola, barra, de, entre } from './_mueble.mjs'
export const id = 'cajas_fruta'
export const instancia = true
export const huella = [[-0.75, -0.4], [0.75, -0.4], [0.75, 0.6], [-0.75, 0.6]]
export const vistas = [{ desde: [1.1, 1.5, 2.1], a: [0, 0.3, 0], fov: 48, hora: 16 }, { desde: [-0.6, 1.4, 1.2], a: [0, 0.3, 0.1], fov: 52, hora: 11 }]
const A = 0.26; const B = 0.17; const H = 0.17; const MAD = ['#c9a873', '#b8955f', '#d3b583']
function caja (M, c, fr, azar) {
  if (M.lod) { M.mat('madera', c).caja(-A, 0, -B, A, H, B, 'ba'); M.mat('liso', fr ? fr[0][0] : '#8a6f48').cuad([-A, H - 0.01, B], [A, H - 0.01, B], [A, H - 0.01, -B], [-A, H - 0.01, -B]); return }
  M.mat('madera', c); for (const s of [-1, 1]) { M.caja(s > 0 ? A - 0.014 : -A, 0, -B, s > 0 ? A : -A + 0.014, H, B, 'b'); const a = M.nv; for (const y of [0.012, 0.092]) M.caja(-A, y, s > 0 ? B : -B - 0.008, A, y + 0.066, s > 0 ? B + 0.008 : -B, s > 0 ? 't' : 'f'); for (const y of [0.012, 0.092]) M.cuad([-A * s, y, s * (B - 0.002)], [A * s, y, s * (B - 0.002)], [A * s, y + 0.066, s * (B - 0.002)], [-A * s, y + 0.066, s * (B - 0.002)].map(v => v), { n: [0, 0, -s] }); for (let k = a; k < M.nv; k++) { const u = M.uv[k * 2]; M.uv[k * 2] = M.uv[k * 2 + 1] * 1.5; M.uv[k * 2 + 1] = u } }
  for (const x of [-1, 1]) for (const z of [-1, 1]) M.caja(x * (A - 0.028) - 0.013, 0.01, z * (B - 0.016) - 0.013, x * (A - 0.028) + 0.013, H + 0.02, z * (B - 0.016) + 0.013, 'b'); M.cuad([-A, 0.014, B], [A, 0.014, B], [A, 0.014, -B], [-A, 0.014, -B])
  if (!fr) return; const [col, r, sy = 1] = fr; M.mat('liso', col[0]).cuad([-A + 0.015, H - r * 0.9, B - 0.004], [A - 0.015, H - r * 0.9, B - 0.004], [A - 0.015, H - r * 0.9, -B + 0.004], [-A + 0.015, H - r * 0.9, -B + 0.004])
  const nx = Math.floor((A * 2 - 0.05) / (r * 2)); const nz = Math.floor((B * 2 - 0.03) / (r * 2)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { M.mat('liso', de(azar, col)); bola(M, -A + 0.03 + (i + 0.5) * (A * 2 - 0.06) / nx + (j % 2) * r * 0.25, H - r * 0.35 + azar() * r * 0.45, -B + 0.02 + (j + 0.5) * (B * 2 - 0.04) / nz, r * entre(azar, 0.96, 1.08), 5, sy, azar() * 3) }
}
const NAR = [['#d9822b', '#cf7420', '#e08f35'], 0.041]; const TOM = [['#b8301f', '#c23a24', '#a92a1c', '#c75a2c'], 0.037, 0.88]; const LIM = [['#e0c23e', '#d8b52f', '#c9bd45'], 0.034]; const BER = [['#3f2638', '#33202e'], 0.044, 1.1]
export function construye (M, { azar }) {
  const P = [[-0.42, 0, -0.1, 0.05, null], [-0.41, H + 0.022, -0.1, -0.04, NAR], [0.18, 0, -0.12, -0.06, null], [0.19, H + 0.022, -0.12, 0.03, null], [0.17, 2 * H + 0.044, -0.12, 0.08, LIM], [-0.3, 0, 0.34, 0.15, TOM], [0.36, 0, 0.32, -0.12, BER]]
  for (const [x, y, z, g, f] of P) { if (M.lod && !f) { M.mat('madera', MAD[0]).caja(x - A, y, z - B, x + A, y + H + 0.02, z + B, 'abt'); continue } M.en(x, y, z, g, () => caja(M, MAD[Math.floor(azar() * 3)], f, azar)) }
  if (!M.lod) M.en(0.66, 0.15, -0.05, 1.4, () => M.gira('x', -1.35, () => caja(M, MAD[1], null, azar), [0, 0.02, 0])); void barra
}
