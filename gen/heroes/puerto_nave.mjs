// Nave del puerto con tejado de teja a dos aguas y, 11,5 m por delante y exenta, la caseta de azotea. El origen está en el hastial de la nave.
// Medidas sacadas de la perspectiva de la foto 147 (cámara a unos 35 m de alto): nave de 12 x 24,5, alero 5,5, cumbre 9,1; caseta de 12 x 7,4 y 5 de alto. Foto 147 (hastial con celosías, el dibujo
// de palo y verga, mástil en la cumbre, caseta con puerta y cuatro ventanucos) y 129 (separación entre ambas, portones del costado); 53 da la fila de ventanucos.
export const id = 'puerto_nave'
// nave y caseta en un solo contorno, unidas por un pasillo de ancho cero (entre las dos se pasa andando)
export const huella = [[-6.4, -24.8], [6.4, -24.8], [6.4, 0.2], [0, 0.2], [0, 11.4], [6.2, 11.4], [6.2, 19.9], [-6.2, 19.9], [-6.2, 11.4], [0, 11.4], [0, 0.2], [-6.4, 0.2]]
export const vistas = [
  { desde: [5, 35, 176], a: [0.4, 4, 4], fov: 10, hora: 15, foto: 147 },
  { desde: [58, 34, 62], a: [2, 2.6, 0], fov: 26, hora: 15.5, foto: 129 },
  { desde: [12, 1.7, 12], a: [2, 3.6, -9], fov: 62, hora: 11 },
  { desde: [-24, 10, -40], a: [0, 3, -8], fov: 48, hora: 16 }
]
export const luces = [[0.35, 3.2, 19.6, 0.9], [6.7, 4.4, -12.4, 0.9], [0, 3, 0.7, 0.7]]
const CAL = '#f7f4ec'; const PIE = '#b4afa4'; const HIERRO = '#2a2d2c'; const TEJA = '#9c6e58'

