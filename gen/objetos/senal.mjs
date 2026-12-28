// Señal de tráfico de chapa sobre tubo. Va FIJA (datos/fijos/senales.json), cada una distinta. op:
//   t: prohibida (foto 157) | stop | aparcar | camiones (foto 56) | velocidad | curva | cruce | escuela     dcha: la curva, a la derecha
//   h: altura del centro (2,16 en la foto 157) · d: diámetro o lado · tubo: gris|claro|franjas · pie: mortero|dado|tierra · inc: [adelante, de lado] en grados · tuerce: grados que ha girado el disco
//   uso: 0-1 desgaste · golpe: ángulo (rad) del borde abollado · s: semilla · muro: true, sin poste, atornillada a la pared (el origen es la pared, a ras de acera)
// Formas y colores: protocolo de señales de Ginebra de 1949 (redondas de 40-60 cm, triángulos de 60-90; STOP = triángulo rojo invertido dentro de un aro rojo; estacionamiento = azul con aro y banda rojos; peligro = fondo blanco o amarillo claro).
import { azar as semilla } from '../malla.mjs'
import { Lienzo, circ, pildora, redondo, trazo, palabra, opera, mueve, mancha, saltado, chorro, poste, pie, mezcla, cabeza, HIERRO, OXIDO } from './_chapa.mjs'
export const id = 'senal'
export const instancia = true
export const variantes = 8
export const huella = [[-0.08, -0.08], [0.08, -0.08], [0.08, 0.08], [-0.08, 0.08]]
export const vistas = [{ desde: [0.75, 1.55, 2.5], a: [0, 1.75, 0], fov: 46, hora: 16, foto: 157 }, { desde: [0.35, 1.75, 1.25], a: [0, 2.12, 0], fov: 40, hora: 10 }, { desde: [-0.8, 1.7, -1.3], a: [0, 2.05, 0], fov: 46, hora: 16 }, { desde: [0.5, 1.2, 1.1], a: [0, 0.12, 0], fov: 46, hora: 11 }]
const TIPOS = ['prohibida', 'stop', 'aparcar', 'camiones', 'velocidad', 'curva', 'cruce', 'escuela']
const ROJO = '#9d2a20'; const BLANCO = '#e6e0cf'; const CREMA = '#e2d5a8'; const AZUL = '#284a73'; const NEGRO = '#24221f'; const CHAPA = '#8b8c86'
const TAU = Math.PI * 2; const tri = (R, r, n) => redondo([0, 1, 2].map(i => { const a = Math.PI / 2 + i * TAU / 3; return [Math.cos(a) * R, Math.sin(a) * R] }), r, n)

