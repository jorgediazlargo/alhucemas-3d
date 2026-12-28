// Hotel del Quemado (hacia 1963): dos plantas de habitaciones con aletas quebradas en diente de sierra sobre un bajo retranqueado de pilotis.
// Medidas: comparando con el club de al lado en las fotos 51 y 146, 12 crujías de 3,4 m y unos 16 m de fondo. Delante, la terraza de sombrajos redondos (foto 146).
// Origen: centro de la fachada, a ras de suelo; +z mira al mar. La punta de las aletas está en z=0.
import { pon } from '../bob.mjs'
export const id = 'quemado_hotel'
export const huella = [[-20.6, -16.2], [20.6, -16.2], [20.6, 0], [22, 5.2], [22, 13.4], [-13, 13.4], [-13, 5.2], [-20.6, 0]]
export const vistas = [
  { desde: [-27, 1.2, 15], a: [-3, 5, -3], fov: 48, hora: 15.5, foto: 115 },
  { desde: [-88, 44, 86], a: [1, 3, 0], fov: 24, hora: 11, foto: 146 },
  { desde: [-14, 5, 48], a: [0, 5, -3], fov: 42, hora: 11, foto: 50 },
  { desde: [5, 1.7, 7], a: [-4, 4.2, -3], fov: 65, hora: 11 },
  { desde: [32, 16, -34], a: [0, 4, -6], fov: 42, hora: 16 },
  { desde: [-60, 1.8, 36], a: [-3, 5, -3], fov: 25, hora: 15.5, foto: 115 },
  { desde: [-78, 26, 66], a: [1, 4, -2], fov: 24, hora: 11, foto: 51 }
]
export const luces = [[-11, 2.7, -3.2, 8], [-1, 2.7, -3.2, 8], [8, 2.7, -3.2, 8], [17, 2.7, -3.2, 8], [-2, 2.6, -16.9, 6], [-6, 3.7, 9.2, 5], [12, 3.7, 9.2, 5]]

const CAL = '#f7f4ec'; const Y1 = 3.25; const PL = 2.95; const N = 12; const X0 = -20.4; const X1 = 20.4; const FO = -16; const W = (X1 - X0) / N; const YT = Y1 + PL * 2
const ZV = -1.75 // plano de las vidrieras, al fondo de cada terracita

