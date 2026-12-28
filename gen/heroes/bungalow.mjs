// Bungalows blancos de la ladera del Quemado (hacia 1963; fotos 50, 51, 143 y 146). Dos tipos y dos arreglos del primero:
// 0 los de abajo: cubo encalado con porche en la esquina, escalera exterior a la azotea y templete con losa volada.
// 1 los de arriba: cuerpo blanco y tambor redondo, abierto en porche hacia el mar, con cubierta redonda, oscura y rebajada, y un pináculo blanco.
// 2 el cubo en espejo (porche y escalera a la izquierda), con toldo de caña en la azotea. 3 el cubo más ancho, de cuatro huecos, sin escalera exterior.
// Origen: centro de la fachada, a ras del bancal; +z mira al mar. Los muros de piedra bajan a y=-3 para agarrar en la pendiente.
export const id = 'bungalow'
export const instancia = true
export const variantes = 4
export const huella = [[-3.7, -8.4], [5, -8.4], [5, 1.3], [-3.7, 1.3]]
export const copias = [[0, 0, 0, 0, 1, [0.32, 0.45, 0.42, 0]], [-13, 0, -4, 0.25, 1, [0.3, 0.42, 0.52, 0.3]], [13, 0, -5, -0.2, 1, [0.5, 0.36, 0.24, 0.6]], [3, 3, -15, 0.1, 1, [0.32, 0.45, 0.42, 0.8]]]
export const vistas = [
  { desde: [15, 9, 19], a: [0.5, 2, -3], fov: 42, hora: 11, foto: 143 },
  { desde: [-15, 8, 17], a: [0, 2, -3], fov: 42, hora: 11, foto: 51 },
  { desde: [3.5, 1.7, 9], a: [0.2, 2, -1], fov: 60, hora: 14 },
  { desde: [11, 8, -17], a: [0, 2, -2], fov: 48, hora: 16 },
  { desde: [14, 7, 14], a: [0.8, 2, -4], fov: 42, hora: 11, foto: 143 },
  { desde: [-12, 6, 15], a: [0.8, 2, -4], fov: 42, hora: 11, foto: 51 }
]
export const luces = [[2.2, 3.2, -1.2, 1.1]]

const F = 0.95 // suelo de la casa
const T = 3.6 // cara de abajo de la cubierta
const R = T + 0.16
const X0 = -3.4; const X1 = 3.4; const Z1 = -8.2; const PX = 0.95; const PZ = -2.1 // porche: de PX a X1, hondo hasta PZ

export function construye (M, { op = {} } = {}) {
  const v = +(op.variante || 0); if (v === 1) return redondo(M); if (v !== 2) return cubo(M, v)
  const n = M.nv; const i0 = M.ind.length; cubo(M, 2); for (let i = n; i < M.nv; i++) { M.pos[i * 3] *= -1; M.nor[i * 3] *= -1 } for (let i = i0; i < M.ind.length; i += 3) [M.ind[i], M.ind[i + 1]] = [M.ind[i + 1], M.ind[i]] // espejo
}

