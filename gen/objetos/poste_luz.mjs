// Postes de la luz. Variante 0: palo de madera creosotado con cruceta y cuatro aisladores de pie (76, 94, 105, 122: los más antiguos y los de las afueras).
// Variante 1: poste de hormigón armado en doble T, cónico, con los huecos del alma en escalera y cinco aisladores apilados a cada lado de la cabeza, sin cruceta (81, 124, 133, 151, 175).
// Ninguno alumbra: las lámparas de palomilla son piezas fijas (farola_colgante, tipo 'palomilla') y las pone herramientas/luz.mjs, igual que los hilos de datos/cables.json.
import { barra, variante } from './_mueble.mjs'
import { tubos, campana, cara, mez, anchoH, fondoH, PISOS_H, ALTO_H, ALTO_M, CRUZ_M, PINES_M } from './_luz.mjs'
export const id = 'poste_luz'
export const instancia = true
export const variantes = 2
export const luces = []
export const huella = [[-0.19, -0.13], [0.19, -0.13], [0.19, 0.13], [-0.19, 0.13]]
export const vistas = [{ desde: [4.5, 1.65, 9.5], a: [0, 4.4, 0], fov: 54, hora: 16, foto: 133 }, { desde: [1.6, 6.9, 2.4], a: [0, 7.5, 0], fov: 46, hora: 11 }, { desde: [1.1, 1.6, 1.8], a: [0, 0.9, 0], fov: 50, hora: 17 }]
export function construye (M, { op }) { variante(op, 2) ? hormigon(M) : madera(M) }

