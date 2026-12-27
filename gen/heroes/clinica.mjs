// CLÍNICA MÉDICO-QUIRÚRGICA ESPAÑOLA (foto 151, virada al rosa: el edificio es blanco). Dos plantas, porche en la esquina y jardín con verja.
// La fachada del rótulo está en z=0 y mira a la calle; la verja va 3,6 m por delante. El jardín está 35 cm por encima de la acera y la planta baja, 60.
import { pared, faldon } from './mercado.mjs'

export const id = 'clinica'
const A = -8.4; const B = 2.2 // caras izquierda y derecha de la casa (10,6 m)
const F = -14 // fondo de la casa
const J = 0.35; const S = 0.6 // jardín y piso
const P1 = 4.05; const AL = 7.5; const PR = 7.95 // suelo del primero, azotea y remate
const V = { x0: -11, x1: 9, z0: -15.2, z1: 3.6 } // solar con verja
export const huella = [[V.x0, V.z0], [V.x1, V.z0], [V.x1, V.z1], [V.x0, V.z1]]
export const arboles = [['cipres', 4.6, 0.4, 1], ['eucalipto', 6.1, -2.4, 0.9], ['pino', 7.3, 1.2, 0.6], ['cipres', 5.2, -8.5, 0.9], ['laurel', 6.8, -12, 0.8], ['adelfa', -5.4, 2.3, 0.7], ['adelfa', -0.4, 2.4, 0.8], ['buganvilla', -9.1, -7.6, 1]]
export const vistas = [
  { desde: [-14.6, 1.2, 19.6], a: [0.6, 5.1, -1.2], fov: 44, hora: 16, foto: 151 },
  { desde: [-7.5, 1.7, 9], a: [-4.6, 3.3, 0], fov: 60, hora: 16 },
  { desde: [-20, 4, -3], a: [-6, 3.2, -6.5], fov: 50, hora: 17 },
  { desde: [15, 15, 15], a: [-2, 2, -5], fov: 46, hora: 11 },
  { desde: [14, 11, -26], a: [-3, 2, -6], fov: 46, hora: 9 },
  { desde: [-10, 1.7, 13], a: [-3, 3.4, 0], fov: 55, hora: 21.2 }
]
export const luces = [[-5.6, 3.45, -1.4, 0.8], [-3.6, 6.2, 1.2, 0.35], [-9.4, 5.9, -7.2, 0.5], [6.6, 2.5, 3.9, 0.6]]

const CAL = ['cal', '#f8f6f0']; const ZOC = ['revoco', '#b9b6ae']; const OSC = '#3f5147'; const HIERRO = '#2a3232'; const LETRA = '#2c3a3a'
const POR = { x: -2.1, z: -2.75 } // rincón interior del porche: de A a POR.x y de 0 a POR.z