function cubo (M, tipo) {
  const lod = M.lod; const cal = () => M.mat('cal', '#f7f4ec')
  const hueco = (q, z, partes, visillo) => { // ventanal: cristal, marco y parteluces; visillo: qué parte del ancho tapa, de izquierda a derecha
    const g = lod ? 0.03 : z; M.mat('vidrio').cuad([q.x, q.y, g], [q.x + q.w, q.y, g], [q.x + q.w, q.y + q.h, g], [q.x, q.y + q.h, g]); if (lod) return
    M.mat('pintura', '#ffffff'); for (let i = 0; i <= partes; i++) { const x = q.x + 0.035 + (q.w - 0.07) * i / partes; M.caja(x - 0.035, q.y, z, x + 0.035, q.y + q.h, z + 0.05, 'abt') }
    for (const y of [q.y + 0.035, q.y + q.h - 0.035]) M.cuad([q.x, y - 0.035, z + 0.045], [q.x + q.w, y - 0.035, z + 0.045], [q.x + q.w, y + 0.035, z + 0.045], [q.x, y + 0.035, z + 0.045])
    if (visillo) M.mat('tela', '#cfc8b6').cuad([q.x + q.w * visillo[0], q.y, z + 0.015], [q.x + q.w * visillo[1], q.y, z + 0.015], [q.x + q.w * visillo[1], q.y + q.h, z + 0.015], [q.x + q.w * visillo[0], q.y + q.h, z + 0.015])
  }
  // bancal de mampostería bajo la casa y su vuelo delantero
  M.mat('piedra', '#a39684').caja(-3.55, -3, Z1 - 0.1, 4.35, 0.04, 1.25, lod ? 'bt' : 'b')
  // fachada: dos ventanas y, a la derecha, el porche abierto
  const v = [{ x: -3, y: F + 0.85, w: 1.75, h: 1.6 }, { x: -0.75, y: F + 0.85, w: 1.3, h: 1.6 }]
  cal().muro(X0, 0, PX, T, v, { prof: 0.16, paso: 9 }); hueco(v[0], -0.14, 2, [0, 0.5]); hueco(v[1], -0.14, 2, [0.5, 1])
  // porche
  const p = [{ x: PX + 0.25, y: F + 0.02, w: 0.9, h: 2.1 }, { x: PX + 1.35, y: F + 0.8, w: 0.9, h: 1.3 }]
  M.mat('losa', '#b9ab95').cuad([PX, F, 0.55], [X1, F, 0.55], [X1, F, PZ], [PX, F, PZ])
  M.en(0, 0, PZ, 0, () => { cal().muro(PX, F, X1, T, p, { prof: 0.1, paso: 9 }); hueco(p[1], -0.08, 2); const d = p[0]; const z = lod ? 0.03 : -0.08; M.mat('pintura', '#ffffff').cuad([d.x, d.y, z], [d.x + d.w, d.y, z], [d.x + d.w, d.y + d.h, z], [d.x, d.y + d.h, z]) })
  cal().cuad([PX, F, 0], [PX, F, PZ], [PX, T, PZ], [PX, T, 0]); M.mat('cal', '#e6e0d2').cuad([PX, T, PZ], [X1, T, PZ], [X1, T, 0], [PX, T, 0])
  cal().caja(X1 - 0.24, F, -0.24, X1, T, 0, 'ab') // pilar de la esquina
  M.caja(PX, F - 0.2, 0, X1, F, 0.6, 'at'); M.mat('piedra', '#8f8475').cuad([PX, 0, 0.05], [X1, 0, 0.05], [X1, F - 0.2, 0.05], [PX, F - 0.2, 0.05])
  cal(); M.caja(PX + 0.1, F, 0.48, X1, F + 0.8, 0.6, 'b'); M.caja(X1 - 0.12, F, -0.24, X1, F + 0.8, 0.48, 'bf'); M.caja(X1 - 0.12, F, PZ, X1, F + 0.8, -0.24, 'bft')
  // escalerita del porche, pegada a la fachada
  if (lod) M.perfil([[-0.7, 0], [PX, 0], [PX, F]], 0, 0.6, { tapas: true })
  else { for (let i = 0; i < 5; i++) M.caja(-0.75 + i * 0.34, 0, 0, i === 4 ? PX + 0.1 : -0.75 + (i + 1) * 0.34, F * (i + 1) / 5, 0.48, 'bdt'); const V = (x, y, z) => [x, y, z]; for (const [a, b, c, d] of [[-0.85, 0, PX + 0.1, F]]) { M.cuad(V(a, 0, 0.6), V(c, 0, 0.6), V(c, d + 0.8, 0.6), V(a, b + 0.55, 0.6)); M.cuad(V(c, 0, 0.48), V(a, 0, 0.48), V(a, b + 0.55, 0.48), V(c, d + 0.8, 0.48)); M.cuad(V(a, b + 0.55, 0.6), V(c, d + 0.8, 0.6), V(c, d + 0.8, 0.48), V(a, b + 0.55, 0.48)); M.cuad(V(a, 0, 0.48), V(a, 0, 0.6), V(a, 0.55, 0.6), V(a, 0.55, 0.48)) } }
  // costados y trasera
  M.en(X0, 0, 0, -Math.PI / 2, () => { const q = [{ x: -6.9, y: F + 0.95, w: 1.2, h: 1.15 }, { x: -4.3, y: F + 1.75, w: 0.55, h: 0.5 }]; cal().muro(Z1, 0, 0, T, q, { prof: 0.12, paso: 9 }); hueco(q[0], -0.1, 2); if (!lod) M.mat('vidrio').cuad([-4.3, F + 1.75, -0.1], [-3.75, F + 1.75, -0.1], [-3.75, F + 2.25, -0.1], [-4.3, F + 2.25, -0.1]) })
  M.en(X1, 0, 0, Math.PI / 2, () => { const q = [{ x: 4.45, y: F + 1.6, w: 0.7, h: 0.55 }, { x: 6, y: F + 0.95, w: 1.2, h: 1.15 }]; cal().muro(-PZ, 0, -Z1, T, q, { prof: 0.12, paso: 9 }); hueco(q[1], -0.1, 2); cal().cuad([0, 0, 0], [-PZ, 0, 0], [-PZ, F, 0], [0, F, 0]); if (!lod) M.mat('vidrio').cuad([4.45, F + 1.6, -0.1], [5.15, F + 1.6, -0.1], [5.15, F + 2.15, -0.1], [4.45, F + 2.15, -0.1]) })
  M.en(0, 0, Z1, Math.PI, () => { const q = [{ x: -1, y: F, w: 0.9, h: 2.1 }, { x: 1.2, y: F + 1.1, w: 1.1, h: 1 }]; cal().muro(-X1, 0, -X0, T, q, { prof: 0.12, paso: 9 }); if (lod) return; M.mat('pintura', '#ffffff').cuad([-1, F, -0.1], [-0.1, F, -0.1], [-0.1, F + 2.1, -0.1], [-1, F + 2.1, -0.1]); hueco(q[1], -0.1, 2); cal().caja(-1.3, 0, 0, 0.2, F * 0.5, 0.75, 'bt'); M.caja(-1.3, F * 0.5, 0, 0.2, F, 0.38, 'bt') })
  // cubierta: el muro sube liso hasta el antepecho, sin cornisa ni vuelo (foto 143)
  const h = R + 0.42; cal().cuad([X0, R, -0.14], [X1, R, -0.14], [X1, R, Z1], [X0, R, Z1])
  M.caja(X0, T, -0.14, X1, h, 0, 'b'); M.caja(X0, T, Z1, X0 + 0.14, h, -0.14, 'bf'); M.caja(X0 + 0.14, T, Z1, X1, h, Z1 + 0.14, 'bi'); M.caja(X1 - 0.14, T, -3.45, X1, h, -0.14, 'bf'); if (!lod) M.caja(X1 - 0.14, R, Z1 + 0.14, X1, h, -4.1, 'bt'); M.cuad([X1, T, -3.45], [X1, T, Z1], [X1, R, Z1], [X1, R, -3.45])
  // escalera a la azotea, maciza, pegada al costado derecho: sube de delante hacia atrás
  if (tipo !== 3) {
  const n = 11; const za = -0.5; const zb = -3.45; const e = 0.75; const xs = X1; const xe = X1 + e; const A = (x, y, z) => [x, y, z]
  if (lod) M.cuad(A(xs, 0.2, za), A(xe, 0.2, za), A(xe, R, zb), A(xs, R, zb))
  else for (let i = 0; i < n; i++) { const y0 = R * i / n; const y1 = R * (i + 1) / n; const z0 = za + (zb - za) * i / n; const z1 = za + (zb - za) * (i + 1) / n; M.cuad(A(xs, y0, z0), A(xe, y0, z0), A(xe, y1, z0), A(xs, y1, z0)); M.cuad(A(xs, y1, z0), A(xe, y1, z0), A(xe, y1, z1), A(xs, y1, z1)) }
  M.caja(xs, 0, zb - 0.65, xe, R, zb, 'bif')
  const zq = lod ? zb : zb + 0.42; const q = [[za + 0.05, 0], [zb, 0], [zb, h], [zq, h], [za + 0.05, 0.95]]; const xf = xe + 0.08; const g = lod ? [0, 1, 2, 4] : [0, 1, 2, 3, 4] // peto: sube con la escalera y se enrasa con el antepecho de la azotea
  for (let i = 1; i < g.length - 1; i++) { const [a, b, c] = [q[0], q[g[i]], q[g[i + 1]]]; M.tri(A(xf, a[1], a[0]), A(xf, b[1], b[0]), A(xf, c[1], c[0])); M.tri(A(xe, a[1], a[0]), A(xe, c[1], c[0]), A(xe, b[1], b[0])) }
  for (let i = 1; i < g.length; i++) { const a = q[g[i]]; const b = q[g[(i + 1) % g.length]]; M.cuad(A(xf, a[1], a[0]), A(xe, a[1], a[0]), A(xe, b[1], b[0]), A(xf, b[1], b[0])) }
  }
  if (tipo === 2) { // toldo de caña sobre cuatro palos
    M.mat('madera', '#8a765c'); for (const x of [-2.6, 1.6]) for (const z of [-5.6, -2.2]) M.caja(x - 0.05, R, z - 0.05, x + 0.05, R + 2.1, z + 0.05, 'ab')
    M.mat('tela', '#b9aa84').caja(-2.9, R + 2.1, -5.9, 1.9, R + 2.17, -1.9, ''); if (!lod) { M.mat('madera', '#8a765c'); for (let i = 0; i < 6; i++) M.caja(-2.85 + i * 0.94, R + 2, -5.95, -2.78 + i * 0.94, R + 2.1, -1.85, '') } return
  }
  if (tipo === 3) { // cuarto añadido a la izquierda, más bajo, con su ventana y cubierta plana
    const q = [{ x: -5.9, y: F + 0.85, w: 1.7, h: 1.4 }]; M.mat('piedra', '#a39684').caja(-6.75, -3, -6.7, -3.5, 0.04, -0.3, lod ? 'bt' : 'b')
    M.en(0, 0, -0.5, 0, () => { cal().muro(-6.6, 0, X0, T - 0.55, q, { prof: 0.16, paso: 9 }); hueco(q[0], -0.14, 2) })
    M.en(-6.6, 0, 0, -Math.PI / 2, () => cal().muro(-6.5, 0, -0.5, T - 0.55, [], { paso: 9 })); M.en(0, 0, -6.5, Math.PI, () => cal().muro(-X0, 0, 6.6, T - 0.55, [], { paso: 9 }))
    cal().caja(-6.6, T - 0.55, -6.5, X0, T - 0.25, -0.5, 'bd'); if (!lod) M.caja(-5, T - 0.25, -4.6, -4.5, T + 0.5, -4.1, 'b')
  }
  // templete de la azotea: la losa vuela sobre todo a la izquierda y deja una rendija oscura encima del muro (foto 143)
  const k0 = -1.25; const k1 = 0.75; const kz = -1.7; const kt = R + 1.3
  M.en(0, 0, kz, 0, () => { const q = [{ x: k0 + 0.2, y: R + 0.5, w: k1 - k0 - 0.4, h: 0.65 }]; cal().muro(k0, R, k1, kt, q, { prof: 0.12, paso: 9 }); hueco(q[0], -0.1, 2, [0, 1]) })
  cal().caja(k0, R, -4, k1, kt, kz, 'abf'); M.caja(k0 - 1.05, kt, -4.2, k1 + 0.3, kt + 0.12, kz + 0.5, lod ? 'b' : ''); if (lod) return
  M.mat('liso', '#2b2925').cuad([k1 + 0.02, kt - 0.22, kz - 0.25], [k1 + 0.02, kt - 0.22, -3.7], [k1 + 0.02, kt - 0.04, -3.7], [k1 + 0.02, kt - 0.04, kz - 0.25])
}

