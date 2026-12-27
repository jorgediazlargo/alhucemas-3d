// Casilla de pescador: caseta encalada de un cuarto, cubierta plana con pretil bajo, puerta de tablas, ventanuco y la barca varada al lado (cobertizos y casetas del puerto, fotos 129 y 153). Los aperos de la puerta son inventados.
import { construye as barca, huellaModelo as h } from '../flota/barca_varada.mjs'
import { silla } from './_mueble.mjs'
export const id = 'casilla_pescador'
export const instancia = true
export const variantes = 2 // 0: carpintería azul y barca a la derecha · 1: verde, sin barca
export const huellaModelo = h
export const huella = [[-2.2, -3.2], [2.2, -3.2], [2.2, 0.2], [-2.2, 0.2]]
export const vistas = [{ desde: [4.6, 1.7, 7.4], a: [1.1, 1.1, -1], fov: 50, hora: 10.5, foto: 129 }, { desde: [-5, 1.7, 3.2], a: [0, 1.1, -1.4], fov: 52, hora: 17 }, { desde: [6, 5, -8], a: [0.8, 0.8, -1], fov: 45, hora: 12 }]
const X = 2.1; const F = -3.1; const H = 2.55; const CAL = '#f6f2e8'
export function construye (M, op_) {
  const { P, op = {} } = op_; const v = +op.variante || 0; const c = v ? '#50704f' : '#3f6d92'
  const caras = (f) => { f([[-X, 0], [X, 0]]) }
  if (M.lod) {
    M.mat('cal', CAL).caja(-X, -0.6, F, X, H + 0.28, 0, 'ba'); M.mat('azotea', '#b7a68f').poligono([[-X, F], [X, F], [X, 0], [-X, 0]], H + 0.27); M.mat('madera', c); M.cuad([-0.95, 0, 0.02], [-0.1, 0, 0.02], [-0.1, 1.95, 0.02], [-0.95, 1.95, 0.02]); M.cuad([0.75, 1.05, 0.02], [1.35, 1.05, 0.02], [1.35, 1.7, 0.02], [0.75, 1.7, 0.02])
  } else {
    // muros con las esquinas algo romas y zócalo gris
    const pt = [[-0.95, 0, 0.85, 1.98], [0.75, 1.08, 0.6, 0.62]].map(([x, y, w, a]) => ({ x, y, w, h: a }))
    M.mat('cal_vieja', CAL).muro(-X, -0.6, X, H, pt, { prof: 0.24, paso: 0.7 }); M.en(X, 0, 0, Math.PI / 2, () => M.muro(0, -0.6, -F, H, [{ x: 1.6, y: 1.35, w: 0.45, h: 0.4 }], { prof: 0.2, paso: 0.8 })); M.en(-X, 0, F, -Math.PI / 2, () => M.muro(0, -0.6, -F, H, [], { paso: 0.8 })); M.en(X, 0, F, Math.PI, () => M.muro(0, -0.6, X * 2, H, [], { paso: 0.8 }))
    M.mat('cal_vieja', '#a9b0b0'); for (const [a, b] of [[-X - 0.025, -0.95], [-0.1, X + 0.025]]) M.caja(a, -0.6, -0.1, b, 0.42, 0.025, 'bt'); M.caja(X, -0.6, F - 0.02, X + 0.025, 0.42, 0.02, 'bif'); M.caja(-X - 0.025, -0.6, F - 0.02, -X, 0.42, 0.02, 'bdf'); M.caja(-X, -0.6, F - 0.025, X, 0.42, F, 'bf')
    M.mat('cal', CAL); P.pretil(M, [[-X, F], [X, F], [X, 0], [-X, 0]], H, 0.28, { grueso: 0.2, color: CAL }); M.mat('azotea', '#b7a68f').poligono([[-X + 0.1, F + 0.1], [X - 0.1, F + 0.1], [X - 0.1, -0.1], [-X + 0.1, -0.1]], H + 0.04)
    M.mat('metal', '#9a5a3c').tubo([[-1.6, H + 0.02, -0.05], [-1.6, H - 0.03, 0.26]], 0.045, 7) // gárgola de barro
    // puerta de tablas en dos cuerpos, entornada la de arriba; ventanuco con postigo
    M.mat('liso', '#1b1a19').cuad([-0.95, 0, -0.23], [-0.1, 0, -0.23], [-0.1, 1.98, -0.23], [-0.95, 1.98, -0.23]); const hoja = (y0, y1, g) => M.en(-0.93, 0, -0.1, g, () => { for (let i = 0; i < 6; i++) { M.mat('madera', i % 2 ? c : c + ''); M.caja(i * 0.137 + 0.004, y0, -0.03, (i + 1) * 0.137, y1, 0, 'b') } M.mat('madera', c); for (const y of [y0 + 0.1, y1 - 0.18]) M.caja(0.01, y, 0, 0.815, y + 0.08, 0.018, 't'); M.mat('metal', '#2b2a28').esfera(0.76, (y0 + y1) / 2, 0.03, 0.018, 6) })
    hoja(0.03, 1.02, 0); hoja(1.04, 1.96, -0.75); M.mat('madera', c); M.caja(-0.99, 1.98, -0.12, -0.06, 2.05, 0.03, 't'); M.mat('losa', '#aaa294').caja(-1.05, -0.4, 0, 0, 0.03, 0.34, 'bt')
    M.mat('liso', '#1b1a19').cuad([0.75, 1.08, -0.22], [1.35, 1.08, -0.22], [1.35, 1.7, -0.22], [0.75, 1.7, -0.22]); M.mat('madera', c); M.en(1.36, 0, 0.01, -2.6, () => { M.caja(-0.31, 1.08, -0.025, -0.005, 1.7, 0, ''); M.caja(-0.3, 1.2, 0, -0.01, 1.26, 0.015, 't'); M.caja(-0.3, 1.52, 0, -0.01, 1.58, 0.015, 't') }); M.mat('metal', '#23282a'); for (const x of [0.9, 1.05, 1.2]) M.tubo([[x, 1.08, -0.08], [x, 1.7, -0.08]], 0.009, 5); M.mat('cal', CAL).caja(0.7, 1.03, 0, 1.4, 1.08, 0.06, 't')
    M.mat('liso', '#1b1a19'); M.en(X, 0, 0, Math.PI / 2, () => M.cuad([1.6, 1.35, -0.18], [2.05, 1.35, -0.18], [2.05, 1.75, -0.18], [1.6, 1.75, -0.18]))
    // poyo, red colgada de dos estacas de la pared, remos, nasas y silla
    M.mat('cal', '#f1ede2').caja(0.5, -0.3, 0, 1.9, 0.42, 0.38, 'bt'); M.mat('losa', '#b8b0a2').caja(0.47, 0.42, 0, 1.93, 0.47, 0.41, 't')
    M.mat('madera', '#8b7a62'); for (const x of [-1.95, -1.15]) M.tubo([[x, 1.86, -0.02], [x, 1.9, 0.18]], 0.018, 5); const nx = 14; const g = (i, s) => { const t = i / nx; const x = -2.0 + 0.9 * t; const y = 1.88 - 0.13 * Math.sin(t * Math.PI) - s * (1.05 + 0.12 * Math.sin(t * 9)); return [x, y, 0.13 + s * 0.05 + 0.035 * Math.sin(t * 30) * Math.min(1, s * 2 + 0.3)] }; for (let i = 0; i < nx; i++) for (let s = 0; s < 3; s++) { const q = [g(i, (s + 1) / 3), g(i + 1, (s + 1) / 3), g(i + 1, s / 3), g(i, s / 3)]; const k = 0.22 + 0.07 * Math.sin(i * 2.1 + s); const cs = q.map(() => [k, k * 0.74, k * 0.6]); M.mat('tela', '#5b4335').cuad(...q, { cs }); M.cuad(q[1], q[0], q[3], q[2], { cs }) }
    M.mat('madera', '#c3ad82'); for (const [x, d] of [[1.98, 0], [1.84, 0.05]]) { M.tubo([[x, 0.02, 0.5 + d], [x - 0.06, 2.0, 0.07]], 0.022, 6); M.caja(x - 0.12, 1.75, 0.05, x - 0.01, 2.35, 0.08) }
    const nasa = (x, z, r) => M.en(x, 0, z, 0.4, () => { M.mat('tela', '#b99a5e'); for (let k = 0; k < 5; k++) { const y = 0.03 + k * 0.1; const R = r * (1 - 0.13 * k * k / 4); M.tubo(Array.from({ length: 13 }, (_, i) => [Math.sin(i / 12 * 6.2832) * R, y, Math.cos(i / 12 * 6.2832) * R]), 0.009, 3) } for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; M.tubo([0, 1, 2, 3, 4].map(k => { const R = r * (1 - 0.13 * k * k / 4); return [Math.sin(a) * R, 0.03 + k * 0.1, Math.cos(a) * R] }), 0.007, 3) } M.mat('tela', '#6e5836').torno([[r * 0.93, 0.01], [r * 0.45, 0.42], [0, 0.44]], 8) }); nasa(-1.75, 0.55, 0.28); nasa(-1.3, 0.75, 0.24)
    M.en(0.28, 0, 0.75, 0.5, () => silla(M, 'enea', { madera: '#4a6f8f' }))
  }
  if (!v) M.en(4.1, 0, -0.6, 0.12, () => barca(M, { ...op_, op: { variante: 1 } }))
}