export function construye (M, { P, azar }) {
  const lod = M.lod; const cal = () => M.mat('cal', CAL)
  bajo(); frente(); testeroIzq(); testeroDer(); trasera(); cubierta(); sombrajos()

  function habitacion (x0, x1, y) { // hueco entre dos aletas: antepecho, suelo, techo, vidriera y persiana de lona
    const h = PL; const t = 0.62
    if (lod) { M.mat('liso', '#b3ab9b').cuad([x0, y + t, -0.72], [x1, y + t, -0.72], [x1, y + h, -0.72], [x0, y + h, -0.72]); cal().cuad([x0, y, -0.6], [x1, y, -0.6], [x1, y + t, -0.5], [x0, y + t, -0.5]); return }
    M.mat('losa', '#b9b0a0').cuad([x0, y + 0.08, -0.98], [x1, y + 0.08, -0.98], [x1, y + 0.08, ZV], [x0, y + 0.08, ZV])
    // vidriera corredera y cortina
    M.mat('vidrio').cuad([x0, y, ZV], [x1, y, ZV], [x1, y + h, ZV], [x0, y + h, ZV]); M.mat('madera', '#d8d2c2'); const m = (x0 + x1) / 2
    for (const x of [x0 + 0.04, m, x1 - 0.04]) M.caja(x - 0.04, y + 0.06, ZV, x + 0.04, y + h, ZV + 0.05, 'abt'); M.caja(x0, y + 2.3, ZV, x1, y + 2.37, ZV + 0.05, 'idt')
    const r = azar(); if (r < 0.7) { const l = azar.si(0.5); const c = azar.de(['#d9cfb8', '#c9bfa6', '#d3c4a4']); M.mat('tela', c).cuad([l ? x0 + 0.08 : m, y + 0.1, ZV + 0.02], [l ? m : x1 - 0.08, y + 0.1, ZV + 0.02], [l ? m : x1 - 0.08, y + 2.3, ZV + 0.02], [l ? x0 + 0.08 : m, y + 2.3, ZV + 0.02]) }
    // persiana de lona enrollada o caída por delante (en la foto 50, casi todas echadas)
    const q = azar.de([0.4, 0.4, 0.45, 0.9, 1.5, 2.1]); const yb = y + h - q; M.mat('tela', '#d6cfbd').caja(x0 + 0.03, yb, -1.02, x1 - 0.03, y + h - 0.17, -0.98, 'aid')
    if (azar.si(0.15)) { const c = azar.de(['#c8553d', '#3d6b8f', '#efe7d0', '#d9a441']); const a = x0 + azar.entre(0.2, W - 1.4); M.mat('tela', c).caja(a, y + t - 0.36, -0.47, a + 0.75, y + t + 0.07, -0.44, '') } // toalla a secar
    if (azar.si(0.55)) { const g = azar.entre(-0.5, 0.5); M.en(x0 + azar.entre(0.7, W - 1), y + 0.06, -1.3, g, () => { M.mat('madera', '#e4dfd2'); for (const a of [-0.22, 0.18]) M.caja(a, 0, -0.24, a + 0.04, 0.85, -0.2, 'b'); M.mat('tela', azar.de(['#5a8a6a', '#c8553d', '#3d6b8f'])).caja(-0.2, 0.4, -0.22, 0.2, 0.45, 0.22, 'b'); M.caja(-0.2, 0.5, -0.24, 0.2, 0.84, -0.2, 'b') }) }
  }

  function frente () {
    for (let i = 0; i <= N; i++) pon(M, 'quemado_hotel_crujia', { x: X0 + W * i + (i ? i === N ? -0.14 : 0 : 0.14), y: Y1, partes: /aleta/, lado: 1.3 })
    if (!lod) for (let i = 0; i < N; i++) pon(M, 'quemado_hotel_crujia', { x: X0 + W * i, y: Y1, partes: /antepecho/, lado: 1.7 })
    for (let p = 0; p < 2; p++) for (let i = 0; i < N; i++) habitacion(X0 + W * i + (i ? 0.14 : 0.28), X0 + W * (i + 1) - (i < N - 1 ? 0.14 : 0.28), Y1 + PL * p)
    // canto del forjado de abajo: corre a todo lo largo, metido bajo los antepechos
    cal(); M.caja(X0 - 0.12, Y1 - 0.3, FO, X1 + 0.12, Y1 - 0.01, -0.86, 'bt'); M.mat('cal', '#d9d3c6').cuad([X0 - 0.12, Y1 - 0.3, FO], [X1 + 0.12, Y1 - 0.3, FO], [X1 + 0.12, Y1 - 0.3, -0.86], [X0 - 0.12, Y1 - 0.3, -0.86])
  }

  // Testero izquierdo (mira a −x): paño blanco ciego, celosía de escalera y, al fondo, dos terracitas por planta (fotos 50 y 115)
  function testeroIzq () {
    const L = -FO; const b0 = 0.35; const wB = 2.2; const corte = b0 + wB * 2 + 0.3 // en coordenadas locales: s=0 es la esquina trasera, s=L la del mar
    M.en(X0, 0, FO, -Math.PI / 2, () => { // local: +x va hacia el mar (z+), +z sale a la izquierda
      const h = [0, 1].map(p => ({ x: corte + 2.9, y: Y1 + PL * p + 0.55, w: 0.95, h: 2.05 }))
      cal().muro(corte, Y1, L - 1.78, YT, h, { prof: 0.2, paso: 4 })
      for (const q of h) {
        M.mat('liso', '#3a3a36').cuad([q.x, q.y, lod ? 0.03 : -0.18], [q.x + q.w, q.y, lod ? 0.03 : -0.18], [q.x + q.w, q.y + q.h, lod ? 0.03 : -0.18], [q.x, q.y + q.h, lod ? 0.03 : -0.18]); if (lod) continue
        M.mat('cal', '#c9c4b6'); for (let i = 1; i < 6; i++) M.caja(q.x + q.w * i / 6 - 0.018, q.y, -0.17, q.x + q.w * i / 6 + 0.018, q.y + q.h, -0.06, 'abt'); for (let j = 1; j < 14; j++) M.caja(q.x, q.y + q.h * j / 14 - 0.018, -0.17, q.x + q.w, q.y + q.h * j / 14 + 0.018, -0.07, 'idt')
      }
      // terracitas traseras: huecos en el paño, con el mismo quiebro hundido
      const H = [0, 1].flatMap(p => [0, 1].map(i => ({ x: b0 + i * wB + 0.12, y: Y1 + PL * p + 0.62, w: wB - 0.24, h: PL - 0.8 })))
      cal().muro(0, Y1, corte, YT, H, { prof: 1.1, paso: 6 })
      for (const q of H) {
        const z = lod ? 0.03 : -1.1; M.mat('vidrio').cuad([q.x, q.y, z], [q.x + q.w, q.y, z], [q.x + q.w, q.y + q.h, z], [q.x, q.y + q.h, z]); if (lod) continue
        M.mat('madera', '#d8d2c2').caja(q.x + q.w * 0.45, q.y, z, q.x + q.w * 0.45 + 0.07, q.y + q.h, z + 0.05, 'abt'); M.mat('tela', '#cfc7b2').cuad([q.x, q.y, z + 0.02], [q.x + q.w * 0.45, q.y, z + 0.02], [q.x + q.w * 0.45, q.y + q.h, z + 0.02], [q.x, q.y + q.h, z + 0.02])
        cal(); M.caja(q.x - 0.02, q.y - 0.08, 0, q.x + q.w + 0.02, q.y, 0.1, 't')
        for (const s of [q.x + q.w]) { const V = (x, y, zz) => [x, y, zz]; M.cuad(V(s, q.y, 0), V(s + 0.24, q.y, 0), V(s + 0.24, q.y + 1.35, 0.3), V(s, q.y + 1.35, 0.3)); M.cuad(V(s, q.y + 1.35, 0.3), V(s + 0.24, q.y + 1.35, 0.3), V(s + 0.24, q.y + q.h, 0), V(s, q.y + q.h, 0)); M.tri(V(s, q.y, 0), V(s, q.y + 1.35, 0.3), V(s, q.y + q.h, 0)); M.tri(V(s + 0.24, q.y, 0), V(s + 0.24, q.y + q.h, 0), V(s + 0.24, q.y + 1.35, 0.3)) }
      }
    })
  }

  function testeroDer () { // ciego (no se ve en ninguna foto)
    M.en(X1, 0, 0, Math.PI / 2, () => { // local: +x va hacia atrás
      cal().muro(1.78, Y1, -FO, YT, [], { paso: 4 })
    })
  }

  function bajo () {
    const zf = -4.6; const h = []; for (let i = 0; i < 10; i++) h.push({ x: -13 + i * 3.2, y: 0.08, w: 2.7, h: 2.55 })
    M.en(0, 0, zf, 0, () => {
      M.mat('cal', '#e6dfd1').muro(-13.8, -1, 18.8, Y1 - 0.3, h, { prof: 0.14, paso: 6 })
      h.forEach(q => { if (lod) { M.mat('vidrio').cuad([q.x, q.y, 0.03], [q.x + q.w, q.y, 0.03], [q.x + q.w, q.y + q.h, 0.03], [q.x, q.y + q.h, 0.03]); return } P.ventana(M, q, { hojas: 3, color: '#d8d2c2', alfeizar: false, prof: 0.12 }) })
    })
    // machón de piedra bajo el testero, costados y suelo de la galería
    M.mat('piedra', '#6f685d'); M.caja(-19.6, -1, -8.8, -13.8, Y1 - 0.3, -2.2, 'ab')
    M.en(-18.7, 0, FO + 0.6, -Math.PI / 2, () => { const q = [0.5, 2.6, 4.7].map(x => ({ x, y: 1.15, w: 1.5, h: 1.25 })); M.mat('cal', '#efe9dc').muro(0, -1, 6.6, Y1 - 0.3, q, { prof: 0.16, paso: 4 }); for (const h of q) if (lod) M.mat('vidrio').cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]); else P.ventana(M, h, { color: '#d8d2c2', prof: 0.14 }) }) // detrás del machón, paño blanco remetido con ventanas (foto 51)
    M.mat('piedra', '#6f685d'); M.caja(18.8, -1, FO + 0.6, 19.8, Y1 - 0.3, -2.6, 'ab')
    M.mat('losa', '#aaa294').caja(-20.3, -1, zf, 20.3, 0.08, -0.6, 'bt')
    for (let i = 0; i <= 6; i++) { const x = -13.4 + i * 5.45; cal().cilindro(x, 0.05, -1.35, 0.17, Y1 - 0.3, 0.17, 12, { tapa: false }) }
    if (lod) return
    for (let i = 0; i < 7; i++) { // veladores bajo los pilotis
      const x = -10 + i * 4.2 + azar.entre(-0.4, 0.4); const z = -2.8 + azar.entre(-0.3, 0.3); M.mat('metal', '#d8d5cb').cilindro(x, 0.08, z, 0.03, 0.8, 0.03, 5, { tapa: false }); M.mat('liso', '#e8e4d9').cilindro(x, 0.78, z, 0.4, 0.81, 0.4, 12, { suelo: true })
      for (let j = 0; j < 3; j++) { const g = j * 2.1 + azar(); M.en(x + Math.sin(g) * 0.8, 0.08, z + Math.cos(g) * 0.8, g + Math.PI, () => { M.mat('metal', '#3a3f3d'); for (const a of [-0.19, 0.17]) { M.caja(a, 0, -0.2, a + 0.022, 0.84, -0.18, 'b'); M.caja(a, 0, 0.17, a + 0.022, 0.44, 0.19, 'ab') } M.mat('madera', '#a8794c').caja(-0.2, 0.43, -0.2, 0.2, 0.46, 0.2, ''); M.caja(-0.19, 0.6, -0.205, 0.19, 0.83, -0.175) }) }
    }
  }

  function trasera () { // galería de paso con ventanas altas corridas y puerta de entrada (inventada)
    M.en(0, 0, FO, Math.PI, () => {
      const h = []; for (let p = 0; p < 2; p++) for (let i = 0; i < 12; i++) h.push({ x: X0 + W * i + 0.55, y: Y1 + PL * p + 1.35, w: W - 1.1, h: 0.9 })
      cal().muro(X0, Y1, X1, YT, h, { prof: 0.16, paso: 8 })
      if (lod) for (let p = 0; p < 2; p++) { const y = Y1 + PL * p + 1.35; M.mat('vidrio').cuad([X0 + 0.6, y, 0.03], [X1 - 0.6, y, 0.03], [X1 - 0.6, y + 0.9, 0.03], [X0 + 0.6, y + 0.9, 0.03]) } else for (const q of h) P.ventana(M, q, { hojas: 3, color: '#d8d2c2', prof: 0.14 })
      const b = [{ x: 0.9, y: 0.05, w: 2.2, h: 2.4 }, { x: -13, y: 1.2, w: 1.6, h: 1 }, { x: -6, y: 1.2, w: 1.6, h: 1 }, { x: 6, y: 1.2, w: 1.6, h: 1 }, { x: 11, y: 1.2, w: 1.6, h: 1 }]
      M.en(0, 0, -0.6, 0, () => { M.mat('cal', '#ebe5d8').muro(-18.8, -1, 13.8, Y1 - 0.3, b, { paso: 8 }); P.puerta(M, b[0], { cristal: true, color: '#58727c' }); for (const q of b.slice(1)) P.ventana(M, q, { color: '#d8d2c2' }) })
      cal().caja(X0 - 0.12, Y1 - 0.3, 0, X1 + 0.12, Y1, 0.12, 't'); 
      M.caja(0.2, 2.62, -0.6, 3.8, 2.76, 1.6, 't'); if (!lod) for (const x of [0.35, 3.55]) M.caja(x, 0, 1.4, x + 0.1, 2.62, 1.5, 'ab')
    })
  }

  function cubierta () { // losa de canto fino con caída a los dos lados y, encima, un cuerpo corrido de frente tendido que muere en el borde de la fachada (fotos 51 y 146)
    M.en(0, 0, 0, Math.PI / 2, () => cal().perfil([[0.44, YT], [0.44, YT + 0.17], [3.2, YT + 0.42], [-FO + 0.05, YT + 0.2], [-FO + 0.05, YT]], X0 - 0.04, X1 + 0.04))
    const y0 = YT + 0.15; const y1 = YT + 1.05; const a = [X0 + 0.7, X1 - 0.5, -0.9, FO + 0.7]; const b = [X0 + 2.6, X1 - 1.1, -3.3, FO + 1.6]; const V = (q, i, j, y) => [q[i], y, q[j]]; const n = lod ? 1 : 6
    cal(); for (let i = 0; i < n; i++) { const t = (q, k) => q[0] + (q[1] - q[0]) * k / n; const f = (z, q, y, k) => [t(q, k), y, z]
      M.cuad(f(a[2], a, y0, i), f(a[2], a, y0, i + 1), f(b[2], b, y1, i + 1), f(b[2], b, y1, i)); M.cuad(f(a[3], a, y0, i + 1), f(a[3], a, y0, i), f(b[3], b, y1, i), f(b[3], b, y1, i + 1)); M.cuad(f(b[2], b, y1, i), f(b[2], b, y1, i + 1), f(b[3], b, y1, i + 1), f(b[3], b, y1, i)) }
    M.cuad(V(a, 0, 3, y0), V(a, 0, 2, y0), V(b, 0, 2, y1), V(b, 0, 3, y1)); M.cuad(V(a, 1, 2, y0), V(a, 1, 3, y0), V(b, 1, 3, y1), V(b, 1, 2, y1))
  }

  // Terraza de tierra y piedra entre el hotel y la arena: barandilla de palos, ocho sombrajos redondos de brezo encalado y una pérgola (foto 146)
  function sombrajos () {
    const A = -12.8; const B = 21.8; const z0 = 5.2; const z1 = 13.2; const y = 1.25; const palo = (x, z, a, b, r = 0.06) => M.mat('madera', '#7d6a52').cilindro(x, a, z, r, b, r * 0.9, 5, { tapa: false })
    M.mat('piedra', '#8d8373').caja(A, -1.6, z0, B, y - 0.02, z1, lod ? 'bt' : 'b'); M.mat('tierra', '#a29274'); const n = lod ? 1 : 7; for (let i = 0; i < n; i++) { const a = A + (B - A) * i / n; const b = A + (B - A) * (i + 1) / n; M.cuad([a, y, z1 - 0.3], [b, y, z1 - 0.3], [b, y, z0 + 0.1], [a, y, z0 + 0.1]) }
    if (!lod) for (let i = 0; i < 5; i++) M.mat('piedra', '#9b9080').caja(-3 - 1.4, -0.3, z0 - 0.35 * (i + 1), -3 + 1.4, y * (5 - i) / 6, z0 - 0.35 * i, 'bt')
    const L = lod ? 6 : 18; for (let i = 0; i <= L; i++) { const x = A + 0.15 + (B - A - 0.3) * i / L; palo(x, z1 - 0.15, y - 0.4, y + 1.05) }
    M.mat('madera', '#8a765c'); for (const h of [0.55, 1]) M.caja(A, y + h - 0.045, z1 - 0.2, B, y + h + 0.045, z1 - 0.1, '')
    for (let i = 0; i < 8; i++) {
      const x = A + 2.6 + i * 2.85 + azar.entre(-0.2, 0.2); const z = z1 - 2 + azar.entre(-0.35, 0.35); const g = azar() * 6; const m = lod ? 8 : 14; palo(x, z, y, y + 2.6, 0.07)
      M.en(x, y, z, g, () => { M.mat('tela', azar.de(['#d8cdb0', '#cfc3a4', '#e2d8bf'])).torno(lod ? [[1.45, 2.02], [0, 2.85]] : [[1.45, 1.86], [1.45, 2.02], [0.85, 2.4], [0.1, 2.8], [0, 2.85]], m); if (!lod) M.mat('tela', '#8f7f5f').torno([[0, 2.7], [1.42, 1.9]], m) })
      if (lod) continue; M.mat('liso', '#e8e4d9').cilindro(x, y + 0.7, z, 0.5, y + 0.74, 0.5, 12, { suelo: true })
      for (let j = 0; j < 4; j++) { const a = g + j * 1.57 + azar() * 0.3; M.en(x + Math.sin(a) * 0.95, y, z + Math.cos(a) * 0.95, a + Math.PI, () => { M.mat('madera', '#a8794c'); for (const u of [-0.2, 0.17]) { M.caja(u, 0, -0.2, u + 0.03, 0.84, -0.17, 'b'); M.caja(u, 0, 0.17, u + 0.03, 0.44, 0.2, 'ab') } M.caja(-0.21, 0.43, -0.2, 0.21, 0.47, 0.2, ''); M.caja(-0.2, 0.6, -0.205, 0.2, 0.83, -0.175) }) }
    }
    // pérgola de cañizo al fondo, junto a la bajada de coches
    for (const x of [11.6, 14.6, 17.6, 20.6]) for (const z of [z0 + 0.6, z0 + 4]) palo(x, z, y, y + 2.6, 0.07)
    M.mat('tela', '#b3a47e').caja(11.2, y + 2.6, z0 + 0.2, 21, y + 2.68, z0 + 4.4, ''); if (lod) return
    M.mat('madera', '#7d6a52'); for (let i = 0; i < 9; i++) M.caja(11.3 + i * 1.18, y + 2.5, z0 + 0.1, 11.38 + i * 1.18, y + 2.6, z0 + 4.5, '')
  }
}
