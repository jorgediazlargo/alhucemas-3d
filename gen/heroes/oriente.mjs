// Hotel Restaurant Oriente, Plaza del Rif. Dos plantas a franjas, esquina con ventana corrida y balcón de obra (fotos 145, 191, 52, 189);
// a la derecha, el cuerpo liso del hotel con tres balcones de hierro (foto 181); al fondo de la calle izquierda, el anejo bajo de teja (145).
import { pon } from '../bob.mjs'
import { letras } from '../rotulista/letras.mjs'
export const id = 'oriente'
const h = 0.3; const R = 22 - h; const BANDA = 12.35; const FIN = -9.7; const FONDO = -13.7 // h: medio chaflán; BANDA: donde acaban las franjas
const VUELO = 1.2 // cara exterior del balcón
export const huella = [[-h, FONDO], [R, FONDO], [R, h], [-h, h]]
export const vistas = [
  { desde: [-37, 5.4, 34], a: [0.5, 4.3, 0], fov: 25, hora: 16, foto: 145 },
  { desde: [22.5, 1.65, 13], a: [14.5, 3.1, 0], fov: 50, hora: 12, foto: 181 },
  { desde: [-7, 1.7, 9], a: [0.5, 4, 0], fov: 60, hora: 17 },
  { desde: [26, 16, -30], a: [9, 3, -5], fov: 45, hora: 10 }
]
export const luces = [[-0.9, 3.5, 1, 1.2], [5.3, 3.5, 1.1, 1], [-1.1, 3.5, -5.8, 1], [17, 3.75, 1.2, 1.3]]

const CAL = '#f6f2e7'; const RAYA = '#6b675f'; const ZOC = '#74787a'; const REMATE = '#5b5f62'