// Ventana de dos hojas con cuarterones cruzados: marco exterior y, dentro, una cruz desdoblada que deja cuadros en las esquinas (151)
function celosia (M, h, { prof = 0.16, color = OSC, hojas = 2, filas = 2 } = {}) {
  const { x, y, w, h: a } = h
  if (M.lod) { M.mat('madera', color).cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + a, 0.03], [x, y + a, 0.03]); return }
  M.en(x, y, -prof, 0, () => {
    M.mat('liso', '#f0eee4').cuad([0, 0, -0.03], [w, 0, -0.03], [w, a, -0.03], [0, a, -0.03]) // visillo blanco detrás del cristal: en la foto los cuadros son claros
    M.mat('madera', color); const q = (x0, y0, x1, y1, g = 0.03, l = 'tab') => M.caja(x0, y0, -0.02, x1, y1, g, l); const m = 0.085
    q(0, 0, m, a, 0.05, 't'); q(w - m, 0, w, a, 0.05, 't'); q(m, 0, w - m, m, 0.05, 't'); q(m, a - m, w - m, a, 0.05, 't')
    for (let i = 1; i < hojas; i++) q(w * i / hojas - 0.07, m, w * i / hojas + 0.07, a - m, 0.05)
    const an = (w - 2 * m - 0.14 * (hojas - 1)) / hojas; const al = (a - 2 * m - 0.07 * (filas - 1)) / filas
    for (let i = 0; i < hojas; i++) for (let j = 0; j < filas; j++) {
      const X = m + i * (an + 0.14); const Y = m + j * (al + 0.07); if (j) q(X, Y - 0.07, X + an, Y, 0.045, 't'); const b = 0.018; const u = an * 0.2; const v = al * 0.24
      for (const c of [u, an - u - b]) q(X + c, Y, X + c + b, Y + al, 0.012); for (const c of [v, al - v - b]) q(X, Y + c, X + an, Y + c + b, 0.014, 't')
      q(X + an / 2 - b / 2, Y, X + an / 2 + b / 2, Y + v, 0.012); q(X + an / 2 - b / 2, Y + al - v, X + an / 2 + b / 2, Y + al, 0.012)
    }
  })
  M.mat('cal', '#efebe1').caja(x - 0.05, y - 0.06, -prof, x + w + 0.05, y, 0.05, 't')
}
function arcada (M, h, { prof = 0.18, cortina = true } = {}) { // ventana de medio punto con montante de abanico y cortina recogida
  const { x, y, w, h: a } = h; const r = w / 2; const cy = y + a - r; const cx = x + r; const z = -prof
  if (M.lod) { M.mat('vidrio').cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + a - 0.1, 0.03], [x, y + a - 0.1, 0.03]); return }
  M.mat('vidrio').cuad([x, y, z - 0.04], [x + w, y, z - 0.04], [x + w, y + a, z - 0.04], [x, y + a, z - 0.04])
  if (cortina) { M.mat('tela', '#a8705a'); const n = 7; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const f = t => 0.06 + (r - 0.08) * Math.min(1, Math.max(0.12, (0.86 - t) * 1.25)); const t0 = i / n; const t1 = (i + 1) / n; const Y = t => y + 0.05 + (a - r - 0.05) * t; const p = [[cx, Y(t0)], [cx + s * f(t0) * 0.75, Y(t0)], [cx + s * f(t1) * 0.75, Y(t1)], [cx, Y(t1)]].map(q => [q[0], q[1], z - 0.03]); s > 0 ? M.cuad(...p) : M.cuad(p[1], p[0], p[3], p[2]) } }
  M.mat('madera', OSC); const q = (x0, y0, x1, y1) => M.caja(x0, y0, z - 0.02, x1, y1, z + 0.04, 't'); q(x, y, x + 0.07, cy); q(x + w - 0.07, y, x + w, cy); q(x + 0.07, y, x + w - 0.07, y + 0.07); q(x + 0.07, cy - 0.04, x + w - 0.07, cy + 0.03); q(cx - 0.03, y + 0.07, cx + 0.03, cy - 0.04); for (const t of [0.36, 0.7]) q(x + 0.07, y + (cy - y) * t, x + w - 0.07, y + (cy - y) * t + 0.03)
  const arco = (R, g) => M.tubo(Array.from({ length: 11 }, (_, i) => [cx + Math.cos(i / 10 * Math.PI) * R, cy + Math.sin(i / 10 * Math.PI) * R, z + 0.01]), g, 4); arco(r - 0.035, 0.04); arco(r * 0.45, 0.018); for (const t of [0.25, 0.5, 0.75]) { const c = Math.cos(t * Math.PI); const s = Math.sin(t * Math.PI); M.tubo([[cx + c * r * 0.45, cy + s * r * 0.45, z + 0.01], [cx + c * r, cy + s * r, z + 0.01]], 0.015, 3) }
  M.mat('cal', '#efebe1').caja(x - 0.05, y - 0.06, z, x + w + 0.05, y, 0.05, 't')
}
// Vano del porche: dintel recto con las esquinas en cuarto de círculo sobre los capiteles
function vanoPorche (M, x0, x1, y1, z) { // rellena entre pilares: dos cartelas curvas; y1 es la cara de abajo del dintel
  const r = 0.34; for (const [x, s] of [[x0, 1], [x1, -1]]) { const n = M.lod ? 1 : 5; const p = i => { const a = i / n * Math.PI / 2; return [x + s * r * (1 - Math.cos(a)), y1 - r * (1 - Math.sin(a))] }; for (let i = 0; i < n; i++) { const a = p(i); const b = p(i + 1); for (const [zz, d] of [[z, 1], [z - 0.3, -1]]) { const t = [[x, y1, zz], [a[0], a[1], zz], [b[0], b[1], zz]]; (s * d > 0) ? M.tri(...t, { n: [0, 0, d] }) : M.tri(t[0], t[2], t[1], { n: [0, 0, d] }) } const q = [[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z - 0.3], [a[0], a[1], z - 0.3]]; s > 0 ? M.cuad(...q.reverse()) : M.cuad(...q) } }
}
const columna = (M, x, z, y0, y1) => { M.mat('cal', '#f4f1ea'); M.en(x, 0, z, 0, () => { if (M.lod) { M.caja(-0.13, y0, -0.13, 0.13, y1, 0.13, 'ab'); return } M.caja(-0.19, y0, -0.19, 0.19, y0 + 0.16, 0.19, 'b'); M.torno([[0.19, y0 + 0.16], [0.17, y0 + 0.24], [0.135, y0 + 0.28], [0.125, y1 - 0.4], [0.15, y1 - 0.37], [0.13, y1 - 0.33], [0.2, y1 - 0.12]], 12); M.caja(-0.2, y1 - 0.12, -0.2, 0.2, y1, 0.2, '') }) }