// --- utilidades que comparten los edificios del puerto (las importan los demás puerto_*.mjs) ---
// Recorre las cuatro caras de una planta [x0,z0,x1,z1]: f(cara, largo) dibuja con x de 0 a largo y z=0 en el muro
export function caras ([x0, z0, x1, z1], f, y = 0) {
  return M => { M.en(x0, y, z1, 0, () => f('f', x1 - x0)); M.en(x1, y, z1, Math.PI / 2, () => f('d', z1 - z0)); M.en(x1, y, z0, Math.PI, () => f('t', x1 - x0)); M.en(x0, y, z0, -Math.PI / 2, () => f('i', z1 - z0)) }
}
// Muro con zócalo pintado que baja hasta y=-1; los huecos que tocan el suelo cortan el zócalo
export function pared (M, x0, x1, y1, H = [], { color = CAL, capa = 'cal', pie = 0.7, colorPie = PIE, prof = 0.2, paso = 3, base = -1 } = {}) {
  M.mat('cal_vieja', colorPie)
  const P = H.filter(h => h.y < pie).sort((a, b) => a.x - b.x); let x = x0
  if (M.lod) M.cuad([x0, base, 0], [x1, base, 0], [x1, pie, 0], [x0, pie, 0])
  else {
    const q = (a, b, c, d) => { if (b - a < 0.01) return; const n = Math.ceil((b - a) / paso); for (let i = 0; i < n; i++) { const e = a + (b - a) * i / n; const f = a + (b - a) * (i + 1) / n; M.cuad([e, c, 0], [f, c, 0], [f, d, 0], [e, d, 0]) } }
    q(x0, x1, base, 0.02); for (const h of P) { q(x, h.x, 0.02, pie); if (h.y > 0.02) q(h.x, h.x + h.w, 0.02, h.y); x = h.x + h.w } q(x, x1, 0.02, pie)
  }
  M.mat(capa, color).muro(x0, pie, x1, y1, H, { prof, paso })
}
// Azotea con antepecho por dentro de una planta: suelo en y, coronación en y+alto
export function azotea (M, R, y, alto, { grueso = 0.2, suelo = '#b7a894', color = CAL, capa = 'azotea' } = {}) {
  const [x0, z0, x1, z1] = R; const g = grueso; const t = y + alto
  M.mat(capa, suelo); const nx = M.lod ? 1 : Math.ceil((x1 - x0) / 3); const nz = M.lod ? 1 : Math.ceil((z1 - z0) / 3); const a = [x0 + g, z0 + g, x1 - g, z1 - g]
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const X = k => a[0] + (a[2] - a[0]) * k / nx; const Z = k => a[1] + (a[3] - a[1]) * k / nz; M.cuad([X(i), y, Z(j + 1)], [X(i + 1), y, Z(j + 1)], [X(i + 1), y, Z(j)], [X(i), y, Z(j)]) }
  if (alto < 0.02) return
  M.mat('cal', color); M.caja(x0, y, z1 - g, x1, t, z1, 'fbid'); M.caja(x0, y, z0, x1, t, z0 + g, 'tbid'); M.caja(x0, y, z0 + g, x0 + g, t, z1 - g, 'ibft'); M.caja(x1 - g, y, z0 + g, x1, t, z1 - g, 'dbft')
}
// Faldón de teja árabe en ejes propios: alero en z=vuelo, sube hacia −z; x de 0 a L. alto y fondo del muro a la cumbre.
export function faldon (M, L, fondo, alto, { vuelo = 0.35, color = TEJA, boca = true, grueso = 0.09 } = {}) {
  const m = alto / fondo; const ye = -vuelo * m; const l = Math.hypot(1, m); const ny = 1 / l; const nz = m / l
  const Q = (x, s, h) => { const z = vuelo - (vuelo + fondo) * s; return [x, ye + (vuelo + fondo) * s * m + grueso + h * ny, z + h * nz] }; const largo = (vuelo + fondo) * l
  M.mat('teja', color)
  if (M.lod) { M.c = M.c.map(v => v * 0.86); M.cuad(Q(0, 0, 0.03), Q(L, 0, 0.03), Q(L, 1, 0.03), Q(0, 1, 0.03), { uv: [[0, 0], [L, 0], [L, largo], [0, largo]] }); M.mat('madera', '#8a8072').cuad([0, 0, 0], [L, 0, 0], [L, ye, vuelo], [0, ye, vuelo]); return }
  const n = Math.round(L / 0.2); const p = L / n; const T = [[0, 0], [0.22, 0.05], [0.5, 0.075], [0.78, 0.05], [1, 0]]
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const [a, h] = T[j]; const [b, k] = T[j + 1]; M.cuad(Q((i + a) * p, 0, h), Q((i + b) * p, 0, k), Q((i + b) * p, 1, k), Q((i + a) * p, 1, h), { uv: [[(i + a) * 0.2, 0], [(i + b) * 0.2, 0], [(i + b) * 0.2, largo], [(i + a) * 0.2, largo]] }) }
  if (boca) { M.mat('teja', '#5a3426'); for (let i = 0; i < n; i++) { const c = T.map(([a, h]) => Q((i + a) * p, 0, h - 0.004)); M.tri(c[0], c[4], c[2], { n: [0, 0, 1] }); M.tri(c[0], c[2], c[1], { n: [0, 0, 1] }); M.tri(c[4], c[3], c[2], { n: [0, 0, 1] }) } }
  M.mat('cal', '#e4dccd'); const a = [0, ye, vuelo]; const b = [L, ye, vuelo]; M.cuad(a, b, Q(L, 0, 0), Q(0, 0, 0)) // canto del alero
  M.cuad([0, 0, 0], [L, 0, 0], b, a) // vientre
  M.cuad(b, [L, alto, -fondo], Q(L, 1, 0.02), Q(L, 0, 0.02)); M.cuad([0, alto, -fondo], a, Q(0, 0, 0.02), Q(0, 1, 0.02)) // cantos de los hastiales
}
// Puerta de piezas.mjs con un fondo oscuro detrás, para que no se vea el campo por las rendijas
export function puerta (M, P, h, o = {}) { const z = -(o.prof || 0.2) - 0.05; if (!M.lod) M.mat('liso', '#171614').cuad([h.x, h.y, z], [h.x + h.w, h.y, z], [h.x + h.w, h.y + h.h, z], [h.x, h.y + h.h, z]); P.puerta(M, h, o) }
// Portón de tablas con bastidor y aspa; hueco h en el plano z=0
export function porton (M, h, { color = '#5d6f62', hojas = 2, prof = 0.2 } = {}) {
  if (M.lod) { M.mat('madera', color).cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]); return }
  M.en(h.x, h.y, -prof, 0, () => {
    for (let i = 0; i < hojas; i++) {
      const a = h.w * i / hojas + 0.012; const b = h.w * (i + 1) / hojas - 0.012; const H = h.h - 0.02
      M.mat('madera', color); const n = Math.max(3, Math.round((b - a) / 0.17)); for (let k = 0; k < n; k++) M.caja(a + (b - a) * k / n + 0.005, 0.03, 0, a + (b - a) * (k + 1) / n - 0.005, H, 0.02, 'tba')
      M.mat('liso', '#1c1b19').cuad([a, 0, 0.001], [b, 0, 0.001], [b, H, 0.001], [a, H, 0.001])
      M.mat('madera', color); for (const y of [0.15, H * 0.5 - 0.07, H - 0.3]) M.caja(a, y, 0.02, b, y + 0.15, 0.05, 't')
      for (const [y0, y1] of [[0.3, H * 0.5 - 0.07], [H * 0.5 + 0.08, H - 0.3]]) { const w = 0.13; const s = i % 2 ? 1 : -1; const [p, q] = s > 0 ? [a, b] : [b, a]; const c = [[p, y0, 0.045], [p + s * w, y0, 0.045], [q, y1, 0.045], [q - s * w, y1, 0.045]]; M.cuad(...(s > 0 ? c : c.reverse())) }
    }
    M.mat('metal', '#3a3a36').caja(h.w / 2 - 0.13, h.h * 0.46, 0.05, h.w / 2 + 0.13, h.h * 0.46 + 0.04, 0.075, 't')
  })
}
// Ventanuco: hueco oscuro con bastidor y dos barrotes
export function ventanuco (M, h, { color = '#8b9186', prof = 0.18, barras = 3 } = {}) {
  if (M.lod) { M.mat('vidrio').cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]); return }
  M.en(h.x, h.y, -prof, 0, () => {
    M.mat('vidrio').cuad([0, 0, 0], [h.w, 0, 0], [h.w, h.h, 0], [0, h.h, 0]); M.mat('madera', color); const g = 0.05
    M.caja(0, 0, 0, h.w, g, 0.04, 'tb'); M.caja(0, h.h - g, 0, h.w, h.h, 0.04, 'ta'); M.caja(0, g, 0, g, h.h - g, 0.04, 'tiab'); M.caja(h.w - g, g, 0, h.w, h.h - g, 0.04, 'tdab'); M.caja(h.w / 2 - 0.025, g, 0, h.w / 2 + 0.025, h.h - g, 0.04, 'tab')
    M.mat('metal', HIERRO); for (let i = 1; i <= barras; i++) M.caja(h.w * i / (barras + 1) - 0.008, 0, 0.09, h.w * i / (barras + 1) + 0.008, h.h, 0.106, 'tab')
  })
}
export function celosia (M, h, { nx = 5, ny = 4, color = CAL } = {}) { // panel calado de piezas de cemento
  if (M.lod) { M.mat('cal', '#a5a198').cuad([h.x, h.y, 0.03], [h.x + h.w, h.y, 0.03], [h.x + h.w, h.y + h.h, 0.03], [h.x, h.y + h.h, 0.03]); return }
  M.en(h.x, h.y, 0, 0, () => {
    M.mat('liso', '#15171a').cuad([0, 0, -0.16], [h.w, 0, -0.16], [h.w, h.h, -0.16], [0, h.h, -0.16]); M.mat('cal', color); const g = 0.05
    for (let i = 1; i < nx; i++) M.caja(h.w * i / nx - g, 0, -0.14, h.w * i / nx + g, h.h, -0.03, 'tab')
    for (let j = 1; j < ny; j++) M.caja(0, h.h * j / ny - g, -0.14, h.w, h.h * j / ny + g, -0.036, 'tid')
  })
}
export function farolillo (M, x, y, { brazo = 0.55 } = {}) { // brazo de hierro con pantalla esmaltada, pegado a un muro en z=0
  if (M.lod) return
  M.mat('metal', '#3b423f').tubo([[x, y - 0.25, 0.01], [x, y + 0.05, brazo * 0.35], [x, y + 0.12, brazo * 0.8], [x, y, brazo]], 0.013, 5); M.caja(x - 0.05, y - 0.34, 0, x + 0.05, y - 0.16, 0.02, 't')
  M.en(x, y - 0.17, brazo, 0, () => { M.mat('chapa', '#d9ddd6').torno([[0.17, 0], [0.13, 0.07], [0.045, 0.11], [0.035, 0.18], [0, 0.19]], 10); M.mat('chapa', '#f4f0e2').torno([[0.045, 0.1], [0.16, 0.004], [0.17, 0]].map(([r, h]) => [r, h]), 10); M.mat('liso', '#fff3cf').esfera(0, 0.02, 0, 0.05, 6) })
}

