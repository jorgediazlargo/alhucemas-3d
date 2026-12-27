// Laurel de Indias podado en bola, tronco encalado. Los de la plaza y el parque (fotos 158, 155, 58; hoja en la 27).
import { HUECO } from '../hojas.mjs'
import { azar as semilla } from '../malla.mjs'
export const id = 'laurel'
export const instancia = true
export const variantes = 2 // 0: bola de 3,9 m · 1: copa ancha de 5 m
export const huella = [[-0.2, -0.2], [0.2, -0.2], [0.2, 0.2], [-0.2, 0.2]]
export const vistas = [{ desde: [2.6, 1.65, 3.2], a: [0, 2.2, 0], fov: 60, hora: 10.5, foto: 158 }, { desde: [12, 1.7, 16], a: [0, 2, 0], fov: 22, hora: 10.5 }, { desde: [-3, 1.65, 3], a: [0, 2.2, 0], fov: 60, hora: 18.5 }, { desde: [-12, 6, 14], a: [0, 2, 0], fov: 22, hora: 18.5 }]

const uni = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) }
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const mezcla = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export const esf = r => { const y = r() * 2 - 1; const a = r() * 6.2832; const s = Math.sqrt(1 - y * y); return [Math.cos(a) * s, y, Math.sin(a) * s] }

// Copa de tarjetas (la usan también eucalipto y acacia). lob: [[x,y,z,rx,ry,rz], ...] bultos que se funden.
// n tarjetas, tam [mín,máx] m; hondo: parte de tarjetas metidas dentro (oscuras); suelta: 0 tejas .. 1 al azar; cuelga: 0 salen hacia fuera .. 1 cuelgan a plomo
// sol/sombra: colores de fuera-arriba y dentro-abajo; aire: 0-1 cuánto cielo se abre.
export function copa (H, r, { lob, hoja, n, tam, hondo = 0.3, suelta = 0.7, cuelga = 0, sol, sombra, aire = 0.2, brote, pisa = 0.55, base = 0 }) {
  H.mat('liso'); const U = HUECO[hoja]; const S = lob.map(l => Math.pow(l[3] * l[5] * (l[4] + 0.3), 2 / 3)); const T = S.reduce((a, b) => a + b, 0)
  const y0 = Math.min(...lob.map(l => l[1] - l[4])); const y1 = Math.max(...lob.map(l => l[1] + l[4])); const C = [0, 1, 2].map(j => lob.reduce((s, l, i) => s + l[j] * S[i], 0) / T); C[1] = y0 + (y1 - y0) * 0.35
  const q = (p, l) => Math.hypot((p[0] - l[0]) / l[3], (p[1] - l[1]) / l[4], (p[2] - l[2]) / l[5]); const f = r() * 9 // honda: 0 centro, 1 piel
  const claro = p => Math.sin(p[0] * 2.1 + f) * Math.sin(p[1] * 2.6 + f * 2) * Math.sin(p[2] * 2.3 + f * 3) + 0.35 * Math.sin(p[0] * 5 + p[1] * 4 + f) // dónde se abre la copa
  let k = 0; const ang = 0.5698403 * 6.2831853
  for (let i = 0; i < lob.length; i++) {
    const l = lob[i]; const m = Math.round(n * S[i] / T); let h = 0
    for (let t = 0; h < m && t < m * 6; t++) {
      const y = 1 - 2 * ((t * 0.7548777 + 0.31) % 1); const s = Math.sqrt(Math.max(0, 1 - y * y)); const a = t * ang + f; const d = uni(mezcla([Math.cos(a) * s, y, Math.sin(a) * s], esf(r), 0.18)); const dentro = r() < hondo; const R = dentro ? r.entre(0.35, 0.72) : cuelga ? r.entre(0.68, 1.22) : r.entre(0.8, 1.03)
      const p = [l[0] + d[0] * l[3] * R, l[1] + d[1] * l[4] * R, l[2] + d[2] * l[5] * R]; if (p[1] < base) continue
      if (lob.some((o, j) => j !== i && q(p, o) < pisa) && r() < 0.85) continue // no gastar donde no se ve
      if (!dentro && claro(p) > 0.62 - aire && r() < 0.9) continue
      h++; k++; const N = uni([d[0] / l[3], d[1] / l[4], d[2] / l[5]]); let c = uni(mezcla(N, esf(r), suelta * 0.62)); for (let j = 0; j < 4 && !cuelga && c[0] * N[0] + c[1] * N[1] + c[2] * N[2] < 0.45; j++) c = uni(mezcla(c, N, 0.35)); let up
      if (cuelga > 0) { c = uni([c[0] + 0.001, c[1] * (1 - cuelga) + 0.12, c[2]]); up = uni([N[0] * 0.16 + r.entre(-0.12, 0.12), 1, N[2] * 0.16 + r.entre(-0.12, 0.12)]) } else up = uni(mezcla(esf(r), [N[0] * 0.5, 0.7, N[2] * 0.5], 0.45))
      const x = uni(cruz(up, c)); up = uni(cruz(c, x)); const z = r.entre(...tam) * (dentro ? 1.1 : 1) / 2; const w = z * r.entre(0.85, 1.1) * (r() < 0.5 ? -1 : 1); const e = 0.30 * z // esquinas dobladas hacia dentro: que no sea un naipe
      const largo = r() * 0.7; const V = (a, b, hz) => p.map((v, j) => v + x[j] * a * Math.abs(w) + up[j] * (b > 0 ? 1 : -1 - cuelga * largo) * z - c[j] * hz); const pt = [V(-1, -1, 0), V(1, -1, e), V(1, 1, 0), V(-1, 1, e)]; const u = w < 0 ? [U[2], U[0]] : [U[0], U[2]]
      const tono = r.entre(0.84, 1.14); const nuevo = brote && !dentro && r() < 0.16
      const ns = pt.map(v => uni([v[0] - l[0], v[1] - l[1], v[2] - l[2]].map((o, j) => o / l[3 + j] * 0.62 + (v[j] - C[j]) / (y1 - y0) * 1.1 + c[j] * 0.75)))
      const cs = pt.map(v => { const fuera = Math.min(1, Math.max(0, (Math.min(...lob.map(o => q(v, o))) - 0.42) / 0.55)); const alto = Math.min(1, Math.max(0, (v[1] - y0) / (y1 - y0))); const cen = Math.min(1, Math.hypot((v[0] - C[0]), (v[2] - C[2])) / ((y1 - y0) * 0.5)); const L = Math.min(1, fuera * (0.38 + 0.44 * alto + 0.22 * cen)); return mezcla(sombra, nuevo ? brote : sol, L).map(o => Math.min(1, Math.max(0, o * tono))) })
      H.cuad(...pt, { n: c, ns, cs, uv: [[u[0], U[1]], [u[1], U[1]], [u[1], U[3]], [u[0], U[3]]] })
    }
  }
  return k
}
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)