function madera (M) {
  if (M.lod) { tubos(M, 'madera', [{ p: [0, -0.3, 0], r: 0.13, c: '#4a3f34' }, { p: [0, 1.1, 0], r: 0.125, c: '#6f5f4c' }, { p: [0.02, ALTO_M, 0], r: 0.085, c: '#7f705b' }], 4, { giro: 0.78, tapa: true }); M.mat('madera', '#66594a').caja(-0.98, CRUZ_M - 0.055, 0.085, 0.98, CRUZ_M + 0.055, 0.185, 'i'); return }
  // tronco: ocho caras que no son del todo redondas ni van a plomo, negro de creosota al pie, gris de sol arriba, con dos grietas largas de secarse
  const n = 9; const g = (j, y) => 1 + 0.035 * Math.sin(j * 2.4 + y * 0.9); const eje = y => [0.028 * Math.sin(y * 0.62), y, 0.02 * Math.sin(y * 0.45 + 1)]
  const H = [[-0.3, 0.143, '#2e2822'], [0.28, 0.14, '#332c25'], [0.62, 0.137, '#4b4035'], [1.25, 0.132, '#70604d'], [2.6, 0.124, '#7a6a55'], [4.4, 0.112, '#83745f'], [6.1, 0.1, '#887964'], [ALTO_M, 0.09, '#8c7f6c']]
  const seco = [2, 6]; const C = (c, j, i) => seco.includes(j) && i > 1 ? mez(c, '#2a231d', 0.62) : mez(c, j % 3 ? '#b6a78f' : '#5c4d3d', 0.10 + 0.09 * ((j * 5 + i * 3) % 4)); M.mat('madera', '#ffffff')
  for (let i = 0; i < H.length - 1; i++) for (let j = 0; j < n; j++) { const an = k => (k + (seco.includes(k) ? 0.42 : seco.includes(k - 1) ? -0.42 : 0)) / n * 6.28319; const p = (q, k) => { const [y, r] = H[q]; const e = eje(y); const a = an(k); const s = r * g(k % n, y); return [e[0] + Math.sin(a) * s, y, e[2] + Math.cos(a) * s] }; const N = k => [Math.sin(an(k)), 0.012, Math.cos(an(k))]; const u = j * 0.09
    M.cuad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), { ns: [N(j), N(j + 1), N(j + 1), N(j)], cs: [C(H[i][2], j, i), C(H[i][2], j, i), C(H[i + 1][2], j, i + 1), C(H[i + 1][2], j, i + 1)], uv: [[u, H[i][0]], [u + 0.09, H[i][0]], [u + 0.09, H[i + 1][0]], [u, H[i + 1][0]]] }) }
  M.mat('tierra', '#8f7d64').torno([[0.33, -0.05], [0.24, 0.03], [0.13, 0.075]], 8) // tierra apretada al pie
  const t = eje(ALTO_M); M.en(t[0], 0, t[2], 0, () => { M.mat('chapa', '#8d8f8a').torno([[0.108, ALTO_M - 0.05], [0.104, ALTO_M + 0.012], [0, ALTO_M + 0.055]], 8) }) // caperuza de cinc
  // cruceta, con las testas abiertas y clavada con un perno pasante
  const y0 = CRUZ_M - 0.055; const y1 = CRUZ_M + 0.055; const cr = [[-0.98, 0.09], [-0.3, 0.088], [0.35, 0.09], [0.98, 0.094]]
  for (let i = 0; i < 3; i++) { const [a, z0] = cr[i]; const [b, z1] = cr[i + 1]; const k = ['#6f6151', '#7b6c5a', '#695b4c'][i]; const uv = [[0, a], [0, b], [0.11, b], [0.11, a]]; M.mat('madera', k); const f = (p, n, o) => cara(M, p, n, { uv: o }); f([[a, y0, z0 + 0.1], [b, y0, z1 + 0.1], [b, y1, z1 + 0.1], [a, y1, z0 + 0.1]], [0, 0, 1], uv); f([[a, y0, z0], [b, y0, z1], [b, y1, z1], [a, y1, z0]], [0, 0, -1], uv); M.mat('madera', mez(k, '#a89b88', 0.5)); f([[a, y1, z0], [b, y1, z1], [b, y1, z1 + 0.1], [a, y1, z0 + 0.1]], [0, 1, 0], uv); M.mat('madera', mez(k, '#2a231d', 0.35)); f([[a, y0, z0], [b, y0, z1], [b, y0, z1 + 0.1], [a, y0, z0 + 0.1]], [0, -1, 0], uv) }
  M.mat('madera', '#4c4035'); cara(M, [[0.98, y0, 0.094], [0.98, y0, 0.194], [0.98, y1, 0.194], [0.98, y1, 0.094]], [1, 0, 0]); cara(M, [[-0.98, y0, 0.09], [-0.98, y0, 0.19], [-0.98, y1, 0.19], [-0.98, y1, 0.09]], [-1, 0, 0])
  M.mat('metal', '#54463a'); for (const s of [-1, 1]) { barra(M, [s * 0.015, 6.36, 0.112], [s * 0.6, CRUZ_M - 0.02, 0.2], 0.0045, 0.019); M.caja(s * 0.6 - 0.014, CRUZ_M - 0.034, 0.2, s * 0.6 + 0.014, CRUZ_M - 0.006, 0.217, 't') } // tornapuntas de pletina
  M.caja(-0.045, CRUZ_M - 0.04, 0.188, 0.045, CRUZ_M + 0.04, 0.197, 't'); M.caja(-0.016, CRUZ_M - 0.016, 0.197, 0.016, CRUZ_M + 0.016, 0.22, 't'); M.caja(-0.02, 6.34, 0.095, 0.02, 6.385, 0.128, 't')
  for (const x of PINES_M) { M.mat('metal', '#4d4037').cilindro(x, y1, 0.14, 0.009, y1 + 0.055, 0.009, 4, { tapa: false }); M.en(x, y1 + 0.03, 0.14, x * 7, () => campana(M, '#c9c2b2', 7)) } // de porcelana blanca, sucia
  M.mat('liso', '#d6cfbd').caja(-0.05, 2.02, 0.09, 0.05, 2.15, 0.1405, 't'); M.mat('liso', '#2f2c29'); for (const [x, w] of [[-0.034, 0.009], [-0.012, 0.022], [0.022, 0.012]]) M.cuad([x, 2.05, 0.1425], [x + w, 2.05, 0.1425], [x + w, 2.12, 0.1425], [x, 2.12, 0.1425])
  for (const y of [3.05, 5.7]) aro(M, y, 0.121 - (y - 3) * 0.006, eje(y)) // zunchos de alambre
}
function aro (M, y, r, e) { M.en(e[0], 0, e[2], 0, () => M.mat('metal', '#4a3d33').torno([[r + 0.002, y], [r + 0.009, y + 0.01], [r + 0.009, y + 0.03], [r + 0.002, y + 0.04]], 9)) }