// --- utilidades, también para el bar ---
const lado = (c, i, cerrado) => { const n = c.length; const d = k => { const a = c[(k + n) % n]; const b = c[(k + 1 + n) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }; const a = cerrado || i > 0 ? d(i - 1) : d(i); const b = cerrado || i < n - 1 ? d(i) : d(i - 1); const s = [a[0] + b[0], a[1] + b[1]]; const k = 2 / Math.max(0.3, s[0] * s[0] + s[1] * s[1]); return [s[0] * k, s[1] * k] }
export function aparta (c, s, cerrado) { return c.map((p, i) => { const m = lado(c, i, cerrado); return [p[0] + m[0] * s, p[1] + m[1] * s] }) } // camino paralelo; s>0 hacia la calle (avanzando hacia +x en la fachada)
export function moldea (M, pts, camino, { cerrado = false } = {}) { // perfil [[saliente,y]...] de abajo arriba, visto desde fuera
  const n = camino.length; const f = pts.map(([s, y]) => aparta(camino, s, cerrado).map(p => [p[0], y, p[1]]))
  for (let i = 0; i < (cerrado ? n : n - 1); i++) { const j = (i + 1) % n; for (let k = 0; k < pts.length - 1; k++) M.cuad(f[k][i], f[k][j], f[k + 1][j], f[k + 1][i]) }
  if (!cerrado) for (const [i, s] of [[0, 1], [n - 1, -1]]) for (let k = 1; k < pts.length - 1; k++) { const t = [f[0][i], f[k][i], f[k + 1][i]]; if (s > 0) M.tri(...t); else M.tri(t[0], t[2], t[1]) }
}
export const losa = (M, pts, y, abajo) => { let s = 0; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1] }); M.poligono(s > 0 ? pts : [...pts].reverse(), y, abajo) } // tapa horizontal con el giro ya puesto en orden
export function murete (M, camino, y0, y1, g) { moldea(M, [[0, y0], [0, y1], [-g, y1], [-g, y0]], camino) }
export function rayas (M, x0, x1, ys, huecos, { color = RAYA, alto = 0.036, z = 0.02 } = {}) { // juntas oscuras entre franjas, cortadas en los huecos
  M.mat('cal', color)
  for (const y of ys) { let a = x0; const q = huecos.filter(o => y > o.y - 0.02 && y < o.y + o.h + 0.02).sort((p, r) => p.x - r.x); for (const o of [...q, { x: x1, w: 0 }]) { if (o.x - a > 0.03) M.cuad([a, y - alto / 2, z], [o.x, y - alto / 2, z], [o.x, y + alto / 2, z], [a, y + alto / 2, z]); a = Math.max(a, o.x + o.w) } }
}
export function zocalo (M, x0, x1, y, puertas, { color = ZOC, remate = REMATE, sale = 0.05, abajo = -1 } = {}) {
  let a = x0; for (const p of [...puertas].sort((p, r) => p.x - r.x).concat({ x: x1, w: 0 })) {
    if (p.x - a > 0.03) { const d = M.lod ? 0 : 1; M.mat('revoco', color).caja(a, 0.2 * d, 0, p.x, y - 0.07 * d, sale, 'tb'); M.caja(a, abajo, 0, p.x, 0, sale, 'tba'); if (!M.lod) { M.mat('revoco', remate).caja(a, y - 0.07, sale, p.x, y + 0.02, sale + 0.035, 't'); M.caja(a, y, 0, p.x, y + 0.02, sale, 'tbf'); M.mat('revoco', color).caja(a, 0, sale, p.x, 0.2, sale + 0.02, 'tb') } }
    a = p.x + p.w
  }
}
const barra = (M, a, b, g, z, f = 0.02) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = [-(b[1] - a[1]) / l * g / 2, (b[0] - a[0]) / l * g / 2]; M.cuad([a[0] - n[0], a[1] - n[1], z + f], [b[0] - n[0], b[1] - n[1], z + f], [b[0] + n[0], b[1] + n[1], z + f], [a[0] + n[0], a[1] + n[1], z + f]) }
function escaparate (M, o, P, { color = '#3d4a43', rombo = true, plomo = '#cfcabb' } = {}) { // luna de café con vidrio emplomado
  P.ventana(M, o, { color, hojas: 1, prof: 0.18, alfeizar: false }); if (M.lod) return
  const { x, y, w, h: a } = o; const z = -0.175; const cx = x + w / 2; const cy = y + a * 0.42; M.mat('madera', plomo)
  for (const t of [0.22, 0.42, 0.62]) barra(M, [x + 0.06, y + a * t], [x + w - 0.06, y + a * t], 0.02, z)
  if (rombo) for (const s of [0.34, 0.2]) { const p = [[cx - s, cy], [cx, cy - s], [cx + s, cy], [cx, cy + s]]; for (let i = 0; i < 4; i++) barra(M, p[i], p[(i + 1) % 4], 0.022, z, 0.03) }
}
function tablas (M, o, color) { // contraventana ciega de tablas, cerrada
  if (M.lod) { M.mat('madera', color).cuad([o.x, o.y, 0.03], [o.x + o.w, o.y, 0.03], [o.x + o.w, o.y + o.h, 0.03], [o.x, o.y + o.h, 0.03]); return }
  const n = 4; const w = o.w / n; for (let i = 0; i < n; i++) { const x = o.x + w * i; M.mat('madera', color).caja(x + 0.012, o.y + 0.01, -0.16, x + w - 0.012, o.y + o.h - 0.01, -0.1, 't'); M.caja(x + 0.07, o.y + 0.1, -0.1, x + w - 0.07, o.y + o.h * 0.4, -0.085, 't'); M.caja(x + 0.07, o.y + o.h * 0.46, -0.1, x + w - 0.07, o.y + o.h - 0.1, -0.085, 't') }
  M.mat('madera', '#2b241c').cuad([o.x, o.y, -0.17], [o.x + o.w, o.y, -0.17], [o.x + o.w, o.y + o.h, -0.17], [o.x, o.y + o.h, -0.17])
}

const YB = [1.36, 1.7, 2.04, 2.38, 2.72] // juntas entre huecos de la planta baja
const YA = [5.1, 5.46, 5.82, 6.18] // juntas de la alta
const V = (c, w, y, a) => ({ x: c - w / 2, y, w, h: a })

function franjas (M, P, x0, x1, g, a, esq) { // un paño a franjas. g/a: huecos de abajo y de arriba. esq: x de arranque de la ventana de esquina
  M.mat('cal', CAL).muro(x0, -1, x1, 3.78, g)
  const [u0, u1] = esq
  M.muro(u0, 3.97, u1, 7.6, a, { paso: 2 })
  rayas(M, x0, x1, [...YB, 3.12, 3.46], g); rayas(M, u0, u1, YA, a)
}

