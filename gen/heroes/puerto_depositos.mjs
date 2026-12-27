// Depósitos de combustible Atlas sobre el islote. Foto 136: cuatro tanques por parejas a dos alturas, muro blanco bajo los dos de la derecha con rótulo negro,
// extremo curvo con escalera y caseta de ventana corrida delante; 72 (tanques sobre la roca, desde el muelle) y 153. Medidas por las personas de la 136: tanques de 6,8 x 10 m.
// y=0 es la explanada al pie del muro de la derecha; plataformas a +4,6 y +7,1. A la izquierda el muro baja en mampostería: ahí va la roca del islote.
import { caras, farolillo, puerta } from './puerto_nave.mjs'
export const id = 'puerto_depositos'
export const huella = [[-21, -13], [21.8, -13], [21.8, 1.2], [12.6, 1.2], [12.6, 5.2], [2.6, 5.2], [2.6, 0.2], [-21, -2]]
export const plataformas = [[[2.6, -13, 20.8, -0.3], 4.6], [[-21, -13, 2.6, -2.5], 7.1]] // [x0,z0,x1,z1], altura
export const vistas = [
  { desde: [6, 46, 104], a: [0, 6, -6], fov: 24, hora: 16.5, foto: 136 },
  { desde: [22, 1.7, 21], a: [6, 6, -3], fov: 62, hora: 15 },
  { desde: [0, 21, 13], a: [2, 9.5, -7], fov: 62, hora: 10 },
  { desde: [-26, 15, -34], a: [0, 7, -6], fov: 52, hora: 17 }
]
export const luces = [[4.6, 2.5, 4.95, 0.9], [14.95, 4.2, 0.6, 0.9], [-9.5, 9.6, -3.4, 0.9]]
const R = 3.4; const H = 10; const CAL = '#f4f0e6'; const PLATA = '#dfe0db'; const HIERRO = '#8e938f'
const cir = (r, t, y) => [Math.sin(t) * r, y, Math.cos(t) * r]

function tanque (M, a0, sentido = 1) { // a0: arranque de la escalera de caracol
  const n = M.lod ? 12 : 40; const TAU = Math.PI * 2
  M.mat('hormigon', '#b8b1a3').cilindro(0, 0, 0, R + 0.25, 0.25, R + 0.2, M.lod ? 16 : 32)
  const V = M.lod ? 1 : 5; for (let k = 0; k < V; k++) { const y0 = 0.25 + (H - 0.25) * k / V; const y1 = 0.25 + (H - 0.25) * (k + 1) / V; const t = 1 - (k % 2) * 0.035; M.mat('metal', PLATA); M.c = M.c.map(c => c * t); for (let i = 0; i < n; i++) { const a = TAU * i / n; const b = TAU * (i + 1) / n; M.cuad(cir(R, a, y0), cir(R, b, y0), cir(R, b, y1), cir(R, a, y1), { ns: [cir(1, a, 0), cir(1, b, 0), cir(1, b, 0), cir(1, a, 0)] }) } }
  M.mat('metal', '#d3d4ce').torno([[R + 0.02, H], [0.9, H + 0.42], [0, H + 0.5]], M.lod ? 24 : 40)
  if (M.lod) return
  for (let k = 1; k < 5; k++) M.torno([[R, 0.25 + 1.95 * k - 0.03], [R + 0.018, 0.25 + 1.95 * k], [R, 0.25 + 1.95 * k + 0.03]], n) // cordones de los anillos
  M.torno([[R, H - 0.1], [R + 0.09, H - 0.08], [R + 0.09, H + 0.02], [R, H + 0.03]], n) // angular de coronación
  M.mat('metal', '#c4c5bf').cilindro(0.9, H + 0.36, 0.6, 0.3, H + 0.62, 0.3, 12); M.cilindro(-0.6, H + 0.38, -0.2, 0.09, H + 0.95, 0.09, 8); M.cilindro(-0.6, H + 0.95, -0.2, 0.2, H + 1.05, 0.03, 8, { suelo: true })
  // barandilla de la cubierta
  M.mat('metal', HIERRO); const anillo = (y, r) => M.tubo(Array.from({ length: 33 }, (_, i) => cir(R - 0.08, TAU * i / 32, y)), r, 4); anillo(H + 0.98, 0.02); anillo(H + 0.52, 0.014)
  for (let i = 0; i < 16; i++) { const p = cir(R - 0.08, TAU * i / 16, 0); M.caja(p[0] - 0.018, H, p[2] - 0.018, p[0] + 0.018, H + 0.98, p[2] + 0.018, 'ab') }
  // escalera de caracol pegada a la virola
  const N = 40; const giro = 2.75; const T = i => a0 + sentido * giro * i / N; const Y = i => 0.35 + (H - 0.35) * i / N; const ri = R + 0.06; const re = R + 0.72
  for (let i = 1; i <= N; i++) { const t = T(i); M.en(0, 0, 0, t, () => { M.mat('metal', '#777c79').caja(-0.15, Y(i) - 0.04, ri, 0.15, Y(i), re, '') }) }
  M.mat('metal', HIERRO); for (const [r, d, g] of [[re, -0.05, 0.035], [re, 0.95, 0.022], [re, 0.5, 0.014], [ri, -0.05, 0.03]]) M.tubo(Array.from({ length: 21 }, (_, i) => cir(r, T(i * 2), Y(i * 2) + d)), g, 4)
  for (let i = 1; i <= N; i += 3) { const p = cir(re, T(i), 0); M.caja(p[0] - 0.016, Y(i) - 0.04, p[2] - 0.016, p[0] + 0.016, Y(i) + 0.95, p[2] + 0.016, 'ab') }
  // boca de hombre y nivel
  M.en(0, 0, 0, a0 - sentido * 0.7, () => { M.gira('x', Math.PI / 2, () => { M.mat('metal', '#c9cac4').cilindro(0, R - 0.05, -0.95, 0.4, R + 0.2, 0.4, 14); M.cilindro(0, R + 0.2, -0.95, 0.47, R + 0.25, 0.47, 14) }); M.mat('metal', '#5a5f5c').caja(0.92, 0.4, R - 0.12, 0.96, H - 0.1, R + 0.02, 't') })
}
function pasarela (M, a, b) { // puente de hierro entre dos cubiertas, de a a b [x,y,z]
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]); const g = Math.atan2(b[0] - a[0], b[2] - a[2])
  M.en(a[0], a[1], a[2], g, () => { M.mat('metal', '#7f8481').caja(-0.42, -0.1, 0, 0.42, 0, l); if (M.lod) return; M.mat('metal', HIERRO); for (const x of [-0.4, 0.4]) { for (const y of [0.5, 0.98]) M.tubo([[x, y, 0], [x, y, l]], 0.018, 4); const n = Math.max(2, Math.round(l / 0.9)); for (let i = 0; i <= n; i++) M.caja(x - 0.016, 0, l * i / n - 0.016, x + 0.016, 0.98, l * i / n + 0.016, 'ab') } })
}

