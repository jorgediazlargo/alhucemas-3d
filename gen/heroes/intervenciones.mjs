// Intervenciones Territoriales, «La Territorial»; en 1965, Gobierno Provincial marroquí. Fachada en z=0, jardín y entrada hacia +z.
// Medidas de la foto 93 (52 px/m en la galería) y proporciones de la 55 (torre = 1,55 veces el cuerpo).
import { HUECO } from '../hojas.mjs'
import { lado, arcos, arquivolta, cinta, seto, corte } from './instituto.mjs'
export const id = 'intervenciones'
const F = 22 // fondo
const J = 14 // jardín (la foto 93 sugiere hasta 30 m: basta cambiar este número, lo demás se recoloca)
const W = 17 // media parcela
const A = 13.2 // media fachada construida
const TW = 6.5 // ancho de torre
const TF = 7 // fondo de torre
const S = 0.45 // solera sobre el jardín
const ZV = J - 3.6 // línea de la verja
const ZF = ZV * 0.6 // farola central
export const huella = [[-W, -F], [W, -F], [W, J], [-W, J]]
export const vistas = [
  { desde: [0.75, 1.75, J + 7.5], a: [0.2, 3.7, J - 8], fov: 47, hora: 11, foto: 93 },
  { desde: [32, 9, -44], a: [2, 5, -10], fov: 38, hora: 16, foto: 55 },
  { desde: [24, 14, 32], a: [0, 3.5, -2], fov: 50, hora: 11 },
  { desde: [1.5, 1.7, J - 5.4], a: [-1.5, 5.6, 0], fov: 68, hora: 11 },
  { desde: [-1.4, 1.7, J + 1.8], a: [6.2, 2.4, J - 3], fov: 60, hora: 11 }]
export const luces = [[0, 5.1, ZF, 1.4], [-6, 3.3, J - 2.1, 0.7], [6, 3.3, J - 2.1, 0.7], [0, S + 3.8, -1.4, 0.8]]
export const arboles = [['palma', -4.9, ZV - 5, 0.42], ['palma', 4.6, ZV - 5.2, 0.42], ['laurel', -14.4, ZV - 2.8, 0.8], ['laurel', 14.4, ZV - 2.8, 0.8], ['cipres', -14.9, -6, 0.9], ['cipres', 14.9, -12, 0.9], ['eucalipto', -15.2, -17, 0.9]]

const CAL = '#fbf8f0'; const TEJA = '#96684f'; const HIERRO = '#1f2624'; const TAU = Math.PI * 2; const VERDE = '#3f5d4a'; const ZOCALO = '#aeb1b0'

// Alero de teja árabe alrededor de una planta rectangular, con tejas de bulto. caras: qué lados llevan alero (0 frente, 1 derecha, 2 detrás, 3 izquierda)
function alero (M, x0, z0, x1, z1, y, { vuelo = 0.7, sube = 0.42, dentro = 0.35, paso = 0.26, caras = [0, 1, 2, 3], bulto = true, fina = false } = {}) {
  const sen = vuelo + dentro; const L2 = Math.hypot(sen, sube)
  for (const k of [0, 1, 2, 3]) {
    if (!caras.includes(k)) continue
    const vI = caras.includes((k + 3) % 4) ? 1 : 0; const vD = caras.includes((k + 1) % 4) ? 1 : 0
    lado(M, x0, z0, x1, z1, k, w => {
      const a = -vuelo * vI; const b = w + vuelo * vD; const ai = dentro * vI; const bi = w - dentro * vD; const y0 = y + 0.1; const y1 = y0 + sube
      M.mat('cal', '#f4efe2').cuad([0, y, 0], [w, y, 0], [b, y, vuelo], [a, y, vuelo], { n: [0, -1, 0] }) // cielo del alero
      M.cuad([a, y, vuelo], [b, y, vuelo], [b, y0, vuelo], [a, y0, vuelo])
      if (!vI) M.cuad([a, y, 0], [a, y, vuelo], [a, y0, vuelo], [a, y1, -dentro]); if (!vD) M.cuad([b, y, vuelo], [b, y, 0], [b, y1, -dentro], [b, y0, vuelo])
      M.mat('teja', TEJA).cuad([a, y0, vuelo + 0.03], [b, y0, vuelo + 0.03], [bi, y1, -dentro], [ai, y1, -dentro], { uv: [[a, 0], [b, 0], [bi, L2], [ai, L2]] })
      if (M.lod || !bulto) return
      const n = Math.round((b - a) / paso); const r = paso * 0.3; const N = [0, sen / L2, sube / L2]
      for (let i = 0; i < n; i++) { // cobija: media caña de tres caras que baja por el faldón
        const x = a + (b - a) * (i + 0.5) / n; const t = Math.min(1, vI ? (x - a) / (vuelo + dentro) : 1, vD ? (b - x) / (vuelo + dentro) : 1); const p = (dx, h, q) => [x + dx, y0 + sube * q + h * N[1], vuelo + 0.06 - (sen + 0.06) * q + h * N[2]]; const c = 0.86 + ((i * 7919) % 13) / 50
        M.mat('teja', [0.62 * c, 0.43 * c, 0.33 * c]); const D = fina ? [[r * 1.1, 0], [0, r * 1.05], [-r * 1.1, 0]] : [[r, 0], [r * 0.55, r * 0.95], [-r * 0.55, r * 0.95], [-r, 0]]
        for (let j = 0; j < D.length - 1; j++) { const [u, v] = [D[j], D[j + 1]]; M.cuad(p(u[0], u[1], 0), p(u[0], u[1], t), p(v[0], v[1], t), p(v[0], v[1], 0), { uv: [[u[0], 0], [u[0], t], [v[0], t], [v[0], 0]] }) }
        M.mat('teja', '#6d4030'); if (fina) M.tri(p(-r * 1.1, 0, 0), p(r * 1.1, 0, 0), p(0, r * 1.05, 0)); else M.cuad(p(-r, 0, 0), p(r, 0, 0), p(r * 0.55, r * 0.95, 0), p(-r * 0.55, r * 0.95, 0))
      }
    })
    if (vD && !M.lod && bulto) { const c = [[x1, z1], [x1, z0], [x0, z0], [x0, z1]][k]; const s = [[1, 1], [1, -1], [-1, -1], [-1, 1]][k]; M.mat('teja', TEJA).tubo([[c[0] + s[0] * vuelo, y + 0.14, c[1] + s[1] * vuelo], [c[0] - s[0] * dentro, y + 0.14 + sube, c[1] - s[1] * dentro]], 0.085, 6) }
  }
}
const hueco = (M, h, f) => M.en(h.x, h.y, 0, 0, () => f(h.w, h.h))
function vidrio (M, h, { prof = 0.22, color = '#e9e4d6', travesano, color2 = VERDE, fina = false } = {}) { // ventana fina de arco: cristal, bastidor y travesaño
  const r = h.w / 2; const recto = h.arco ? h.h - r : h.h
  if (M.lod) { M.mat('vidrio').cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h - (h.arco ? r * 0.35 : 0), 0.03], [h.x, h.y + h.h - (h.arco ? r * 0.35 : 0), 0.03]); return }
  hueco(M, h, (w, a) => {
    const z = -prof + 0.01; M.mat('vidrio').cuad([0, 0, z], [w, 0, z], [w, a, z], [0, a, z]); M.mat('madera', color2); const g = 0.05
    if (!fina) { M.caja(0, 0, z, g, recto, z + 0.05, 'tibab'); M.caja(w - g, 0, z, w, recto, z + 0.05, 'tdab') } M.caja(w / 2 - 0.025, 0, z, w / 2 + 0.025, a, z + 0.05, 'tab')
    for (const y of fina ? [recto * 0.55] : [0.02, recto * 0.5, recto - 0.03]) M.caja(g, y, z, w - g, y + 0.05, z + 0.045, 'tid')
    if (h.arco && !fina) { const p = i => [r - Math.cos(i / 8 * Math.PI) * (r - 0.03), recto + Math.sin(i / 8 * Math.PI) * (r - 0.03)]; cinta(M, Array.from({ length: 6 }, (_, i) => p(i * 1.6)), 0.06, z + 0.045) }
    if (travesano) { M.mat('cal', color); M.caja(0, travesano, -prof + 0.02, w, travesano + 0.12, 0.03, 'tid') }
  })
}
function almena (h) { const e = h.w * 0.24; return [{ x: h.x, y: h.y, w: h.w, h: h.h - 0.42 }, { x: h.x + e, y: h.y + h.h - 0.42, w: h.w - 2 * e, h: 0.42 }] } // hueco con cabeza escalonada
function puertaLisa (M, P, h, color = '#4e3626') { P.puerta(M, h, { color, paneles: 4, montante: 0.6, escalon: false, prof: 0.18 }) }

