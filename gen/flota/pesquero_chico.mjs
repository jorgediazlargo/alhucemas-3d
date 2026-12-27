// Pesquero de unos 9 m: el que lleva las luces en la pesca de la traíña. Cubierto a proa y a popa, bañera en medio, caseta de un hombre, un palo corto y la luz sobre la popa.
import { Casco, huellaModelo as h, cabo, palo, jarcia, red, neumatico, farol, caseta, cajaPescado, ancla, remo, por, sua } from './_casco.mjs'
export const id = 'pesquero_chico'; export const instancia = true; export const variantes = 2; export const huellaModelo = h
export const luces = [[0, 2.4, -2.9, 0.45]]
export const copias = [[0, 0, 0, 0, 1, [0.62, 0.14, 0.1, 0]], [3.9, 0, -0.8, 0.08, 1, [0.12, 0.36, 0.34, 0]]]
export const vistas = [{ desde: [-5.4, 2.6, 6.2], a: [0.4, 0.9, -0.2], fov: 50, hora: 10.5, foto: 147 }, { desde: [-2.8, 2.4, -6], a: [0.3, 0.8, -0.6], fov: 54, hora: 16.5 }, { desde: [-1.9, 2.2, 2.4], a: [0.2, 0.4, -0.6], fov: 62, hora: 12 }]
const V = [{ casco: '#ebe8dd', fondo: '#7b3527', dentro: '#8fb0b8', reg: '#2f5f8a', nombre: 'SAN JOSÉ', cas: '#eeece3', techo: '#6d7f86' }, { casco: '#4d86a8', fondo: '#3b2f2c', dentro: '#d6d0bd', reg: '#e8e4d6', nombre: 'AL AMAL', cas: '#e8e4d6', techo: '#7d5a48' }]
export function construye (M, { azar, op = {} }) {
  const v = V[+op.variante || 0]; const lo = M.lod; const nt = lo ? 7 : 26
  const C = new Casco({ manga: 1.38, medio: 0.48, fina: 2.4, llena: 2.3, redonda: 0.52, gruesa: 2.7, quilla: -0.62, combado: 2, arrufo: t => 0.64 + (t > 0.42 ? 0.78 * ((t - 0.42) / 0.58) ** 2 : 0.34 * ((0.42 - t) / 0.42) ** 2), proa: por([[-0.62, 3], [-0.3, 3.55], [0, 3.85], [0.4, 4.1], [1.42, 4.55]]), popa: por([[-0.62, -3], [-0.2, -3.6], [0.1, -3.95], [0.5, -4.3], [0.98, -4.5]]) })
  const s = t => C.s(t); const cub = t => s(t) - 0.17; const fon = 0.2; const tz = z => C.en(z, 0.6); const Y = z => cub(tz(z)); const [a0, a1] = [tz(-1.05), tz(2.15)] // la bañera
  C.banda(M, lo ? -0.3 : C.quilla, 0.12, 'cal_vieja', v.fondo, { nt, filas: lo ? 1 : 3, sucio: 0.3 }); C.banda(M, 0.12, t => s(t) - 0.26, 'cal_vieja', v.casco, { nt, filas: lo ? 1 : 4 }); C.banda(M, t => s(t) - 0.26, t => s(t) - 0.12, 'pintura', '#ffffff', { nt, filas: 1 }); C.banda(M, t => s(t) - 0.12, s, 'cal_vieja', v.casco, { nt, filas: 1, sucio: 0.05 })
  C.piso(M, cub, 'tabla_barca', '#aa9f86', { nt: lo ? 2 : 8, d: 0.04, t0: 0, t1: a0 }); C.piso(M, cub, 'tabla_barca', '#aa9f86', { nt: lo ? 2 : 8, d: 0.04, t0: a1, t1: 1 }); C.piso(M, fon, 'tabla_barca', '#8f8065', { nt: lo ? 2 : 8, d: 0.06, t0: a0, t1: a1 })
  C.banda(M, fon - 0.02, s, 'cal_vieja', v.dentro, { nt: lo ? 3 : 14, filas: lo ? 1 : 3, d: 0.055, dentro: true, t0: a0, t1: a1 }); if (!lo) { C.banda(M, t => cub(t) - 0.02, s, 'cal_vieja', v.dentro, { nt: 9, filas: 1, d: 0.055, dentro: true, t0: 0, t1: a0 }); C.banda(M, t => cub(t) - 0.02, s, 'cal_vieja', v.dentro, { nt: 9, filas: 1, d: 0.055, dentro: true, t0: a1, t1: 1 }) }
  for (const [t, q] of [[a0, 1], [a1, -1]]) { const p = C.P(t, cub(t), 1, 0.04); const f = [[-p[0], fon, p[2]], [p[0], fon, p[2]], [p[0], p[1], p[2]], [-p[0], p[1], p[2]]]; M.mat('madera', v.dentro); q > 0 ? M.cuad(...f) : M.cuad(f[1], f[0], f[3], f[2]) } // mamparos
  const Zc = -1.95; const yc = Y(Zc) - 0.02; caseta(M, { y: yc, z: Zc, w: 1.12, l: 1.15, h: 1.72, color: v.cas, techo: v.techo, zocalo: true, ventF: 2, ventL: 1, vuelo: 0.07, comba: 0.06 })
  const pz = 1.75; const py = Y(2.4) + 4.3; palo(M, [0, fon, pz], [0, py, pz - 0.12], 0.075, 0.04, '#9b7a50', 8)
  if (!lo) {
    const B = (z, l) => { const t = tz(z); const p = C.P(t, s(t), l, 0.02); return [p[0], p[1] + 0.04, p[2]] }
    C.liston(M, s, 0.04, 0.04, 'madera', v.reg, { nt, mete: 0.09 }); C.liston(M, t => s(t) - 0.31, 0.045, 0.035, 'madera', '#5a4632', { nt, t0: 0.01, t1: 0.99 }); C.roda(M, v.reg, { ancho: 0.055, sale: 0.06, y1: s(1) + 0.24, n: 8 }); C.roda(M, v.fondo, { cual: 'popa', ancho: 0.045, sale: 0.03, y1: s(0) - 0.05, n: 6 })
    for (let z = -0.7; z <= 2; z += 0.42) C.cuaderna(M, z, fon, v.dentro, { g: 0.028, h: 0.045, d: 0.055, n: 3, arriba: 0 })
    C.rotulo(M, v.nombre, 2.7, 0.44, 0.19, { tinta: v.casco === '#4d86a8' ? '#eeeade' : '#22262b', fondo: v.casco, letra: 'palo' })
    // bancada y tapa del motor en la bañera
    { const y = fon + 0.32; const x = C.x(tz(1.25), y) - 0.06; M.mat('madera', '#c3b699').caja(-x, y - 0.035, 1.12, x, y, 1.4, 'id') } M.mat('madera', v.dentro).caja(-0.42, fon, -1.0, 0.42, fon + 0.52, 0.0, 'bt'); M.mat('tabla_barca', '#aa9f86').caja(-0.46, fon + 0.52, -1.04, 0.46, fon + 0.56, 0.05, 'b'); M.mat('metal', '#3b3632').tubo([[0.42, yc, Zc - 0.75], [0.42, yc + 1.2, Zc - 0.75], [0.42, yc + 1.32, Zc - 0.86]], () => 0.04, 6)
    for (const l of [1, -1]) { jarcia(M, B(1.4, l), [0, py - 0.35, pz - 0.1]); jarcia(M, B(0.7, l), [0, py - 0.35, pz - 0.1]); M.mat('metal', '#3a3c3a'); for (const z of [-3.2, 2.9]) { const p = B(z, l); M.cilindro(p[0] - l * 0.04, p[1], p[2], 0.025, p[1] + 0.12, 0.035, 7) } }
    jarcia(M, [0, py - 0.15, pz - 0.12], [0, s(1) + 0.18, 4.55]); jarcia(M, [0, py - 0.15, pz - 0.12], [0, yc + 1.85, Zc + 0.5], { comba: 0.1 })
    // luces: un pie de hierro a popa con reflectores hacia el agua y la bombona de carburo
    const zl = -3.35; const yl = Y(zl); M.mat('metal', '#5c5f58').tubo([[0, yl, zl], [0, yl + 1.75, zl]], 0.028, 6).tubo([[-0.75, yl + 1.7, zl - 0.02], [0.75, yl + 1.7, zl - 0.02]], 0.02, 5); for (const x of [-0.7, -0.24, 0.24, 0.7]) farol(M, x, yl + 1.58, zl - 0.08, Math.PI + x * 0.7, -0.45); M.mat('metal', '#5d6b52').cilindro(-0.42, yl, -2.95, 0.13, yl + 0.42, 0.13, 10).cilindro(-0.42, yl + 0.42, -2.95, 0.13, yl + 0.5, 0.04, 10)
    M.mat('tabla_barca', '#b5aa90').caja(-0.34, Y(2.9) - 0.03, 2.6, 0.34, Y(2.9) + 0.14, 3.2, 'b'); M.mat('madera', '#5e4631').caja(-0.06, Y(3.6), 3.5, 0.06, Y(3.6) + 0.4, 3.62, 'b'); ancla(M, 0.3, Y(3.4) + 0.02, 3.3, 0.35, 0.7); cabo(M, -0.38, Y(3.3), 3.35, { r: 0.16, n: 3 })
    cajaPescado(M, 0.72, fon, 0.55, 1.5); cajaPescado(M, 0.72, fon + 0.152, 0.55, 1.6, '#a68b62'); cajaPescado(M, 0.78, fon, -0.35, 1.57, '#bfa77f'); remo(M, [-0.72, fon + 0.36, 0.5], 0.03, 2.9, 0.09)
    for (const [z, l] of [[-1.8, 1], [1.3, 1], [-1.8, -1], [1.3, -1]]) { const t = C.en(z, 0.35); const p = C.P(t, 0.35, l); const q = C.H(t, 0.35, l); neumatico(M, p[0] + q[0] * 0.1, 0.33, p[2], Math.atan2(q[0], q[2]), 0.22); jarcia(M, [p[0] + q[0] * 0.1, 0.53, p[2]], B(z, l), { r: 0.01 }) }
  }
  red(M, -0.5, fon, 0.55, 0.42, 0.6, 0.42, azar, { n: 18, an: 5 })
}