export function construye (M, { azar: r, hojas: H, op = {} }) {
  const v = +(op.variante || 0); const L = M.lod; const [alto, cy, R, Ry, n] = v ? [1.95, 3.15, 1.95, 1.35, 440] : [1.6, 2.5, 1.3, 1.05, 400]; const t = v ? 0.14 : 0.095
  const b = semilla('laurel' + v) // azar propio de los bultos: misma silueta cerca y lejos
  const lob = [[0, cy + Ry * 0.08, 0, R * 0.93, Ry * 1.08, R * 0.93]]; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + b() * 0.8; const y = [-0.3, 0.2][i % 2] + b.entre(-0.1, 0.1); const k = Math.sqrt(1 - y * y) * 0.46; lob.push([Math.sin(a) * R * k, cy + y * Ry, Math.cos(a) * R * k, R * b.entre(0.5, 0.56), Ry * b.entre(0.5, 0.58), R * b.entre(0.5, 0.56)]) }
  // tronco: encalado hasta 1,2 m con borde a mano y corteza lisa gris encima
  const eje = y => [Math.sin(y * 1.3 + v) * 0.035 * y, y, Math.cos(y * 1.7) * 0.02 * y]; const ns = L ? 4 : 9
  const anillo = (ya, yb, ra, rb, mat, c) => { M.mat(mat, c); for (let i = 0; i < ns; i++) { const P = (k, y, rr) => { const a = k / ns * 6.2832; const e = eje(y); const q = rr * (1 + 0.10 * Math.sin(a * 3 + 1)); return [[e[0] + Math.sin(a) * q, y, e[2] + Math.cos(a) * q], [Math.sin(a), 0.05, Math.cos(a)]] }; const A = P(i, ya, ra); const B = P(i + 1, ya, ra); const C = P(i + 1, yb, rb); const D = P(i, yb, rb); M.cuad(A[0], B[0], C[0], D[0], { ns: [A[1], B[1], C[1], D[1]], uv: [[i / ns * 0.8, ya], [(i + 1) / ns * 0.8, ya], [(i + 1) / ns * 0.8, yb], [i / ns * 0.8, yb]] }) } }
  if (!L) anillo(-0.3, 0.12, t * 1.75, t * 1.3, 'cal_vieja', '#e6dfcf'); anillo(L ? -0.3 : 0.12, 1.2, t * 1.3, t * 1.04, 'cal', '#f4f0e6'); anillo(1.2, alto, t * 1.02, t * 1.1, 'corteza', '#a39a8c')
  const nr = L ? 3 : 6; M.mat('corteza', '#8f8778')
  for (let i = 0; i < nr; i++) { const a = i / nr * 6.283 + r() * 0.6; const e = eje(alto); const d = R * r.entre(0.36, 0.5); M.tubo([[e[0], alto - 0.1, e[2]], [e[0] + Math.sin(a) * d * 0.4, alto + (cy - alto) * 0.45, e[2] + Math.cos(a) * d * 0.4], [e[0] + Math.sin(a) * d, cy + r.entre(-0.1, 0.45) * Ry, e[2] + Math.cos(a) * d]], L ? 0.05 : j => t * [0.62, 0.42, 0.16][j], 5) }
  // copa: una bola con bultos bajos y desiguales; la tijera la iguala, pero el brote nuevo asoma
  copa(H, r, { lob, hoja: 'laurel', n: L ? 54 : n, tam: L ? (v ? [1.25, 1.7] : [0.9, 1.2]) : v ? [0.55, 0.8] : [0.42, 0.62], hondo: L ? 0.1 : 0.26, suelta: 0.85, sol: rgb('#535d3c'), sombra: rgb('#2a2c18'), brote: rgb('#687242'), aire: L ? -1 : v ? -0.1 : -0.35, pisa: 0.4, base: alto - 0.12 })
}