function torre (M, s) { // s=-1 izquierda, 1 derecha. Tres huecos distintos por planta, iguales en el frente y en el costado de fuera
  const x0 = s < 0 ? -A : A - TW; const x1 = x0 + TW; const alto = 13.1; const lejos = M.lod
  const caras = [[0, TW], [s > 0 ? 1 : 3, TF], [2, TW], [s > 0 ? 3 : 1, TF]]
  for (const [k, w] of caras) {
    lado(M, x0, -TF, x1, 0, k, () => {
      const c = w / 2; const rico = k === 0 || k === (s > 0 ? 1 : 3)
      M.mat('cal', CAL)
      if (!rico) { const ys = lejos ? [k === 2 ? 8.4 : -1, alto] : k === 2 ? [8.4, 10, alto - 0.35, alto] : [-1, 0.5, 4.4, 5.2, 8.4, 10.4, alto - 0.35, alto]; for (let i = 0; i < ys.length - 1; i++) M.cuad([0, ys[i], 0], [w, ys[i], 0], [w, ys[i + 1], 0], [0, ys[i + 1], 0]); if (!lejos && k !== 2) M.mat('vidrio').caja(c - 0.4, 10.9, 0, c + 0.4, 11.7, 0.02, 'tb'); return }
      const G = 0.62 // medio paso de las parejas
      const arr = [{ x: c - 0.42, y: 10.15, w: 0.84, h: 2.4, arco: 'medio', pasos: 8 }, { x: c - 1.36, y: 10.15, w: 0.5, h: 1.85, arco: 'medio', pasos: 8 }, { x: c + 0.86, y: 10.15, w: 0.5, h: 1.85, arco: 'medio', pasos: 8 }]
      const med = [-1, 1].map(q => ({ x: c + q * G - 0.4, y: 5.5, w: 0.8, h: 2.65, arco: 'medio', pasos: 10 }))
      const baj = [-1, 1].map(q => ({ x: c + q * G - 0.4, y: S + 1, w: 0.8, h: 2.65 }))
      if (lejos) M.muro(0, -1, w, alto); else { const o = { prof: 0.26, paso: 7 }; M.muro(0, -1, w, 4.76, corte(baj.flatMap(almena), 0.5), o); M.muro(0, 4.75, w, 9.86, corte(med, 9.4), o); M.muro(0, 9.85, w, alto, corte(arr, alto - 0.35), o) } // las franjas se solapan 1 cm: sin rendijas
      if (!lejos) { M.mat('cal', ZOCALO).caja(0, -1, 0, w, 0.42, 0.025, 'tb') } else M.mat('cal', ZOCALO).cuad([0, -1, 0.02], [w, -1, 0.02], [w, 0.42, 0.02], [0, 0.42, 0.02])
      for (const q of arr) vidrio(M, q, { prof: 0.24 }); for (const q of med) vidrio(M, q, { prof: 0.24, travesano: 0.78 }); for (const q of baj) vidrio(M, q, { prof: 0.24 })
      if (lejos) return
      M.mat('cal', '#fffdf7')
      for (const q of arr) arquivolta(M, q.x + q.w / 2, q.y + q.h - q.w / 2, q.w / 2 + 0.02, 0.07, 0, 0.03, 7, false)
      for (const q of [...arr, ...med]) M.caja(q.x - 0.08, q.y - 0.09, 0, q.x + q.w + 0.08, q.y, 0.09, 't')
      for (const q of med) arquivolta(M, q.x + q.w / 2, q.y + q.h - q.w / 2, q.w / 2 + 0.02, 0.08, 0, 0.035, 8, false)
      M.caja(c - G + 0.42, 7.7, 0, c + G - 0.42, 7.82, 0.08, 't'); M.en(c, 5.5, 0.05, 0, () => M.cilindro(0, 0, 0, 0.055, 2.2, 0.05, 8, { tapa: false }))
      // recuadro con remate de cortina apuntada sobre la pareja (foto 93)
      const L = [[c - 1.28, 7.75], [c - 1.28, 8.55], [c - 0.75, 8.68], [c - 0.42, 8.95], [c - 0.3, 9.3], [c, 9.75]]; const R = L.map(p => [2 * c - p[0], p[1]]).reverse(); const con = [...L, ...R.slice(1)]
      cinta(M, con, 0.1, 0.05); for (let i = 0; i < con.length - 1; i++) { const [a, b] = [con[i], con[i + 1]]; M.tubo([[...a, 0.02], [...b, 0.02]], 0.045, 4) }
      M.mat('cal', '#fffdf7').en(c, 8.62, 0, 0, () => M.gira('x', Math.PI / 2, () => M.torno([[0.3, 0], [0.3, 0.05], [0.2, 0.06]], 12))); M.mat('liso', '#2b2f33'); for (let i = 0; i < 10; i++) { const p = t => [c + Math.cos(t / 10 * TAU) * 0.2, 8.62 + Math.sin(t / 10 * TAU) * 0.2, 0.012]; M.tri([c, 8.62, 0.012], p(i), p(i + 1)) }
      M.mat('cal', '#fffdf7').caja(c - 1.25, baj[0].y + baj[0].h + 0.22, 0, c + 1.25, baj[0].y + baj[0].h + 0.3, 0.06, 't')
      for (const q of baj) P0.rejaPlana(M, q.x, q.y, q.w, q.h - 0.42, 0.02, { cada: 0.2 })
    })
  }
  // remate: banda, alero de teja, pretil blanco y azotea
  M.mat('cal', '#efe9da'); const v = [[x0, 0], [x1, 0], [x1, -TF], [x0, -TF]]; if (!lejos) M.moldura([[0, alto - 0.3], [0.1, alto - 0.22], [0.1, alto - 0.1], [0.26, alto]], v, { cerrado: true })
  alero(M, x0, -TF, x1, 0, alto, { vuelo: 0.95, sube: 0.42, dentro: 0.3, paso: 0.36, fina: true })
  P0.pretil(M, [[x0 + 0.25, -0.25], [x1 - 0.25, -0.25], [x1 - 0.25, -TF + 0.25], [x0 + 0.25, -TF + 0.25]], alto + 0.35, 1.05, { color: CAL })
  M.mat('azotea').cuad([x0 + 0.4, alto + 0.6, -0.4], [x1 - 0.4, alto + 0.6, -0.4], [x1 - 0.4, alto + 0.6, -TF + 0.4], [x0 + 0.4, alto + 0.6, -TF + 0.4])
}
let P0