function casa (M, P) {
  const bajo = M.lod; const YD = 3.62; const z = { cal: CAL, zoc: null, prof: 0.22, paso: 3 }
  // frente. Abajo a la derecha, macizo con su ventana; a la izquierda el porche abierto
  const vb = { x: -1.25, y: 1.72, w: 1.05, h: 1.5 }; const v1 = [{ x: -7.65, y: 5.0, w: 1.75, h: 1.45 }, { x: -4.9, y: 5.0, w: 1.75, h: 1.45 }]; const va = { x: -0.75, y: 4.35, w: 0.84, h: 1.95, arco: 'medio' }
  pared(M, POR.x, -1, B, YD, [vb], { ...z, zoc: ZOC, alto: S + 0.25 }); pared(M, A, YD, B, PR, [...v1, va], z)
  for (const h of v1) celosia(M, h); arcada(M, va); P.ventana(M, vb, { tipo: 'postigo', postigo: '#4b5d52', color: OSC, prof: 0.2 })
  if (!bajo) { M.rotulo('عيادة طبية جراحية اسبانية', -5.35, 7.47, 5.8, 0.6, 0.02, { fondo: '#f0eee7', tinta: LETRA, letra: 'naskh', cuerpo: 0.95 }); M.rotulo('C L I N I C A', -5.3, 7.02, 2.4, 0.27, 0.02, { fondo: '#f0eee7', tinta: LETRA, letra: 'fina', cuerpo: 1 }); M.rotulo('MEDICO-QUIRURGICA ESPAÑOLA', -5.35, 6.7, 5.6, 0.4, 0.02, { fondo: '#f0eee7', tinta: LETRA, letra: 'fina', cuerpo: 0.74 }) } else M.mat('liso', '#8b918f').cuad([-7.4, 6.75, 0.03], [-2.5, 6.75, 0.03], [-2.5, 7.15, 0.03], [-7.4, 7.15, 0.03])
  // porche: piso, techo, paredes de dentro, dos columnas al frente y la de la esquina
  const xd = -3.7; const { x: px, z: pz } = POR
  M.mat('losa', '#c2b6a4').cuad([A, S, 0], [px, S, 0], [px, S, pz], [A, S, pz]); M.mat('hormigon', '#b5b1a6'); M.cuad([A, -1, 0], [px, -1, 0], [px, S, 0], [A, S, 0]); M.cuad([A, -1, pz], [A, -1, 0], [A, S, 0], [A, S, pz])
  M.mat('cal', '#efece4').cuad([A, YD, pz], [px, YD, pz], [px, YD, 0], [A, YD, 0])
  M.en(0, 0, pz, 0, () => { const p = { x: xd - 0.55, y: S, w: 1.1, h: 2.3 }; const q = { x: -6.9, y: S + 0.95, w: 1.2, h: 1.35 }; pared(M, A, S, px, YD, [p, q], z); P.puerta(M, p, { color: '#5a4636', paneles: 3, prof: 0.12, escalon: false }); P.ventana(M, q, { color: '#e6e2d6', prof: 0.14 }) }); M.en(px, 0, pz / 2, -Math.PI / 2, () => pared(M, pz / 2, S, -pz / 2, YD, [], z))
  const xm = -5.85; const c = [[A + 0.17, -0.17], [xm, -0.17], [A + 0.17, pz + 0.02]]; columna(M, c[0][0], c[0][1], S, YD - 0.42); columna(M, xm, -0.17, S, YD - 0.42)
  M.mat(...CAL); for (const x of [A + 0.17, xm]) M.caja(x - 0.17, YD - 0.42, -0.32, x + 0.17, YD, 0.0, 'ab'); if (!bajo) { vanoPorche(M, A + 0.34, xm - 0.17, YD, 0); vanoPorche(M, xm + 0.17, px, YD, 0); M.en(A, 0, 0, -Math.PI / 2, () => vanoPorche(M, pz, -0.34, YD, 0)) }
  if (!bajo) { M.mat('sillar', '#cfc6b4'); for (let i = 0; i < 2; i++) M.caja(xd - 0.9 - i * 0.15, J - 0.02, 0, xd + 0.9 + i * 0.15, S - i * 0.125, 0.3 * (i + 1), 'tb'); M.mat('liso', '#fff1d2').esfera(-5.6, YD - 0.16, -1.4, 0.13, 8) }

  // costado izquierdo (el que se ve a la izquierda de la 151). Local: x de −14 (fondo) a 0 (esquina)
  M.en(A, 0, 0, -Math.PI / 2, () => {
    const e = { x: -1.75, y: 5.0, w: 1.15, h: 1.45 }; const a = { x: -4.3, y: 4.45, w: 0.68, h: 1.85, arco: 'medio' }; const b = [{ x: -4.35, y: 1.6, w: 0.8, h: 1.6 }, { x: -7.1, y: 1.55, w: 1.1, h: 1.5 }, { x: -11.8, y: 1.55, w: 1.1, h: 1.5 }]; const d = { x: -7.4, y: P1 + 0.05, w: 1.5, h: 2.15 }; const f = { x: -12.6, y: 5, w: 1, h: 1.35 }; const g = { x: -9.3, y: 4.95, w: 0.9, h: 1.3 }
    pared(M, F, -1, pz, YD, b, { ...z, zoc: ZOC, alto: S + 0.25 }); pared(M, F, YD, 0, PR, [e, a, d, f, g], { ...z, ys: [3.8, 4.1, 6.45, 6.75, 7.1] })
    celosia(M, e, { hojas: 1 }); arcada(M, a, { cortina: false }); P.puerta(M, d, { color: OSC, cristal: true, prof: 0.16, escalon: false }); for (const h of [...b, f, g]) P.ventana(M, h, { color: OSC, tipo: 'vidriera', reja: h.y < 3, prof: 0.16 })
    P.balcon(M, -9.7, P1, 4.6, 1.15, { losa: '#ece8de', color: HIERRO, alto: 0.95 }); if (!bajo) { M.mat('cal', '#ece8de'); for (const x of [-9.4, -7.6, -5.5]) M.perfil([[x, P1 - 0.14], [x, P1 - 0.45], [x + 0.14, P1 - 0.45], [x + 0.14, P1 - 0.14]], 0, 0.55) }
    // tejadillo de teja sobre tornapuntas de madera
    M.mat('madera', '#8a8378'); faldon(M, -9.9, -4.9, 6.68, 1.35, 7.2, 0.02, { cada: 0.22, color: '#96705c' }); M.mat('madera', '#5b4636').cuad([-9.9, 6.64, 1.33], [-9.9, 7.14, 0], [-4.9, 7.14, 0], [-4.9, 6.64, 1.33]); if (!bajo) { M.mat('madera', '#6a5442').caja(-9.9, 6.52, 1.18, -4.9, 6.64, 1.3); for (const x of [-9.75, -8.2, -6.6, -5.05]) { M.tubo([[x, 5.75, 0.03], [x, 6.54, 1.2]], 0.045, 4); M.caja(x - 0.05, 6.5, 0, x + 0.05, 6.62, 1.2, 't') } }
  })
  // costado derecho y espalda
  M.en(B, 0, F / 2, Math.PI / 2, () => { const h = [-5, -1.6, 2, 5].flatMap(x => [{ x: x - 0.5, y: 1.6, w: 1, h: 1.45 }, { x: x - 0.5, y: 4.95, w: 1, h: 1.4 }]); pared(M, F / 2, -1, -F / 2, PR, h, { ...z, zoc: ZOC, alto: S + 0.25 }); h.forEach((q, i) => P.ventana(M, q, { color: OSC, tipo: i % 3 ? 'vidriera' : 'persiana', postigo: '#6f8074', reja: i % 2 === 0, prof: 0.16 })) })
  M.en((A + B) / 2, 0, F, Math.PI, () => { const L = (B - A) / 2; const p = { x: 1, y: S, w: 1.1, h: 2.25 }; const h = [{ x: -4, y: 1.6, w: 1.1, h: 1.4 }, { x: -4, y: 4.95, w: 1.1, h: 1.4 }, { x: -0.8, y: 4.95, w: 1.1, h: 1.4 }, { x: 2.9, y: 4.95, w: 1.1, h: 1.4 }]; pared(M, -L, -1, L, PR, [p, ...h], { ...z, zoc: ZOC, alto: S + 0.25 }); P.puerta(M, p, { color: '#5a4636', prof: 0.15, escalon: false }); if (!bajo) M.mat('sillar', '#cfc6b4').caja(0.8, J - 0.02, 0, 2.3, S, 0.4, 'tb'); for (const q of h) P.ventana(M, q, { color: OSC, prof: 0.16 }) })
  // azotea: pretil liso y, retranqueada, la caja escalonada de la escalera
  M.mat('azotea', '#c39d80').cuad([A, AL - 0.02, 0], [B, AL - 0.02, 0], [B, AL - 0.02, F], [A, AL - 0.02, F]); const g = 0.2; M.mat(...CAL)
  const tapa = (x0, z0, x1, z1) => M.cuad([x0, PR, z1], [x1, PR, z1], [x1, PR, z0], [x0, PR, z0]); tapa(A, -g, B, 0); tapa(A, F, B, F + g); tapa(A, F + g, A + g, -g); tapa(B - g, F + g, B, -g)
  const y0 = AL - 0.02; M.cuad([B - g, y0, -g], [A + g, y0, -g], [A + g, PR, -g], [B - g, PR, -g]); M.cuad([A + g, y0, F + g], [B - g, y0, F + g], [B - g, PR, F + g], [A + g, PR, F + g]); M.cuad([A + g, y0, -g], [A + g, y0, F + g], [A + g, PR, F + g], [A + g, PR, -g]); M.cuad([B - g, y0, F + g], [B - g, y0, -g], [B - g, PR, -g], [B - g, PR, F + g])
  M.caja(A + 0.02, y0, -5.2, -2.6, 9.0, -1.5, 'b'); M.caja(-2.6, y0, -5.2, -1.5, 8.45, -1.5, 'bi') // dos escalones, como en la foto
  M.caja(A + 0.02, y0, -11.1, A + 1.0, 9.1, -10.2, 'b'); M.caja(A + 0.02, y0, -14 + 0.02, A + 2.6, 8.4, -12.2, 'b')
  if (!bajo) { M.mat('madera', '#6e7d73').cuad([-5.2, y0, -5.23], [-6.1, y0, -5.23], [-6.1, y0 + 1.35, -5.23], [-5.2, y0 + 1.35, -5.23]); M.mat('cal', '#e9e5da').caja(-0.2, y0, -9.4, 0.5, 8.7, -8.7, 'b'); M.mat('ladrillo').caja(-0.26, 8.7, -9.46, 0.56, 8.8, -8.64) }
}

