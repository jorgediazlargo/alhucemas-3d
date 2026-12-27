// Primera mezquita de Alhucemas, avenida Tarik ibn Ziad. Foto 81: alminar cuadrado algo ataludado, adelantado a la izquierda, con friso de
// arquillos, cornisa y cuernos escalonados; muro blanco almenado de zócalo gris, ventanitas apuntadas y portada con tejadillo a cuatro aguas.
// Lo de detrás (patio con pórtico, fuente y sala) no sale en la foto: es supuesto, al modo de las mezquitas del Rif.
import { alero, arquivolta, celosia, corre, vuelta, cornisa, pared } from './junta.mjs'
export const id = 'mezquita'
export const huella = [[-14, -24.5], [14, -24.5], [14, 0], [-14, 0]]
export const vistas = [
  { desde: [31, 2, 17], a: [-1.5, 6.6, -3], fov: 36, hora: 15, foto: 81 },
  { desde: [1.9, 1.7, 9], a: [1.9, 3.6, -1], fov: 58, hora: 11 },
  { desde: [-24, 1.7, 17], a: [-8, 7.5, -3], fov: 52, hora: 11 },
  { desde: [20, 17, -34], a: [-1, 4, -10], fov: 50, hora: 11 },
  { desde: [6.5, 1.8, -3], a: [-1, 2.6, -12], fov: 70, hora: 12 }
]
export const luces = [[1.9, 4.6, -0.5, 1.3], [-6, 3.7, -12, 0.9], [4, 3.7, -12, 0.9]]

const CAL = '#fbf8f0'; const PIE = '#c3c5bf'; const VERDE = '#2f5d47'; const LISO = '#fffdf7'