function galeria (M) { // cuerpo central: pórtico abajo, mirador acristalado arriba, tejado de teja
  const x0 = -A + TW; const x1 = A - TW; const w = x1 - x0; const zf = -0.7; const zg = -3.3; const lejos = M.lod; const Y2 = 4.85; const YA = 8.7
  M.mat('losa', '#cbb99a').caja(x0, -1, zg, x1, S, 0.1, 'tidb')
  for (let i = 0; i < 2; i++) M.mat('cal', '#ece6d8').caja(-2.6 - 0.3 * i, -0.2, 0.1, 2.6 + 0.3 * i, S * (2 - i) / 3, 0.1 + 0.34 * (i + 1), 'tb')
  M.en(0, 0, zg, 0, () => { // fondo del pórtico: tres puertas, zócalo oscuro
    const h = [-1, 0, 1].map(k => ({ x: k * w / 3 - 0.8 + 0.35, y: S + 0.02, w: 1.6, h: 3.05 }))
    if (lejos) { M.mat('cal', '#ded8ca').cuad([x0, S, 0], [x1, S, 0], [x1, Y2, 0], [x0, Y2, 0]) } else { M.mat('cal', '#85817a').muro(x0, S, x1, S + 1.3, h, { prof: 0.2, jamba: ['cal', CAL] }); M.mat('cal', CAL).muro(x0, S + 1.3, x1, Y2, h, { prof: 0.2 }); M.mat('cal', '#6d6a66'); let x = x0; for (const q of [...h, { x: x1, w: 0 }]) { M.caja(x, S + 1.3, 0, q.x, S + 1.36, 0.02, 'tidb'); x = q.x + q.w } }
    for (const q of h) puertaLisa(M, P0, q)
  })
  if (!lejos) M.mat('cal', '#f2ecdf').cuad([x0, Y2 - 0.32, zg], [x1, Y2 - 0.32, zg], [x1, Y2 - 0.32, zf], [x0, Y2 - 0.32, zf])
  M.mat('cal', CAL); M.caja(x0, Y2 - 0.32, zf - 0.3, x1, Y2, zf, 'idta'); M.caja(x0, Y2 - 0.14, zf, x1, Y2, zf + 0.12, 'idt')
  // columnas con zapatas
  for (const k of [-1.5, -0.5, 0.5, 1.5]) {
    const borde = Math.abs(k) > 1; const x = k * w / 3 - (borde ? Math.sign(k) * 0.17 : 0)
    if (lejos) { M.mat('cal', CAL).caja(x - 0.16, S, zf - 0.3, x + 0.16, Y2, zf, 'ab'); continue }
    M.mat('cal', CAL).caja(x - 0.24, S, zf - 0.39, x + 0.24, S + 0.42, zf + 0.09, 'b'); M.en(x, 0, zf - 0.15, 0, () => { M.torno([[0.2, S + 0.42], [0.21, S + 0.48], [0.16, S + 0.55], [0.155, Y2 - 1.02], [0.19, Y2 - 0.98], [0.17, Y2 - 0.92], [0.23, Y2 - 0.82]], 12); M.caja(-0.25, Y2 - 0.82, -0.2, 0.25, Y2 - 0.7, 0.2) })
    for (const s of [-1, 1]) if (!(borde && s === Math.sign(k))) M.perfil([[x, Y2 - 0.7], [x + s * 0.28, Y2 - 0.7], [x + s * 0.36, Y2 - 0.6], [x + s * 0.5, Y2 - 0.56], [x + s * 0.62, Y2 - 0.42], [x + s * 0.8, Y2 - 0.32], [x, Y2 - 0.32]], zf - 0.27, zf - 0.03)
  }
  // planta alta: antepecho con ventanillos, vidriera de cuarterones y dintel
  const zp = zf; const y0 = Y2; const y1 = Y2 + 1.12; const y2 = 8.02; const B = [-1, 0, 1].map(k => [k * w / 3 - w / 6 + 0.17, k * w / 3 + w / 6 - 0.17])
  M.en(0, 0, zp, 0, () => {
    const an = B.flatMap(([a, b]) => [0, 1, 2].map(j => { const p = (b - a) / 3; return { x: a + p * j + 0.17, y: y0 + 0.3, w: p - 0.34, h: 0.56 } }))
    M.mat('cal', CAL); if (lejos) { M.cuad([x0, y0, 0], [x1, y0, 0], [x1, YA, 0], [x0, YA, 0]); M.mat('vidrio'); for (const [a, b] of B) M.cuad([a, y1, 0.03], [b, y1, 0.03], [b, y2, 0.03], [a, y2, 0.03]); return }
    M.muro(x0, y0, x1, y1, an, { prof: 0.16 }); for (const q of an) { M.mat('vidrio').cuad([q.x, q.y, -0.13], [q.x + q.w, q.y, -0.13], [q.x + q.w, q.y + q.h, -0.13], [q.x, q.y + q.h, -0.13]); M.mat('madera', VERDE).caja(q.x + q.w / 2 - 0.02, q.y, -0.13, q.x + q.w / 2 + 0.02, q.y + q.h, -0.09, 'tab') }
    M.mat('cal', CAL).muro(x0, y1, x1, YA, B.map(([a, b]) => ({ x: a, y: y1, w: b - a, h: y2 - y1 })), { prof: 0.24 }); M.mat('cal', '#fffdf7').caja(x0, y1 - 0.07, 0, x1, y1 + 0.03, 0.1, 'tid'); M.caja(x0, y2 + 0.1, 0, x1, y2 + 0.2, 0.08, 'tid'); M.caja(x0, YA - 0.2, 0, x1, YA, 0.16, 'tida')
    for (const [a, b] of B) { // vidriera con arquillos de madera
      const z = -0.2; const H = y2 - y1; M.mat('vidrio').cuad([a, y1, z], [b, y1, z], [b, y2, z], [a, y2, z]); M.mat('madera', VERDE); const n = 6; const p = (b - a) / n
      for (let i = 0; i <= n; i++) M.caja(a + p * i - (i % 2 ? 0.025 : 0.05), y1, z, a + p * i + (i % 2 ? 0.025 : 0.05), y2, z + 0.06, 'tab'); for (const y of [0.03, H * 0.62, H - 0.09]) M.caja(a, y1 + y, z, b, y1 + y + 0.06, z + 0.05, 'tid')
      for (let i = 0; i < n; i++) { const r = p / 2 - 0.02; const c = a + p * (i + 0.5); cinta(M, Array.from({ length: 7 }, (_, j) => [c - Math.cos(j / 6 * Math.PI) * r, y1 + H * 0.68 + Math.sin(j / 6 * Math.PI) * r * 1.15]), 0.035, z + 0.045); M.caja(c - 0.012, y1, z, c + 0.012, y1 + H * 0.62, z + 0.03, 'tab') }
    }
    M.mat('metal', HIERRO); for (const k of [-0.5, 0.5]) M.caja(k * w / 3 - 0.012, YA - 0.6, 0, k * w / 3 + 0.012, YA - 0.4, 0.2, 't')
  })
  // tejado de la galería, a un agua
  const zt = -4.6; const yt = 10.05; const ze = zf + 0.55; const uvT = Math.hypot(ze - zt, yt - YA); M.mat('teja', TEJA).cuad([x0, YA + 0.06, ze], [x1, YA + 0.06, ze], [x1, yt, zt], [x0, yt, zt], { uv: [[x0, 0], [x1, 0], [x1, uvT], [x0, uvT]] })
  M.mat('cal', CAL).cuad([x0, YA - 0.02, zf], [x1, YA - 0.02, zf], [x1, YA - 0.02, ze], [x0, YA - 0.02, ze], { n: [0, -1, 0] }); M.cuad([x0, YA - 0.02, ze - 0.02], [x1, YA - 0.02, ze - 0.02], [x1, YA + 0.06, ze - 0.02], [x0, YA + 0.06, ze - 0.02])
  if (!lejos) { const n = Math.round(w / 0.33); const N = [0, (ze - zt) / uvT, (yt - YA) / uvT]; for (let i = 0; i < n; i++) { const x = x0 + w * (i + 0.5) / n; const c = 0.86 + ((i * 7919) % 13) / 50; M.mat('teja', [0.62 * c, 0.43 * c, 0.33 * c]); const p = (dx, h, q) => [x + dx, YA + 0.06 + (yt - YA) * q + h * N[1], ze + 0.04 + (zt - ze) * q + h * N[2]]; const D = [[0.08, 0], [0.045, 0.076], [-0.045, 0.076], [-0.08, 0]]; for (let j = 0; j < 3; j++) M.cuad(p(...D[j], 0), p(...D[j], 1), p(...D[j + 1], 1), p(...D[j + 1], 0), { uv: [[D[j][0], 0], [D[j][0], uvT], [D[j + 1][0], uvT], [D[j + 1][0], 0]] }); M.mat('teja', '#6d4030').cuad(p(-0.08, 0, 0), p(0.08, 0, 0), p(0.045, 0.076, 0), p(-0.045, 0.076, 0)) } }
}

