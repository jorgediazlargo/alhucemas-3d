// Club de playa del Quemado (hacia 1963): terraza larga sobre casetas, restaurante de losa ondulada y arco acristalado.
// Origen: nivel de la arena, centro de la fachada alta; +z mira al mar. La terraza baja avanza DZ m hacia la playa: en la foto 146 es mucho más honda que el comedor.
import { pon } from '../bob.mjs'
export const id = 'quemado_club'
export const huella = [[-31.6, -16], [18.9, -16], [18.9, -9.4], [31.2, -9.4], [31.2, 6.5], [30.7, 6.5], [30.7, 10.9], [28.3, 10.9], [28.3, 6.5], [-24, 6.5], [-24, 10.9], [-26.4, 10.9], [-26.4, 6.5], [-31.6, 6.5]]
export const vistas = [
  { desde: [-34, 6, 62], a: [1, 4.6, -4], fov: 40, hora: 11, foto: 50 },
  { desde: [-88, 50, 92], a: [-2, 3, -2], fov: 30, hora: 11, foto: 146 },
  { desde: [6, 1.6, 10], a: [17, 4.2, -5], fov: 60, hora: 11, foto: 115 },
  { desde: [60, 30, 62], a: [-2, 4, -6], fov: 38, hora: 11, foto: 143 },
  { desde: [-22, 4.4, -1.2], a: [2, 5.2, -7], fov: 65, hora: 17 },
  { desde: [-88, 6, 150], a: [-1, 5, 0], fov: 22, hora: 11, foto: 50 },
  { desde: [27, 2.2, 21], a: [9, 5.4, -6], fov: 38, hora: 15.5, foto: 115 },
  { desde: [-78, 30, 62], a: [-4, 4, -3], fov: 30, hora: 11, foto: 51 },
  { desde: [34, 24, -46], a: [-2, 5, -8], fov: 48, hora: 17 }
]
const FAROLAS = [-24, -14.5, -5, 4.5, 14, 23.5]
const DZ = 6.5
export const luces = [...FAROLAS.map(x => [x, 3.2, 1.5 + DZ, 7]), [-3, 6.2, -10, 10], [8, 6.2, -10, 10], [-11.4, 6.2, -8, 7], [-23, 6.2, -10, 8]]

const CAL = '#f7f4ec'; const PIEDRA = '#736d63'; const SUELO = '#938b7e'
const YT = 2.7 // terraza baja
const YU = 3.9 // suelo del restaurante
const YC = 7.3 // cúspides de la losa ondulada
const YL = 7.8 // cara de arriba de la losa
const FL = -6 // canto de la losa del restaurante
const AX = -3.5; const AW = 6.7; const AH = 3.05 // arco acristalado

// machones blancos de la planta baja, medidos en la foto 50; lo demás son puertas (hueco < 1,3 m) y celosías
const ESC = -25.2 // eje de la escalera izquierda (foto 50); a su izquierda la terraza vuela sobre un porche abierto
const MACHONES = [[-26.1, -23.8], [-22.9, -21.1], [-20.2, -18.9], [-17.9, -16.3], [-15.6, -13.8], [-12.8, -11], [-10, -8.1], [-4.6, -2.8], [-1.8, 0], [0.9, 2.7], [5.8, 7.7], [10.9, 12.6], [13.5, 15], [15.9, 17.4], [20.3, 22], [22.9, 24.4], [25.3, 26.9]]

