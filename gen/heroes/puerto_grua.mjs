// Grúa de vapor giratoria sobre raíles, con pluma de celosía. Foto 88 (perfil entero: caseta, castillete, haz de cables, pluma tendida a unos 17°)
// y 87 (caseta de chapa con techo curvo, vano de la maquinaria, ventanas y chimenea). La pluma va hacia +x y la vía corre a lo largo de x.
export const id = 'puerto_grua'
export const huella = [[-4.4, -2], [3.2, -2], [3.2, 2], [-4.4, 2]]
export const pluma = { pie: [2.3, 2.7, 0], punta: [16.2, 7, 0], gancho: [16.35, 3.1, 0] }
export const vistas = [
  { desde: [6.5, 1.9, 21], a: [6.6, 4.4, 0], fov: 47, hora: 17, foto: 88 },
  { desde: [-7, 1.6, 9.5], a: [-0.6, 3.4, 0], fov: 52, hora: 11, foto: 87 },
  { desde: [-9, 9, -11], a: [2, 3.4, 0], fov: 56, hora: 15 },
  { desde: [20, 1.7, 7], a: [5, 4, 0], fov: 60, hora: 10 }
]
export const luces = [[2.9, 4.9, 1.2, 0.7]]
const CHAPA = '#a9afa6'; const OSC = '#4a4640'; const HIERRO = '#55524b'