function cuerpo (M) { // resto del edificio: dos plantas con ventanas de arco y alero de teja (foto 55)
  const y = 8.7; const lejos = M.lod; const x0 = -A; const x1 = A
  const fila = (cs, w0 = 0.72) => cs.flatMap(c => [{ x: c - w0 / 2, y: 5.5, w: w0, h: 2.45, arco: 'medio', pasos: 6 }, { x: c - w0 / 2, y: S + 0.75, w: w0, h: 2.45, arco: 'medio', pasos: 6 }])
  const cara = (a, b, hs, pl) => {
    M.mat('cal', CAL).muro(a, -1, b, y, lejos ? [] : corte(hs, 4.4, y - 0.45), { prof: 0.24, paso: 9 }); M.mat('cal', ZOCALO); let x = a; for (const [p, q] of [...pl, [b, b]]) { M.caja(x, -1, 0, p, 0.42, 0.025, 'tb'); x = q }
    hs.forEach((q, i) => { if (q.puerta) return puertaLisa(M, P0, q); vidrio(M, q, { prof: 0.22, fina: true, travesano: q.y > 5 ? 0.7 : 0 }); if (lejos) return; M.mat('cal', '#fffdf7').caja(q.x - 0.07, q.y - 0.08, 0, q.x + q.w + 0.07, q.y, 0.08, 't'); arquivolta(M, q.x + q.w / 2, q.y + q.h - q.w / 2, q.w / 2 + 0.02, 0.07, 0, 0.03, 6, false) })
    if (!lejos) M.mat('cal', '#fffdf7').caja(a, 4.52, 0, b, 4.6, 0.05, 'tid')
  }
  const l = F - TF // costados: 3-1-3
  const tres = c => [c - 0.98, c, c + 0.98]
  lado(M, x0, -F, x1, -TF, 1, () => cara(0, l, fila([...tres(3.2), 7.4, ...tres(11.6)]), []))
  lado(M, x0, -F, x1, -TF, 3, () => cara(0, l, fila([...tres(3.4), 7.6, ...tres(11.8)]), []))
  lado(M, x0, -F, x1, -TF, 2, w => { const c = w / 2; const par = q => [q - 0.55, q + 0.55]; const esc = [{ x: c - 3.35, y: 3.35, w: 0.8, h: 2.2, arco: 'medio', pasos: 8 }, { x: c - 3.45, y: 0.05, w: 1, h: 2.3, puerta: 1 }]; cara(0, w, [...fila([...par(3.2), ...par(c - 6.2), c, ...par(c + 3.4), c + 6.8, ...par(w - 2.6)]), ...esc], [[c - 3.45, c - 2.45]]) })
  // alero corrido de teja, sólo donde no hay torre; azotea con pretil
  const camino = [[x1, -TF], [x1, -F], [x0, -F], [x0, -TF]]; if (!lejos) M.mat('cal', '#efe9da').moldura([[0, y - 0.24], [0.09, y - 0.16], [0.09, y - 0.08], [0.2, y]], camino)
  alero(M, x0, -F, x1, -TF, y, { vuelo: 0.6, sube: 0.34, dentro: 0.25, caras: [1, 2, 3], bulto: !lejos, paso: 0.4, fina: true })
  M.mat('cal', CAL); const pret = (a, b, c, d, sin) => M.caja(a, y + 0.3, b, c, y + 1.15, d, 'b' + sin); pret(x0 + 0.2, -F + 0.2, x1 - 0.2, -F + 0.45, ''); pret(x0 + 0.2, -F + 0.45, x0 + 0.45, -TF, 'tf'); pret(x1 - 0.45, -F + 0.45, x1 - 0.2, -TF, 'tf')
  M.mat('azotea').cuad([x0 + 0.2, y + 0.4, -4.6], [x1 - 0.2, y + 0.4, -4.6], [x1 - 0.2, y + 0.4, -F + 0.2], [x0 + 0.2, y + 0.4, -F + 0.2])
  // ático retranqueado: blanco a la izquierda, con tejado a cuatro aguas a la derecha (foto 93)
  const at = (a, b, z0, z1, h, sin) => M.mat('cal', CAL).caja(a, y + 0.4, z0, b, y + h, z1, 'b' + sin)
  at(x0 + TW, 1.6, -13, -4.6, 3, 'a'); M.mat('azotea').cuad([x0 + TW, y + 2.8, -4.6], [1.6, y + 2.8, -4.6], [1.6, y + 2.8, -13], [x0 + TW, y + 2.8, -13]); at(1.6, x1 - TW, -13, -5.4, 1.9, 'ai')
  { const a = 1.25; const b = x1 - TW + 0.35; const z0 = -13.4; const z1 = -4.9; const ya = y + 1.85; const yb = y + 3.35; const xm = (a + b) / 2; const m = (b - a) / 2; M.mat('teja', '#8a5f4a'); const R = [xm, yb, z0 + m]; const D = [xm, yb, z1 - m]; const l = Math.hypot(m, yb - ya)
    M.tri([a, ya, z1], [b, ya, z1], D, { uv: [[a, 0], [b, 0], [xm, l]] }); M.tri([b, ya, z0], [a, ya, z0], R, { uv: [[-b, 0], [-a, 0], [-xm, l]] }); M.cuad([b, ya, z1], [b, ya, z0], R, D, { uv: [[-z1, 0], [-z0, 0], [-R[2], l], [-D[2], l]] }); M.cuad([a, ya, z0], [a, ya, z1], D, R, { uv: [[z0, 0], [z1, 0], [D[2], l], [R[2], l]] }); M.mat('cal', '#e9e2d2').cuad([a, ya, z0], [b, ya, z0], [b, ya, z1], [a, ya, z1], { n: [0, -1, 0] }) }
  if (!lejos) { M.mat('vidrio'); for (const z of [-8.5, -11]) { M.caja(x1 - TW, y + 0.95, z - 0.4, x1 - TW + 0.02, y + 1.5, z + 0.4, 'itb'); M.caja(x0 + TW - 0.02, y + 1.2, z - 0.4, x0 + TW, y + 1.8, z + 0.4, 'dtb') } M.en(-2.5, y + 0.42, -13, Math.PI, () => P0.puerta(M, { x: -0.5, y: 0, w: 1, h: 2 }, { color: VERDE, prof: -0.03, hojas: 1 })) }
}