function verja (M) { // pilares blancos con caperuza, murete y barrotes con pletina doble arriba (151)
  const bajo = M.lod; const hm = J + 0.5; const hp = 2.35; const { x0, x1, z0, z1 } = V
  const pilar = (x, z) => { M.mat('cal', '#f4f1ea').caja(x - 0.19, -1, z - 0.19, x + 0.19, hp, z + 0.19, bajo ? 'b' : 'ab'); if (bajo) return; const t = [[-0.19, 0.19], [0.19, 0.19], [0.19, -0.19], [-0.19, -0.19]].map(([a, b]) => [x + a, z + b]); for (let i = 0; i < 4; i++) { const a = t[i]; const b = t[(i + 1) % 4]; M.tri([a[0], hp, a[1]], [b[0], hp, b[1]], [x, hp + 0.11, z]) } }
  const tramo = (x, z, g, L) => M.en(x, 0, z, g, () => { // de 0 a L en x
    M.mat('revoco', '#b4aa9a').caja(0, -1, -0.1, L, hm - 0.08, 0.1, 'abid'); M.mat('cal', '#f4f1ea').caja(0, hm - 0.08, -0.13, L, hm, 0.13, 'id'); if (bajo) { M.mat('metal', '#5c6664').caja(0, 1.86, -0.02, L, 1.92, 0.02, 'idt'); return }
    M.mat('metal', HIERRO); for (const y of [hm + 0.1, 1.72, 1.92]) M.caja(0, y - 0.016, -0.018, L, y + 0.016, 0.018, 'idb'); const n = Math.round(L / 0.17); for (let i = 1; i < n; i++) { const c = L * i / n; M.caja(c - 0.008, hm, -0.008, c + 0.008, i % 4 ? 1.72 : 1.92, 0.008, 'ab') } })
  const lado = (a, b, n, salta = -1) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const g = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let i = 0; i < n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]; pilar(...p); if (i !== salta) M.en(p[0], 0, p[1], g, () => tramo(0.19, 0, 0, L / n - 0.38)) } }
  lado([x0, z1], [x1, z1], 5, 4); lado([x1, z1], [x1, z0], 4); lado([x0, z0], [x0, z1], 5)
  M.mat('cal', '#efebe1').caja(x0, -1, z0 - 0.1, x1, 2.2, z0 + 0.1, 'b'); pilar(x1, z0)
  // cancela en el último tramo de la derecha, con sus dos hojas de hierro entornadas
  const xa = x0 + (x1 - x0) * 4 / 5 + 0.19; const xb = x1 - 0.19; M.mat('hormigon', '#b9b4a8').caja(xa, -1, z1 - 0.3, xb, 0.12, z1 + 0.15, 'b'); M.mat('grava', '#c4b49a').cuad([xa, 0.12, z1 - 0.3], [xb, 0.12, z1 - 0.3], [xb, J, z1 - 1.8], [xa, J, z1 - 1.8]); if (bajo) return
  const w = (xb - xa) / 2 - 0.03; for (const [x, g, s] of [[xa, 1.15, 1], [xb, -1.15, -1]]) M.en(x, 0, z1, g, () => { M.mat('metal', HIERRO); const q = (a, b, c, d) => M.caja(s > 0 ? a : -c, b, -0.014, s > 0 ? c : -a, d, 0.014, ''); q(0, 0.2, 0.04, 2.0); q(w - 0.04, 0.2, w, 2.0); for (const y of [0.22, 0.85, 1.72, 1.96]) q(0.04, y, w - 0.04, y + 0.035); for (let i = 1; i < 11; i++) M.caja(s * w * i / 11 - 0.007, 0.25, -0.007, s * w * i / 11 + 0.007, 1.96, 0.007, 'ab') })
}