function redondo (M) {
  const lod = M.lod; const cal = () => M.mat('cal', '#f7f4ec'); const TT = 3.7; const X = -3.6; const XF = -0.6; const XR = 3.5; const ZF = 0; const ZR = -5.2; const Z = -8.2 // cuerpo en L: ala izquierda hasta la fachada y crujía de atrás
  const CX = 1; const CZ = -3.6; const RP = 3.9; const A0 = -0.4225; const A1 = 1.994 // porche: arco del costado del ala a la crujía de atrás
  const P = (a, r, y) => [CX + r * Math.sin(a), y, CZ + r * Math.cos(a)]; const no = (a, y = 0) => { const l = Math.hypot(1, y); return [Math.sin(a) / l, y / l, Math.cos(a) / l] }
  const anillo = (a0, a1, n, r0, y0, r1, y1, dentro) => { const k = Math.hypot(r1 - r0, y1 - y0) || 1; const ny = (r0 - r1) / k; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; const b = a0 + (a1 - a0) * (i + 1) / n
    const plano = Math.abs(y1 - y0) < 1e-6; const N = q => plano ? [0, r1 < r0 ? 1 : -1, 0] : no(q, ny / Math.max(0.05, (y1 - y0) / k)).map(v => dentro ? -v : v); const q = [[a, r0, y0], [b, r0, y0], [b, r1, y1], [a, r1, y1]]; if (dentro) q.reverse()
    M.cuad(...q.map(o => P(...o)), { ns: q.map(o => N(o[0])) }) } }
  const cristal = (q, z, partes) => { const g = lod ? 0.03 : z; M.mat('vidrio').cuad([q.x, q.y, g], [q.x + q.w, q.y, g], [q.x + q.w, q.y + q.h, g], [q.x, q.y + q.h, g]); if (lod) return
    M.mat('pintura', '#ffffff'); for (let i = 0; i <= partes; i++) { const x = q.x + 0.035 + (q.w - 0.07) * i / partes; M.caja(x - 0.03, q.y, z, x + 0.03, q.y + q.h, z + 0.05, 'abt') } for (const y of [q.y + 0.035, q.y + q.h - 0.035]) M.cuad([q.x, y - 0.035, z + 0.045], [q.x + q.w, y - 0.035, z + 0.045], [q.x + q.w, y + 0.035, z + 0.045], [q.x, y + 0.035, z + 0.045]) }
  const nA = lod ? 5 : 16
  // agarre en la ladera
  M.mat('piedra', '#a39684'); M.caja(X - 0.12, -3, Z - 0.12, XR + 0.12, 0.04, ZR, lod ? 'bt' : 'b'); M.caja(X - 0.12, -3, ZR, XF, 0.04, ZF + 0.12, 'bt'); anillo(A0, A1, nA, 3.62, -3, 3.62, 0.3)
  // cuerpo blanco: frente del ala, costados y espalda
  const f = [{ x: X + 0.65, y: F + 0.75, w: 1.7, h: 1.55 }]; cal().muro(X, 0, XF, TT, f, { prof: 0.16, paso: 9 }); cristal(f[0], -0.14, 2)
  M.en(X, 0, 0, -Math.PI / 2, () => { const q = [{ x: -6.8, y: F + 0.95, w: 1.2, h: 1.15 }, { x: -3.6, y: F + 1.7, w: 0.6, h: 0.5 }]; cal().muro(Z, 0, 0, TT, q, { prof: 0.12, paso: 9 }); cristal(q[0], -0.1, 2); if (!lod) cristal(q[1], -0.1, 1) })
  M.en(XR, 0, 0, Math.PI / 2, () => { const q = [{ x: 6.2, y: F + 0.95, w: 1.2, h: 1.15 }]; cal().muro(-ZR, 0, -Z, TT, q, { prof: 0.12, paso: 9 }); cristal(q[0], -0.1, 2) })
  M.en(0, 0, Z, Math.PI, () => { const q = [{ x: -1, y: F, w: 0.9, h: 2.1 }, { x: 1.4, y: F + 1.1, w: 1.1, h: 1 }]; cal().muro(-XR, 0, -X, TT, q, { prof: 0.12, paso: 9 }); if (lod) return; M.mat('pintura', '#ffffff').cuad([-1, F, -0.1], [-0.1, F, -0.1], [-0.1, F + 2.1, -0.1], [-1, F + 2.1, -0.1]); cristal(q[1], -0.1, 2); cal().caja(-1.3, 0, 0, 0.2, F * 0.5, 0.75, 'bt'); M.caja(-1.3, F * 0.5, 0, 0.2, F, 0.38, 'bt') })
  cal(); M.cuad([X, TT, ZF], [XR, TT, ZF], [XR, TT, Z], [X, TT, Z]); const TP = TT + 0.95; M.caja(X, TT, Z, X + 0.16, TP, -3.4, 'b'); M.caja(X, TT, Z, XR, TP, Z + 0.16, 'b'); if (!lod) { M.caja(XR - 0.16, TT, Z + 0.16, XR, TP, ZR, 'bt'); M.caja(X, TT, -3.4, X + 0.16, TT + 0.3, ZF, 'bt'); M.caja(X + 0.16, TT, -0.16, -1.6, TT + 0.3, ZF, 'bi') } // el peto trasero asoma por encima del tejadillo (foto 143)
  // porche: suelo, muros del fondo con cristalera y puerta
  M.mat('losa', '#b9ab95'); for (let i = 0; i < nA; i++) { const a = A0 + (A1 - A0) * i / nA; const b = A0 + (A1 - A0) * (i + 1) / nA; M.tri(P(a, RP - 0.05, F), P(b, RP - 0.05, F), [XF, F, ZR], { n: [0, 1, 0] }) } M.tri(P(A1, RP - 0.05, F), [XR, F, ZR], [XF, F, ZR], { n: [0, 1, 0] })
  M.en(0, 0, ZR, 0, () => { const q = [{ x: XF + 0.35, y: F + 0.02, w: 1, h: 2.15 }, { x: XF + 1.6, y: F + 0.5, w: 2.1, h: 1.7 }]; cal().muro(XF, F, XR, TT, q, { prof: 0.1, paso: 9 }); cristal(q[1], -0.08, 3); M.mat('pintura', '#ffffff').cuad([q[0].x, q[0].y, lod ? 0.03 : -0.08], [q[0].x + 1, q[0].y, lod ? 0.03 : -0.08], [q[0].x + 1, q[0].y + 2.15, lod ? 0.03 : -0.08], [q[0].x, q[0].y + 2.15, lod ? 0.03 : -0.08]) })
  M.en(XF, 0, 0, Math.PI / 2, () => { const q = [{ x: 1.2, y: F + 0.5, w: 2.4, h: 1.7 }]; cal().muro(0, F, -ZR, TT, q, { prof: 0.1, paso: 9 }); cristal(q[0], -0.08, 3) })
  // antepecho curvo, que se abre como un cuenco
  cal(); anillo(A0, A1, nA, 3.55, 0.3, RP, F); anillo(A0, A1, nA, RP, F, RP, F + 0.78); anillo(A0, A1, nA, RP, F + 0.78, RP - 0.14, F + 0.78); anillo(A0, A1, nA, RP - 0.14, F, RP - 0.14, F + 0.78, true)
  { const e = P(A1, RP, 0)[0]; M.caja(XR, 0, ZR - 0.14, e, TT, ZR, 'bi') }
  { // de media vuelta para atrás el tambor es muro ciego con una ventana pequeña; el porche sólo se abre al mar (foto 143)
    const w0 = 0.72; const n = lod ? 2 : 8; anillo(w0, A1, n, RP - 0.01, F + 0.78, RP - 0.01, TT); if (!lod) { anillo(w0, A1, 5, RP - 0.14, F + 0.78, RP - 0.14, TT, true); M.cuad(P(w0, RP - 0.14, F + 0.78), P(w0, RP, F + 0.78), P(w0, RP, TT), P(w0, RP - 0.14, TT)) }
    const e = P(1.36, RP, 0); M.en(e[0], F, e[2], 1.36, () => { if (!lod) M.mat('pintura', '#ffffff').cuad([-0.5, 1, 0.03], [0.5, 1, 0.03], [0.5, 1.95, 0.03], [-0.5, 1.95, 0.03]); M.mat('vidrio').cuad([-0.43, 1.07, 0.05], [0.43, 1.07, 0.05], [0.43, 1.88, 0.05], [-0.43, 1.88, 0.05]) }); cal()
  }
  for (const a of lod ? [0.1] : [-0.2, 0.26]) { const p = P(a, RP - 0.3, 0); M.cilindro(p[0], F, p[2], 0.09, TT, 0.09, lod ? 4 : 6, { tapa: false }) }
  // cubierta redonda, oscura, de poca pendiente, con canto blanco y pináculo
  const n = lod ? 10 : 26; const T2 = Math.PI * 2; M.mat('cal', '#e6e0d2'); anillo(0, T2, n, 0.02, TT + 0.02, 4.35, TT + 0.02); cal(); anillo(0, T2, n, 4.35, TT + 0.02, 4.35, TT + 0.17)
  M.mat('hormigon', '#4b4a48'); anillo(0, T2, n, 4.35, TT + 0.17, 2.4, TT + 0.62); anillo(0, T2, n, 2.4, TT + 0.62, 0.28, TT + 0.92)
  cal(); M.en(CX, TT, CZ, 0, () => M.torno(lod ? [[0.3, 0.85], [0.26, 1.35], [0.02, 2.1]] : [[0.32, 0.85], [0.29, 1.32], [0.15, 1.46], [0.02, 2.1]], lod ? 3 : 7))
}
