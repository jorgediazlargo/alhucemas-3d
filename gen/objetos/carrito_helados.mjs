// Carrito de helados blanco: caja con dos pozos de tapa cónica, ruedas de radios, varal, toldillo de ondas y rótulo «HELADOS». Inventado sobre los carritos españoles de los 60.
import { tela, barra, disco } from './_mueble.mjs'
export const id = 'carrito_helados'
export const instancia = true
export const huella = [[-0.95, -0.5], [0.8, -0.5], [0.8, 0.5], [-0.95, 0.5]]
export const vistas = [{ desde: [1.6, 1.6, 3], a: [0, 1, 0], fov: 50, hora: 16 }, { desde: [-1.6, 1.7, -2.2], a: [0, 1, 0], fov: 50, hora: 11 }]
const T = Math.PI * 2; const BL = '#f3efe4'; const AZ = '#2f6ea6'; const RO = '#c2402e'
function rueda (M, x, z) { // plano xy
  const R = 0.33; const n = M.lod ? 8 : 18; const an = (r0, r1, z0, c, d) => { M.mat('metal', c); for (let i = 0; i < n; i++) { const p = (k, r) => [Math.sin(k / n * T) * r, Math.cos(k / n * T) * r, z0]; const q = [p(i + 1, r1), p(i, r1), p(i, r0), p(i + 1, r0)]; if (d > 0) M.cuad(...q); else M.cuad(q[1], q[0], q[3], q[2]) } }
  M.en(x, R, z, 0, () => { if (M.lod) { an(0.18, R, Math.sign(z) * 0.02, '#8a4a3c', z); return }
    for (const s of [1, -1]) { an(R - 0.025, R, s * 0.014, '#23221f', s); an(R - 0.05, R - 0.025, s * 0.012, RO, s) } for (const [r, s, c] of [[R, 1, '#23221f'], [R - 0.05, -1, RO]]) { M.mat('goma', c); for (let i = 0; i < n; i++) { const p = (k, q) => [Math.sin(k / n * T) * r, Math.cos(k / n * T) * r, q]; const o = [p(i, 0.014), p(i + 1, 0.014), p(i + 1, -0.014), p(i, -0.014)]; if (s > 0) M.cuad(...o); else M.cuad(o[1], o[0], o[3], o[2]) } }
    M.mat('metal', RO); for (let i = 0; i < 10; i++) M.gira('z', i / 10 * T, () => barra(M, [0, 0.03, 0], [0, R - 0.04, 0], 0.006, 0.006, 't')); M.gira('x', Math.PI / 2, () => M.mat('metal', '#77756d').cilindro(0, -0.035, 0, 0.035, 0.035, 0.03, 8, { suelo: true })) })
}
export function construye (M) {
  const X = 0.58; const Z = 0.31; const y0 = 0.44; const y1 = 0.98; const lej = M.lod
  M.mat('liso', BL).caja(-X, y0, -Z, X, y1, Z, 'a'); if (lej) { M.mat('liso', RO).cuad([-0.42, 0.66, Z + 0.02], [0.42, 0.66, Z + 0.02], [0.42, 0.84, Z + 0.02], [-0.42, 0.84, Z + 0.02]) }
  M.mat('cromo', '#c4c8c6').caja(-X - 0.02, y1, -Z - 0.02, X + 0.02, y1 + 0.03, Z + 0.02, lej ? 'b' : ''); rueda(M, 0.12, Z + 0.06); rueda(M, 0.12, -Z - 0.06)
  for (const x of [-0.28, 0.2]) M.en(x, y1 + 0.03, 0, 0, () => lej ? M.mat('cromo', '#c4c8c6').torno([[0.15, 0], [0, 0.17]], 8) : M.mat('cromo', '#d2d5d2').torno([[0.17, 0], [0.17, 0.025], [0.155, 0.03], [0.09, 0.1], [0.03, 0.16], [0.018, 0.175], [0.03, 0.2], [0.022, 0.22], [0, 0.225]], 14)) // tapas de los pozos
  // toldillo
  const H = 1.98; const A = 0.72; const B = 0.46; const f = (u, v) => [(u * 2 - 1) * A, H + 0.16 * Math.sin(v * Math.PI), B * (1 - 2 * v)]; tela(M, f, lej ? 4 : 10, lej ? 2 : 6, i => i % 2 ? BL : RO)
  if (lej) { M.mat('liso', RO); for (const s of [-1, 1]) doblez(M, s, A, H, B); M.mat('metal', '#d9d8cf'); for (const x of [-0.55, 0.55]) M.caja(x - 0.012, y1, -0.012, x + 0.012, H + 0.12, 0.012, 'ab'); return }
  for (const s of [1, -1]) tela(M, (u, v) => [(u * 2 - 1) * A * s, H - 0.15 * (1 - v) * (0.55 + 0.45 * Math.abs(Math.sin(u * 10 * Math.PI))), s * (B + 0.006)], 20, 1, i => (i >> 1) % 2 ? RO : BL)
  M.mat('metal', '#e2e0d6'); for (const x of [-0.55, 0.55]) for (const z of [-0.28, 0.28]) M.tubo([[x, y1, z], [x, H + 0.02, z * 1.5]], 0.011, 5); for (const x of [-A, A]) { M.mat('tela', BL); const c = [x, H, 0]; for (let j = 0; j < 6; j++) { const p = f(x > 0 ? 1 : 0, j / 6); const q = f(x > 0 ? 1 : 0, (j + 1) / 6); M.tri(c, p, q); M.tri(c, q, p) } }
  // caja: listón azul, rótulos, patas y varal
  M.mat('liso', AZ); for (const s of [1, -1]) M.en(0, 0, 0, s > 0 ? 0 : Math.PI, () => { M.mat('liso', AZ); M.caja(-X - 0.006, y0 + 0.03, Z, X + 0.006, y0 + 0.07, Z + 0.008, 't'); M.caja(-X - 0.006, y1 - 0.06, Z, X + 0.006, y1 - 0.03, Z + 0.008, 't'); M.rotulo('HELADOS', 0, 0.825, 1.02, 0.165, Z + 0.013, { letra: 'cursiva', fondo: BL, tinta: RO, sombra: '#e3b9a6', marco: AZ, cuerpo: 0.9 }); M.rotulo(s > 0 ? 'mantecado · turrón · limón' : 'المثلجات', 0, 0.7, 0.74, 0.062, Z + 0.013, { letra: s > 0 ? 'fina' : 'arabe', fondo: BL, tinta: AZ, cuerpo: 0.85 }) })
  for (const s of [-1, 1]) { M.mat('liso', AZ).caja(s > 0 ? X : -X - 0.006, y0 + 0.03, -Z, s > 0 ? X + 0.006 : -X, y0 + 0.07, Z, s > 0 ? 'i' : 'd'); M.caja(s > 0 ? X : -X - 0.006, y1 - 0.06, -Z, s > 0 ? X + 0.006 : -X, y1 - 0.03, Z, s > 0 ? 'i' : 'd') }
  M.mat('metal', '#4b5a63'); for (const z of [-0.26, 0.26]) { M.tubo([[-0.5, y0, z], [-0.52, 0, z]], 0.014, 5); M.tubo([[-X + 0.02, 0.8, z], [-X - 0.24, 0.92, z], [-X - 0.34, 0.96, z]], 0.014, 5) } M.tubo([[-X - 0.34, 0.96, -0.27], [-X - 0.34, 0.96, 0.27]], 0.018, 6); M.tubo([[0.12, 0.33, -Z - 0.05], [0.12, 0.33, Z + 0.05]], 0.014, 5); for (const z of [-0.24, 0.24]) barra(M, [0.12, 0.33, z], [0.12, y0, z], 0.02, 0.012, 't')
  // barquillos y vasito de cucharillas
  M.en(0.46, y1 + 0.03, 0.14, 0, () => { M.mat('cromo', '#c9ccca').torno([[0.04, 0], [0.045, 0.1]], 8); M.mat('tela', '#d2a05a'); for (let i = 0; i < 5; i++) M.cilindro(Math.sin(i * 1.26) * 0.02, 0.03, Math.cos(i * 1.26) * 0.02, 0.011, 0.19 + i * 0.012, 0.013, 5) }); void disco
}
function doblez (M, s, A, H, B) { const p = [[-A, H - 0.1, s * B], [A, H - 0.1, s * B], [A, H, s * B], [-A, H, s * B]]; M.cuad(...p); M.cuad(p[1], p[0], p[3], p[2]) }
