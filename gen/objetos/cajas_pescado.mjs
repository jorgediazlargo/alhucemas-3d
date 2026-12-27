// Pila de cajas de pescado de madera, como las del muelle en los 60: tres columnas desiguales y una caja suelta con sardina y hielo.
export const id = 'cajas_pescado'
export const instancia = true
export const huella = [[-1, -0.5], [1.05, -0.5], [1.05, 0.75], [-1, 0.75]]
export const copias = [[0, 0, 0, 0, 1], [2.6, 0, -0.8, 1.9, 1], [-2.4, 0, -1.2, -0.7, 0.96]]
export const vistas = [{ desde: [2.2, 1.65, 3.6], a: [0, 0.4, 0], fov: 48, hora: 10 }, { desde: [-0.4, 1.5, 1.9], a: [0.1, 0.3, 0.3], fov: 52, hora: 17 }]
const MAD = ['#c2a679', '#b3966c', '#cdb58c', '#a68b66']
function tablas (M, f) { const a = M.nv; f(); for (let i = a; i < M.nv; i++) { const u = M.uv[i * 2]; M.uv[i * 2] = M.uv[i * 2 + 1] * 1.7; M.uv[i * 2 + 1] = u } } // la veta corre a lo largo de la tabla
function caja (M, c, { llena, azar } = {}) { // 62 x 40 x 15 cm, de tablillas
  const a = 0.31; const b = 0.2; const g = 0.012
  M.mat('madera', c); for (const s of [-1, 1]) { tablas(M, () => M.caja(s * a - (s > 0 ? g * 1.6 : 0), 0, -b, s * a + (s < 0 ? g * 1.6 : 0), 0.15, b, 'b')); tablas(M, () => { for (const [y0, y1] of [[0.012, 0.07], [0.082, 0.14]]) M.caja(-a + 0.019, y0, s > 0 ? b - g : -b, a - 0.019, y1, s > 0 ? b : -b + g, 'id') }) }
  M.cuad([-a, 0.012, b], [a, 0.012, b], [a, 0.012, -b], [-a, 0.012, -b])
  if (!llena) return
  M.mat('liso', '#dfe6e8').cuad([-a + 0.02, 0.1, b - 0.012], [a - 0.02, 0.1, b - 0.012], [a - 0.02, 0.1, -b + 0.012], [-a + 0.02, 0.1, -b + 0.012])
  for (let i = 0; i < 20; i++) { const x = -0.245 + (i % 10) * 0.054; const z = (i < 10 ? -0.09 : 0.09) + azar() * 0.02; const y = 0.108 + azar() * 0.02; const l = 0.085; const w = 0.021; const q = 0.45 * (azar() - 0.5); M.en(x, y, z, q, () => { const P = [[0, 0, -l], [w, 0, -0.02], [0, 0, l], [-w, 0, -0.02]]; const t = [0, 0.022, -0.01]; M.mat('cromo', '#aebfc9'); M.tri(P[0], t, P[1]); M.tri(P[1], t, P[2]); M.mat('cromo', '#5f7f94'); M.tri(P[2], t, P[3]); M.tri(P[3], t, P[0]) }) }
}
export function construye (M, { azar }) {
  const C = [[-0.62, 0, 6], [0.06, -0.06, 4], [0.7, 0.02, 2]]
  if (M.lod) { for (const [x, z, n] of C) M.mat('madera', MAD[n % 4]).caja(x - 0.31, 0, z - 0.2, x + 0.31, n * 0.152, z + 0.2, 'b'); return }
  for (const [x, z, n] of C) for (let i = 0; i < n; i++) M.en(x + (azar() - 0.5) * 0.05, i * 0.152, z + (azar() - 0.5) * 0.04, (azar() - 0.5) * 0.14, () => caja(M, MAD[Math.floor(azar() * 4)], { llena: n === 2 && i === 1, azar }))
  M.en(0.15, 0, 0.5, 0.35, () => caja(M, MAD[2], { llena: true, azar }))
}