function bandera (M) { // Marruecos: roja con el sello de Salomón verde, en el mástil sobre la galería
  const x = -0.2; const z = -4.75; const y = 9.6; const alto = 16.2; M.mat('metal', '#e2ddd0').tubo([[x, y, z], [x, alto, z]], M.lod ? 0.06 : 0.045, 6); if (!M.lod) M.mat('cromo', '#b49a52').esfera(x, alto + 0.05, z, 0.09, 6)
  const w = 2.4; const h = 1.6; const n = M.lod ? 2 : 10; const onda = t => Math.sin(t * 7) * 0.13 * t; const p = (t, v) => [x + 0.05 + w * t, alto - 0.15 - h + h * v - 0.16 * t * t, z + onda(t)]
  M.mat('tela', '#b3202a'); for (let i = 0; i < n; i++) { const q = [p(i / n, 0), p((i + 1) / n, 0), p((i + 1) / n, 1), p(i / n, 1)]; M.cuad(...q); M.cuad(q[1], q[0], q[3], q[2]) }
  if (M.lod) return
  M.mat('tela', '#0f5b38'); const E = k => { const a = Math.PI / 2 + k * TAU * 2 / 5; return [0.5 + Math.cos(a) * 0.42 / w, 0.5 + Math.sin(a) * 0.42 / h] }
  for (let k = 0; k < 5; k++) { const a = E(k); const b = E(k + 1); const l = Math.hypot((b[0] - a[0]) * w, (b[1] - a[1]) * h); const nx = -(b[1] - a[1]) * h / l * 0.035; const ny = (b[0] - a[0]) * w / l * 0.035; const m = 4; for (let i = 0; i < m; i++) for (const s of [-1, 1]) { const f = (t, d) => { const u = a[0] + (b[0] - a[0]) * t + nx * d / w; const v = a[1] + (b[1] - a[1]) * t + ny * d / h; const o = p(u, v); return [o[0], o[1], o[2] + s * 0.02] }; const q = [f(i / m, -1), f((i + 1) / m, -1), f((i + 1) / m, 1), f(i / m, 1)]; s > 0 ? M.cuad(...q) : M.cuad(q[1], q[0], q[3], q[2]) } }
}

