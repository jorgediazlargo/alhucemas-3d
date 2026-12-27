// Traíña de madera de unos 14 m, como las que atracan en las fotos 147, 129 y 72 («Virgen del Remedio»): casco blanco con el fondo oscuro, proa lanzada y alta,
// popa redonda, caseta chica hacia popa, palo con pluma a proa de ella y otro palo a popa del que cuelga la red a secar. Variante 1: verde, con la red apilada.
import { Casco, huellaModelo as h, cabo, palo, jarcia, red, colgada, neumatico, farol, caseta, cajaPescado, ancla, molinete, por, sua } from './_casco.mjs'
export const id = 'pesquero_traina'; export const instancia = true; export const variantes = 2; export const huellaModelo = h
export const luces = [[0, 3.1, -3.4, 0.5]]
export const copias = [[0, 0, 0, 0, 1, [0.13, 0.3, 0.52, 0]], [5.4, 0, -1, 0.05, 1, [0.62, 0.14, 0.1, 0]]]
export const vistas = [{ desde: [-10.5, 6.5, 9.5], a: [0.6, 1.4, -0.6], fov: 48, hora: 10.5, foto: 147 }, { desde: [-4.6, 1.75, 5.4], a: [0, 1.5, 0.5], fov: 60, hora: 17, foto: 72 }, { desde: [-3.4, 3.6, -9.5], a: [0.4, 1.2, -1.5], fov: 52, hora: 15 }, { desde: [-0.5, 2.7, 4.6], a: [0.1, 0.8, -2], fov: 62, hora: 11 }]
const V = [{ casco: '#eeece3', fondo: '#3b2f2c', dentro: '#d9d6c8', reg: '#6e5238', nombre: 'VIRGEN DEL REMEDIO', techo: '#8b8f86' }, { casco: '#e9e6da', fondo: '#7b3527', dentro: '#5f8a78', reg: '#2f5f4e', nombre: 'NUEVO SAN JOSÉ', techo: '#7d5a48' }]
export function construye (M, { azar, op = {} }) {
  const n = +op.variante || 0; const v = V[n]; const lo = M.lod; const nt = lo ? 8 : 30
  const C = new Casco({ manga: 2.05, medio: 0.5, fina: 2.5, llena: 2.3, redonda: 0.5, gruesa: 3, quilla: -1.0, combado: 4, arrufo: t => 0.86 + (t > 0.42 ? 1.12 * ((t - 0.42) / 0.58) ** 2 : 0.5 * ((0.42 - t) / 0.42) ** 2), proa: por([[-1, 4.3], [-0.6, 5.35], [-0.2, 5.8], [0.3, 6.15], [1, 6.55], [1.98, 7.05]]), popa: por([[-1, -4.4], [-0.5, -5.2], [-0.1, -5.75], [0.3, -6.25], [0.8, -6.75], [1.36, -7]]) })
  const s = t => C.s(t); const cub = t => s(t) - 0.5 - 0.12 * sua(0.7, 1, t); const Y = z => cub(C.en(z, 0.8)) // cubierta
  C.banda(M, lo ? -0.4 : C.quilla, 0.16, 'cal_vieja', v.fondo, { nt, filas: lo ? 1 : 3, sucio: 0.3 }); C.banda(M, 0.16, t => s(t) - 0.36, 'cal_vieja', v.casco, { nt, filas: lo ? 1 : 5, sucio: 0.1 }); C.banda(M, t => s(t) - 0.36, t => s(t) - 0.2, 'pintura', '#ffffff', { nt, filas: 1 }); C.banda(M, t => s(t) - 0.2, s, 'cal_vieja', v.casco, { nt, filas: 1, sucio: 0.05 })
  C.piso(M, cub, 'tabla_barca', '#a2967d', { nt: lo ? 5 : 18, d: 0.05 }); C.banda(M, t => cub(t) - 0.02, s, 'cal_vieja', v.dentro, { nt, filas: lo ? 1 : 2, d: 0.07, dentro: true })
  const Zc = -2.6; const yc = Y(Zc) - 0.02
  if (!lo) {
    C.liston(M, s, 0.05, 0.05, 'madera', v.reg, { nt, mete: 0.12 }); C.liston(M, t => s(t) - 0.45, 0.07, 0.05, 'madera', '#4a3a2c', { nt, t0: 0.01, t1: 0.99 }); C.liston(M, () => 0.16, 0.035, 0.006, 'liso', '#2c2a28', { nt, t0: 0.02, t1: 0.985, abajo: false })
    C.roda(M, v.casco, { ancho: 0.075, sale: 0.08, y1: s(1) + 0.24, n: 9 }); C.roda(M, v.fondo, { cual: 'popa', ancho: 0.06, sale: 0.03, y1: s(0) - 0.05, n: 6 })
    for (let z = -6; z <= 5.9; z += 0.62) C.cuaderna(M, z, Y(z), v.dentro, { g: 0.035, h: 0.055, d: 0.07, n: 1, arriba: 0 }) // barraganetes
    C.rotulo(M, v.nombre, 4.2, 0.62, 0.25, { tinta: '#22262b', fondo: v.casco, letra: 'palo' }); C.rotulo(M, 'AL-3ª-' + (n ? 412 : 287), 4.55, 0.86, 0.14, { tinta: '#22262b', fondo: v.casco, letra: 'palo' })
  }
  // caseta: puente con ventanas y, detrás, el tambucho de la máquina con su escape
  caseta(M, { y: yc, z: Zc, w: 1.75, l: 1.75, h: 1.95, color: '#f0eee6', techo: v.techo, zocalo: true, ventF: 3, ventL: 2 })
  M.mat('tabla_barca', '#e3e0d4').caja(-0.72, yc, Zc - 1.95, 0.72, yc + 0.72, Zc - 0.9, 'bf'); M.mat('tela', v.techo).caja(-0.78, yc + 0.72, Zc - 2.0, 0.78, yc + 0.77, Zc - 0.9, 'bf')
  M.mat('metal', '#3b3632').tubo([[0.5, yc + 0.7, Zc - 1.2], [0.5, yc + 2.55, Zc - 1.2], [0.5, yc + 2.72, Zc - 1.34]], () => 0.055, 7)
  // palos
  const y1 = Y(0.35); const py = y1 + 8.2; palo(M, [0, y1, 0.35], [0, py, 0.12], 0.115, 0.055, '#9b7a50', 9); palo(M, [0, y1 + 1.35, 0.5], [0.35, y1 + 3.6, 4.4], 0.06, 0.04, '#9b7a50'); const zp = -5.15; const yp = Y(zp); palo(M, [0, yp, zp], [0, yp + 5.7, zp - 0.15], 0.085, 0.045, '#8d6c45')
  if (!lo) {
    const B = (t, l) => { const p = C.P(t, s(t), l, 0.02); return [p[0], p[1] + 0.05, p[2]] }
    for (const l of [1, -1]) { for (const dz of [-0.5, 0.05, 0.5]) { const p = B(C.en(0.1 + dz * 1.6, 1), l); jarcia(M, p, [0.03 * l, py - 1.2, 0.15], { r: 0.011 }) } for (let k = 1; k < 9; k++) { const q = k / 13; const a = B(C.en(-0.7, 1), l); const b = B(C.en(0.9, 1), l); const f = p => [p[0] + (0.03 * l - p[0]) * q, p[1] + (py - 1.2 - p[1]) * q, p[2] + (0.15 - p[2]) * q]; jarcia(M, f(a), f(b), { r: 0.007 }) } jarcia(M, B(C.en(zp - 0.4, 1), l), [0, yp + 5.3, zp - 0.14]) } // obenques con flechastes
    jarcia(M, [0, py - 0.25, 0.13], [0, s(1) + 0.2, 7]); jarcia(M, [0, py - 0.2, 0.13], [0, yp + 5.6, zp - 0.15], { comba: 0.12 }); jarcia(M, [0.35, y1 + 3.6, 4.4], [0, py - 0.7, 0.14]); jarcia(M, [0.35, y1 + 3.55, 4.4], [0.4, Y(4) + 0.62, 3.6]); jarcia(M, [0, yp + 5.6, zp - 0.15], [0, s(0) + 0.05, -6.9])
    for (const p of [[0.35, y1 + 3.5, 4.4], [0, py - 0.75, 0.24], [0.4, Y(3.6) + 0.7, 3.6]]) M.mat('madera', '#6a4e34').esfera(...p, 0.075, 7, [0.6, 1.2, 1]) // motones
    M.mat('metal', '#4c4a45').tubo([[-0.5, py - 1.15, 0.16], [0.5, py - 1.15, 0.16]], 0.025, 5) // cruceta
    M.mat('metal', '#5a5c55').cilindro(0, py - 0.02, 0.12, 0.05, py + 0.14, 0.05, 8); M.mat('vidrio', '#cfcdb8').cilindro(0, py + 0.14, 0.12, 0.045, py + 0.24, 0.045, 8)
    // luces de pesca: barra con reflectores en la banda de la caseta
    const yl = yc + 2.32; M.mat('metal', '#6b6d64').tubo([[-1.15, yl + 0.22, Zc + 0.55], [1.15, yl + 0.22, Zc + 0.55]], 0.022, 5); for (const x of [-0.8, 0.8]) M.tubo([[x, yc + 1.98, Zc + 0.55], [x, yl + 0.22, Zc + 0.55]], 0.018, 5); for (const x of [-1.05, -0.35, 0.35, 1.05]) farol(M, x, yl + 0.12, Zc + 0.6, x < 0 ? -0.9 : 0.9, -0.5)
    // maniobra: cabrestante, bitas, escotilla, ancla, cajas
    molinete(M, Y(1.5), 1.6)
    const ye = Y(2.7); M.mat('tabla_barca', '#c9c2ad').caja(-0.6, ye - 0.05, 2.2, 0.6, ye + 0.3, 3.2, 'b'); M.mat('tela', '#77806f').caja(-0.63, ye + 0.3, 2.17, 0.63, ye + 0.34, 3.23, 'b')
    for (const [x, z] of [[-0.22, 5.2], [0.22, 5.2]]) M.mat('madera', '#5e4631').caja(x - 0.07, Y(z) - 0.05, z - 0.07, x + 0.07, Y(z) + 0.52, z + 0.07, 'b'); M.caja(-0.42, Y(5.2) + 0.3, 5.14, 0.42, Y(5.2) + 0.4, 5.26)
    for (const l of [1, -1]) { M.mat('metal', '#3a3c3a'); for (const z of [-5.2, 3.9]) { const p = B(C.en(z, 1), l); M.cilindro(p[0] - l * 0.05, p[1], p[2], 0.035, p[1] + 0.16, 0.05, 7) } }
    ancla(M, 0.62, Y(4.3), 4.4, 0.5)
    cabo(M, -0.55, Y(4.2), 4.2, { r: 0.26, n: 4, g: 0.017 }); cabo(M, 0.95, Y(-0.9), -0.95, { r: 0.22, n: 3, g: 0.016 }); cabo(M, -0.5, Y(-6.0) + 0.02, -6.0, { r: 0.2, n: 3 })
    const yk = Y(-0.6); for (let k = 0; k < 4; k++) cajaPescado(M, -1.12 + (azar() - 0.5) * 0.04, yk + k * 0.152, -0.7, 1.57 + (azar() - 0.5) * 0.12, ['#b59c72', '#a68b62', '#bfa77f'][k % 3]); for (let k = 0; k < 2; k++) cajaPescado(M, -1.14, yk + k * 0.152, 0.05, 1.5, '#ae9469')
    for (const [z, l] of [[-3.3, 1], [-0.4, 1], [2.3, 1], [-3.3, -1], [-0.4, -1], [2.3, -1]]) { const t = C.en(z, 0.5); const p = C.P(t, 0.48, l); const q = C.H(t, 0.48, l); neumatico(M, p[0] + q[0] * 0.12, 0.42, p[2], Math.atan2(q[0], q[2])); jarcia(M, [p[0] + q[0] * 0.12, 0.66, p[2]], B(C.en(z, 1), l), { r: 0.012 }) }
  }
  // redes: apiladas a popa y a la banda; en la primera, además, colgada a secar
  if (n === 0) { colgada(M, [0, yp + 5.3, zp + 0.02], 0.1, Y(-5) + 0.05, -4.85, 0.95, 0.95, azar); red(M, 0.95, Y(1) - 0.02, 0.75, 0.6, 0.95, 0.45, azar) } else { red(M, 0, Y(-5.4) - 0.02, -5.5, 1.05, 0.75, 0.75, azar, { corchos: 16 }); red(M, 0.95, Y(1) - 0.02, 0.75, 0.6, 0.95, 0.5, azar) }
}
