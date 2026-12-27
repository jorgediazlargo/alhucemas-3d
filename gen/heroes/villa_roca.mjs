// Villa blanca sobre la peña del Quemado, a la derecha del hotel. +z = mar. Fotos 115 y 50 (de lejos, desde la playa).
import { areaCon } from '../malla.mjs'
const tapa = (M, p, y, abajo) => M.poligono(areaCon(p) > 0 ? p : [...p].reverse(), y, abajo) // Malla.poligono sólo orienta bien las plantas de área positiva
export const id = 'villa_roca'
export const huella = [[-11, -9.5], [11.5, -9.5], [11.5, 3.6], [2, 3.6], [-3.5, 6], [-10, 5.5], [-14, 1], [-14, -6]]
export const vistas = [
  { desde: [-14, -9, 60], a: [-1, 2, 0], fov: 32, hora: 15, foto: 115 },
  { desde: [-17, 5, 20], a: [-3, 3, 0], fov: 50, hora: 11 },
  { desde: [18, 11, -22], a: [0, 3, -3], fov: 50, hora: 9 },
  { desde: [15, 6, 20], a: [2, 3, 0], fov: 50, hora: 18 }
]
export const luces = [[-6.7, 2.3, 0, 8], [6.6, 3.2, -2, 6], [-1.4, 2.6, -9.6, 6]]
export const arboles = [['palmera', -12.6, -3.5, 0.6], ['pino', 8.6, 5.4, 0.7], ['laurel', 12.6, -4, 0.8], ['adelfa', -10.6, -7, 0.9], ['buganvilla', 1.6, 3.4, 0.7]]
const BL = '#faf8f2'; const PI = Math.PI
const D = { x: -6.8, z: 0, r: 3.3 } // mirador
export function construye (M, { P, azar }) {
  const L = M.lod; const n = L ? 7 : 24; const at = (t, r) => [D.x + Math.sin(t) * r, D.z + Math.cos(t) * r]; const a0 = -PI / 2; const da = PI / n
  const anillo = (r, y0, y1, dentro) => { for (let i = 0; i < n; i++) { const a = a0 + i * da; const b = a + da; const p = at(a, r); const q = at(b, r); const s = dentro ? -1 : 1; const N = [[Math.sin(a) * s, 0, Math.cos(a) * s], [Math.sin(b) * s, 0, Math.cos(b) * s]]; if (dentro) M.cuad([q[0], y0, q[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [q[0], y1, q[1]], { ns: [N[1], N[0], N[0], N[1]] }); else M.cuad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], { ns: [N[0], N[1], N[1], N[0]], uv: [[a * r, y0], [b * r, y0], [b * r, y1], [a * r, y1]] }) } }
  const corona = (r0, r1, y, abajo) => { for (let i = 0; i < n; i++) { const a = a0 + i * da; const b = a + da; const p = at(a, r0); const q = at(b, r0); const s = at(b, r1); const t = at(a, r1); const V = v => [v[0], y, v[1]]; abajo ? M.cuad(V(q), V(p), V(t), V(s)) : M.cuad(V(p), V(q), V(s), V(t)) } } // r0 > r1
  const media = (r, y, abajo) => tapa(M, Array.from({ length: n + 1 }, (_, i) => at(a0 + i * da, r)), y, abajo)
  // ---------- PEDESTAL Y TERRAZA DE PIEDRA ----------
  const rt = 5.4; const T = Array.from({ length: L ? 5 : 13 }, (_, i) => at(a0 - 0.35 + i / (L ? 4 : 12) * (PI + 0.05), rt)); const bor = [[-13.8, -6], ...T, [1.4, 3.4], [4.4, 3.4]]
  M.mat('losa', '#c9b79c'); tapa(M, [...bor, [4.4, -9.5], [-13.8, -9.5]], 0.04)
  for (let i = 0; i < bor.length - 1; i++) { const a = bor[i]; const b = bor[i + 1]; M.mat('piedra', '#a69278').cuad([a[0], -3.4, a[1]], [b[0], -3.4, b[1]], [b[0], 0.12, b[1]], [a[0], 0.12, a[1]]); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nz = (b[0] - a[0]) / l * -0.3; const c = [b[0] + (b[1] - a[1]) / l * 0.3, b[1] + nz]; const d = [a[0] + (b[1] - a[1]) / l * 0.3, a[1] + nz]; M.mat('sillar', '#cbbfa9').cuad([a[0], 0.12, a[1]], [b[0], 0.12, b[1]], [c[0], 0.12, c[1]], [d[0], 0.12, d[1]]) }
  M.mat('piedra', '#a69278'); M.cuad([-13.8, -3.4, -9.5], [-13.8, -3.4, -6], [-13.8, 0.12, -6], [-13.8, 0.12, -9.5]); M.cuad([4.4, -3.4, -9.5], [-13.8, -3.4, -9.5], [-13.8, 0, -9.5], [4.4, 0, -9.5])
  P.barandilla(M, bor.slice(1, -1).map(([x, z]) => [x + (D.x - x) * 0.03, 0.12, z + (D.z - z) * 0.03]), 0.85, { color: '#e8e5dc', cada: 0.6, poste: 1.2 })
  // ---------- MIRADOR ----------
  const y1 = 2.7; const y2 = 6.35 // forjado y coronación
  M.mat('vidrio'); anillo(D.r - 0.5, 0.35, y1, false); M.mat('cal', BL); anillo(D.r - 0.42, 0, 0.4, false); if (!L) { corona(D.r - 0.42, D.r - 0.6, 0.4)
    for (let i = 0; i <= 12; i += 1) { const t = a0 + i * PI / 12; const [x, z] = at(t, D.r - 0.46); M.en(x, 0, z, t, () => M.mat('madera', '#ece8dc').caja(-0.04, 0.4, -0.06, 0.04, y1, 0.06, 'tab')) }
    for (let i = 0; i < 6; i++) { const [x, z] = at(a0 + (i + 0.5) * PI / 6, D.r - 0.14); M.mat('cal', BL).cilindro(x, 0, z, 0.13, y1, 0.13, 9, { tapa: false }) } }
  M.mat('cal', '#e6dfd0'); corona(D.r + 0.12, D.r - 0.6, y1, true); M.mat('cal', BL); anillo(D.r + 0.12, y1, y1 + 0.22, false); corona(D.r + 0.12, D.r, y1 + 0.22)
  // planta alta curva: tiras de muro entre ventanas apaisadas
  const va = 4.1; const vb = 4.95; anillo(D.r, y1 + 0.22, va, false); anillo(D.r, vb, y2, false); const hueco = L ? () => false : i => [1, 2, 5, 6, 9, 10, 13, 14, 17, 18, 21, 22].includes(i)
  for (let i = 0; i < n; i++) { const a = a0 + i * da; const b = a + da; const p = at(a, D.r); const q = at(b, D.r); const N = [[Math.sin(a), 0, Math.cos(a)], [Math.sin(b), 0, Math.cos(b)]]; const R = D.r - (hueco(i) ? 0.16 : 0); const p2 = at(a, R); const q2 = at(b, R); if (hueco(i) || (L && i % 2)) { M.mat('vidrio').cuad([p2[0], va, p2[1]], [q2[0], va, q2[1]], [q2[0], vb, q2[1]], [p2[0], vb, p2[1]]) ; if (L) continue; M.mat('madera', '#d9d4c6'); const m = (a + b) / 2; const [x, z] = at(m, R + 0.02); M.en(x, 0, z, m, () => { const w = D.r * da / 2 - 0.02; M.caja(-w, va, -0.02, w, va + 0.05, 0.03, 't'); M.caja(-w, vb - 0.05, -0.02, w, vb, 0.03, 't'); for (const s of [-w, w - 0.05]) M.caja(s, va, -0.02, s + 0.05, vb, 0.03, 't') })
    M.mat('cal', BL); M.cuad([p[0], va, p[1]], [q[0], va, q[1]], [q2[0], va, q2[1]], [p2[0], va, p2[1]]); M.cuad([p2[0], vb, p2[1]], [q2[0], vb, q2[1]], [q[0], vb, q[1]], [p[0], vb, p[1]]); if (!hueco(i - 1)) M.cuad([p[0], va, p[1]], [p2[0], va, p2[1]], [p2[0], vb, p2[1]], [p[0], vb, p[1]]); if (!hueco(i + 1)) M.cuad([q2[0], va, q2[1]], [q[0], va, q[1]], [q[0], vb, q[1]], [q2[0], vb, q2[1]]) } else M.mat('cal', BL).cuad([p[0], va, p[1]], [q[0], va, q[1]], [q[0], vb, q[1]], [p[0], vb, p[1]], { ns: [N[0], N[1], N[1], N[0]] }) }
  M.mat('cal', BL); corona(D.r, D.r - 0.2, y2); if (!L) anillo(D.r - 0.2, y2 - 0.45, y2, true); M.mat('azotea', '#cdbfa9'); media(D.r - 0.1, L ? y2 : y2 - 0.45)
  if (!L) { M.mat('cal', '#e9e4d8'); anillo(D.r + 0.07, y2 - 0.14, y2 + 0.05, false); corona(D.r + 0.07, D.r - 0.2, y2 + 0.05); corona(D.r + 0.07, D.r, y2 - 0.14, true); const [x, z] = at(-1.2, D.r - 0.5); M.mat('metal', '#e4e0d4').cilindro(x, y2 - 0.4, z, 0.04, y2 + 2.6, 0.03, 6) } // asta
  // ---------- CUERPOS RECTOS ---------- [x0, x1, z0, z1, alto]
  const cuerpo = (x0, x1, z0, z1, y0, h, H, sin = '') => { // H: huecos por cara {f,t,i,d}
    const cara = (l, x, z, g, w) => { if (sin.includes(l)) return; M.en(x, 0, z, g, () => { const v = H[l] || []; M.mat('cal', BL).muro(0, y0, w, h, v, { prof: 0.18 }); for (const q of v) q.p ? P.puerta(M, q, { color: '#5b6f73', cristal: q.p > 1 }) : P.ventana(M, q, { tipo: q.t || 'vidriera', postigo: '#7f9296', color: '#e6e1d3', hojas: q.w > 1.5 ? 3 : 2 }) }) }
    cara('f', x0, z1, 0, x1 - x0); cara('t', x1, z0, PI, x1 - x0); cara('d', x1, z1, PI / 2, z1 - z0); cara('i', x0, z0, -PI / 2, z1 - z0)
    const ht = L ? h : h - 0.4; M.mat('azotea', '#cdbfa9').cuad([x0, ht, z1], [x1, ht, z1], [x1, ht, z0], [x0, ht, z0]); M.mat('cal', BL); const g = 0.2; if (L) return
    M.caja(x0, h - 0.4, z1 - g, x1, h, z1, 'fb'); M.caja(x0, h - 0.4, z0, x1, h, z0 + g, 'tb'); M.caja(x0, h - 0.4, z0 + g, x0 + g, h, z1 - g, 'ibft'); M.caja(x1 - g, h - 0.4, z0 + g, x1, h, z1 - g, 'dbft')
  }
  cuerpo(D.x - D.r, D.x + D.r, -8, 0, -0.5, 6.3, { i: [{ x: 1.2, y: 0.9, w: 1.1, h: 1.4 }, { x: 4.6, y: 0.9, w: 1.8, h: 1.4 }, { x: 1.2, y: 4, w: 1.1, h: 1.2 }, { x: 5, y: 4, w: 1.1, h: 1.2 }], t: [{ x: 1, y: 0.9, w: 1.1, h: 1.4, t: 'postigo' }, { x: 4.2, y: 4, w: 1.1, h: 1.3, t: 'postigo' }, { x: 1, y: 4, w: 1.1, h: 1.3, t: 'postigo' }] }, 'd')
  M.cuad([D.x + D.r, -0.5, 0.95], [D.x + D.r, -0.5, -0.1], [D.x + D.r, 6.3, -0.1], [D.x + D.r, 6.3, 0.95])
  cuerpo(-3.5, 0.9, -8.6, 0.95, -0.5, 5.95, { f: [{ x: 0.7, y: 0.05, w: 1.1, h: 2.2, p: 2 }, { x: 1.2, y: 3.85, w: 1, h: 0.95 }, { x: 2.9, y: 3.85, w: 0.8, h: 0.95 }], t: [{ x: 1.5, y: 0, w: 1.3, h: 2.3, p: 1 }, { x: 1.55, y: 3.8, w: 1.2, h: 1.3, t: 'postigo' }] })
  cuerpo(0.9, 4.4, -6.5, 1.5, -0.5, 7.5, { f: [{ x: 1.3, y: 0.5, w: 1.3, h: 1.1 }, { x: 1.2, y: 3.85, w: 1.1, h: 0.95 }], i: [{ x: 3, y: 6.15, w: 0.8, h: 0.7 }], d: [{ x: 1, y: 4.9, w: 0.9, h: 1.1 }] })
  cuerpo(3.2, 8.2, -9.2, -4.2, -0.5, 8.35, { f: [{ x: 2.1, y: 5.4, w: 2, h: 1.25, t: 'persiana' }], t: [{ x: 0.9, y: 0.9, w: 1.1, h: 1.4, t: 'postigo' }, { x: 3, y: 5.3, w: 1.1, h: 1.4, t: 'postigo' }, { x: 0.9, y: 5.3, w: 1.1, h: 1.4, t: 'postigo' }], d: [{ x: 1.6, y: 5.3, w: 1.4, h: 1.4 }] })
  if (!L) { M.mat('cal', BL).caja(6.6, 7.9, -8.8, 7.3, 9.3, -8.1, 'b'); M.mat('ladrillo').caja(6.55, 9.3, -8.85, 7.35, 9.42, -8.05, ''); M.mat('cal', '#e9e4d8').caja(-3.1, 2.55, -10, 0.5, 2.72, -8.6, 'f') }
  // ---------- PABELLÓN VOLADO: sala con tres grandes persianas, sobre pilares y hueco oscuro ----------
  const px = 4.4; const qx = 11.4; const pz = 3.5; const f0 = 0.25; const f1 = 4.05
  M.en(0, 0, pz, 0, () => {
    const w = (qx - px - 0.6) / 3; const V = [0, 1, 2].map(i => ({ x: px + 0.3 + i * w + 0.12, y: f0 + 0.35, w: w - 0.24, h: 3.1 })); M.mat('cal', BL).muro(px, f0 - 0.35, qx, f1, V, { prof: 0.16 })
    for (const v of V) { M.mat('vidrio').cuad([v.x, v.y + 2.7, L ? 0.03 : -0.1], [v.x + v.w, v.y + 2.7, L ? 0.03 : -0.1], [v.x + v.w, v.y + v.h, L ? 0.03 : -0.1], [v.x, v.y + v.h, L ? 0.03 : -0.1]); M.mat('persiana', '#dcd5c8').cuad([v.x, v.y, L ? 0.03 : -0.08], [v.x + v.w, v.y, L ? 0.03 : -0.08], [v.x + v.w, v.y + 2.7, L ? 0.03 : -0.08], [v.x, v.y + 2.7, L ? 0.03 : -0.08]); if (!L) { M.mat('madera', '#ece8dc'); M.caja(v.x, v.y + 2.66, -0.1, v.x + v.w, v.y + 2.74, -0.03, 'tid'); for (let i = 1; i < 3; i++) M.caja(v.x + v.w * i / 3 - 0.03, v.y, -0.1, v.x + v.w * i / 3 + 0.03, v.y + v.h, -0.04, 'tab') } }
  })
  M.en(qx, 0, pz, PI / 2, () => { const v = [{ x: 1, y: 1.2, w: 1.8, h: 1.7 }, { x: 4.2, y: 1.2, w: 1.8, h: 1.7 }]; M.mat('cal', BL).muro(0, f0 - 0.35, pz + 6, f1, v, { prof: 0.18 }); for (const q of v) P.ventana(M, q, { tipo: 'persiana', postigo: '#dcd5c8', hojas: 3, bajada: 0.3 + azar() * 0.3 }) })
  M.mat('cal', BL); M.cuad([qx, f0 - 0.35, -6], [8.2, f0 - 0.35, -6], [8.2, f1, -6], [qx, f1, -6]); M.cuad([px, f0 - 0.35, 1.5], [px, f0 - 0.35, pz], [px, f1, pz], [px, f1, 1.5])
  M.mat('cal', '#c9c1b1').cuad([px, f0 - 0.35, -6], [qx, f0 - 0.35, -6], [qx, f0 - 0.35, pz], [px, f0 - 0.35, pz])
  M.mat('cal', BL).caja(px - 0.1, f1, -6.2, qx + 0.35, f1 + 0.1, pz + 0.4, 'a'); M.mat('hormigon', '#8f887b').caja(px - 0.1, f1 + 0.1, -6.2, qx + 0.35, f1 + 0.27, pz + 0.4, 'b')
  M.mat('piedra', '#8d7b64'); M.cuad([px, -3.4, 0.6], [qx - 0.4, -3.4, 0.6], [qx - 0.4, f0 - 0.35, 0.6], [px, f0 - 0.35, 0.6]); M.cuad([qx - 0.4, -3.4, 0.6], [qx - 0.4, -3.4, -6], [qx - 0.4, f0 - 0.35, -6], [qx - 0.4, f0 - 0.35, 0.6]); M.cuad([qx - 0.4, -3.4, -6], [px, -3.4, -6], [px, f0 - 0.35, -6], [qx - 0.4, f0 - 0.35, -6]); M.cuad([px, -3.4, 3.4], [px, -3.4, 0.6], [px, 0.12, 0.6], [px, 0.12, 3.4])
  M.mat('cal', '#e4ddcd'); for (const x of [px + 0.5, (px + qx) / 2, qx - 0.35]) M.caja(x - 0.16, -3.4, pz - 0.55, x + 0.16, f0 - 0.35, pz - 0.2, 'ab')
  if (L) return
  // terraza: mesa baja, hamacas y macetas
  M.mat('metal', '#e9e6dc').cilindro(-3.2, 0.68, 2.7, 0.45, 0.72, 0.45, 12, { suelo: true }); M.cilindro(-3.2, 0, 2.7, 0.03, 0.68, 0.03, 5, { tapa: false })
  for (let i = 0; i < 3; i++) M.en(-3.2 + Math.sin(i * 2.1) * 0.85, 0, 2.7 + Math.cos(i * 2.1) * 0.85, i * 2.1 + PI, () => { M.mat('tela', '#8fa3a0'); M.caja(-0.22, 0.4, -0.2, 0.22, 0.44, 0.22); M.caja(-0.22, 0.44, -0.24, 0.22, 0.86, -0.2); M.mat('metal', '#e9e6dc'); for (const a of [-0.2, 0.18]) for (const b of [-0.2, 0.18]) M.caja(a, 0, b, a + 0.02, 0.4, b + 0.02, 'ab') })
  for (const [x, z] of [[-1.3, 1.35], [0.4, 2.1], [3.9, 2.4]]) { M.en(x, 0, z, 0, () => M.mat('ladrillo', '#a5674c').torno([[0.15, 0], [0.24, 0.42], [0.27, 0.42], [0.27, 0.48], [0.2, 0.48], [0.18, 0.4]], 10)) }
}