function lista (M, a, b, r) { M.tubo([a, b], r, 4) } // perfil recto
export function construye (M, { P }) {
  const L = M.lod
  // --- vía ---
  const V = 1.45
  if (!L) for (let i = 0; i < 17; i++) { const x = -5.6 + i * 0.7; M.mat('madera', i % 3 ? '#5e5044' : '#6b5b4c').caja(x - 0.12, -0.12, -2.05, x + 0.12, 0.05, 2.05, 'b') }
  M.mat('metal', '#6a5a4e'); for (const z of [-V, V]) { if (L) M.caja(-6, 0, z - 0.05, 6, 0.17, z + 0.05, 'b'); else { M.caja(-6, 0.05, z - 0.07, 6, 0.07, z + 0.07, 'b'); M.caja(-6, 0.07, z - 0.015, 6, 0.15, z + 0.015, 'ab'); M.mat('metal', '#a5a19a').caja(-6, 0.15, z - 0.035, 6, 0.19, z + 0.035, ''); M.mat('metal', '#6a5a4e') } }
  // --- carro ---
  M.mat('metal', OSC); for (const z of [-V, V]) { M.caja(-3.3, 0.72, z - 0.14, 2.7, 1.2, z + 0.14, ''); if (!L) for (const y of [0.72, 1.17]) M.caja(-3.3, y, z - 0.24, 2.7, y + 0.03, z + 0.24, '') }
  for (const x of [-3.3, -0.4, 2.45]) M.caja(x, 0.75, -V + 0.14, x + 0.25, 1.15, V - 0.14, 'ft')
  if (!L) for (const x of [-2.75, -1.75, 1.15, 2.15]) for (const z of [-V, V]) {
    M.gira('x', Math.PI / 2, () => { M.mat('metal', '#3d3a36'); M.cilindro(0, -0.07, 0, 0.36, 0.05, 0.36, 18, { suelo: true }); M.cilindro(0, z > 0 ? -0.11 : 0.05, 0, 0.42, z > 0 ? -0.07 : 0.09, 0.42, 18, { suelo: true }); M.mat('metal', '#6b665d').cilindro(0, -0.2, 0, 0.09, 0.2, 0.09, 8, { suelo: true }) }, [x, 0.55, z])
    M.mat('metal', OSC).caja(x - 0.16, 0.42, z + (z > 0 ? 0.16 : -0.24), x + 0.16, 0.74, z + (z > 0 ? 0.24 : -0.16))
  } else for (const x of [-2.2, 1.6]) M.caja(x - 0.7, 0.19, -V - 0.1, x + 0.7, 0.72, V + 0.1, 'ab')
  M.mat('metal', '#3b3833').cilindro(0, 1.2, 0, 1.35, 1.42, 1.35, L ? 12 : 28); M.mat('metal', HIERRO).cilindro(0, 1.42, 0, 1.2, 1.62, 1.2, L ? 12 : 24, { tapa: false })
  if (!L) for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 2; M.en(Math.sin(t) * 1.35, 1.24, Math.cos(t) * 1.35, t, () => M.caja(-0.05, 0, 0, 0.05, 0.14, 0.06, 'tb')) } // corona dentada
  // --- plataforma giratoria y caseta ---
  const X0 = -3.9; const X1 = 2.1; const W = 1.5; const Y0 = 1.62; const YS = 1.86; const YA = 4.6
  M.mat('metal', OSC).caja(X0, Y0, -W, X1 + 0.35, YS, W, ''); if (!L) { M.mat('metal', '#6b665c').caja(X0 - 0.03, Y0 + 0.02, W, X1 + 0.38, Y0 + 0.07, W + 0.05, 't'); M.caja(X0 - 0.03, YS - 0.06, W, X1 + 0.38, YS - 0.01, W + 0.05, 't') }
  const cara = (l, H, abierto, f) => { M.mat('metal', CHAPA).muro(0, YS, l, YA, [...H, ...(abierto ? [abierto] : [])], { prof: 0.05, paso: 1.2 }); f && f() }
  const l = X1 - X0; const lado = der => () => { // der: costado +z (x crece hacia la pluma) o −z
    const f = (x, w) => der ? x : l - x - w // las dos bandas son simétricas
    const H = [[4.75, 0.95, 3.35, 0.95], [2.05, 1.25, 3.4, 0.9]].map(([x, w, y, h]) => ({ x: f(x, w), y, w, h })); const p = { x: f(3.75, 0.72), y: 2.72, w: 0.72, h: 1.72 }; const m = { x: f(2.6, 3.2), y: YS + 0.06, w: 3.2, h: 0.7 }
    cara(l, [...H, p], m, () => {
      if (L) { M.mat('liso', '#1c1b19'); for (const h of [...H, p, m]) M.cuad([h.x, h.y, 0.02], [h.x + h.w, h.y, 0.02], [h.x + h.w, h.y + h.h, 0.02], [h.x, h.y + h.h, 0.02]); return }
      for (const h of H) { M.mat('vidrio').cuad([h.x, h.y, -0.05], [h.x + h.w, h.y, -0.05], [h.x + h.w, h.y + h.h, -0.05], [h.x, h.y + h.h, -0.05]); M.mat('madera', '#6f736b'); for (let i = 0; i <= 3; i++) { const x = h.x + (h.w - 0.05) * i / 3; M.caja(x, h.y, -0.05, x + 0.05, h.y + h.h, 0, 'tab') } M.caja(h.x, h.y + h.h / 2 - 0.02, -0.05, h.x + h.w, h.y + h.h / 2 + 0.02, -0.005, 'tid'); M.mat('metal', '#7d8279').caja(h.x - 0.06, h.y - 0.05, 0, h.x + h.w + 0.06, h.y, 0.03, 't') }
      M.mat('metal', '#8f958b'); for (const x of [0.02, 0.98, 1.95, 2.5, 3.6, 4.55, l - 0.06]) { const q = f(x, 0.04); for (const [a, b] of [[YS, YA]]) { const cor = m.x < q && q < m.x + m.w ? m.y + m.h + 0.02 : a; M.caja(q, cor, 0, q + 0.04, b, 0.016, 'tab') } } // tapajuntas de las chapas
      M.caja(0, 2.66, 0, l, 2.7, 0.018, 't')
      if (der) { M.mat('metal', '#5d5a52'); const e = p.x; for (let i = 0; i < 5; i++) M.caja(e + 0.1, 0.75 + i * 0.4, 0.1, e + 0.62, 0.78 + i * 0.4, 0.14, ''); for (const x of [e + 0.08, e + 0.62]) M.caja(x, 0.6, 0.1, x + 0.03, 2.7, 0.13, ''); lista(M, [e - 0.08, 2.75, 0.06], [e - 0.08, 4.1, 0.06], 0.014); lista(M, [e + 0.8, 2.75, 0.06], [e + 0.8, 4.1, 0.06], 0.014) }
    })
  }
  M.en(X0, 0, W, 0, lado(true)); M.en(X1, 0, -W, Math.PI, lado(false))
  M.en(X0, 0, -W, -Math.PI / 2, () => cara(2 * W, [{ x: 1, y: 2.75, w: 1, h: 1.5 }], 0, () => { M.mat('metal', '#868c82'); if (L) return; M.caja(1.02, 2.76, -0.05, 1.49, 4.24, -0.02, 't'); M.caja(1.51, 2.76, -0.05, 1.98, 4.24, -0.02, 't'); for (const x of [0.02, 0.9, 2.06, 2 * W - 0.06]) M.caja(x, YS, 0, x + 0.04, YA, 0.016, 'tab') }))
  M.en(X1, 0, W, Math.PI / 2, () => cara(2 * W, [{ x: 0.95, y: YS + 0.05, w: 1.1, h: 2.55 }], 0, () => { if (L) { M.mat('liso', '#1c1b19').cuad([0.95, YS, 0.02], [2.05, YS, 0.02], [2.05, 4.4, 0.02], [0.95, 4.4, 0.02]); return } M.mat('metal', '#8f958b'); for (const x of [0.02, 0.88, 2.08, 2 * W - 0.06]) M.caja(x, YS, 0, x + 0.04, YA, 0.016, 'tab') }))
  if (!L) { // dentro: penumbra, caldera, tambor y engranaje
    M.mat('liso', '#23211e'); M.caja(X0 + 0.06, YS, -0.02, X1 - 1.3, YA, 0.02, 'b'); M.mat('metal', '#3c3a35').cuad([X0, YS + 0.01, W], [X1, YS + 0.01, W], [X1, YS + 0.01, -W], [X0, YS + 0.01, -W]); M.mat('liso', '#2c2a26').cuad([X0, YA - 0.02, -W], [X1, YA - 0.02, -W], [X1, YA - 0.02, W], [X0, YA - 0.02, W])
    M.mat('metal', '#6d6255'); M.gira('x', Math.PI / 2, () => { M.cilindro(0, -1.25, 0, 0.34, 1.25, 0.34, 14); M.mat('metal', '#5a4d42').cilindro(0, 1.2, 0, 0.46, 1.27, 0.46, 20); M.cilindro(0, -1.27, 0, 0.46, -1.2, 0.46, 20, { suelo: true }) }, [1.2, 2.35, 0]); M.gira('x', Math.PI / 2, () => M.cilindro(0, -1.3, 0, 0.24, 1.3, 0.24, 12, { suelo: true }), [0.2, 2.25, 0])
  }
  // techo curvo de chapa, con alero corto
  const s = L ? 4 : 10; const rz = W + 0.14; const T = i => { const z = rz - 2 * rz * i / s; return [YA + 0.5 * (1 - (z / rz) ** 2), z] }; const nT = i => { const z = T(i)[1]; const k = -2 * 0.5 * z / rz / rz; const q = Math.hypot(1, k); return [0, 1 / q, -k / q] }
  const a = X0 - 0.18; const b = X1 + 0.18
  for (let i = 0; i < s; i++) { const [y, z] = T(i); const [v, w] = T(i + 1); M.mat('chapa', '#8e8a80').cuad([a, y + 0.03, z], [b, y + 0.03, z], [b, v + 0.03, w], [a, v + 0.03, w], { ns: [nT(i), nT(i), nT(i + 1), nT(i + 1)], uv: [[a, z], [b, z], [b, w], [a, w]].map(q => [q[0], q[1]]) }); M.mat('metal', '#6c6a62').cuad([a, v, w], [b, v, w], [b, y, z], [a, y, z]); M.mat('metal', CHAPA); M.tri([X1, YA, 0], [X1, Math.max(YA, y), z * 0.95], [X1, Math.max(YA, v), w * 0.95], { n: [1, 0, 0] }); M.tri([X0, YA, 0], [X0, Math.max(YA, v), w * 0.95], [X0, Math.max(YA, y), z * 0.95], { n: [-1, 0, 0] }); if (!L) { M.mat('metal', '#77746b'); M.cuad([b, y - 0.01, z], [b, v - 0.01, w], [b, v + 0.03, w], [b, y + 0.03, z]); M.cuad([a, v - 0.01, w], [a, y - 0.01, z], [a, y + 0.03, z], [a, v + 0.03, w]) } }
  for (const z of [-rz, rz]) M.caja(a, YA - 0.02, z - 0.02, b, YA + 0.05, z + 0.02, '')
  // chimenea y castillete
  const CX = -3.3; M.mat('metal', '#3a3733').cilindro(CX, YA + 0.35, 0.55, 0.17, 6.9, 0.17, L ? 6 : 14, { tapa: L }); if (!L) { M.en(CX, 0, 0.55, 0, () => { M.torno([[0.17, 6.72], [0.2, 6.74], [0.2, 6.92], [0.13, 6.92], [0.13, 6.5]], 14); M.torno([[0.32, YA + 0.4], [0.2, YA + 0.62]], 14) }) }
  const top = [-2.3, 7.05]; M.mat('metal', '#5b574f')
  for (const z of [-0.62, 0.62]) { const p = (x0, y0, x1, y1, g) => { const d = Math.hypot(x1 - x0, y1 - y0); const nx = -(y1 - y0) / d * g; const ny = (x1 - x0) / d * g; M.en(0, 0, z, 0, () => M.perfil([[x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny], [x0 + nx, y0 + ny]], -0.06, 0.06)) }; p(0.3, YA + 0.3, top[0], top[1], 0.11); p(-2.75, YA + 0.35, top[0], top[1], 0.08); if (!L) { p(-1.5, YA + 0.4, -1.1, 5.95, 0.045); p(-1.5, YA + 0.4, -2.05, 6.6, 0.045) } }
  M.caja(top[0] - 0.12, top[1] - 0.1, -0.75, top[0] + 0.12, top[1] + 0.1, 0.75); if (!L) for (const [x, y] of [[-1.1, 5.95], [-0.4, 5.4]]) M.caja(x - 0.05, y - 0.05, -0.6, x + 0.05, y + 0.05, 0.6, 'ft')
  // --- pluma de celosía ---
  const A = pluma.pie; const B = pluma.punta; const D = [B[0] - A[0], B[1] - A[1]]; const lar = Math.hypot(...D); const ux = D[0] / lar; const uy = D[1] / lar
  const S = t => { const k = t < 0.12 ? t / 0.12 : t > 0.8 ? (1 - t) / 0.2 : 1; return t < 0.12 ? [0.75 - 0.22 * k, 0.1 + 0.36 * k] : [0.24 + 0.29 * k, 0.14 + 0.32 * k] } // semiancho en z, semicanto
  const E = (t, i, j) => { const [w, h] = S(t); return [A[0] + D[0] * t - uy * h * j, A[1] + D[1] * t + ux * h * j, w * i] }
  const N = 20; M.mat('metal', '#625e55')
  if (L) { for (const i of [-1, 1]) for (const j of [-1, 1]) M.tubo([0, 0.12, 0.8, 1].map(t => E(t, i, j)), 0.055, 4); for (let k = 0; k < 9; k++) for (const i of [-1, 1]) { const z = k % 2 ? 1 : -1; M.tubo([E(k / 9, i, z), E((k + 1) / 9, i, -z)], 0.035, 4) } } else {
    for (const i of [-1, 1]) for (const j of [-1, 1]) M.tubo([0, 0.12, 0.35, 0.58, 0.8, 1].map(t => E(t, i, j)), 0.048, 4)
    for (let k = 0; k < N; k++) { const t0 = k / N; const t1 = (k + 1) / N; const z = k % 2 ? 1 : -1; for (const i of [-1, 1]) { lista(M, E(t0, i, z), E(t1, i, -z), 0.024); lista(M, E(t0, i, -1), E(t0, i, 1), 0.02) } for (const j of [-1, 1]) lista(M, E(t0, z, j), E(t1, -z, j), 0.022) }
  }
  M.mat('metal', '#4a463f').caja(B[0] - 0.3, B[1] - 0.18, -0.3, B[0] + 0.2, B[1] + 0.18, 0.3)
  if (L) { M.mat('metal', '#3a3835'); M.caja(B[0] + 0.12, 3.2, -0.02, B[0] + 0.17, B[1], 0.02, 'ab'); M.perfil([[top[0], top[1] - 0.03], [B[0], B[1] + 0.5], [B[0], B[1] + 0.57], [top[0], top[1] + 0.03]], -0.03, 0.03, {}); return }
  M.gira('x', Math.PI / 2, () => { M.mat('metal', '#3d3a35'); for (const y of [-0.16, 0.08]) M.cilindro(0, y, 0, 0.3, y + 0.08, 0.3, 18, { suelo: true }) }, [B[0] + 0.05, B[1], 0])
  // sujeción de la pluma: polea junto al castillete, haz de cables y polea de la punta
  const pa = [top[0] + 3.3, top[1] - 0.12]; const pb = [A[0] + D[0] * 0.86, A[1] + D[1] * 0.86 + 1.0]; const c = (p, q, r = 0.014) => { M.mat('metal', '#2f2d2a').tubo([p, q], r, 4) }
  for (const z of [-0.5, 0.5]) c([top[0], top[1], z], [pa[0], pa[1], z * 0.5], 0.03)
  M.gira('x', Math.PI / 2, () => { M.mat('metal', '#33302c').cilindro(0, -0.3, 0, 0.2, 0.3, 0.2, 14, { suelo: true }) }, [...pa, 0]); M.gira('x', Math.PI / 2, () => M.cilindro(0, -0.3, 0, 0.2, 0.3, 0.2, 14, { suelo: true }), [...pb, 0])
  for (const z of [-0.24, -0.08, 0.08, 0.24]) for (const y of [-0.19, 0.19]) c([pa[0], pa[1] + y, z], [pb[0], pb[1] + y, z])
  for (const z of [-0.2, 0.2]) c([pb[0], pb[1], z], [B[0], B[1] + 0.2, z], 0.03); M.mat('metal', '#5b574f'); for (const z of [-1, 1]) lista(M, E(0.8, z, 1), [pb[0], pb[1], z * 0.3], 0.03)
  c([top[0], top[1] + 0.12, 0.1], [B[0], B[1] + 0.32, 0.1], 0.012); c([1.2, 2.72, 0.12], [B[0] - 0.1, B[1] + 0.3, 0.12], 0.014)
  const G = pluma.gancho; for (const z of [-0.12, 0.12]) c([G[0], B[1], z], [G[0], G[1] + 0.55, z])
  M.gira('x', Math.PI / 2, () => { M.mat('metal', '#6a4a35').cilindro(0, -0.17, 0, 0.24, 0.17, 0.24, 16, { suelo: true }) }, [G[0], G[1] + 0.5, 0]); M.mat('metal', '#4a3b30').caja(G[0] - 0.09, G[1] + 0.05, -0.2, G[0] + 0.09, G[1] + 0.75, 0.2)
  M.tubo([[0, 0.05], [0, -0.12], [0.1, -0.22], [0.12, -0.36], [0, -0.46], [-0.13, -0.38], [-0.14, -0.26]].map(([x, y]) => [G[0] + x, G[1] + y, 0]), i => [0.045, 0.045, 0.05, 0.055, 0.055, 0.04, 0.015][i], 6)
  M.mat('chapa', '#d9ddd6'); M.en(2.45, 4.45, 1.1, 0, () => M.torno([[0.15, 0], [0.04, 0.12], [0, 0.13]], 8)) // farol del maquinista
}