function jardin (M, az) {
  const xs = -4.9 // arranque del camino, frente a la puerta
  const { x0, x1, z0, z1 } = V; const bajo = M.lod; M.mat('tierra', '#a5906f'); const t = (a, b, c, d, y = J) => { const n = bajo ? 1 : Math.ceil((c - a) / 4); for (let i = 0; i < n; i++) M.cuad([a + (c - a) * i / n, y, d], [a + (c - a) * (i + 1) / n, y, d], [a + (c - a) * (i + 1) / n, y, b], [a + (c - a) * i / n, y, b]) }
  t(x0, 0, x1 - 4, z1); t(x1 - 4, 0, x1, z1 - 1.8); t(x0, z0, A, 0); t(B, z0, x1, 0); t(A, z0, B, F)
  M.mat('losa', '#c0b5a4').cuad([xs, J + 0.02, 1.9], [x1 - 0.4, J + 0.02, 1.9], [x1 - 0.4, J + 0.02, 0.7], [xs, J + 0.02, 0.7]); if (bajo) return
  for (const [a, b, c, d] of [[-10.6, 2.1, -5.6, 3.2], [-2.4, 2.1, 4.6, 3.2], [2.5, -9, 3.1, -1]]) { M.mat('tierra', '#6f5a43').cuad([a, J + 0.05, d], [c, J + 0.05, d], [c, J + 0.05, b], [a, J + 0.05, b]); M.mat('cal', '#eeeade'); for (const [p, q, r, s] of [[a, d, c, d + 0.08], [a, b - 0.08, c, b], [a - 0.08, b - 0.08, a, d + 0.08], [c, b - 0.08, c + 0.08, d + 0.08]]) M.caja(p, J - 0.02, q, r, J + 0.12, s, 'b') }
  // piteras: dentro del seto y delante de la verja, en el parterre de la acera
  M.mat('sillar', '#c9bda8'); M.caja(x0 + 0.2, -0.3, z1 + 0.95, x1 - 4.2, 0.14, z1 + 1.07, 'b'); M.mat('tierra', '#8a7355').cuad([x0 + 0.2, 0.08, z1 + 0.95], [x1 - 4.2, 0.08, z1 + 0.95], [x1 - 4.2, 0.08, z1 + 0.1], [x0 + 0.2, 0.08, z1 + 0.1])
  const pita = (x, y, z, r) => { const n = 13; for (let i = 0; i < n; i++) { const a = i * 2.4 + az() * 0.3; const e = 0.35 + 0.95 * i / n; const L = r * (0.8 + az() * 0.35); const w = r * 0.085; const d = [Math.sin(a), Math.cos(a)]; const k = [d[1], -d[0]]; const p = (u, s) => [x + d[0] * Math.cos(e) * L * u + k[0] * s * w, y + Math.sin(e) * L * u - 0.12 * L * u * u, z + d[1] * Math.cos(e) * L * u + k[1] * s * w]; M.mat('liso', az.de(['#6e8a70', '#7d967a', '#5f7d66'])); const up = [d[0] * -0.3, 1, d[1] * -0.3]; const dn = [d[0] * 0.6, 0.4, d[1] * 0.6]; const A = p(0.05, 1); const B = p(0.05, -1); const C = p(0.5, -1.15); const D = p(0.5, 1.15); const T = p(1, 0); M.cuad(A, D, C, B, { n: up }); M.tri(D, T, C, { n: up }); M.cuad(B, C, D, A, { n: dn }); M.tri(C, T, D, { n: dn }) } }
  for (const [x, r] of [[-9.6, 0.75], [-7.6, 0.95], [-5.3, 0.7], [-3.2, 0.6], [-1.4, 0.8], [0.7, 0.65], [2.6, 0.85], [4.2, 0.6]]) pita(x, 0.08, z1 + 0.52, r)
  pita(-9.6, J, 2.7, 0.9); pita(3.7, J, 2.7, 0.8)
}

export function construye (M, { P, azar }) { casa(M, P); verja(M); jardin(M, azar) }