export function construye (M, { P }) {
  const YB = 4.6; const YA = 7.1; const ZB = -0.3; const ZA = -2.5; const FO = -13; const XM = 2.6; const g = 0.35
  // plataforma baja (derecha), con la esquina redondeada
  const rc = 3.4; const n = M.lod ? 3 : 9; const arco = (r) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI / 2 * i / n; return [20.8 - rc + Math.sin(t) * r, ZB - rc + Math.cos(t) * r] })
  const borde = r => [[XM, ZB - rc + r], ...arco(r), [20.8 - rc + r, FO]]; const alza = 0.45
  const tira = (B, y0, y1) => { let u = 0; for (let i = 0; i < B.length - 1; i++) { const [a, b] = [B[i], B[i + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = M.lod ? 1 : Math.ceil(l / 3.2); const nn = i > 0 && i <= n ? [Math.PI / 2 * (i - 1) / n, Math.PI / 2 * i / n].map(t => [Math.sin(t), 0, Math.cos(t)]) : 0; for (let k = 0; k < m; k++) { const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; const [c, d] = [p(k / m), p((k + 1) / m)]; M.cuad([c[0], y0, c[1]], [d[0], y0, d[1]], [d[0], y1, d[1]], [c[0], y1, c[1]], { uv: [[u + l * k / m, y0], [u + l * (k + 1) / m, y0], [u + l * (k + 1) / m, y1], [u + l * k / m, y1]], ...(nn ? { ns: [nn[0], nn[1], nn[1], nn[0]] } : {}) }) } u += l } }
  M.mat('cal', '#c6bfb1'); tira(borde(rc), -1, 0.5); M.mat('cal', CAL); tira(borde(rc), 0.5, M.lod ? YB + alza : 2.6); if (!M.lod) tira(borde(rc), 2.6, YB + alza)
  M.mat('cal', '#e9e3d6'); const e = borde(rc); const d = borde(rc - g); for (let i = 0; i < e.length - 1; i++) { const y = YB + alza; M.cuad([e[i][0], y, e[i][1]], [e[i + 1][0], y, e[i + 1][1]], [d[i + 1][0], y, d[i + 1][1]], [d[i][0], y, d[i][1]], { n: [0, 1, 0] }) } tira([...d].reverse(), YB, YB + alza)
  M.mat('hormigon', '#b5ad9e').poligono([...borde(rc - 0.02), [XM, FO]], YB)
  M.mat('cal', '#d8d0c1').cuad([20.8, -1, FO], [XM, -1, FO], [XM, YB, FO], [20.8, YB, FO])
  // plataforma alta (izquierda): faja encalada y, debajo, mampostería que se mete en la roca
  const A = [-21, FO, XM, ZA]
  caras(A, (c, l) => { const q = (y0, y1) => { const m = M.lod ? 1 : Math.ceil(l / 3.4); for (let i = 0; i < m; i++) M.cuad([l * i / m, y0, 0], [l * (i + 1) / m, y0, 0], [l * (i + 1) / m, y1, 0], [l * i / m, y1, 0]) }; if (c !== 'd') { M.mat('piedra', '#a99a86'); q(-1, 5.1) } M.mat('cal', CAL); q(c === 'd' ? YB : 5.1, YA + alza) })(M)
  M.mat('hormigon', '#b2aa9b').cuad([-21 + g, YA, ZA - g], [XM - g, YA, ZA - g], [XM - g, YA, FO + g], [-21 + g, YA, FO + g])
  M.mat('cal', '#ece6da'); const y = YA + alza; M.caja(-21, YA, ZA - g, XM, y, ZA, 'fbid'); M.caja(-21, YA, FO, XM, y, FO + g, 'tbid'); M.caja(-21, YA, FO + g, -21 + g, y, ZA - g, 'ibft'); M.caja(XM - g, YA, FO + g, XM, y, -7.4, 'dbf'); M.caja(XM - g, YA, -6.2, XM, y, ZA - g, 'dbf')
  M.cuad([XM - g, YA, -7.4], [XM, YA, -7.4], [XM, y, -7.4], [XM - g, y, -7.4]); 
  // --- tanques ---
  const T = [[-15, YA, -7.8, 0.5, -1], [-6.2, YA, -7.8, -0.4, 1], [7, YB, -7.2, 0.5, -1], [15, YB, -7.2, -0.4, 1]]
  for (const [x, yy, z, a, s] of T) M.en(x, yy, z, 0, () => tanque(M, a, s))
  pasarela(M, [-15 + R - 0.15, YA + H + 0.06, -7.8], [-6.2 - R + 0.15, YA + H + 0.06, -7.8]); pasarela(M, [7 + R - 0.15, YB + H + 0.06, -7.2], [15 - R + 0.15, YB + H + 0.06, -7.2])
  // --- caseta de bombas con ventana corrida ---
  const K = [3, 0.2, 12.4, 4.2]; const HC = 3
  caras(K, (c, l) => {
    const h = c === 'f' ? [{ x: 3.2, y: 1.35, w: 5.5, h: 0.95 }] : c === 'd' ? [{ x: 1.4, y: 0.02, w: 0.95, h: 2.1 }] : c === 'i' ? [{ x: 1.4, y: 1.35, w: 1.2, h: 0.95 }] : []
    if (c === 't') return; M.mat('cal', '#c6bfb1'); if (M.lod || c !== 'd') M.cuad([0, -1, 0], [l, -1, 0], [l, 0.5, 0], [0, 0.5, 0]); else { M.cuad([0, -1, 0], [l, -1, 0], [l, 0, 0], [0, 0, 0]); M.cuad([0, 0, 0], [1.4, 0, 0], [1.4, 0.5, 0], [0, 0.5, 0]); M.cuad([2.35, 0, 0], [l, 0, 0], [l, 0.5, 0], [2.35, 0.5, 0]) }
    M.mat('cal', CAL).muro(0, 0.5, l, HC, h, { paso: 2.5 }); for (const v of h) c === 'd' ? puerta(M, P, v, { color: '#5b6a66', hojas: 1 }) : P.ventana(M, v, { color: '#58645f', hojas: c === 'f' ? 5 : 2 })
    if (c === 'f') farolillo(M, 1.6, 2.65)
  })(M)
  M.mat('cal', '#ece6da').caja(K[0] - 0.22, HC, K[1] - 0.48, K[2] + 0.22, HC + 0.18, K[3] + 0.22, 'ta'); M.mat('hormigon', '#beb6a7').cuad([K[0] - 0.22, HC + 0.18, K[3] + 0.22], [K[2] + 0.22, HC + 0.18, K[3] + 0.22], [K[2] + 0.22, HC + 0.18, -0.3], [K[0] - 0.22, HC + 0.18, -0.3])
  M.rotulo('DEPÓSITO ATLAS', 14.95, 3.4, 4.4, 1, ZB + 0.02, { letra: 'palo', fondo: '#f1ece1', tinta: '#24221f', cuerpo: 0.9 })
  if (M.lod) { M.mat('cal', '#ddd5c6').perfil([[20.8, 0], [20.8, 0.1], [20.8, 0]], 0, 0.1, { tapas: false }); M.mat('hormigon', '#cbc4b5').cuad([21.7, 0, -4.2], [21.7, 0, -11.8], [21.7, YB, -11.8], [21.7, 0.1, -4.2]); return }
  // --- escalera exterior del costado derecho, sube hacia el fondo ---
  const pe = 26; const hu = 0.29; for (let i = 0; i < pe; i++) { const z = -4 - i * hu; const h = YB * (i + 1) / pe; M.mat('hormigon', '#cfc8ba').caja(20.8, h - YB / pe, z - hu, 21.7, h, z, 'tib'); M.mat('cal', '#e2dacb').cuad([21.7, -0.3, z], [21.7, -0.3, z - hu], [21.7, h - YB / pe, z - hu], [21.7, h - YB / pe, z]) }
  M.mat('hormigon', '#cfc8ba').caja(20.8, YB - 0.2, -12.9, 21.7, YB, -4 - pe * hu, 'i'); P.barandilla(M, [[21.64, 0, -4], [21.64, YB, -4 - pe * hu], [21.64, YB, -12.85]], 0.95, { color: '#6d7370', cada: 0.6, poste: 0.6 })
  // peldaños entre las dos plataformas
  for (let i = 0; i < 12; i++) { const h = YB + (YA - YB) * (i + 1) / 13; M.mat('hormigon', '#cfc8ba').caja(XM + (12 - i - 1) * 0.2, YB, -7.4, XM + (12 - i) * 0.2, h, -6.2, 'bi') }
  // --- tuberías: colector bajo cada pareja, enlace entre las dos y bajante hasta la caseta ---
  M.mat('metal', '#e3e1d8'); const t = (p, r = 0.09) => M.tubo(p, r, 8)
  t([[-17.5, YA + 0.45, -3.5], [1, YA + 0.45, -3.5]]); t([[-15, YA + 0.45, -4.4], [-15, YA + 0.45, -3.5]]); t([[-6.2, YA + 0.45, -4.4], [-6.2, YA + 0.45, -3.5]])
  t([[4.4, YB + 0.45, -1.3], [17.2, YB + 0.45, -1.3]]); t([[7, YB + 0.45, -3.8], [7, YB + 0.45, -1.3]]); t([[15, YB + 0.45, -3.8], [15, YB + 0.45, -1.3]])
  t([[-2.85, YA + 2.7, -7.6], [0.4, YA + 2.7, -7.6], [3.65, YA + 2.7, -7.4]], 0.07); t([[1, YA + 0.45, -3.5], [2.9, YA + 0.45, -3.2], [3.4, YB + 1.2, -2.4], [4.4, YB + 0.45, -1.3]])
  t([[4.4, YB + 0.45, -1.3], [4.4, YB + 0.62, -0.5], [4.4, YB + 0.55, -0.12], [4.4, YB - 0.3, -0.1], [4.4, HC + 0.15, -0.1]])
  for (const [x, yy, z] of [[-15, YA, -3.95], [-6.2, YA, -3.95], [7, YB, -2.4], [15, YB, -2.4], [-2, YA, -3.5], [11, YB, -1.3]]) { M.mat('metal', '#a8402f').cilindro(x, yy + 0.5, z, 0.025, yy + 0.86, 0.025, 5); M.en(x, yy + 0.86, z, 0, () => M.torno([[0.17, -0.02], [0.2, 0], [0.17, 0.02]], 12)); M.mat('metal', '#85898a').esfera(x, yy + 0.45, z, 0.17, 8); M.mat('hormigon', '#a9a294').caja(x - 0.12, yy, z - 0.12, x + 0.12, yy + 0.3, z + 0.12, 'b') }
  P.barandilla(M, [[XM + 0.3, YB + alza - 0.05, ZB - 0.17], [17.3, YB + alza - 0.05, ZB - 0.17]], 0.6, { color: '#6d7370', cada: 1.6, poste: 1.6 })
  M.en(14.95, 0, ZB, 0, () => farolillo(M, 0, 4.4, { brazo: 0.9 }))
}