function camion (e) { // camión de morro, de perfil
  let m = [[[-0.5, -0.2], [0.5, -0.2], [0.5, 0.27], [-0.07, 0.27], [-0.07, 0.17], [-0.2, 0.17], [-0.27, 0.0], [-0.46, -0.03], [-0.5, -0.08]]]; for (const x of [-0.31, 0.3]) { m = opera('difference', m, circ(x, -0.22, 0.125, 9)); m = opera('union', m, circ(x, -0.23, 0.092, 9)) } return opera('difference', mueve(m, 0, 0, e), mueve([[[-0.215, 0.02], [-0.115, 0.02], [-0.115, 0.125], [-0.17, 0.125]]], 0, 0, e))
}
function ninos (e) { // dos niños de la mano camino de la escuela
  const s = (...q) => trazo(q, 0.026); const u = (...l) => opera('union', ...l)
  const a = u(circ(-0.17, 0.33, 0.068, 9), [[[-0.235, 0.24], [-0.105, 0.24], [-0.095, -0.03], [-0.245, -0.03]]], s([-0.205, 0], [-0.245, -0.2], [-0.33, -0.34], [-0.285, -0.37]), s([-0.13, 0], [-0.1, -0.19], [-0.12, -0.38], [-0.05, -0.385]), s([-0.215, 0.215], [-0.3, 0.08], [-0.27, -0.02]), s([-0.12, 0.21], [-0.03, 0.09], [0.06, 0.07]))
  const b = u(circ(0.16, 0.22, 0.062, 9), [[[0.12, 0.14], [0.2, 0.14], [0.27, -0.12], [0.06, -0.12]]], s([0.12, -0.1], [0.09, -0.25], [0.02, -0.36], [0.06, -0.385]), s([0.2, -0.1], [0.21, -0.25], [0.19, -0.38], [0.255, -0.385]), s([0.13, 0.12], [0.06, 0.07]), s([0.19, 0.12], [0.28, 0.01])); return mueve(u(a, b), 0, 0, e)
}
function dibujo (t, R, op, n) { // cara plana, en metros, centrada
  let L
  if (t === 'curva' || t === 'cruce' || t === 'escuela') { // triángulo de lado op.d
    L = new Lienzo(tri(R, 0.035, 3), BLANCO); L.encima(tri(R - 0.022, 0.03, 2), ROJO).encima(tri(R - 0.125, 0.014, 2), CREMA); const y = -0.028
    if (t === 'cruce') { const w = R * 0.21; L.encima(opera('union', trazo([[-w, y - w], [w, y + w]], 0.022), trazo([[w, y - w], [-w, y + w]], 0.022)), NEGRO) }
    if (t === 'curva') { const k = op.dcha ? 1 : -1; const q = [[-0.055, -0.115], [-0.055, 0], [-0.04, 0.045], [0, 0.075], [0.05, 0.085]].map(p => [p[0] * k, p[1] * R / 0.4 + y * 0.6]); L.encima(trazo(q, 0.021), NEGRO) }
    if (t === 'escuela') L.encima(mueve(ninos(R * 0.68), 0.012, y + 0.012), NEGRO)
    return L
  }
  L = new Lienzo(circ(0, 0, R, n), BLANCO); const f = R - 0.0115; const corona = R * 0.76
  if (t === 'prohibida') return L.encima(circ(0, 0, f, n), ROJO).encima(pildora(R * 0.735, R * 0.165, 5), BLANCO)
  if (t === 'stop') { L.encima(circ(0, 0, f, n), ROJO).encima(circ(0, 0, R * 0.83, 18), CREMA); const T = r => redondo([0, 1, 2].map(i => { const a = -Math.PI / 2 + i * TAU / 3; return [Math.cos(a) * r, Math.sin(a) * r] }), 0.012, 2); return L.encima(T(R * 0.86), ROJO).encima(T(R * 0.6), CREMA).encima(palabra('STOP', 0, R * 0.1, R * 0.25, { ancho: 0.86, s: 0.1, sep: 0.13 }), NEGRO) }
  L.encima(circ(0, 0, f, n), ROJO)
  if (t === 'aparcar') { L.encima(circ(0, 0, corona, 18), AZUL); return L.encima(opera('intersection', trazo([[-R, R], [R, -R]], R * 0.095), circ(0, 0, R * 0.8, n)), ROJO) }
  L.encima(circ(0, 0, corona, 18), BLANCO); if (t === 'velocidad') return L.encima(palabra(String(op.v || 40), 0, 0, R * 0.8, { ancho: 0.98, s: 0.098, sep: 0.13 }), NEGRO)
  return L.encima(camion(R * 1.2), NEGRO)
}
const medio = { prohibida: ROJO, stop: '#b5604c', aparcar: '#50455a', camiones: '#a86f61', velocidad: '#a86f61', curva: '#b06a4c', cruce: '#b06a4c', escuela: '#b06a4c' }