export function construye (M, { P, op }) {
  const lej = M.lod
  // ---- planta baja derecha (a la plaza) ----
  const c = i => 0.9 + 1.75 * i
  const gD = [V(c(0), 1.3, 1, 1.95), V(c(1), 1.05, 0, 2.95), V(c(2), 1.25, 1, 1.95), V(c(3), 1, 0, 2.8), V(c(4), 1.25, 1, 1.95), V(c(5), 1.05, 0, 2.95), V(c(6), 1.3, 1, 1.95)]
  const aD = [1, 2, 3, 4, 5, 6].map(i => V(c(i), 0.72, 4.35, 2.1))
  const E1 = 1.15; const E0 = -1.2 // extremos de la ventana de esquina
  M.en(0, 0, h, 0, () => {
    franjas(M, P, -h, BANDA, gD, aD, [E1, BANDA])
    zocalo(M, -h - 0.05, BANDA, 1, gD.filter(o => !o.y))
    tablas(M, gD[0], '#8c8168'); escaparate(M, gD[2], P, { color: '#6c5a42' }); escaparate(M, gD[4], P, { color: '#3b4a42', rombo: false }); escaparate(M, gD[6], P, { color: '#3b4a42' })
    if (!lej) { P.rejaPlana(M, gD[4].x + 0.03, 1.02, 1.19, 1.9, 0.02, { cada: 0.16 }); const o = gD[6]; M.mat('metal', '#2a2f30'); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const X = o.x + 0.06 + i * 0.295; const Y = o.y + 0.04 + j * 0.375; const s = (i + j) % 2; barra(M, [X, Y + (s ? 0 : 0.375)], [X + 0.295, Y + (s ? 0.375 : 0)], 0.016, -0.06) } P.rejaPlana(M, o.x + 0.05, 1.03, 1.2, 1.88, -0.07, { cada: 0.6 }) }
    P.puerta(M, gD[1], { cristal: true, color: '#8d8168', montante: 0.55 }); P.puerta(M, gD[3], { cristal: true, color: '#d8d2c2', montante: 0.45 }); P.puerta(M, gD[5], { cristal: true, color: '#4d5f57', montante: 0.6 })
    for (const o of aD) P.ventana(M, o, { color: '#ded8c8', prof: 0.24, alfeizar: false })
    // rótulos de las tiendas del bajo
    M.gira('x', 0.32, () => { M.mat('madera', '#77705f').caja(-0.72, 0, 0, 0.72, 0.62, 0.04, 't'); M.rotulo('ULTRAMARINOS', 0, 0.31, 1.36, 0.54, 0.062, { letra: 'fina', fondo: '#e9e2cf', tinta: '#3a352c', cuerpo: 0.34, marco: '#8b8370' }) }, [c(1), 2.98, 0.08])
    M.mat('madera', '#3c4a4a').caja(c(4) - 0.75, 3.02, 0, c(5) + 0.75, 3.46, 0.07, 't'); letras(M, 'Recambios y Bicicletas', (c(4) + c(5)) / 2, 3.24, 3.1, 0.34, { letra: 'pincel', fondo: '#34474c', tinta: '#efe8d4', z: 0.084, gasta: 0.06 })
    if (!lej) pon(M, 'oriente_mensula', { x: c(3), y: 2.86, z: 0.0, partes: /guarda/ }) // guardapolvo en punta sobre la tercera puerta
    if (!lej) { M.mat('liso', '#2f4a63').caja(0.0, 3.2, 0, 0.2, 3.4, 0.03, 't') } // placa de la calle
  })
  // ---- planta baja y alta izquierda (a la calle). x local = z del mundo ----
  const k = i => -0.95 - 1.92 * i
  const gI = [V(k(0), 1.3, 1, 1.95), V(k(1), 1.05, 0, 2.95), V(k(2), 1.25, 1, 1.95), V(k(3), 1.05, 0, 2.95), V(k(4), 1.25, 1, 1.95)]
  const aI = [1, 2, 3, 4].map(i => V(k(i), 0.74, 4.35, 2.1))
  M.en(-h, 0, 0, -Math.PI / 2, () => {
    franjas(M, P, FIN, h, gI, aI, [FIN, E0])
    zocalo(M, FIN, h + 0.05, 1, gI.filter(o => !o.y))
    tablas(M, gI[0], '#8c8168'); escaparate(M, gI[2], P); escaparate(M, gI[4], P)
    P.puerta(M, gI[1], { cristal: true, color: '#8d8168', montante: 0.5 }); P.puerta(M, gI[3], { color: '#4a3a2c', montante: 0.5 })
    for (const o of aI) P.ventana(M, o, { color: '#ded8c8', prof: 0.24, alfeizar: false })
    if (!lej) for (let i = 0; i < 3; i++) M.gira('x', -0.2, () => { M.mat('madera', '#8a7f69').caja(0, 0, 0, 0.42, 0.95, 0.03); M.mat('madera', '#4f463a').cuad([0.05, 0.06, 0.05], [0.37, 0.06, 0.05], [0.37, 0.89, 0.05], [0.05, 0.89, 0.05]) }, [k(2) - 0.68 + i * 0.45, 0, 0.32]) // cajones apoyados en el zócalo
  })
  // ---- ventana corrida de la esquina ----
  const O = [[-h, E0], [-h, -h], [h, h], [E1, h]]; const y0 = 4.35; const y1 = 6.45
  M.mat('cal', CAL); moldea(M, [[0, 3.97], [0, y0]], O); moldea(M, [[0, y1], [0, 7.6]], O)
  rayasCamino(M, O, YA.filter(y => y > y1 || y < y0))
  if (lej) { M.mat('vidrio'); moldea(M, [[-0.01, y0], [-0.01, y1]], O) } else {
    const D = aparta(O, -0.16); D[0] = [-h + 0.16, E0]; D[3] = [E1, h - 0.16]; const anillo = [...O, ...[...D].reverse()]
    losa(M.mat('cal', CAL), anillo, y1, true); losa(M.mat('sillar', '#d9d2c2'), anillo, y0)
    M.mat('cal', CAL).cuad([-h, y0, E0], [-h + 0.16, y0, E0], [-h + 0.16, y1, E0], [-h, y1, E0]); M.cuad([E1, y0, h - 0.16], [E1, y0, h], [E1, y1, h], [E1, y1, h - 0.16])
    M.mat('vidrio'); moldea(M, [[0, y0], [0, y1]], D)
    for (let i = 0; i < 3; i++) { // carpintería: cuarterones claros a la izquierda, persiana oscura en el resto (191)
      const a = D[i]; const b = D[i + 1]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const g = Math.atan2(-(b[1] - a[1]), b[0] - a[0])
      M.en(a[0], 0, a[1], g, () => { const z = 0.02; M.mat('madera', i ? '#4d5547' : '#e2dccb'); M.caja(0, y0, z, l, y0 + 0.07, z + 0.04, 't'); M.caja(0, y1 - 0.07, z, l, y1, z + 0.04, 't'); const n = i === 0 ? 2 : i === 1 ? 1 : 2; for (let j = 0; j <= n; j++) { const x = Math.min(l - 0.06, Math.max(0, l * j / n - 0.03)); M.caja(x, y0 + 0.07, z, x + 0.06, y1 - 0.07, z + 0.04, 't') } if (!i) { for (let j = 1; j < 5; j++) M.caja(0.05, y0 + j * 0.42 - 0.012, z, l - 0.05, y0 + j * 0.42 + 0.012, z + 0.02, 't'); for (const t of [0.25, 0.75]) M.caja(l * t - 0.012, y0 + 0.07, z, l * t + 0.012, y1 - 0.07, z + 0.022, 't') } else { M.mat('persiana', '#39423a'); M.caja(0.04, i === 1 ? y0 + 0.9 : y0 + 0.5, z + 0.045, l - 0.04, y1 - 0.02, z + 0.06, 't') } })
    }
  }
  // ---- rótulos pintados y recuadros a los dos lados de la esquina (145) ----
  const cartel = (t, x) => { M.mat('cal', '#e4dfd2').caja(x - 0.6, 6.88, 0, x + 0.6, 7.4, 0.03, 't'); M.rotulo(t, x, 7.14, 1.12, 0.48, 0.052, { letra: 'fina', fondo: '#e4dfd2', tinta: '#38352f', cuerpo: 0.8 }) }
  const yT = [6.62, 6.94, 7.26]
  M.en(0, 0, h, 0, () => { cartel('ORIENTE', 0.95); rayas(M, h, BANDA, yT, [{ x: 0.35, w: 1.2, y: 6.88, h: 0.52 }]); M.mat('revoco', '#8b8f8f'); if (!lej) M.caja(BANDA - 0.02, 3.95, 0, BANDA + 0.02, 7.75, 0.025, 't') })
  M.en(-h, 0, 0, -Math.PI / 2, () => { cartel('HOTEL', -0.95); rayas(M, FIN, -h, yT, [{ x: -1.55, w: 1.2, y: 6.88, h: 0.52 }]) })
  rayasCamino(M, [[-h, -h], [h, h]], yT)
  // ---- balcón de obra corrido ----
  const v = VUELO; const q = 0.62; const bal = [[-h, FIN], [-v, FIN], [-v, q], [-q, v], [11, v], [12.25, h]]
  losa(M.mat('cal', '#e9e4d8'), [...bal, [h, h], [-h, -h]], 3.8, true); losa(M.mat('losa', '#b9b2a4'), [...bal, [h, h], [-h, -h]], 3.95)
  M.mat('cal', CAL); if (lej) murete(M, bal, 3.8, 4.78, 0.13); else { // antepecho calado de verdad: peto, balaustres menudos y pasamanos
    murete(M, bal, 3.8, 4.35, 0.13); murete(M, bal, 4.69, 4.78, 0.13); const ciego = (x0, x1) => M.caja(x0, 4.35, -0.13, x1, 4.69, 0, 'ab')
    const reja = (x0, x1) => { const n = Math.round((x1 - x0) / 0.16); const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const x = x0 + w * i; M.caja(x + 0.03, 4.35, -0.11, x + w - 0.03, 4.69, -0.02, 'ab') } }
    M.en(0, 0, v, 0, () => { reja(0.95, 10.85); ciego(-q, 0.95); ciego(10.85, 11) }); M.en(-v, 0, 0, -Math.PI / 2, () => { reja(FIN + 0.45, -1.15); ciego(-1.15, q); ciego(FIN, FIN + 0.45) })
    const lx = Math.hypot(1.25, v - h); M.en(11, 0, v, Math.atan2(v - h, 1.25), () => ciego(0, lx)); M.en(-v, 0, q, -Math.atan2(v - q, v - q), () => ciego(0, Math.hypot(v - q, v - q))); M.en(-h, 0, FIN, Math.PI, () => ciego(0, v - h))
  }
  moldea(M, [[0, 4.72], [0.045, 4.76], [0.045, 4.83], [-0.13, 4.83]], bal) // pasamanos
  const alza = [[-v - 0.025, -1.05], [-v - 0.025, q + 0.01], [-q - 0.01, v + 0.025], [0.75, v + 0.025]]; murete(M, alza, 3.86, 4.98, 0.18); moldea(M, [[0, 4.94], [0.04, 4.97], [0.04, 5.04], [-0.19, 5.04]], alza)
  for (const [s, a] of [[alza[0], 1], [alza[3], -1]]) { M.mat('cal', CAL); if (a > 0) M.cuad([s[0] + 0.18, 4.8, s[1]], [s[0], 4.8, s[1]], [s[0], 5, s[1]], [s[0] + 0.18, 5, s[1]]); else M.cuad([s[0], 4.8, s[1]], [s[0], 4.8, s[1] - 0.18], [s[0], 5, s[1] - 0.18], [s[0], 5, s[1]]) }
  M.mat('cal', CAL).caja(-v - 0.03, 3.86, FIN - 0.02, -v + 0.18, 4.98, FIN + 0.42) // pilar del extremo
  const calado = (x0, x1) => { // de lejos, las ranuras pintadas; de cerca, sólo las dos líneas del peto
    M.mat('cal', '#6d6a63'); if (lej) { M.mat('cal', '#aaa69b').cuad([x0, 4.36, 0.02], [x1, 4.36, 0.02], [x1, 4.7, 0.02], [x0, 4.7, 0.02]); return }
    M.mat('cal', RAYA).cuad([x0, 4.17, 0.02], [x1, 4.17, 0.02], [x1, 4.21, 0.02], [x0, 4.21, 0.02]); M.cuad([x0, 3.9, 0.02], [x1, 3.9, 0.02], [x1, 3.93, 0.02], [x0, 3.93, 0.02])
  }
  M.en(0, 0, v, 0, () => calado(0.95, 10.9)); M.en(-v, 0, 0, -Math.PI / 2, () => calado(FIN + 0.5, -1.2))
  if (!lej) { M.mat('cal', '#cfc9bb'); for (let i = 0; i < 6; i++) M.caja(1.75 + i * 1.75, 3.55, h, 1.87 + i * 1.75, 3.8, h + 0.5, 'ta') } // ménsulas

  // ---- cuerpo liso del hotel, con tres balcones (181) ----
  const s = i => 13.95 + 3.05 * i
  const gH = [V(s(0), 1.05, 1.15, 2.05), V(s(1), 1.25, 0, 3.05), V(s(2), 1.05, 1.15, 2.05)]; const aH = [0, 1, 2].map(i => V(s(i), 1, 4.05, 2.75))
  M.en(0, 0, h, 0, () => {
    M.mat('cal', CAL).muro(BANDA, -1, R, 7.6, [...gH, ...aH], { paso: 1.5 }); zocalo(M, BANDA, R, 1, [gH[1]])
    M.mat('cal', CAL).cuad([12.1, 3.76, 0], [BANDA, 3.76, 0], [BANDA, 3.99, 0], [12.1, 3.99, 0]) // tapa la rendija del canto del balcón
    rayas(M, BANDA, R, [3.5], [], { color: '#8a8780', alto: 0.05, z: 0.03 })
    for (const o of [gH[0], gH[2]]) { P.ventana(M, o, { color: '#4a4034', prof: 0.24, recerco: undefined }); if (!lej) { M.mat('persiana', '#8f8a78').caja(o.x + 0.03, o.y + o.h * 0.36, -0.1, o.x + o.w - 0.03, o.y + o.h, -0.07, 't'); M.mat('madera', '#7a6a4c').tubo([[o.x + 0.03, o.y + o.h * 0.36, -0.07], [o.x + o.w - 0.03, o.y + o.h * 0.36, -0.07]], 0.05, 6) } }
    P.puerta(M, gH[1], { color: '#e6e0d0', montante: 0.7, reja: true, paneles: 3 })
    for (const o of aH) { P.puerta(M, o, { cristal: true, color: '#d9d2c0', montante: 0.6, escalon: false }); balconHierro(M, P, o.x + o.w / 2, 4.05) }
    M.rotulo('RESTAURANT', s(1), 3.29, 1.7, 0.27, 0.015, { letra: 'fina', fondo: null, tinta: '#2c2a27', cuerpo: 0.95 })
    for (const [t, x] of [['HOTEL', s(1) - 1.3], ['ORIENTE', s(1) + 1.35]]) { M.rotulo(t, x, 2.2, 0.95, 0.32, 0.015, { letra: 'fina', fondo: null, tinta: '#2c2a27', cuerpo: 0.95 }); if (!lej) M.mat('liso', '#55514a').caja(x - 0.3, 2.72, 0, x + 0.3, 2.75, 0.015, 't') }
  })
  // ---- traseras, azotea, pretil y cornisa ----
  M.en(R, 0, 0, Math.PI / 2, () => M.mat('cal', '#efe9dc').muro(-h, -1, -FONDO, 3.6)); M.en(R, 0, 0, Math.PI / 2, () => M.muro(-h, 3.6, -FIN, 7.75))
  const vT = [3, 7, 11, 15, 19].map(x => V(-x, 0.8, 4.9, 1.2)); M.en(0, 0, FIN, Math.PI, () => { M.mat('cal', '#efe9dc').muro(-R, 3.4, h, 7.75, vT); for (const o of vT) P.ventana(M, o, { color: '#7b8b83', reja: false }) })
  const planta = [[-h, FIN], [-h, -h], [h, h], [R, h], [R, FIN]]
  losa(M.mat('azotea'), planta, 7.8); M.mat('cal', CAL); moldea(M, [[0, 7.6], [0.02, 7.68], [0.1, 7.7], [0.3, 7.74], [0.3, 7.85], [0, 7.88]], planta.slice(0, 4)); M.mat('cal', '#45433f'); if (!lej) moldea(M, [[0.04, 7.62], [0.04, 7.67]], planta.slice(0, 4))
  P.pretil(M, planta, 7.75, 0.58, { grueso: 0.22, color: CAL }); M.mat('cal', '#ece6d9'); if (!lej) moldea(M, [[0, 8.28], [0.04, 8.29], [0.04, 8.35], [-0.24, 8.35]], planta.slice(0, 4))
  const pilar = (giro, x0, x1, sg) => M.en(giro ? -h : 0, 0, giro ? 0 : h, giro, () => { // machones del pretil en la esquina, con recuadro
    M.mat('cal', CAL).caja(x0, 7.84, -0.3, x1, 8.76, 0.05, 'b'); const e = sg > 0 ? x1 : x0; M.caja(Math.min(e, e + sg * 0.5), 7.84, -0.26, Math.max(e, e + sg * 0.5), 8.53, 0.03, 'b' + (sg > 0 ? 'i' : 'd'))
    if (lej) return; const m = (x0 + x1) / 2 - sg * 0.1; M.mat('cal', '#fdfaf0'); for (const [a, b, c2, d] of [[-0.52, 8.2, 0.52, 8.25], [-0.52, 8.6, 0.52, 8.65], [-0.52, 8.25, -0.47, 8.6], [0.47, 8.25, 0.52, 8.6]]) M.caja(m + a, b, 0.05, m + c2, d, 0.085, 't'); M.mat('cal', RAYA).cuad([m - 0.33, 8.41, 0.07], [m + 0.33, 8.41, 0.07], [m + 0.33, 8.45, 0.07], [m - 0.33, 8.45, 0.07])
    M.mat('cal', '#ece6d9').caja(x0 - 0.04, 8.74, -0.33, x1 + 0.04, 8.82, 0.09)
  })
  pilar(0, h, 1.95, 1); pilar(-Math.PI / 2, -1.95, -h, -1)
  M.mat('cal', '#e8e3d6').prisma([[-h - 0.03, -h], [-h + 0.3, -h - 0.05], [h + 0.05, h - 0.3], [h, h + 0.03]], 7.86, 8.66)
  rayasY(M, planta, lej)
  M.en(-h, 0, 0, -Math.PI / 2, () => { M.mat('cal', CAL).caja(FIN, 7.84, -0.28, FIN + 0.45, 8.5, 0.04, 'b') })
  // caseta de la escalera, chimenea y la colada tendida (145)
  M.mat('cal_vieja'); M.caja(8.2, 7.8, -8.4, 11, 10, -5.6, 'b'); M.mat('azotea').caja(8.1, 10, -8.5, 11.1, 10.1, -5.5, 'b'); M.mat('cal_vieja').caja(16.8, 7.8, -9, 17.4, 9.3, -8.4, 'b')
  if (!lej) {
    M.en(9.6, 7.8, -5.6, 0, () => P.puerta(M, { x: -0.4, y: 0, w: 0.8, h: 1.9 }, { color: '#5b7267', prof: -0.03, hojas: 1, escalon: false }))
    M.mat('metal', '#4a4741'); for (const [x, z] of [[1.6, -2.4], [7.6, -3.1], [13.6, -2.6]]) M.cilindro(x, 7.8, z, 0.03, 10.1, 0.025, 5)
    M.mat('tela', '#8a8478'); M.tubo([[1.6, 9.75, -2.4], [4.6, 9.6, -2.75], [7.6, 9.75, -3.1], [10.6, 9.6, -2.85], [13.6, 9.75, -2.6]], 0.008, 3)
    for (const [x, w, a, z, t] of [[2.1, 1.7, 1.15, -2.46, '#f4f2ea'], [4, 1.8, 1.3, -2.68, '#fbf9f2'], [6, 1.1, 0.8, -2.91, '#dfe5e6'], [8.4, 1.9, 1.25, -3.05, '#f6f4ec'], [10.6, 1.5, 1.1, -2.85, '#fbf9f2']]) { M.mat('tela', t); const n = 5; for (let i = 0; i < n; i++) { const f = j => [x + w * j / n, z + Math.sin(j * 2.1 + x) * 0.11]; const [p, r] = [f(i), f(i + 1)]; const u = 9.66; const c1 = [[p[0], u - a, p[1] + 0.07], [r[0], u - a, r[1] + 0.07], [r[0], u, r[1]], [p[0], u, p[1]]]; M.cuad(...c1); M.cuad(c1[1], c1[0], c1[3], c1[2]) } }
  }
  // ---- anejo bajo con alero de teja, en la calle izquierda (145) ----
  const gA = [V(FIN - 1.15, 1.2, 0, 2.55), V(FIN - 2.95, 1.25, 0, 2.55)]
  M.en(-h, 0, 0, -Math.PI / 2, () => { M.mat('cal', '#f0ebdf').muro(FONDO, -1, FIN, 3.5, gA); zocalo(M, FONDO, FIN, 0.7, gA, { color: '#85898a' }); P.puerta(M, gA[0], { color: '#5c4a38', montante: 0.4 }); P.puerta(M, gA[1], { color: '#6f7f74', cristal: true, montante: 0.4 }) })
  M.en(0, 0, FONDO, Math.PI, () => M.mat('cal_vieja').muro(-R, -1, h, 3.6))
  const T = (x, y, z) => [x, y, z]; const xa = -0.85; const xb = 3.2; const ya = 3.42; const yb = 4.55; const L = Math.hypot(xb - xa, yb - ya)
  M.mat('teja').cuad(T(xa, ya, FONDO), T(xa, ya, FIN), T(xb, yb, FIN), T(xb, yb, FONDO), { uv: [[FONDO, 0], [FIN, 0], [FIN, L], [FONDO, L]] }); M.mat('madera', '#6d5a44').cuad(T(xa, ya - 0.05, FIN), T(xa, ya - 0.05, FONDO), T(-h, ya + 0.1, FONDO), T(-h, ya + 0.1, FIN)); M.mat('teja', '#93563f').cuad(T(xa, ya - 0.06, FONDO), T(xa, ya - 0.06, FIN), T(xa, ya, FIN), T(xa, ya, FONDO))
  M.mat('cal_vieja'); M.tri([xa, ya - 0.05, FONDO], [xb, yb, FONDO], [xb, 3.4, FONDO], { n: [0, 0, -1] }); M.cuad([xb, 3.6, FIN], [xb, 3.6, FONDO], [xb, yb, FONDO], [xb, yb, FIN])
  M.mat('azotea').poligono([[xb, FONDO], [R, FONDO], [R, FIN], [xb, FIN]], 3.6); M.mat('cal_vieja'); M.caja(xb, 3.6, FONDO, R, 4.2, FONDO + 0.2, 'bi'); M.caja(R - 0.2, 3.6, FONDO + 0.2, R, 4.2, FIN, 'bft')
}
function rayasCamino (M, camino, ys) { M.mat('cal', RAYA); for (const y of ys) moldea(M, [[0.02, y - 0.021], [0.02, y + 0.021]], camino) }
function rayasY (M, planta, lej) { if (lej) return; M.mat('cal', '#8f8b82'); moldea(M, [[0.02, 8.08], [0.02, 8.11]], [[2.6, h], [R, h]]); moldea(M, [[0.02, 8.08], [0.02, 8.11]], [[-h, FIN + 0.5], [-h, -2.6]]) }