export function construye (M, { P, azar }) {
  const lod = M.lod
  const cal = () => M.mat('cal', CAL)
  terraza(); M.en(0, 0, DZ, 0, () => { frente(); escalera(ESC); escalera(29.5); if (!lod) farolas() }); restaurante(); mirador(); ala(); arco(); murosDetras(); marquesina()
  muebles()

  function terraza () {
    // suelo y canto de la losa
    M.mat('losa', SUELO); suelo(-31.2, -9.3, 31.2, -1.4, YT, 8); suelo(-31.2, -1.4, 31.2, DZ, YT, 8)
    // costados de la parte que avanza, y murete de piedra que cierra la terraza por detrás, a la derecha del restaurante
    cal().caja(-31.2, -1, -9.3, -30.95, YT, DZ - 0.5, 'ab'); M.caja(30.95, -1, -9.3, 31.2, YT, DZ - 0.5, 'ab')
    M.mat('piedra', PIEDRA).caja(18.7, YT, -9.4, 31.2, YT + 1.25, -9.05, 'b'); cal().caja(18.7, YT + 1.25, -9.45, 31.2, YT + 1.37, -9, 'b')
    M.mat('piedra', PIEDRA).cuad([31.2, -1, -9.4], [18.7, -1, -9.4], [18.7, YT, -9.4], [31.2, YT, -9.4])
    antepecho([-31.12, -8.6], [-31.12, DZ], 7); antepecho([31.12, DZ], [31.12, -9], 8)
  }

  function frente () { // todo lo que da a la arena: canto, casetas y antepecho
    cal().caja(-31.2, 2.4, -2.2, 31.2, YT, 0.02, 'a')
    // casetas: fondo oscuro, machones, puertas y celosías
    M.mat('cal_vieja', '#cfc8ba').cuad([-26.1, -1, -2.1], [27.4, -1, -2.1], [27.4, 2.4, -2.1], [-26.1, 2.4, -2.1])
    MACHONES.forEach(([a, b], i) => {
      cal(); if (lod) M.caja(a, -1, -0.5, b, 2.4, -0.32, 'abt'); else [-1, 0.03, 0.8, 1.7, 2.4].forEach((y, j, l) => { if (j) M.caja(a, l[j - 1], -2.1, b, y, -0.32, 'abt') }) // a tramos, para que sombra y farolas se repartan bien
      const s = MACHONES[i + 1]; if (!s) return; const w = s[0] - b
      if (w < 1.35) puertaCaseta(b, w); else celosia(b, w)
    })
    // porches abiertos de los dos extremos
    M.mat('piedra', '#6f695f').cuad([-31, -1, -4], [-26.1, -1, -4], [-26.1, 2.4, -4], [-31, 2.4, -4]); cal().caja(-26.4, -1, -4, -26.1, 2.4, -0.5, 'abd'); M.cuad([-31, 2.4, -4], [-26.1, 2.4, -4], [-26.1, 2.4, -2.2], [-31, 2.4, -2.2])
    M.mat('piedra', PIEDRA).cuad([27.4, -1, -4], [31, -1, -4], [31, 2.4, -4], [27.4, 2.4, -4]); cal().caja(27.1, -1, -4, 27.4, 2.4, -0.5, 'ab'); M.cuad([27.4, 2.4, -4], [31, 2.4, -4], [31, 2.4, -2.2], [27.4, 2.4, -2.2])
    // antepecho: dados blancos y paños de barrotes blancos
    antepecho([-31.2, 0], [ESC - 1.13, 0], 3); antepecho([ESC + 1.13, 0], [28.35, 0], 28); antepecho([30.65, 0], [31.2, 0], 0)
  }

  function suelo (x0, z0, x1, z1, y, paso) { const n = lod ? 1 : Math.ceil((x1 - x0) / paso); for (let i = 0; i < n; i++) { const a = x0 + (x1 - x0) * i / n; const b = x0 + (x1 - x0) * (i + 1) / n; M.cuad([a, y, z1], [b, y, z1], [b, y, z0], [a, y, z0]) } }

  function puertaCaseta (x, w) {
    const z = -1.05; if (lod) { M.mat('madera', '#4c595c').cuad([x, 0, -0.45], [x + w, 0, -0.45], [x + w, 2.4, -0.45], [x, 2.4, -0.45]); return }
    M.mat('madera', '#4c595c').caja(x, 0.08, z - 0.04, x + w, 2.05, z, 'abtid')
    for (const [a, b] of [[0.2, 0.95], [1.08, 1.92]]) M.mat('persiana', '#5a686b').caja(x + 0.12, a, z, x + w - 0.12, b, z + 0.025, 't')
    cal().caja(x, 2.05, z - 0.04, x + w, 2.4, z + 0.03, 'abtid'); M.mat('sillar', '#c4baa6').caja(x, -0.3, z, x + w, 0.08, -0.36, 'btid')
    M.mat('cromo', '#8d7440').caja(x + w - 0.13, 1, z, x + w - 0.09, 1.12, z + 0.06, 't')
  }

  function celosia (x, w) { // hueco grande con reja de cuadrícula (foto 115)
    M.mat('liso', '#26241f').cuad([x, -0.3, -1.6], [x + w, -0.3, -1.6], [x + w, 2.4, -1.6], [x, 2.4, -1.6]); if (lod) return
    cal().caja(x, 2.12, -0.62, x + w, 2.4, -0.42, 'aid'); M.mat('metal', '#4a4137'); const n = Math.round(w / 0.17)
    for (let i = 0; i <= n; i++) { const a = x + 0.02 + (w - 0.04) * i / n; const g = i % 6 ? 0.013 : 0.03; M.cuad([a - g, 0, -0.5], [a + g, 0, -0.5], [a + g, 2.12, -0.5], [a - g, 2.12, -0.5]) }
    for (let j = 0; j <= 10; j++) { const y = 0.05 + j * 0.2; M.cuad([x, y - 0.013, -0.49], [x + w, y - 0.013, -0.49], [x + w, y + 0.013, -0.49], [x, y + 0.013, -0.49]) }
  }

  function antepecho (a, b, n) { // de a a b, visto desde fuera de izquierda a derecha
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const g = Math.atan2(-(b[1] - a[1]), b[0] - a[0])
    M.en(a[0], YT, a[1], g, () => {
      cal(); if (!n) { M.caja(0, 0, -0.18, l, 1, 0, 'b'); return }
      if (lod) { M.caja(0, 0, -0.14, l, 0.2, 0, 'bt'); M.caja(0, 0.8, -0.14, l, 0.92, 0); for (let i = 0; i <= n; i++) { const x = l * i / n; M.cuad([Math.max(0, x - 0.25), 0, 0.02], [Math.min(l, x + 0.25), 0, 0.02], [Math.min(l, x + 0.25), 1, 0.02], [Math.max(0, x - 0.25), 1, 0.02]) } return }
      M.caja(0, 0, -0.16, l, 0.16, 0, 'b')
      for (let i = 0; i <= n; i++) {
        const x = l * i / n; M.caja(Math.max(0, x - 0.24), 0.16, -0.18, Math.min(l, x + 0.24), 1.02, 0.02, 'b'); if (i === n) break
        const x0 = x + 0.24; const w = l / n - 0.48; M.caja(x0, 0.8, -0.13, x0 + w, 0.9, -0.03, 'id'); for (let j = 1; j < 10; j++) { const q = x0 + w * j / 10; M.caja(q - 0.018, 0.16, -0.098, q + 0.018, 0.8, -0.062, 'ab') }
      }
    })
  }

  function escalera (cx) { pon(M, 'quemado_club_escalera', { x: cx, lado: 1.4 }) } // baja a la arena entre dos petos encalados

  // losa de bovedillas colgadas: el canto cuelga en ondas y cada panza se aplana hacia dentro; en cada seno, un caño corto
  function losaOnda (parte, x0, x1, n, z) {
    pon(M, 'quemado_club_cubierta', { x: x0, y: YC, z, partes: parte, lado: 1.3 }); if (lod) return
    for (let i = 0; i < n; i++) { const c = x0 + (x1 - x0) * (i + 0.5) / n; M.mat('metal', '#3a3835').tubo([[c, YC - 0.17, z - 0.02], [c, YC - 0.17, z + 0.17]], 0.05, 6, { tapas: true }) }
  }

  function restaurante () {
    const x0 = -6.8; const x1 = 18.4; const zv = -7.9; const zf = -14.6; const n = 10; const w = (x1 - x0) / n
    // plataforma: canto volado en dos alturas con la escalerita en medio
    M.mat('losa', '#b4a48c'); suelo(x0, zf, x1, FL, YU, 6)
    cal(); M.caja(x0, 3.55, -7.4, 4.1, 4.2, FL + 0.1, 'itd'); M.caja(5.7, 3.55, -7.4, x1 + 0.9, 4.55, FL + 0.1, 't'); M.cuad([4.1, 3.55, -6.2], [5.7, 3.55, -6.2], [5.7, YU, -6.2], [4.1, YU, -6.2])
    M.mat('piedra', '#6f695f').cuad([-15.9, YT, -7.3], [x1, YT, -7.3], [x1, 3.6, -7.3], [-15.9, 3.6, -7.3])
    for (let i = 0; i < 6; i++) { M.mat('losa', '#d5cdbf'); const y = YT + 0.2 * (i + 1); const z = -4.4 - 0.3 * i; M.caja(4.1, y - 0.2, z - 0.3, 5.7, y, z, 'btid') }
    for (const x of [3.96, 5.7]) { cal(); const V = (a, y, z) => [a, y, z]; const a = x; const b = x + 0.14; M.cuad(V(b, YT, -4.3), V(b, YT, -6), V(b, 4.55, -6), V(b, 3.1, -4.3)); M.cuad(V(a, YT, -6), V(a, YT, -4.3), V(a, 3.1, -4.3), V(a, 4.55, -6)); M.cuad(V(a, 3.1, -4.3), V(b, 3.1, -4.3), V(b, 4.55, -6), V(a, 4.55, -6)); M.cuad(V(a, YT, -4.3), V(b, YT, -4.3), V(b, 3.1, -4.3), V(a, 3.1, -4.3)) }
    // losa y cubierta
    losaOnda(/comedor/, x0, x1, n, FL + 0.05)
    cal().cuad([0, YL, FL - 1.85], [x1, YL, FL - 1.85], [x1, YL, zf - 0.2], [0, YL, zf - 0.2]); M.cuad([x0, YL, FL - 1.2], [0, YL, FL - 1.2], [0, YL, zf - 0.2], [x0, YL, zf - 0.2]); M.cuad([0, YC, -7.8], [0, YC, FL], [0, YL, FL], [0, YL, -7.8])
    M.mat('cal', '#d9d3c6').cuad([x0, YC - 0.05, zf], [x1, YC - 0.05, zf], [x1, YC - 0.05, zv], [x0, YC - 0.05, zv])
    cal().cuad([x1, YC - 0.4, zf - 0.2], [x0, YC - 0.4, zf - 0.2], [x0, YL, zf - 0.2], [x1, YL, zf - 0.2])
    // fondo de la sala, costado derecho de piedra con canto blanco
    M.mat('revoco', '#93846b').cuad([x0, YU, zf], [x1, YU, zf], [x1, YC, zf], [x0, YC, zf]); M.cuad([x0, YU, FL], [x0, YU, zf], [x0, YC, zf], [x0, YC, FL])
    M.mat('piedra', PIEDRA).cuad([x1 + 0.3, 0, FL - 0.3], [x1 + 0.3, 0, zf - 0.2], [x1 + 0.3, YL, zf - 0.2], [x1 + 0.3, YL, FL - 0.3]); M.cuad([x1 + 0.3, -1, -14.8], [x0, -1, -14.8], [x0, YC, -14.8], [x1 + 0.3, YC, -14.8]); M.mat('piedra', '#746e64').cuad([x1, YU, zf], [x1, YU, FL - 0.3], [x1, YC, FL - 0.3], [x1, YC, zf])
    cal().caja(x1 - 0.02, YT, FL - 0.32, x1 + 0.32, YL + 0.02, FL + 0.12, 'b'); M.cuad([x1, YL, FL - 0.3], [x1 + 0.3, YL, FL - 0.3], [x1 + 0.3, YL, zf - 0.2], [x1, YL, zf - 0.2])
    // pilares y vidrieras: tres vanos abiertos a la izquierda, seis de cristal y el último, porche
    for (let i = 1; i < n; i++) { const x = x0 + w * i; cal().caja(x - 0.11, YU, zv - 0.2, x + 0.11, YC + 0.02, zv + 0.02, 'ab') }
    if (lod) { M.mat('vidrio').cuad([x0 + w * 3, YU, zv], [x0 + w * 9, YU, zv], [x0 + w * 9, YC - 0.1, zv], [x0 + w * 3, YC - 0.1, zv]); return }
    for (let i = 3; i < 9; i++) vidriera(x0 + w * i + 0.11, x0 + w * (i + 1) - 0.11, YU, YC - 0.05, zv - 0.09, i === 5)
    M.mat('vidrio').cuad([x0 + w * 9, YU, zf], [x0 + w * 9, YU, zv], [x0 + w * 9, YC, zv], [x0 + w * 9, YC, zf])
    // mostrador y pilares de dentro
    M.mat('madera', '#6b4a2f').caja(-5.4, YU, -13.6, 0.4, YU + 1.08, -13, 'b'); M.mat('sillar', '#d9d2c2').caja(-5.5, YU + 1.08, -13.7, 0.5, YU + 1.14, -12.92); M.mat('madera', '#4a3526').caja(-5.2, YU + 1.35, -14.58, 0.2, YU + 2.5, -14.35, 't')
    for (let i = 0; i < 26; i++) { const x = -5 + i * 0.2; M.mat('vidrio', azar.de(['#3d5a3a', '#6b4a22', '#8a8f86', '#7a2f22'])).caja(x, YU + (i % 2 ? 1.95 : 1.95), -14.35, x + 0.08, YU + 2.2 + (i % 3) * 0.04, -14.27, 'tb') }
  }

  function vidriera (x0, x1, y0, y1, z, abierta) { // carpintería fina de hierro blanco, 2 x 3 cristales
    if (!abierta) M.mat('vidrio').cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); M.mat('metal', '#e6e3d8'); const g = 0.025
    for (const x of abierta ? [x0 + g, x1 - g] : [x0 + g, (x0 + x1) / 2, x1 - g]) M.caja(x - g, y0, z, x + g, y1, z + 0.05, 'abt')
    for (const y of abierta ? [y1 - 0.7] : [y0 + 0.75, y1 - 0.7]) M.caja(x0, y - g, z, x1, y + g, z + 0.045, 'idt')
  }

  function mirador () { // cuerpo adelantado de tres ventanales sobre basa de piedra, con el costado izquierdo de piedra
    const x0 = -15.9; const x1 = -6.8; const z = -5.3; const zt = -14.8; const t = 8.15
    M.mat('piedra', PIEDRA); M.cuad([x0, YT - 0.2, zt], [x0, YT - 0.2, z - 0.05], [x0, t - 0.3, z - 0.05], [x0, t - 0.3, zt]); M.cuad([x0, YT, -6.3], [x1, YT, -6.3], [x1, 3.6, -6.3], [x0, 3.6, -6.3]); M.cuad([x1, YT, -6.3], [x1, YT, -7.3], [x1, 3.6, -7.3], [x1, 3.6, -6.3])
    const h = [0, 1, 2].map(i => ({ x: x0 + 0.42 + i * 2.88, y: 4.55, w: 2.62, h: 2.3 }))
    M.en(0, 0, z, 0, () => {
      cal().muro(x0, 3.55, x1, t, h, { prof: 0.5, paso: 9 })
      for (const q of h) { if (lod) { M.mat('vidrio').cuad([q.x, q.y, 0.03], [q.x + q.w, q.y, 0.03], [q.x + q.w, q.y + q.h, 0.03], [q.x, q.y + q.h, 0.03]); continue } vidriera(q.x, q.x + q.w, q.y, q.y + q.h, -0.45) }
      if (!lod) { cal().caja(x0 - 0.03, 7.02, 0, x1 + 0.03, 7.12, 0.09, 't'); M.caja(x0 - 0.05, 3.55, 0, x1 + 1.7, 4.5, 0.12, 't') }
    })
    cal(); M.cuad([x0, 3.55, -6.4], [x1, 3.55, -6.4], [x1, 3.55, z], [x0, 3.55, z]); M.cuad([x1, 3.55, z], [x1, 3.55, -7.9], [x1, t, -7.9], [x1, t, z]); M.cuad([x1, YC - 0.1, -7.9], [x1, YC - 0.1, zt], [x1, t, zt], [x1, t, -7.9]); M.cuad([x1, YT - 1, zt], [x0, YT - 1, zt], [x0, t, zt], [x1, t, zt])
    // canto blanco del costado y cubierta hundida
    M.caja(x0 - 0.04, t - 0.3, zt, x0 + 0.25, t, z + 0.02); M.caja(x1 - 0.25, t - 0.4, zt, x1, t, z, 'bfd'); M.caja(x0 + 0.25, t - 0.4, z - 0.25, x1 - 0.25, t, z, 'bfid'); M.caja(x0 + 0.25, t - 0.4, zt, x1 - 0.25, t, zt + 0.25, 'btid')
    M.mat('azotea', '#645a50').cuad([x0, t - 0.4, z], [x1, t - 0.4, z], [x1, t - 0.4, zt], [x0, t - 0.4, zt])
    if (lod) return
    cal(); M.caja(-12.2, t - 0.4, -9.6, -9.8, t + 0.25, -8.4, 'ab'); M.caja(-12.5, t + 0.5, -9.9, -9.5, t + 0.62, -8.1); for (const [a, b] of [[-12.1, -9.5], [-9.95, -9.5], [-12.1, -8.5], [-9.95, -8.5]]) M.caja(a, t + 0.25, b - 0.07, a + 0.14, t + 0.5, b + 0.07, 'ab'); M.mat('liso', '#2b2823').caja(-11.9, t + 0.25, -9.4, -10, t + 0.5, -8.6, 'ab')
    // sala detrás del cristal
    M.mat('losa', '#b4a48c').cuad([x0, YU, z - 0.5], [x1, YU, z - 0.5], [x1, YU, -11], [x0, YU, -11]); M.mat('revoco', '#93846b').cuad([x0, YU, -11], [x1, YU, -11], [x1, 7.4, -11], [x0, 7.4, -11]); M.mat('cal', '#d9d3c6').cuad([x0, 7.3, -11], [x1, 7.3, -11], [x1, 7.3, z - 0.5], [x0, 7.3, z - 0.5])
  }

  function ala () { // ala izquierda: porche con la misma losa ondulada, tabiques blancos y dos puertas
    const x0 = -30.6; const x1 = -15.9; const z = -8.4; const zf = -12.2; const w = (x1 - x0) / 5
    M.mat('losa', '#b4a48c'); suelo(x0, zf, x1, z, YU, 8); cal().caja(x0 + 1.7, 3.55, -9.8, x1 - 0.02, 4.5, z + 0.1, 'td'); M.mat('piedra', '#6f695f').cuad([x0, YT, -9.7], [x1, YT, -9.7], [x1, 3.6, -9.7], [x0, 3.6, -9.7])
    losaOnda(/ala/, x0, x1, 5, z + 0.05); cal()
    const h = [{ x: x0 + w * 1.25, y: YU, w: 0.95, h: 2.2 }, { x: x0 + w * 2.3, y: YU, w: 0.95, h: 2.2 }, { x: x0 + w * 3.4, y: YU + 0.5, w: 4, h: 2.1 }]
    M.en(0, 0, zf, 0, () => { cal().muro(x0, YU, x1, YC, h, { paso: 9 }); P.puerta(M, h[0], { color: '#4c595c', hojas: 1 }); P.puerta(M, h[1], { color: '#4c595c', hojas: 1 }); if (lod) M.mat('vidrio').cuad([h[2].x, h[2].y, 0.03], [h[2].x + 4, h[2].y, 0.03], [h[2].x + 4, h[2].y + 2.1, 0.03], [h[2].x, h[2].y + 2.1, 0.03]); else for (const i of [0, 1]) vidriera(h[2].x + i * 2, h[2].x + i * 2 + 2, h[2].y, h[2].y + 2.1, -0.15) })
    cal(); for (let i = 0; i < 4; i++) { const x = x0 + w * i; M.caja(x, YU, i === 2 ? zf : z - 0.5, x + 0.18, YC + 0.02, i === 2 ? zf + 1.6 : z - 0.25, 'ab') }
    M.caja(x1 - w - 0.1, YU, z - 0.5, x1 - w + 0.1, YC + 0.02, z - 0.3, 'ab')
    M.mat('losa', '#d5cdbf'); for (let i = 0; i < 6; i++) { const y = YT + 0.2 * (i + 1); const q = z + 1.9 - 0.3 * i; M.caja(x0, y - 0.2, q - 0.3, x0 + 1.7, y, q, 'bt') }
    cal().cuad([x0, YC + 0.17, zf + 0.1], [x1, YC + 0.17, zf + 0.1], [x1, YC + 0.17, zf - 2.7], [x0, YC + 0.17, zf - 2.7])
  }

  function arco () { // arco parabólico: rosca y lamas de Bob; detrás, la bóveda baja hasta la cubierta (conoide)
    const n = lod ? 8 : 20; const e = 0.2; const zf = FL - 0.04; const zg = zf - 0.7; const zc = zf - 0.93; const zt = -14.6; const y0 = YC + 0.05
    pon(M, 'quemado_club_arco', { x: AX, y: y0, z: zf, lado: 1.2, partes: lod ? /arco/ : undefined })
    const f = t => 1 - Math.abs(2 * t - 1) ** 2.15; const X = (t, g) => AX + (AW / 2 + g) * (2 * t - 1); const T = Array.from({ length: n + 1 }, (_, i) => i / n)
    const F = t => [X(t, e), y0 + (AH + e) * f(t)]
    const cubre = (t, k) => { const [x, y] = F(t); return [x, YL - 0.35 + Math.max(0, y - (YL - 0.35)) * (1 - 0.86 * k), zc + (zt - zc) * k] }
    const nf = t => { const s = 2 * t - 1; const d = -(AH + e) * 2.15 * Math.sign(s) * Math.abs(s) ** 1.15 / (AW / 2 + e); const l = Math.hypot(d, 1); return [-d / l, 1 / l, 0] }
    for (let i = 0; i < n; i++) {
      const a = T[i]; const b = T[i + 1]; cal()
      const m = lod ? 1 : 3; for (let j = 0; j < m; j++) { const k0 = j / m; const k1 = (j + 1) / m; M.cuad(cubre(a, k0), cubre(b, k0), cubre(b, k1), cubre(a, k1), { ns: [nf(a), nf(b), nf(b), nf(a)] }) }
      M.cuad([F(b)[0], YL - 0.4, zt], [F(a)[0], YL - 0.4, zt], cubre(a, 1), cubre(b, 1))
      M.mat('vidrio').cuad([X(a, 0), y0, zg], [X(b, 0), y0, zg], [X(b, 0), y0 + AH * f(b), zg], [X(a, 0), y0 + AH * f(a), zg])
    }
    cal().cuad([AX - AW / 2, y0, zg], [AX - AW / 2, y0, zf], [AX + AW / 2, y0, zf], [AX + AW / 2, y0, zg], { n: [0, 1, 0] }); if (lod) return
    M.mat('metal', '#e6e3d8'); for (const y of [0.42, 1.1, 1.78, 2.46]) { const m = AW / 2 * (1 - y / AH) ** (1 / 2.15); M.caja(AX - m, y0 + y - 0.025, zg, AX + m, y0 + y + 0.025, zg + 0.07, 'idt') }
  }

  function marquesina () { // entrada desde la calle de arriba: lámina curvada sobre dos pilares y un murete
    pon(M, 'quemado_club_marquesina', { x: 4, y: 9.75, z: -14.6 }); cal(); for (const x of [2.7, 5.3]) M.cilindro(x, YL - 0.05, -13.7, 0.1, 9.92, 0.1, lod ? 4 : 8, { tapa: false })
    M.caja(2.4, 9.25, -15.75, 5.6, 9.85, -15.5, 'b')
  }

  function murosDetras () { // grandes muros blancos de contención que abrazan el conjunto por detrás
    cal(); const t = 10.6
    M.caja(-31.55, -1, -15.9, -31.2, t, -7.2, 'b'); M.caja(-31.2, -1, -15.9, -15, t, -15.45, 'bi'); M.caja(-15, -1, -15.95, 6, 9.2, -15.3, 'b'); M.caja(6, -1, -15.9, 18.7, 8.6, -15.4, 'bi')
    M.caja(-30.6, -1, -15.45, 18.7, YL - 0.02, -14.78, 'btif'); if (lod) return
    M.mat('cal', '#e9e4d8'); M.caja(-31.62, t, -15.97, -31.13, t + 0.1, -7.13, ''); M.caja(-31.13, t, -15.97, -14.95, t + 0.1, -15.37, 'i'); M.caja(-14.95, 9.2, -16, 6.05, 9.3, -15.23); M.caja(6.05, 8.6, -15.97, 18.78, 8.7, -15.33)
  }

  function farolas () { // globos opalinos sobre poste blanco a pie de playa, y los palos blancos de los toldos (foto 115)
    for (const x of FAROLAS) { M.mat('metal', '#e9e6dc').cilindro(x, -0.5, 1.5, 0.05, 2.95, 0.035, 7, { tapa: false }); M.en(x, 0, 1.5, 0, () => { M.mat('metal', '#6d6a62').torno([[0.04, 2.9], [0.07, 2.95], [0.2, 3.13], [0.21, 3.16]], 10); M.mat('liso', '#fbf8ee').torno([[0.2, 3.16], [0.225, 3.26], [0.2, 3.36], [0.12, 3.43], [0, 3.46]], 10) }) }
    M.mat('madera', '#e9e4d6'); for (let i = 0; i < 17; i++) { const x = -26 + i * 3.2 + azar.entre(-0.2, 0.2); M.caja(x - 0.04, -0.4, 2.6, x + 0.04, azar.entre(1.95, 2.15), 2.68, 'b') }
  }

  function silla (x, y, z, g, color) { // silla de tijera de madera y lona
    M.en(x, y, z, g, () => {
      M.mat('madera', '#e4dfd2'); for (const a of [-0.2, 0.17]) { M.cuad([a, 0, -0.2], [a + 0.035, 0, -0.2], [a + 0.035, 0.46, 0.2], [a, 0.46, 0.2]); M.cuad([a + 0.035, 0, -0.2], [a, 0, -0.2], [a, 0.46, 0.2], [a + 0.035, 0.46, 0.2]); M.caja(a, 0, 0.17, a + 0.035, 0.45, 0.205, 'ab'); M.caja(a, 0.3, -0.23, a + 0.035, 0.86, -0.195, 'b') }
      M.mat('tela', color).caja(-0.21, 0.43, -0.21, 0.21, 0.46, 0.21, ''); M.caja(-0.21, 0.6, -0.235, 0.21, 0.84, -0.19)
    })
  }
  function mesa (x, y, z, r = 0.42) { M.mat('metal', '#d8d5cb').cilindro(x, y, z, 0.03, y + 0.72, 0.03, 5, { tapa: false }); M.cilindro(x, y, z, 0.24, y + 0.03, 0.2, 8); M.mat('liso', '#e8e4d9').cilindro(x, y + 0.7, z, r, y + 0.735, r, 12, { suelo: true }) }
  function sombrillaCerrada (x, y, z, color) { if (lod) return; M.mat('madera', '#d9d2c2').cilindro(x, y, z, 0.022, y + 2.35, 0.018, 5); M.en(x, y, z, 0, () => M.mat('tela', color).torno([[0.12, 1.2], [0.15, 1.35], [0.09, 1.8], [0.02, 2.3]], 7)) }
  function sombrillaAbierta (x, y, z, c1, c2) { M.en(x, y, z, azar() * 3, () => { if (!lod) M.mat('madera', '#d9d2c2').cilindro(0, 0, 0, 0.022, 2.4, 0.018, 5); for (let i = 0; i < 8; i++) { const A = (k, r, h) => [Math.sin(k / 8 * 6.2832) * r, h, Math.cos(k / 8 * 6.2832) * r]; M.mat('tela', i % 2 ? c1 : c2); M.tri(A(i, 1.15, 1.98), A(i + 1, 1.15, 1.98), [0, 2.4, 0]); M.tri(A(i + 1, 1.15, 1.97), A(i, 1.15, 1.97), [0, 2.38, 0]); if (!lod) { M.cuad(A(i, 1.16, 1.84), A(i + 1, 1.16, 1.84), A(i + 1, 1.15, 1.98), A(i, 1.15, 1.98)); M.cuad(A(i + 1, 1.15, 1.84), A(i, 1.15, 1.84), A(i, 1.14, 1.98), A(i + 1, 1.14, 1.98)) } } }) }

  function muebles () {
    const LONA = ['#e4dcc4', '#3d6b8f', '#c8553d'] // en las fotos aéreas (51, 143 y 146) la terraza está vacía; en la 115, unos cuantos parasoles blancos, casi todos cerrados
    ;[-20.4, -14.2, -7.2, 0.6, 9.4, 13.6, 17.8, 23.4].forEach((x0, i) => {
      const x = x0 + azar.entre(-0.4, 0.4); const z = DZ - 2.3 + azar.entre(-0.6, 0.3); if (i === 2 || i === 5) sombrillaAbierta(x, YT, z, '#efeadc', i === 2 ? '#efeadc' : '#3d5a78'); else sombrillaCerrada(x, YT, z, '#efeadc')
      if (lod) return; mesa(x, YT, z); const c = azar.de(LONA); const g0 = azar() * 6.28; const k = i % 3 ? 3 : 2
      for (let j = 0; j < k; j++) { const g = g0 + j / k * 6.2832 + azar.entre(-0.2, 0.2); silla(x + Math.sin(g) * 0.82, YT, z + Math.cos(g) * 0.82, g + Math.PI + azar.entre(-0.25, 0.25), c) }
    })
    if (lod) return
    for (const [x, z] of [[-5.2, -9.4], [-2.6, -10.2], [0, -9.2], [16.9, -9.6]]) { mesa(x, YU, z); for (const g of [0.4, 2.6, 4.5]) silla(x + Math.sin(g) * 0.8, YU, z + Math.cos(g) * 0.8, g + Math.PI, '#e4dcc4') }
  }
}