export function construye (M, { op = {} }) {
  const t = op.t || TIPOS[(((+op.variante || 0) % 8) + 8) % 8]; const pico = /curva|cruce|escuela/.test(t); const D = +op.d || (pico ? 0.7 : 0.6); const R = pico ? D / Math.sqrt(3) + 0.02 : D / 2; const Y = +op.h || (pico ? 2.05 : 2.16); const muro = !!op.muro; const uso = +(op.uso ?? 0.5)
  const az = semilla(op.s || t + 'x'); const inc = op.inc || [az.entre(-1.6, 1.2), az.entre(-1.6, 1.6)]; const r = 0.027; const Z = muro ? 0.05 : r + 0.034; const gr = Math.PI / 180
  const pinta = op.tubo || 'gris'; const alto = Y + (pico ? R * 0.62 : R * 0.42); const bandas = pinta === 'franjas' ? Array.from({ length: 9 }, (_, i) => [0.12 + i * 0.28, i % 2 ? '#dcd6c6' : '#2b2926']).concat([[9, '#dcd6c6']]) : [[9, pinta === 'claro' ? '#cfcabb' : '#7f827d']]
  const todo = f => muro ? f() : M.gira('x', inc[0] * gr, () => M.gira('z', inc[1] * gr, f))
  if (M.lod) { todo(() => { if (!muro) poste(M, az, { r: 0.03, y0: -0.1, y1: alto, bandas }); lejos(M, t, R, Y, Z, pico) }); return }
  if (!muro) pie(M, az, { r: op.pie === 'dado' ? 0.13 : 0.12, alto: op.pie === 'dado' ? 0.045 : 0.03, dado: op.pie === 'dado', suelo: op.suelo, tono: op.pie === 'tierra' ? '#94805f' : '#918a7d' })
  todo(() => {
    if (!muro) poste(M, az, { r, y1: alto, bandas, golpes: Math.round(1 + uso * 3) }); else for (const y of [Y - R * 0.45, Y + R * 0.45]) M.mat('metal', '#6d6a63').caja(-0.02, y - 0.02, 0, 0.02, y + 0.02, Z - 0.012, 'tf')
    M.en(0, Y, 0, (op.gira || 0) * gr, () => M.gira('z', (op.tuerce ?? az.entre(-2.5, 2.5)) * gr, () => plato(M, az, t, R, Z, op, uso, pico, muro, r)))
  })
}
function lejos (M, t, R, Y, Z, pico) { // misma silueta y color medio; sólo la barra de la prohibida y la raya de estacionar se ven de lejos
  const n = pico ? 3 : 10; const p = (i, z, k = 1) => [Math.sin(i / n * TAU) * R * k, Y + Math.cos(i / n * TAU) * R * k, z]
  M.mat('metal', medio[t]); for (let i = 1; i < n - 1; i++) M.tri(p(0, Z), p(i + 1, Z), p(i, Z), { n: [0, 0, 1] }); M.mat('metal', CHAPA); for (let i = 1; i < n - 1; i++) M.tri(p(0, Z - 0.02), p(i, Z - 0.02), p(i + 1, Z - 0.02), { n: [0, 0, -1] })
  if (t === 'prohibida') M.mat('metal', BLANCO).cuad([-R * 0.72, Y - R * 0.165, Z + 0.025], [R * 0.72, Y - R * 0.165, Z + 0.025], [R * 0.72, Y + R * 0.165, Z + 0.025], [-R * 0.72, Y + R * 0.165, Z + 0.025], { n: [0, 0, 1] })
}
function plato (M, az, t, R, Z, op, uso, pico, muro, r) {
  const n = t === 'prohibida' ? 30 : 22; const B = pico ? 0.008 : R * 0.075; const ga = op.golpe == null ? null : +op.golpe; const hunde = (x, y) => { if (ga == null) return 0; const d = (x * Math.sin(ga) + y * Math.cos(ga)) / R; const k = Math.max(0, d - 0.35) / 0.65; return -0.045 * k * k } // el golpe dobla el borde hacia atrás
  const z = (x, y) => Z + B * (1 - (x * x + y * y) / (R * R)) + hunde(x, y); const e = 0.004; const N = (x, y) => [-(z(x + e, y) - z(x - e, y)) / (2 * e), -(z(x, y + e) - z(x, y - e)) / (2 * e), 1]
  const L = dibujo(t, R, op, n); const borde = L.borde = (pico ? tri(R, 0.035, 3) : circ(0, 0, R, n))[0]; const rota = []
  const punto = a => { let m = null; for (const p of borde) { const d = Math.cos(Math.atan2(p[0], p[1]) - a); if (!m || d > m[0]) m = [d, p] } return m[1] }
  // desgaste: suciedad que escurre, saltados en el borde y alrededor del tornillo
  const tornillos = pico ? [[0, R * 0.36], [0, -R * 0.3]] : t === 'prohibida' ? [[0, 0]] : [[0, R * 0.62], [0, -R * 0.62]]
  if (uso > 0.25) for (const [x, y] of tornillos.slice(0, 1)) chorro(L, az, x + 0.002, y - 0.008, 0.011 + uso * 0.006, Math.min(0.06 + uso * 0.12, R * 0.33), 0.35 + uso * 0.4)
  if (uso > 0.3) for (const [x, y] of tornillos) saltado(L, az, x, y, 0.0125 + uso * 0.007, 7)
  const k = Math.round(uso * (t === 'prohibida' || pico ? 5 : t === 'stop' ? 2 : 3.4)); for (let i = 0; i < k; i++) { const a = i ? az() * TAU : ga ?? az() * TAU; const p = punto(a); const g = 0.014 + az() * az() * 0.036 * (i ? 1 : 1.35); rota.push([p, g]); saltado(L, az, p[0] * 0.99, p[1] * 0.99, g, g > 0.026 ? 11 : 8, Math.atan2(p[1], p[0]) + Math.PI / 2, 0.55); if (p[1] > 0 && i < 3) chorro(L, az, p[0] * 0.95, p[1] * 0.95 - g * 0.6, g * 0.55, 0.05 + az() * 0.07, 0.45) }
  L.t = L.t.map(q => ({ ...q, m: opera('intersection', q.m, [borde]) })).filter(q => q.m.length)
  const sol = 0.05 + uso * 0.13; const u0 = az() * 3; const uv = (x, y) => [x * 1.7 + u0, y * 1.7 + u0 * 1.7]; const tono = (c, x, y) => { const v = y / R; const m = mezcla(c, '#cbbfa8', sol * (0.65 + 0.35 * v)); return mezcla(m, '#6d5d49', Math.max(0, -v - 0.25) * 0.22 * (0.5 + uso)) } // el sol come arriba; abajo se queda el polvo
  M.mat('metal', '#ffffff'); L.pon(M, (x, y) => [[x, y, z(x, y)], N(x, y), uv(x, y)], tono)
  // canto y pestaña de verdad, y la trasera de chapa
  const m = borde.length; const P = (i, k, d) => { const p = borde[(i + m) % m]; const l = Math.hypot(...p); return [p[0] * (1 + k / l), p[1] * (1 + k / l), d + (d < 0 ? z(...p) : z(...p))] }; const H = i => { const p = borde[(i + m) % m]; const l = Math.hypot(...p); return [p[0] / l, p[1] / l] }
  const cc = (i, c) => { const p = borde[(i + m) % m]; return tono(rota.some(([q, g]) => Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.max(g * 1.1, 0.022)) ? mezcla(HIERRO, OXIDO, 0.5) : mezcla(BLANCO, '#6f6353', c), p[0], p[1]) }; const oc = mezcla(CHAPA, OXIDO, 0.4); const CH = mezcla(CHAPA, '#5d574d', 0.4)
  for (let i = 0; i < m; i++) { const j = i - 1; const [a, b] = [H(i), H(j)]; const D = Math.sign(borde[0][0] * borde[1][1] - borde[1][0] * borde[0][1]) > 0 ? 1 : 0; const q = (A, B, C, E, ns, cs) => D ? M.cuad(A, B, C, E, { ns, cs }) : M.cuad(B, A, E, C, { ns: [ns[1], ns[0], ns[3], ns[2]], cs: [cs[1], cs[0], cs[3], cs[2]] }) // borde antihorario o no
    q(P(j, 0.004, -0.02), P(i, 0.004, -0.02), P(i, 0, 0), P(j, 0, 0), [[...b, -0.15], [...a, -0.15], [...a, 1], [...b, 1]], [cc(j, 0.35), cc(i, 0.35), cc(i, 0), cc(j, 0)])
    q(P(j, -0.012, -0.004), P(i, -0.012, -0.004), P(i, 0.004, -0.02), P(j, 0.004, -0.02), [[-b[0], -b[1], -1], [-a[0], -a[1], -1], [0, 0, -1], [0, 0, -1]], [CH, CH, oc, oc]) }
  const T = new Lienzo([borde.map(p => p.map(v => v * (1 - 0.012 / Math.hypot(...p))))], CHAPA); if (uso > 0.2) { const a = az() * TAU; T.encima(mancha(az, Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.5, 0.04 + uso * 0.05, 9, 0.3), mezcla(CHAPA, OXIDO, 0.4)) }
  M.mat('metal', '#ffffff'); T.pon(M, (x, y) => [[x, y, z(x, y) - 0.004], N(x, y).map(v => -v), uv(x, y)], (c, x, y) => mezcla(c, '#6a6256', Math.max(0, -y / R) * 0.3), true)
  // refuerzo en omega, abrazadera y tornillos
  const cub = '#73756f'; const y2 = pico ? [R * 0.36, -R * 0.3] : t === 'prohibida' ? [0] : [R * 0.62, -R * 0.62]; if (muro) return tornillos.forEach(p => cabeza(M, ...p, z(...p)))
  for (const y of y2) { const w = pico ? (y > 0 ? 0.07 : 0.17) : Math.sqrt(R * R - y * y) * (y ? 0.6 : 0.72); const zr = z(w, y); M.mat('metal', cub).caja(-w, y - 0.017, r + 0.001, w, y + 0.017, zr - 0.004, 'f'); M.mat('metal', '#5f615c')
    const S = [-90, -45, 0, 45, 90].map(a => { const q = (a + 180) * Math.PI / 180; return [Math.sin(q), Math.cos(q)] }); for (let i = 0; i < 4; i++) { const [a, b] = [S[i], S[i + 1]]; const k = r + 0.004; M.cuad([a[0] * k, y - 0.013, a[1] * k], [b[0] * k, y - 0.013, b[1] * k], [b[0] * k, y + 0.013, b[1] * k], [a[0] * k, y + 0.013, a[1] * k], { ns: [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]]] }) }
    for (const s of [-1, 1]) { M.caja(s * 0.046 - 0.017, y - 0.013, -0.004, s * 0.046 + 0.017, y + 0.013, 0.001, s > 0 ? 'fi' : 'fd'); M.mat('metal', mezcla('#5f615c', OXIDO, 0.5)).caja(s * 0.048 - 0.006, y - 0.006, -0.013, s * 0.048 + 0.006, y + 0.006, -0.004, 'fb'); M.mat('metal', '#5f615c') } }
  for (const p of tornillos) cabeza(M, ...p, z(...p))
}