export function construye (M, { P }) {
  const cerca = !M.lod; const zm = -1.3; const hm = 5
  const apu = (x, y, w, h) => ({ x: x - w / 2, y, w, h, arco: 'apuntado', pasos: 8 })
  const rect = (x, y, w, h) => ({ x: x - w / 2, y, w, h })
  const fondo = (m, h, z = -0.2, c = '#1a1e20') => m.mat('liso', c).cuad([h.x, h.y, z], [h.x + h.w, h.y, z], [h.x + h.w, h.y + h.h, z], [h.x, h.y + h.h, z])
  // almenas: dientes estrechos de remate escalonado, a lo largo del eje x del marco actual
  const almenas = (a, b, y, g = 0.24) => {
    if (!cerca) { M.mat('cal', CAL).caja(a, y, -g, b, y + 0.34, 0, 'b'); return }
    const n = Math.round((b - a) / 0.62); const p = (b - a) / n; M.mat('cal', CAL)
    for (let i = 0; i < n; i++) { const c = a + p * (i + 0.5); M.caja(c - 0.17, y, -g, c + 0.17, y + 0.38, 0, 'b'); M.caja(c - 0.09, y + 0.38, -g + 0.03, c + 0.09, y + 0.58, -0.03, 'b') }
  }
  const zoc = (a, b, h = 1.35) => M.mat('cal', PIE).caja(a, -1, 0, b, h, 0.035, 'tb')

  // --- alminar: se levanta recto en malla aparte y luego se estrecha hacia arriba (talud leve de la foto) ---
  const L = 4.7; const A = new M.constructor(M.lod); const R = [[-L / 2, -L / 2], [L / 2, -L / 2], [L / 2, L / 2], [-L / 2, L / 2]]; const hc = 14.7
  for (let k = 0; k < 4; k++) {
    A.en(0, 0, 0, k * Math.PI / 2, () => A.en(0, 0, L / 2, 0, () => {
      const m = L / 2
      const F = [ // franjas del dibujo, de abajo arriba, como en la foto
        [-1, 6.0, k === 0 ? [] : []],
        [6.0, 7.4, [rect(k === 1 ? 1.05 : -1.05, 6.3, 0.3, 0.6)]],
        [7.4, 9.5, [-1.35, -0.45, 0.45, 1.35].flatMap(x => [rect(x, 7.75, 0.34, 0.98), { ...rect(x, 8.86, 0.3, 0.26), arco: 'medio', pasos: 6 }])],
        [9.5, 11.6, [-1.15, 0, 1.15].map(x => ({ ...rect(x, 9.95, 0.3, 1.05), arco: 'medio', pasos: 6 }))],
        [11.6, 13.35, [-1.35, -0.45, 0.45, 1.35].map(x => rect(x, 12.75, 0.26, 0.26))],
        [13.35, hc - 0.12, Array.from({ length: 11 }, (_, i) => ({ ...rect((i - 5) * 0.4, 13.6, 0.23, 0.55), arco: 'medio', pasos: 6 }))]
      ]
      if (!cerca) { pared(A, CAL, -m, -1, m, 8, [], { pie: 1.35 }); pared(A, CAL, -m, 8, m, hc - 0.12); for (const [, , H] of F.slice(1)) if (H.length < 11) for (const h of H) fondo(A, h, 0.03, '#4a4844'); else fondo(A, { x: H[0].x, y: 13.65, w: 4.2, h: 0.4 }, 0.03, '#98948c') } else {
        for (const [a, b, H] of F) { A.mat('cal', CAL).muro(-m, a, m, b, H, { prof: 0.18, paso: 2.4 }); for (const h of H) fondo(A, h, -0.17) }
        A.mat('cal', LISO); for (const y of [7.4, 9.5, 11.6]) A.caja(-m - 0.018, y - 0.05, 0, m + 0.018, y + 0.05, 0.019, 't') // listeles
        for (const h of F[3][2]) arquivolta(A, h, { g: 0.07, color: LISO, n: 6 }); for (const h of F[2][2]) if (h.arco) arquivolta(A, h, { g: 0.06, color: LISO, n: 6, jambas: false })
        A.mat('azulejo', '#5f9a86'); A.caja(-m + 0.16, 13.4, 0, m - 0.16, 13.52, 0.019, 't') // cinta de azulejo bajo los arquillos
        A.mat('cal', LISO); for (const x of [-1.7, 1.7]) A.caja(x - 0.06, 11.9, 0, x + 0.06, 13.1, 0.019, 't') // recuadro de la banda lisa
        A.caja(-1.76, 11.84, 0, 1.76, 11.96, 0.019, 't'); A.caja(-1.76, 13.06, 0, 1.76, 13.18, 0.019, 't')
      }
      A.mat('cal', PIE).caja(-m - 0.035, -1, 0, m + 0.035, 1.35, 0.035, 'tb')
      A.mat('cal', CAL).cuad([-m, hc, 0], [m, hc, 0], [m, hc + 1.15, 0], [-m, hc + 1.15, 0]) // pretil liso
      if (cerca) { A.mat('cal', LISO); for (const [a, b, c, d] of [[-0.95, hc + 0.42, 0.95, hc + 0.5], [-0.95, hc + 0.92, 0.95, hc + 1]]) A.caja(a, b, 0, c, d, 0.019, 't') }
      A.mat('cal', CAL).cuad([m, hc + 0.2, -0.3], [-m, hc + 0.2, -0.3], [-m, hc + 1.15, -0.3], [m, hc + 1.15, -0.3]); A.cuad([-m, hc + 1.15, 0], [m, hc + 1.15, 0], [m, hc + 1.15, -0.3], [-m, hc + 1.15, -0.3])
      // cuernos escalonados de las esquinas (cada cara pone los de su lado)
      const e = cerca ? [[1.25, 0.3], [0.9, 0.3], [0.58, 0.3], [0.3, 0.32]] : [[1.0, 0.6], [0.45, 0.6]]
      for (const s of [-1, 1]) { let y = hc + 1.15; for (const [w, h] of e) { const x0 = s < 0 ? -m : m - w; A.caja(x0, y, -0.3, x0 + w, y + h, 0, 'b'); y += h } }
    }))
  }
  cornisa(A, vuelta(R), hc - 0.12, { sale: 0.2, alto: 0.26, color: LISO, cerrado: true })
  A.mat('azotea', '#b58a70').poligono(R, hc + 0.2)
  // linterna con cupulilla y yamur de tres bolas
  A.mat('cal', CAL).caja(-0.6, hc + 0.2, -0.6, 0.6, hc + 1.3, 0.6, 'b')
  if (cerca) { for (let k = 0; k < 4; k++) A.en(0, 0, 0, k * Math.PI / 2, () => { fondo(A, rect(0, hc + 0.3, 0.5, 0.75), 0.62, '#23282a'); A.mat('cal', LISO).caja(-0.65, hc + 1.18, 0.6, 0.65, hc + 1.33, 0.66, 't') }) }
  A.mat('cal', LISO).torno([[0.52, hc + 1.3], [0.5, hc + 1.46], [0.4, hc + 1.64], [0.22, hc + 1.77], [0.0, hc + 1.82]], 14)
  if (cerca) { A.mat('metal', '#8a7a4a').tubo([[0, hc + 1.78, 0], [0, hc + 2.75, 0]], 0.022, 5); A.mat('cromo', '#b9923c'); A.esfera(0, hc + 1.98, 0, 0.13, 8); A.esfera(0, hc + 2.24, 0, 0.1, 8); A.esfera(0, hc + 2.45, 0, 0.07, 8) }
  for (let i = 0; i < A.pos.length; i += 3) { const k = 1 - 0.1 * Math.max(0, Math.min(1, A.pos[i + 1] / 15)); A.pos[i] *= k; A.pos[i + 2] *= k }
  M.une(A, (m, f) => m.en(-14 + L / 2, 0, -L / 2, 0, f))

  // --- muro de la avenida ---
  const cx = 1.9; const x0 = -9.35; const V = [-6.6, -3.0, 6.6, 10.6].map(x => apu(x, 1.55, 0.62, 1.75))
  const llave = V.map(h => rect(h.x + h.w / 2, h.y + h.h + 0.02, 0.15, 0.26)) // el piquito de arriba que alarga las ventanas en la foto
  const D = { x: cx - 0.98, y: 0.15, w: 1.96, h: 3.25, arco: 'herradura', pasos: 18 }
  M.en(0, 0, zm, 0, () => {
    pared(M, CAL, x0, -1, cx - 1.6, hm - 0.16, [...V.slice(0, 2), ...llave.slice(0, 2)], { prof: 0.3, paso: 2.4, pie: 1.35 }); pared(M, CAL, cx + 1.6, -1, 14, hm - 0.16, [...V.slice(2), ...llave.slice(2)], { prof: 0.3, paso: 2.4, pie: 1.35 })
    V.forEach((h, i) => { if (!cerca) return fondo(M, h, 0.03, '#3a3c3a'); fondo(M, h, -0.29); fondo(M, llave[i], -0.2); celosia(M, h.x, h.y, h.w, h.h, -0.14, { color: VERDE, paso: 0.16, g: 0.02, fondo: false }) })
    zoc(x0, cx - 1.9); zoc(cx + 1.9, 14.035); cornisa(M, [[x0, 0], [cx - 1.6, 0]], hm - 0.16, { sale: 0.1, alto: 0.18, color: LISO }); cornisa(M, [[cx + 1.6, 0], [14, 0], [14, -0.4]], hm - 0.16, { sale: 0.1, alto: 0.18, color: LISO })
    almenas(x0 + 0.1, cx - 2.2, hm + 0.02); almenas(cx + 2.2, 13.3, hm + 0.02)
    M.mat('cal', CAL); let y = hm; for (const w of cerca ? [0.62, 0.42, 0.22] : [0.6]) { M.caja(14 - w, y, -w, 14, y + 0.36, 0, 'b'); y += 0.36 } // pináculo de la esquina
    if (cerca) M.mat('chapa', '#cfcac0').tubo([[8.6, 0.05, 0.05], [8.6, hm - 0.2, 0.05]], 0.04, 6) // bajante que se ve en la foto
  })
  // --- portada: dos pilastras con capitel, puerta de herradura en su alfiz y tejadillo a cuatro aguas ---
  M.en(cx, 0, zm + 0.12, 0, () => {
    const d = { ...D, x: -0.98 }; const h = 5.55
    M.mat('cal', LISO).muro(-1.62, -1, 1.62, h, [d], { prof: 0.34, paso: 2 }); P.puerta(M, d, { color: '#3d5a3f', prof: 0.32, montante: 1.05, paneles: 5, escalon: false })
    for (const s of [-1, 1]) {
      const a = s < 0 ? -1.95 : 1.5; M.mat('cal', LISO).caja(a, -1, -0.12, a + 0.45, h, 0.42, 'bt')
      if (cerca) { for (const [y, g, al] of [[1.25, 0.05, 0.1], [4.72, 0.05, 0.1], [4.98, 0.09, 0.16]]) M.caja(a - g, y, -0.12, a + 0.45 + g, y + al, 0.42 + g, 't') }
      M.mat('cal', PIE).caja(a - 0.03, -1, -0.12, a + 0.48, 0.5, 0.45, 'bt')
    }
    if (cerca) {
      arquivolta(M, d, { g: 0.2, color: '#5f8f78', n: 18, jambas: false }); M.mat('azulejo', '#8fb9a6') // alfiz de azulejo verde y cinta con la basmala
      for (const [a, b, c, e] of [[-1.42, 0.15, -1.26, 3.95], [1.26, 0.15, 1.42, 3.95], [-1.42, 3.95, 1.42, 4.1]]) M.caja(a, b, 0, c, e, 0.019, 't')
      M.rotulo('بسم الله الرحمن الرحيم', 0, 4.42, 2.5, 0.46, 0.02, { letra: 'naskh', fondo: '#e9efe6', tinta: '#1f4a38', marco: '#4f8a70', cuerpo: 0.7 })
      M.mat('hormigon', '#cfc8ba').caja(-1.45, -0.7, 0, 1.45, 0.15, 0.85, 'bt'); M.caja(-1.45, -0.7, 0.85, 1.45, 0.02, 1.15, 'bt')
      M.mat('metal', '#23282a').tubo([[0, 5.5, 0.45], [0, 5.0, 0.45]], 0.012, 4); M.en(0, 4.72, 0.45, 0, () => M.mat('liso', '#fff3d2').torno([[0.02, 0], [0.12, 0.07], [0.14, 0.17], [0.05, 0.28]], 8))
    }
    M.mat('cal', LISO).caja(-2.1, h, -1.9, 2.1, h + 0.38, 0.55, '') // dintel corrido
    if (cerca) M.caja(-2.18, h + 0.26, -1.98, 2.18, h + 0.381, 0.63, '')
    M.mat('cal', CAL); M.caja(-1.62, hm - 1.4, -1.8, 1.62, h, -0.35, 'bf')
    const r = 1.62; const zr = -0.68; const o = { vuelo: r, sube: 0.98, can: false, teja: '#664838', bi: r, bd: r }; const y = h + 0.4
    M.en(0, 0, zr, 0, () => { alero(M, -0.88, 0.88, y, o); M.en(0, 0, 0, Math.PI, () => alero(M, -0.88, 0.88, y, o)); M.en(0.88, 0, 0, Math.PI / 2, () => alero(M, 0, 0, y, o)); M.en(-0.88, 0, 0, -Math.PI / 2, () => alero(M, 0, 0, y, o)) })
    if (cerca) { M.mat('teja', '#664838').tubo([[-0.92, y + 1.06, zr], [0.92, y + 1.06, zr]], 0.09, 6, { tapas: true }); for (const a of [-1, 1]) for (const b of [-1, 1]) M.tubo([[a * 0.88, y + 1.05, zr], [a * (0.88 + r), y + 0.08, zr + b * r]], 0.07, 5) }
  })

  // --- costado derecho: cuerpo de la sala de abluciones, con pretil liso más alto y ventana grande apuntada ---
  const cara = (X, Z, g, a, b, y1, H, o = {}) => M.en(X, 0, Z, g, () => { pared(M, CAL, a, -1, b, y1 === hS ? hS - 0.1 : y1, H, { prof: 0.28, paso: 2.8, pie: 1.35 }); for (const h of H) o.nada ? 0 : cerca ? h.puerta ? P.puerta(M, h, { color: VERDE, montante: 0.7, escalon: false }) : (fondo(M, h, -0.27), h.w > 0.3 && celosia(M, h.x, h.y, h.w, h.h, -0.13, { color: VERDE, paso: 0.17, g: 0.02, fondo: false })) : fondo(M, h, 0.03, '#3a3c3a'); if (!o.sinPie) zoc(a - 0.035, b + 0.035) })
  const hs = 5.6; const zs = -13; const zf = -24.5; const hS = 6.3
  const VS = [4.2, 9.2].flatMap(x => [apu(x, 1.55, 0.95, 2.25), rect(x, 3.84, 0.18, 0.32)])
  cara(14, 0, Math.PI / 2, 1.3, 13, hs, VS); cara(14, 0, Math.PI / 2, 13, 24.5, hS, [15.6, 18.8, 22].map(x => apu(x, 1.7, 0.8, 2.1)))
  M.en(14, 0, 0, Math.PI / 2, () => { M.mat('cal', CAL).caja(12.7, -1, 0, 13.3, 7, 0.16, 'tb'); M.caja(12.7, hS, -0.5, 13.3, 7, 0, 'fb'); if (!cerca) return; M.mat('cal', LISO); for (const h of VS) if (h.arco) for (const [a, b, c, d] of [[-0.42, 0, -0.3, 2.9], [1.25, 0, 1.37, 2.9], [-0.42, 2.9, 1.37, 3.02]]) M.caja(h.x + a, h.y + b, 0, h.x + c, h.y + d, 0.019, 't') }) // machón y recuadros
  const R1 = [[8.2, zs], [14, zs], [14, zm - 0.26], [8.2, zm - 0.26]]; M.mat('azotea', '#b58a70').poligono(R1, 4.7); M.mat('cal', CAL)
  M.en(13.76, 0, 0, -Math.PI / 2, () => M.cuad([zs, 4.7, 0], [zm, 4.7, 0], [zm, hs, 0], [zs, hs, 0])); M.cuad([13.76, hs, zm], [14, hs, zm], [14, hs, zs], [13.76, hs, zs]); M.en(0, 0, zm, 0, () => M.cuad([13.76, hm, 0], [14, hm, 0], [14, hs, 0], [13.76, hs, 0]))
  if (cerca) { M.mat('cal', LISO); corre(M, [[0, hs - 0.85], [0.06, hs - 0.8], [0.06, hs - 0.72], [0, hs - 0.7]], [[14, zm - 0.4], [14, zs + 0.3]]) }
  M.en(8.2, 0, 0, -Math.PI / 2, () => { const H = [{ x: -9.6, y: 0.1, w: 1.2, h: 2.6 }, apu(-5.2, 1.6, 0.7, 1.7)]; pared(M, CAL, zs + 1.0, -1, zm - 0.26, 4.95, H); cerca ? (P.puerta(M, H[0], { color: VERDE, montante: 0.6 }), fondo(M, H[1], -0.2)) : 0 }); P.pretil(M, [[8.2, zs], [8.45, zs], [8.45, zm - 0.3], [8.2, zm - 0.3]], 4.7, 0.25, { grueso: 0.1, color: CAL })
  // costado izquierdo y trasera
  cara(-14, 0, -Math.PI / 2, -13, -4.6, hm, []); cara(-14, 0, -Math.PI / 2, -24.5, -13, hS, [-22, -18.8, -15.6].map(x => apu(x, 1.7, 0.8, 2.1)))
  cara(0, zf, Math.PI, -14, -1.5, hS, [-11.5, -8, -4.5].map(x => apu(x, 1.7, 0.8, 2.1))); cara(0, zf, Math.PI, 1.5, 14, hS, [4.5, 8, 11.5].map(x => apu(x, 1.7, 0.8, 2.1)))
  M.mat('cal', CAL).caja(-1.5, -1, zf - 0.9, 1.5, 4.6, zf, 'fb'); M.caja(-1.5, 4.6, zf, 1.5, hS, zf + 0.01, 'fbida') // nicho del mihrab por fuera
  // cara de dentro del muro de la calle y del costado izquierdo, y su grueso
  M.en(0, 0, zm - 0.26, Math.PI, () => { const Q = { ...D, x: -cx - 0.98 }; pared(M, CAL, -8.2, 0, 9.35, hm, [Q], { prof: 0.05, paso: 2.8 }); if (cerca) P.puerta(M, Q, { color: '#3d5a3f', prof: 0.03, montante: 1.05, escalon: false }); else fondo(M, Q, 0.03, '#33402f') })
  M.mat('cal', CAL).cuad([x0, hm + 0.02, zm], [14, hm + 0.02, zm], [14, hm + 0.02, zm - 0.26], [x0, hm + 0.02, zm - 0.26])
  M.en(-13.74, 0, 0, Math.PI / 2, () => M.cuad([4.6, 0, 0], [13, 0, 0], [13, hm, 0], [4.6, hm, 0])); M.cuad([-14, hm, -4.6], [-13.74, hm, -4.6], [-13.74, hm, zs], [-14, hm, zs])
  M.en(-14, 0, 0, -Math.PI / 2, () => almenas(-12.8, -4.8, hm))
  // patio: solería, fuente de abluciones y pórtico de herradura delante de la sala
  M.mat('losa', '#cdbfa8'); for (const [a, b] of [[-14, -6.5], [-6.5, 1], [1, 8.2]]) for (const [c, d] of [[zs, -7], [-7, zm - 0.26]]) M.poligono([[a, c], [b, c], [b, d], [a, d]], 0.06)
  M.en(-1.2, 0, -7, 0, () => {
    M.mat('azulejo', '#6fa090').cilindro(0, 0.06, 0, 1.35, 0.55, 1.35, 8, { tapa: false }); M.mat('cal', LISO).torno([[1.35, 0.55], [1.42, 0.56], [1.42, 0.64], [1.15, 0.64], [1.15, 0.4]], 8); M.mat('vidrio', '#2d4a4c').cilindro(0, 0.3, 0, 1.16, 0.46, 1.16, 8)
    if (cerca) M.mat('cal', LISO).torno([[0.16, 0.4], [0.1, 0.6], [0.09, 0.95], [0.4, 1.08], [0.44, 1.16], [0.38, 1.16], [0.05, 1.1], [0.04, 1.3], [0, 1.32]], 10)
  })
  const zp = -10.7; const G = []; const nA = 7; const an = 22.2 / nA; for (let i = 0; i < nA; i++) G.push({ x: -14 + an * i + 0.42, y: 0.06, w: an - 0.84, h: 3.45, arco: 'herradura', pasos: 16 })
  M.en(0, 0, zp, 0, () => { pared(M, CAL, -14, 0, 8.2, 4.35, G, { prof: 0.4, paso: 3 }); if (!cerca) { for (const h of G) fondo(M, { ...h, h: h.h - 0.4 }, 0.03, '#4a463f'); return } G.forEach(h => arquivolta(M, h, { g: 0.12, color: '#a9c4b6', n: 16, jambas: false })); M.mat('azulejo', '#7fae9b'); for (let i = 0; i <= nA; i++) { const c = -14 + an * i; const a = Math.max(-14, c - 0.42); const b = Math.min(8.2, c + 0.42); M.caja(a, 0.06, 0, b, 1.1, 0.019, 'tb') } })
  if (cerca) { M.en(0, 0, zp - 0.4, Math.PI, () => pared(M, CAL, -8.2, 0, 14, 4.1, G.map(h => ({ ...h, x: -h.x - h.w })), { prof: 0.01, paso: 3 })); M.mat('madera', '#6b4a30').cuad([-14, 4.1, zs], [8.2, 4.1, zs], [8.2, 4.1, zp - 0.4], [-14, 4.1, zp - 0.4]) }
  M.en(0, 0, zs, 0, () => { M.mat('teja', '#9a6248').cuad([-14, 4.42, 2.75], [8.2, 4.42, 2.75], [8.2, 5.35, 0], [-14, 5.35, 0]) }); M.en(0, 0, zp + 0.02, 0, () => alero(M, -14, 8.2, 4.3, { vuelo: 0.45, sube: 0.13, teja: '#9a6248', cada: 0.6 }))
  M.en(0, 0, zs, 0, () => { const H = [{ x: -4.1, y: 0.06, w: 1.8, h: 3.1, arco: 'herradura', pasos: 14 }, { x: -11.6, y: 0.06, w: 1.4, h: 2.7 }, { x: 3.9, y: 0.06, w: 1.4, h: 2.7 }]; pared(M, CAL, -14, 0, 14, hS - 0.1, H, { paso: 3.2 }); if (cerca) H.forEach(h => P.puerta(M, h, { color: '#5a3b26', montante: h.arco ? 1 : 0.6, paneles: 5, escalon: false })) })
  // sala: azotea con pretil y un lucernario central con ventanitas
  const RS = [[-14, zf], [14, zf], [14, zs], [-14, zs]]; M.mat('azotea', '#b58a70').poligono(RS, hS); P.pretil(M, RS, hS, 0.5, { color: CAL }); cornisa(M, vuelta(RS), hS - 0.1, { sale: 0.1, alto: 0.18, color: LISO, cerrado: true })
  const a = 2.6; const zc = -18.7; M.en(-1.2, 0, zc, 0, () => {
    for (let k = 0; k < 4; k++) M.en(0, 0, 0, k * Math.PI / 2, () => M.en(0, 0, a, 0, () => { const H = [-1.5, 0, 1.5].map(x => ({ ...rect(x, 6.75, 0.6, 0.75), arco: 'medio', pasos: 8 })); pared(M, CAL, -a, hS, a, 7.9, H, { prof: 0.16 }); for (const h of H) fondo(M, h, cerca ? -0.15 : 0.03); alero(M, -a, a, 7.9, { vuelo: 0.4, sube: 0.12, bi: 0.4, bd: 0.4, can: false, boca: true, teja: '#9a6248' }); M.mat('teja', '#9a6248').cuad([-a, 8.09, 0], [a, 8.09, 0], [0, 9.2, -a], [0, 9.2, -a]) }))
  })
}