// Triángulo de hastial de ancho l entre el alero y0 y la cumbre y1; una faja estrecha bajo la teja recoge la sombra y deja limpio el centro
export function hastial (M, l, y0, y1, color = CAL) {
  M.mat('cal', color); const W = l / 2; const A = [0, y0, 0]; const B = [l, y0, 0]; const C = [W, y1, 0]; if (M.lod) return M.tri(A, B, C)
  const g = 0.35; const k = g * Math.hypot(W, y1 - y0) / (y1 - y0); const a = [k, y0, 0]; const b = [l - k, y0, 0]; const c = [W, y1 - g * Math.hypot(W, y1 - y0) / W, 0]; const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0]
  M.cuad(A, a, c, C); M.cuad(b, B, C, c); const d = m(a, b); const e = m(b, c); const f = m(c, a); M.tri(a, d, f); M.tri(d, b, e); M.tri(d, e, f); M.tri(f, e, c)
}

export function construye (M, { P }) {
  const L = 24.5; const W = 6; const Z0 = -24.5; const Z1 = 0; const AL = 5.5; const CU = 9.1; const zc = 19
  // --- caseta delantera ---
  const cz = zc - 7.4; const R = [-6, cz, 6, zc]
  caras(R, (c, l) => {
    const H = c === 'f' ? [-4.75, -2.15, 1.8, 4.4].map(x => ({ x: 6 + x - 0.45, y: 3.1, w: 0.9, h: 0.62 })) : c === 't' ? [{ x: 2.5, y: 3, w: 0.9, h: 0.62 }, { x: 8.5, y: 3, w: 0.9, h: 0.62 }] : []
    const p = c === 'f' && { x: 5.12, y: 0.02, w: 1.46, h: 2.5 }
    pared(M, 0, l, 4, p ? [...H, p] : H); H.forEach(h => ventanuco(M, h)); if (p) puerta(M, P, p, { color: '#59695f', hojas: 1, paneles: 4 })
  })(M)
  const V = [-6.06, cz - 0.06, 6.06, zc + 0.06] // antepecho, un dedo saliente sobre el muro
  caras(V, (c, l) => { M.mat('cal', '#fbf8f0').cuad([0, 4.02, 0], [l, 4.02, 0], [l, 4.6, 0], [0, 4.6, 0]); M.mat('cal', '#d8d2c5').cuad([0.06, 4, -0.06], [l - 0.06, 4, -0.06], [l, 4.02, 0], [0, 4.02, 0]) })(M)
  azotea(M, V, 4.6, 0.42, { grueso: 0.26, suelo: '#a09a90', capa: 'hormigon' })
  M.mat('hormigon', '#c6c0b3').caja(-6.1, -1, zc, 6.1, 0.02, zc + 0.85, 'tb')
  // --- nave ---
  const cel = [-3.2, 0.1, 3.25].map(x => ({ x: 6 + x - 0.75, y: 3.25, w: 1.5, h: 0.9 }))
  const alto = [1.4, 4.6, 7.8, 11, 14.2, 17.4, 20.6, 22.8].map(x => ({ x, y: 4.3, w: 0.8, h: 0.55 }))
  caras([-W, Z0, W, Z1], (c, l) => {
    if (c === 'f' || c === 't') {
      const p = c === 't' && { x: 4.4, y: 0, w: 3.2, h: 3 }; const s = c === 't' ? cel.map(h => ({ ...h, y: 3.6 })) : cel
      pared(M, 0, l, AL, p ? [...s, p] : s); s.forEach(h => celosia(M, h)); if (p) porton(M, p)
      hastial(M, l, AL, CU)
    } else {
      const g = (c === 'd' ? [5, 16.4] : [2.6, 11.1, 19.4]).map(x => ({ x, y: 0, w: 2.7, h: 3.1 }))
      pared(M, 0, l, AL, [...alto, ...g]); alto.forEach(h => ventanuco(M, h)); g.forEach(h => porton(M, h))
      if (!M.lod) for (const h of g) { M.mat('hormigon', '#c2bcae').caja(h.x - 0.15, -0.6, 0, h.x + h.w + 0.15, 0.03, 0.5, 'tb'); M.mat('metal', '#4a4c48').caja(h.x - 0.3, h.y + h.h + 0.06, 0, h.x + h.w + 0.3, h.y + h.h + 0.12, 0.018, 't') }
      if (c === 'd') farolillo(M, 12.4, 4.75); M.mat('cal', '#ece6da')
    }
  })(M)
  const G = 0.22 // vuelo de la teja sobre los hastiales
  M.en(W, AL, Z1 + G, Math.PI / 2, () => faldon(M, L + 2 * G, W, CU - AL)); M.en(-W, AL, Z0 - G, -Math.PI / 2, () => faldon(M, L + 2 * G, W, CU - AL))
  if (!M.lod) { // cumbrera de tejas tomadas con cal
    M.mat('teja', TEJA); const y = CU + 0.1; for (let i = 0, n = 58; i < n; i++) { const a = Z1 + G - (L + 2 * G) * i / n; const b = Z1 + G - (L + 2 * G) * (i + 1) / n - 0.02; const q = [[-0.17, -0.06], [-0.1, 0.07], [0.1, 0.07], [0.17, -0.06]]; for (let j = 0; j < 3; j++) { const [e, f] = [q[j], q[j + 1]]; M.cuad([e[0], y + e[1] + 0.03, a], [f[0], y + f[1] + 0.03, a], [f[0] * 0.8, y + f[1], b], [e[0] * 0.8, y + e[1], b]) } if (!i) M.mat('cal', CAL).cuad(...q.map(v => [v[0], y + v[1] + 0.03, a]).reverse()); M.mat('teja', TEJA) }
    // el dibujo del hastial: palo con verga curva y dos trazos inclinados
    M.mat('metal', '#6d6c66'); const t = (p, r = 0.022) => M.tubo(p.map(([x, y]) => [x, y, Z1 + 0.012]), r, 4)
    t([[-0.12, 2.55], [-0.12, 6.1]], 0.026); t([[-1.42, 5.48], [-1, 5.3], [-0.5, 5.2], [-0.1, 5.18], [0.5, 5.22], [0.95, 5.32], [1.3, 5.46]]); t([[-3.7, 5.82], [-2.2, 5.06]]); t([[2.1, 4.95], [3.35, 5.95]])
    M.mat('metal', '#e9e5da').tubo([[0, 7.6, Z1 + 0.3], [0, 9.3, Z1 + 0.3]], 0.03, 6) // pie del mástil, sujeto al hastial
    M.mat('metal', '#3a3a36').caja(-0.05, 7.7, Z1, 0.05, 7.76, Z1 + 0.3, 't'); M.caja(-0.05, 8.5, Z1, 0.05, 8.56, Z1 + 0.3, 't')
    M.mat('madera', '#eeeade').cilindro(0, 9.1, Z1 + 0.3, 0.05, 12.3, 0.028, 7); M.esfera(0, 12.33, Z1 + 0.3, 0.06, 6)
    M.en(0, 0, zc, 0, () => farolillo(M, 0.35, 3.5))
  } else M.mat('madera', '#eeeade').caja(-0.04, 9, Z1 + 0.26, 0.04, 12.3, Z1 + 0.34, 'b')
}