function celosia (M, w, h, z) { // reja de aros enlazados, con cabeza escalonada
  if (M.lod) return
  M.mat('metal', HIERRO); const n = 4; const p = w / n; const m = Math.round(h / p); const q = h / m; const g = 0.022
  const libre = (i, j) => j < m - 2 || (j === m - 2 ? true : i > 0 && i < n - 1)
  for (let i = 0; i <= n; i++) M.caja(p * i - 0.009, 0, z - 0.009, p * i + 0.009, h - (i === 0 || i === n ? q : 0), z + 0.009, 'ab'); for (let j = 0; j <= m; j++) { const a = j === m ? p : 0; M.caja(a, q * j - 0.009, z - 0.007, w - a, q * j + 0.009, z + 0.007, 'id') }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (libre(i, j)) cinta(M, Array.from({ length: 8 }, (_, k) => [p * (i + 0.5) + Math.cos(k / 7 * TAU) * p * 0.42, q * (j + 0.5) + Math.sin(k / 7 * TAU) * q * 0.42]), g, z + 0.012, { doble: true })
}

function pabellon (M, H, azar, s) { // garita con pórtico a un lado de la entrada. s=1 derecha, -1 izquierda (simétrica)
  const lejos = M.lod; const X = (a, b) => s > 0 ? [a, b] : [-b, -a]; const caja = (a, y0, z0, b, y1, z1, sin = '') => { const [p, q] = X(a, b); if (s < 0) sin = sin.replace(/[id]/g, c => c === 'i' ? 'd' : 'i'); return M.caja(p, y0, z0, q, y1, z1, sin) }
  const Y = 0.62; const zf = J - 0.95; const xa = 4.55; const xb = 7.6; const xc = 11.4; const Yt = Y + 3.5; const zd = ZV - 1.8
  // plataforma y gradas que suben desde el paseo
  M.mat('cal', '#ece6d8'); caja(3.55, -0.5, ZV - 0.15, xc, Y, zf + 0.25, 'b'); for (let i = 1; i < 4; i++) caja(3.55 - 0.32 * i, -0.3, ZV + 0.28, 3.55, Y * (4 - i) / 4, zf + 0.25 - 0.02 * i, 'bt')
  for (let i = 1; i < 3; i++) caja(3.55, -0.3, ZV - 0.15 - 0.3 * i, 4.5, Y * (3 - i) / 3, ZV - 0.15, 'bf')
  // cuerpo de la garita
  const [g0, g1] = X(xb, xc)
  for (const k of [0, 1, 2, 3]) {
    lado(M, g0, zd, g1, zf, k, w => {
      const interior = k === (s > 0 ? 3 : 1); const l = zf - ZV; const cp = s > 0 ? w - l / 2 : l / 2 // la puerta da al pórtico
      const h = k === 0 ? [{ x: w / 2 - 0.55, y: Y + 1, w: 1.1, h: 1.5 }] : interior ? [{ x: cp - 0.5, y: Y + 0.02, w: 1, h: 2.45 }] : k === 2 ? [{ x: w / 2 - 0.5, y: Y + 1, w: 1, h: 1.5 }] : []
      M.mat('cal', CAL).muro(0, -1, w, Yt, h.length ? corte(h, 0.75) : [], { prof: 0.2 }); if (!interior && !lejos) M.mat('cal', ZOCALO).caja(0, -1, 0, w, 0.7, 0.025, 'tb')
      if (interior) puertaLisa(M, P0, h[0], '#51402f'); else if (h[0]) P0.ventana(M, h[0], { color: '#e9e4d6', reja: true, tipo: 'vidriera' })
    })
  }
  // columnas del pórtico
  const col = (x, z) => { if (lejos) { M.mat('cal', CAL); caja(x - 0.15, Y, z - 0.15, x + 0.15, Yt - 0.5, z + 0.15, 'ab'); return } M.en(s * x, Y, z, 0, () => { M.mat('cal', CAL).caja(-0.24, 0, -0.24, 0.24, 0.14, 0.24, 'b'); M.torno([[0.21, 0.14], [0.22, 0.2], [0.175, 0.27], [0.175, 1], [0.155, 2.56], [0.19, 2.6], [0.165, 2.66], [0.23, 2.76]], 14); M.caja(-0.27, 2.76, -0.27, 0.27, 2.86, 0.27); M.caja(-0.23, 2.86, -0.23, 0.23, 3.0, 0.23, 'ab') }) }
  col(xa + 0.2, zf - 0.2)
  const zap = (x, z, dx, dz) => { if (lejos) return; M.mat('cal', CAL); M.en(s * x, 0, z, dz ? (dz > 0 ? -Math.PI / 2 : Math.PI / 2) : 0, () => { const q = dz ? 1 : s * dx; M.perfil([[0, Yt - 0.78], [q * 0.3, Yt - 0.78], [q * 0.36, Yt - 0.7], [q * 0.52, Yt - 0.66], [q * 0.62, Yt - 0.5], [0, Yt - 0.5]], -0.15, 0.15) }) }
  zap(xa + 0.2, zf - 0.2, 1, 0); zap(xa + 0.2, zf - 0.2, 0, -1); zap(xb, zf - 0.2, -1, 0)
  M.mat('cal', CAL); caja(xa, Yt - 0.5, zf - 0.4, xb, Yt, zf, 'da'); caja(xa, Yt - 0.5, ZV, xa + 0.4, Yt, zf - 0.4, 'fa'); if (!lejos) { M.mat('cal', '#e6e0d2'); const [p, q] = X(xa + 0.4, xb); M.cuad([p, Yt - 0.05, ZV], [q, Yt - 0.05, ZV], [q, Yt - 0.05, zf - 0.4], [p, Yt - 0.05, zf - 0.4]) }
  M.mat('losa', '#c9b89c'); { const [p, q] = X(3.55, xb); M.cuad([p, Y + 0.015, zf + 0.2], [q, Y + 0.015, zf + 0.2], [q, Y + 0.015, ZV], [p, Y + 0.015, ZV]) }
  // muro del fondo del pórtico, con celosía a la calle y al jardín
  const wc = 1.5; const c0 = (xa + xb) / 2 + 0.05 - wc / 2; const [m0, m1] = X(xa, xb); const hv = { x: s > 0 ? c0 : -c0 - wc, y: Y + 0.75, w: wc, h: 2.25 }; const p4 = wc / 4; const hs = [{ ...hv, h: hv.h - p4 }, { x: hv.x + p4, y: hv.y + hv.h - p4, w: wc - 2 * p4, h: p4 }]
  M.mat('cal', CAL); if (lejos) { M.en(0, 0, ZV, 0, () => { M.cuad([m0, -0.5, 0], [m1, -0.5, 0], [m1, Yt, 0], [m0, Yt, 0]); M.mat('liso', '#4b5550').cuad([hv.x, hv.y, 0.03], [hv.x + wc, hv.y, 0.03], [hv.x + wc, hv.y + hv.h, 0.03], [hv.x, hv.y + hv.h, 0.03]) }); M.en(0, 0, ZV - 0.25, Math.PI, () => { M.mat('cal', CAL).cuad([-m1, -0.5, 0], [-m0, -0.5, 0], [-m0, Yt, 0], [-m1, Yt, 0]) }) } else {
    M.en(0, 0, ZV, 0, () => { M.muro(m0, 0, m1, Yt, hs, { prof: 0.25 }); M.en(hv.x, hv.y, 0, 0, () => celosia(M, wc, hv.h, -0.1)) }); M.en(0, 0, ZV - 0.25, Math.PI, () => M.mat('cal', CAL).muro(-m1, -0.5, -m0, Yt, hs.map(h => ({ ...h, x: -h.x - h.w })), { prof: 0.01 }))
    M.mat('cal', CAL); caja(xa - 0.02, Y, ZV - 0.27, xa + 0.4, Yt - 0.5, ZV + 0.14, 'ab'); caja(xa - 0.08, Yt - 0.9, ZV - 0.3, xa + 0.46, Yt - 0.78, ZV + 0.2, ''); caja(xa - 0.12, Yt - 0.78, ZV - 0.3, xa + 0.5, Yt - 0.62, ZV + 0.26, '')
    const lam = X(xa + 1.5, xa + 1.5)[0]; M.en(lam, Yt - 0.75, J - 2.1, 0, () => { M.mat('metal', HIERRO).caja(-0.01, 0.2, -0.01, 0.01, 0.7, 0.01, 'ab'); M.torno([[0.13, 0.12], [0.03, 0.24]], 6); M.mat('liso', '#efe3bd').torno([[0.05, -0.14], [0.11, 0.12]], 6) })
  }
  // tejado: alero de teja en las cuatro caras y pretil blanco alto
  const [t0, t1] = X(xa, xc); M.mat('cal', '#efe9da'); if (!lejos) M.moldura([[0.02, Yt - 0.12], [0.1, Yt - 0.06], [0.1, Yt]], [[t0, zf], [t1, zf], [t1, zd], [t0, zd]], { cerrado: true })
  alero(M, t0, zd, t1, zf, Yt, { vuelo: 0.85, sube: 0.5, dentro: 0.3, paso: 0.28 }); M.mat('cal', CAL); caja(xa + 0.28, Yt + 0.5, zd + 0.28, xc - 0.28, Yt + 1.5, zf - 0.28, 'b')
  if (!lejos) { M.mat('cal', '#f4efe2'); const [a, b] = X(xa, xb); M.cuad([a, Yt - 0.01, zd], [b, Yt - 0.01, zd], [b, Yt - 0.01, ZV - 0.25], [a, Yt - 0.01, ZV - 0.25], { n: [0, -1, 0] }) }
  // muro con cancela de arco para peatones, y machón de la entrada de coches
  const cg = 4.02; const r = 0.4; M.en(0, 0, ZV, 0, () => {
    const [a, b] = X(3.0, xa); const yS = Y + 2.05; const yT = 3.4; M.mat('cal', CAL); arcos(M, a, b, [{ c: s * cg, r }], yS, yT, -0.02, -0.26, { pasos: 12 }); for (const [p, q] of [[3.0, cg - r], [cg + r, xa]]) caja(p, -0.5, -0.26, q, yS, -0.02, 'ab'); caja(3.0, yT, -0.3, xa, yT + 0.08, 0.02, 'b'); if (lejos) return
    M.mat('cal', '#fffdf7'); arquivolta(M, s * cg, yS, r + 0.03, 0.12, -0.02, 0.04, 12)
    M.mat('metal', HIERRO); M.en(s * cg - r, Y, -0.12, 0, () => { const w = 2 * r; for (let i = 0; i <= 5; i++) { const x = w * i / 5; const top = 2.05 + Math.sqrt(Math.max(0, r * r - (x - r) ** 2)); const g = i % 5 ? 0.007 : 0.02; M.caja(x - g, 0.05, -g, x + g, Math.max(2.05, top), g, 'ab') } for (const y of [0.05, 0.5, 0.62, 1.15, 1.7, 1.98, 2.08]) M.caja(0, y, -0.012, w, y + 0.025, 0.012, 'id'); for (const [x, y] of [[0.24, 0.88], [0.56, 0.88], [0.24, 1.42], [0.56, 1.42], [0.24, 0.29], [0.56, 0.29]]) cinta(M, Array.from({ length: 9 }, (_, k) => [x + Math.cos(k / 8 * TAU) * 0.13, y + Math.sin(k / 8 * TAU) * 0.2]), 0.018, 0, { doble: true }); cinta(M, Array.from({ length: 9 }, (_, k) => [r - Math.cos(k / 8 * Math.PI) * (r - 0.02), 2.08 + Math.sin(k / 8 * Math.PI) * (r - 0.02)]), 0.03, 0.01, { doble: true }); cinta(M, Array.from({ length: 9 }, (_, k) => [r + Math.cos(k / 8 * TAU) * 0.13, 2.26 + Math.sin(k / 8 * TAU) * 0.13]), 0.018, 0.01, { doble: true }) })
  })
  M.mat('cal', CAL); caja(2.46, -0.5, ZV - 0.4, 3.02, 3.55, ZV + 0.16, 'b'); if (!lejos) { caja(2.42, 3.55, ZV - 0.44, 3.06, 3.62, ZV + 0.2, 'b'); M.mat('cal', ZOCALO); caja(2.44, -0.5, ZV - 0.42, 3.04, 0.55, ZV + 0.18, 'b') }
}