function balconHierro (M, P, x, y) { // losa sobre ménsula y antepecho de hierro calado con roleos (181)
  const w = 1.15; const v = 0.72; M.mat('cal', '#e9e4d8').caja(x - w, y - 0.13, 0, x + w, y, v, 't')
  if (M.lod) return; M.caja(x - w - 0.03, y - 0.05, 0, x + w + 0.03, y, v + 0.03, 't')
  pon(M, 'oriente_mensula', { x, y: y - 0.13, z: 0.0, partes: /cartela|hoja/ })
  const H = 0.98; const z = v - 0.04; const cl = '#d3d4cb'; M.mat('metal', cl)
  const tramo = (l, n) => { // en local: x de 0 a l
    for (const t of [0.05, 0.3, 0.74, H]) M.caja(0, y + t - 0.011, -0.011, l, y + t + 0.011, 0.011); for (let i = 0; i <= n; i++) { const X = l * i / n; const g = i === 0 || i === n ? 0.016 : 0.009; M.caja(X - g, y, -g, X + g, y + H + (g > 0.01 ? 0.05 : 0), g, 'b') }
    for (let i = 0; i < n; i++) { const a = l * i / n; const b = l / n; const p = []; for (let j = 0; j <= 10; j++) { const t = j / 10; const f = (t - 0.5) * 2 * Math.PI * 1.15; p.push([a + b / 2 + Math.sin(f) * b * 0.36 * (i % 2 ? 1 : -1), y + 0.52 + (t - 0.5) * 0.36 + Math.cos(f) * 0.05, 0]) } M.tubo(p, 0.008, 3); for (const c of [0.17, 0.86]) { const r = Math.min(b * 0.36, 0.085); const o = []; for (let j = 0; j <= 6; j++) o.push([a + b / 2 + Math.cos(j / 6 * 6.283) * r, y + c + Math.sin(j / 6 * 6.283) * r, 0]); M.tubo(o, 0.007, 3) } }
  }
  M.en(x - w + 0.04, 0, z, 0, () => tramo(2 * w - 0.08, 9)); M.en(x - w + 0.04, 0, 0, -Math.PI / 2, () => tramo(z, 3)); M.en(x + w - 0.04, 0, z, Math.PI / 2, () => tramo(z, 3))
}