// Doble T: dos cordones en ±x y el alma en medio, rehundida por las dos caras (±z) en huecos con las paredes en derrame, como los saca el molde.
function hormigon (M) {
  const X = anchoH; const Z = fondoH; const tono = y => y < 0.25 ? '#7b7264' : y < 0.8 ? '#96907f' : y > 7.9 ? '#a29c8e' : '#aba495'; const c = (y, k = 0) => mez(tono(y), k > 0 ? '#c2bcac' : '#6d675b', Math.abs(k))
  if (M.lod) { M.mat('hormigon', '#a19a8a'); const y0 = -0.3; const y1 = ALTO_H; for (const g of [-1, 1]) { cara(M, [[-X(y0), y0, g * Z(y0)], [X(y0), y0, g * Z(y0)], [X(y1), y1, g * Z(y1)], [-X(y1), y1, g * Z(y1)]], [0, 0, g]); cara(M, [[g * X(y0), y0, -Z(y0)], [g * X(y0), y0, Z(y0)], [g * X(y1), y1, Z(y1)], [g * X(y1), y1, -Z(y1)]], [g, 0, 0]) } cara(M, [[-X(y1), y1, -Z(y1)], [X(y1), y1, -Z(y1)], [X(y1), y1, Z(y1)], [-X(y1), y1, Z(y1)]], [0, 1, 0])
    M.mat('hormigon', '#6f695d'); for (const g of [-1, 1]) cara(M, [[-X(0.5) * 0.55, 0.45, g * (Z(0.5) + 0.012)], [X(0.5) * 0.55, 0.45, g * (Z(0.5) + 0.012)], [X(6.4) * 0.55, 6.4, g * (Z(6.4) + 0.012)], [-X(6.4) * 0.55, 6.4, g * (Z(6.4) + 0.012)]], [0, 0, g]) // la escalera de huecos, de lejos, es una raya más oscura
    M.mat('liso', '#4a3a30'); for (const g of [-1, 1]) { const x = X(7.7) + 0.09; M.cuad([g * x - 0.03, 7.18, 0], [g * x + 0.03, 7.18, 0], [g * x + 0.03, 8.26, 0], [g * x - 0.03, 8.26, 0], { n: [0, 0, 1] }); M.cuad([g * x + 0.03, 7.18, 0], [g * x - 0.03, 7.18, 0], [g * x - 0.03, 8.26, 0], [g * x + 0.03, 8.26, 0], { n: [0, 0, -1] }) } return }
  const N = 10; const b0 = 0.46; const paso = 0.6; const hue = 0.47; const m = y => X(y) * 0.60 // medio ancho del hueco
  const U = (x, y) => [x * 4.5 + 0.5, y * 4.5]
  M.mat('hormigon', '#ffffff')
  for (const g of [-1, 1]) {
    const q = (x0, y0, x1, y1, X0 = x0, X1 = x1, k = [0, 0]) => cara(M, [[x0, y0, g * Z(y0)], [x1, y0, g * Z(y0)], [X1, y1, g * Z(y1)], [X0, y1, g * Z(y1)]], [0, 0, g], { cs: [c(y0, k[0]), c(y0, k[1]), c(y1, k[1]), c(y1, k[0])], uv: [U(x0, y0), U(x1, y0), U(X1, y1), U(X0, y1)] })
    const yT = b0 + N * paso - (paso - hue)
    const cortes = [-0.3, 0.25, b0]; for (let i = 0; i < cortes.length - 1; i++) q(-X(cortes[i]), cortes[i], X(cortes[i]), cortes[i + 1], -X(cortes[i + 1]), X(cortes[i + 1]))
    for (const s of [-1, 1]) q(s * X(b0), b0, s * m(b0), yT, s * X(yT), s * m(yT), [0.15, -0.1]) // cordones
    q(-X(yT), yT, X(yT), ALTO_H, -X(ALTO_H), X(ALTO_H), [0.1, -0.12])
    for (let i = 0; i < N; i++) { const y0 = b0 + i * paso; const y1 = y0 + hue; const f = 0.36
      const A = [[-m(y0), y0], [m(y0), y0], [m(y1), y1], [-m(y1), y1]].map(([x, y]) => [x, y, g * Z(y)]); const I = [[-m(y0) + 0.02, y0 + 0.045], [m(y0) - 0.02, y0 + 0.045], [m(y1) - 0.02, y1 - 0.045], [-m(y1) + 0.02, y1 - 0.045]].map(([x, y]) => [x, y, g * Z(y) * f])
      const ch = mez(c(y0), '#4e483e', 0.42); cara(M, I, [0, 0, g], { cs: [ch, ch, mez(ch, '#b0a998', 0.35), mez(ch, '#b0a998', 0.35)] }); const dn = [[0, 1, 0.4 * g], [-1, 0, 0.4 * g], [0, -1, 0.4 * g], [1, 0, 0.4 * g]]; for (let k = 0; k < 4; k++) { const l = (k + 1) % 4; const e = k === 0 ? c(y0, 0.35) : k === 2 ? c(y0, -0.55) : c(y0, -0.12); cara(M, [A[k], A[l], I[l], I[k]], dn[k], { cs: [e, e, ch, ch] }) }
      if (i < N - 1) q(-m(y1), y1, m(y1), y1 + paso - hue, -m(y1 + paso - hue), m(y1 + paso - hue), [0.05, 0.05]) } // peldaños
    // costados: chorretón oscuro bajo los aisladores y cerco de polvo al pie
    const P = [-0.3, 0.25, 0.9, 5.2, 7.1, ALTO_H]; for (let i = 0; i < P.length - 1; i++) { const y0 = P[i]; const y1 = P[i + 1]; const k = [0, 0, 0.12, -0.05, -0.4, 0.1]; cara(M, [[g * X(y0), y0, -Z(y0)], [g * X(y0), y0, Z(y0)], [g * X(y1), y1, Z(y1)], [g * X(y1), y1, -Z(y1)]], [g, 0, 0], { cs: [c(y0, k[i]), c(y0, k[i]), c(y1, k[i + 1]), c(y1, k[i + 1])], uv: [[0, y0 * 4.5], [0.5, y0 * 4.5], [0.5, y1 * 4.5], [0, y1 * 4.5]] }) }
  }
  const T = ALTO_H; const cu = [0, T + 0.035, 0]; const e = [[-X(T), T, -Z(T)], [X(T), T, -Z(T)], [X(T), T, Z(T)], [-X(T), T, Z(T)]]; M.mat('hormigon', '#8a8375'); for (let k = 0; k < 4; k++) cara(M, [e[k], e[(k + 1) % 4], cu], [0, 1, 0])
  M.mat('hormigon', '#a39c8c'); const n = 7; const R = k => 0.3 + 0.05 * Math.sin(k * 2.3); const w = (k, r, y) => [Math.sin(k / n * 6.28319) * r, y, Math.cos(k / n * 6.28319) * r * 0.86]; for (let k = 0; k < n; k++) { const l = (k + 1) % n; cara(M, [w(k, R(k), -0.05), w(l, R(l), -0.05), w(l, 0.2, 0.045), w(k, 0.2, 0.045)], [Math.sin((k + 0.5) / n * 6.28), 2.4, Math.cos((k + 0.5) / n * 6.28)]) } // mortero del hoyo
  // aisladores: soporte de hierro en escuadra y campana
  for (const g of [-1, 1]) for (const y of PISOS_H) { const x = g * X(y); M.mat('metal', '#4b3a2e'); M.tubo([[x - g * 0.01, y - 0.034, 0], [x + g * 0.108, y - 0.034, 0], [x + g * 0.115, y + 0.012, 0]], 0.0095, 3); M.en(x + g * 0.115, y - 0.002, 0, y * 5, () => campana(M, undefined, 5)) }
  // bajante de la acometida, con sus grapas, y chapa del número
  const xb = z => [X(z) - 0.045, z, Z(z) + 0.014]; M.mat('goma', '#2b2825'); M.tubo([[X(7.16) + 0.1, 7.17, 0.01], [X(7) + 0.03, 6.98, Z(7) + 0.02], xb(6.7), xb(3.4)], 0.009, 3)
  M.mat('liso', '#d2cbb8').caja(-0.052, 6.62, Z(6.62), 0.052, 6.74, Z(6.62) + 0.008, 't'); M.mat('liso', '#8f2f25'); M.tri([-0.03, 6.645, Z(6.62) + 0.01], [0.03, 6.645, Z(6.62) + 0.01], [0, 6.72, Z(6.62) + 0.01])
}