function jardin (M, H, azar) {
  const lejos = M.lod; const suelo = (capa, col, x0, z0, x1, z1, y = 0.03) => M.mat(capa, col).cuad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0])
  suelo('losa', '#cfc4ae', -W + 0.2, 0.1, W - 0.2, 2.2, 0.04); suelo('tierra', '#cdbd9c', -2.5, ZV - 2.8, 2.5, J, 0.03); suelo('tierra', '#cdbd9c', -1.1, 2.2, 1.1, ZV - 2.8, 0.03); suelo('tierra', '#cdbd9c', -11.5, ZV - 2.8, -2.5, ZV, 0.025); suelo('tierra', '#cdbd9c', 2.5, ZV - 2.8, 11.5, ZV, 0.025)
  const op = { hueco: HUECO.laurel, color: '#5b7847', dens: 5.5, tam: 0.5 }
  for (const s of [-1, 1]) {
    const q = (a, b, z0, z1, h, o = {}) => seto(M, H, Math.min(s * a, s * b), z0, Math.max(s * a, s * b), z1, h, azar, { ...op, ...o })
    q(1.35, 2.05, 2.6, ZV - 3.7, 0.75); q(1.35, 11.6, ZV - 3.7, ZV - 2.95, 0.8); q(2.05, 11.6, 2.6, 3.1, 0.6, { dens: 4 }); suelo('monte', '#8d8156', Math.min(s * 2.05, s * W - s * 0.2), 2.6, Math.max(s * 2.05, s * W - s * 0.2), ZV - 3.4, 0.06)
    if (!lejos) for (let i = 0; i < 20; i++) { const x = s * (2.8 + azar() * 8.4); const z = 3.5 + azar() * (ZV - 7.6); const r = 0.3 + azar() * 0.4; const [u0, v0, u1, v1] = HUECO[azar() < 0.5 ? 'adelfa' : azar() < 0.5 ? 'geranio' : 'laurel']; const k = 0.8 + azar() * 0.4; H.mat('liso', [0.38 * k, 0.47 * k, 0.28 * k]); for (let j = 0; j < 4; j++) { const a = azar() * TAU; const X = Math.cos(a) * r; const Z = Math.sin(a) * r; H.cuad([x - X, 0.03, z - Z], [x + X, 0.03, z + Z], [x + X, 0.03 + r * 2, z + Z], [x - X, 0.03 + r * 2, z - Z], { uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], ns: [[-X, 0.4, -Z], [X, 0.4, Z], [X, 0.9, Z], [-X, 0.9, -Z]] }) } }
    // mata redonda delante de cada pabellón
    M.mat('liso', '#26351b').esfera(s * 5.6, 0.4, (J - 0.35), 0.42, lejos ? 5 : 8, [1.5, 1.1, 0.8]); if (!lejos) for (let i = 0; i < 70; i++) { const a = azar() * TAU; const b = Math.asin(azar() * 0.98); const n = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]; const p = [s * 5.6 + n[0] * 0.68, 0.36 + n[1] * 0.52, (J - 0.35) + n[2] * 0.36]; const g = azar() * TAU; const u = [-Math.sin(a), 0, Math.cos(a)]; const v = [-Math.sin(b) * Math.cos(a), Math.cos(b), -Math.sin(b) * Math.sin(a)]; const e = 0.2; const c = (i2, j2) => p.map((o, t) => o + (u[t] * (Math.cos(g) * i2 - Math.sin(g) * j2) + v[t] * (Math.sin(g) * i2 + Math.cos(g) * j2)) * e); const [u0, v0, u1, v1] = HUECO.laurel; const k = 0.75 + azar() * 0.5; H.mat('liso', [0.36 * k, 0.47 * k, 0.28 * k]); const P = [c(1, -1), c(-1, -1), c(-1, 1), c(1, 1)]; H.cuad(...P, { uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], n: [n[0], n[1] + 0.3, n[2]] }) }
    // verja a los lados
    const tramo = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0); M.en(x0, 0, z0, Math.atan2(-(z1 - z0), x1 - x0), () => { M.mat('cal', CAL).caja(0, -1, -0.13, l, 0.8, 0.13, 'b'); if (lejos) { M.mat('metal', '#3a403c').caja(0, 1.85, -0.02, l, 1.9, 0.02, 'id'); return } const n = Math.max(1, Math.round(l / 3.2)); for (let i = 0; i < n; i++) { const a = l * i / n + 0.17; const b = l * (i + 1) / n - 0.17; M.mat('metal', HIERRO); const m = Math.round((b - a) / 0.34); for (let j = 1; j < m; j++) { const x = a + (b - a) * j / m; M.caja(x - 0.009, 0.8, -0.009, x + 0.009, 2, 0.009, 'abid') } for (const y of [0.92, 1.8]) M.caja(a - 0.04, y, -0.014, b + 0.04, y + 0.03, 0.014, 'id') } for (let i = 0; i <= n; i++) { const x = l * i / n; M.mat('cal', CAL).caja(x - 0.18, -0.2, -0.18, x + 0.18, 2.1, 0.18, 'b'); M.caja(x - 0.23, 2.1, -0.23, x + 0.23, 2.18, 0.23) } }) }
    if (s < 0) { tramo(-W + 0.2, ZV, -11.4, ZV); tramo(-W + 0.2, -F + 0.2, -W + 0.2, ZV) } else { tramo(11.4, ZV, W - 0.2, ZV); tramo(W - 0.2, ZV, W - 0.2, -F + 0.2) }
  }
  // farola central de cinco globos
  if (lejos) M.mat('cal', '#e9e6dc').caja(-0.12, 0, ZF - 0.12, 0.12, 5.2, ZF + 0.12, 'b')
  else M.en(0, 0, ZF, 0, () => {
    M.mat('sillar', '#e2dac8').torno([[0.75, 0], [0.75, 0.16], [0.5, 0.2], [0.42, 0.42], [0.2, 0.5]], 12); M.mat('cal', '#e9e6dc').torno([[0.16, 0.48], [0.17, 0.62], [0.11, 0.72], [0.1, 2.6], [0.085, 4.6], [0.12, 4.66], [0.06, 4.75], [0.05, 5.1]], 10);
    for (let k = 0; k < 4; k++) M.en(0, 0, 0, k * Math.PI / 2, () => { M.mat('metal', '#3a4440').tubo([[0, 4.7, 0.05], [0, 4.62, 0.3], [0, 4.72, 0.58], [0, 4.92, 0.72]], 0.025, 5); M.mat('liso', '#fbf4dd').esfera(0, 5.03, 0.72, 0.14, 8) }); M.mat('liso', '#fbf4dd').esfera(0, 5.24, 0, 0.16, 8)
  })
}

export function construye (M, { P, azar, hojas: H }) {
  P0 = P
  cuerpo(M); torre(M, -1); torre(M, 1); galeria(M); bandera(M)
  pabellon(M, H, azar, 1); pabellon(M, H, azar, -1); jardin(M, H, azar)
}
