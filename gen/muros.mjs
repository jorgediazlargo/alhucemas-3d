// Los muros que no son fachada principal: laterales de esquina, traseras, medianeras, su desgaste y lo que hay en las azoteas.
// Ningún azar de aquí toca el de la casa: gasta* repite, sin dibujar, las tiradas de la primera versión (de ellas depende dónde caen chimeneas, hornos y casetones) y devuelve una semilla propia.
import { Malla, azar, rgb } from './malla.mjs'
import * as B from './ligero.mjs'
import { LISTA as NOM } from './materiales.mjs'

const lim = (v, a, b) => Math.max(a, Math.min(b, v))
const plano = (M, x0, y0, x1, y1, z = 0) => M.cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
const suave = t => { const q = lim(t, 0, 1); return q * q * (3 - 2 * q) }
const propia = (...n) => azar(n.reduce((s, v) => Math.imul(s ^ Math.floor(Math.abs(v) * 1e6), 16777619) >>> 0, 2166136261))

// --- tiradas de la primera versión ---
const gastaDesconchon = r => { for (let i = 0; i < 7; i++) r() }
export function gastaTendedero (x, w, r) { let u = x + 0.12; while (u < x + w - 0.4) { const a = Math.min(0.35 + r() * 0.6, x + w - 0.05 - u); r(); r(); r(); u += a + 0.05 + r() * 0.25 } }
export function gastaLateral (w, { alto, pl = 1, zoc, r, puerta = true, denso = 1, S = () => -0.1 }) {
  const h0 = alto - 0.2 - (pl - 1) * 3.2; const n = w < 2.2 ? 1 : Math.max(1, Math.round(w / (3.1 / denso))); const a = w / n; const a0 = puerta ? r() : 0.5; const ip = puerta ? Math.floor(a0 * n) : -1; const hz = zoc[2]; let v = 0
  const G = Array.from({ length: n }, (_, i) => Math.max(...[0.1, 0.35, 0.65, 0.9].map(t => S(a * (i + t))))); const cerca = G.map((_, i) => i).sort((p, q) => Math.abs(p - ip) - Math.abs(q - ip)); const dp = i => Math.max(S(a * (i + 0.5) - 0.4), S(a * (i + 0.5) + 0.4)); const p = puerta ? cerca.find(i => dp(i) < 0.4 && dp(i) > -0.95) ?? -1 : -1
  if (w > 1.5) for (let i = 0; i < n; i++) for (let k = 0; k < pl; k++) { const u = r(); if ((!k && i === p) || u > 0.86) continue; let y = k ? h0 + (k - 1) * 3.2 + 0.95 : Math.max(1.02, hz + 0.05); const t = y + (k ? 1.5 : 1.45); if (y < G[i] + 0.4) y = G[i] + 0.4; if (t - y > 0.6) v++ }
  const b0 = r(); const tipo = b0 < 0.5 ? 'persiana' : r() < 0.5 ? 'postigo' : 'vidriera'; for (; v > 0; v--) r(); return { q: propia(a0, b0, w, alto), tipo }
}
export function gastaTrasera (w, yb, top, tapa, S, conMarca, ladrillo, pl, r) {
  const g = Math.max(S(0.2), S(w / 2), S(w - 0.2)); const y0 = Math.max(tapa, Math.min(g, S(w / 2))); const libre = top - y0; const q = propia(w, top, y0, yb); if (w < 0.9 || libre < 0.7) return { q, g, y0, libre }
  const H = []; const suelo = tapa > -1e8 ? tapa : g; if (w > 2.4) for (let k = 0; k < pl; k++) { const y = 1.75 + k * 3.2; if (y < suelo + 0.6 || y > top - 1.7) continue; const n = Math.max(1, Math.round(w / 5)); for (let i = 0; i < n; i++) if (r() < 0.45) H.push({ x: w * (i + 0.25 + r() * 0.4) / n, y: y + r() * 0.2, w: 0.5, h: 0.6 + (r() < 0.3 ? 0.35 : 0) }) }
  if (w > 3 && libre > 2.4 && conMarca && r() < 0.6) r(); r(); r(); for (let i = 0; i < H.length; i++) r(); if (libre < 1.6 || w < 2) return { q, g, y0, libre, H }
  for (let k = Math.min(3, Math.round(w * libre / 26 * (0.5 + r()))); k > 0; k--) { const a = 0.3 + r() * 0.6; const x = a * 1.2 + r() * (w - a * 2.4); const y = y0 + 0.4 + r() * (libre - 1.2); if (x > 0 && !H.some(h => Math.abs(h.x + 0.25 - x) < a + 0.4 && Math.abs(h.y + 0.3 - y) < a + 0.5)) { r(); if (!ladrillo) r(); gastaDesconchon(r) } }
  for (let k = Math.round(w / 4 * r()); k > 0; k--) { r(); r(); r() } if (r() < 0.5) r(); if (tapa < -1e8 && w > 4 && r() < 0.3) gastaTendedero(w * 0.2, 2.6, r); return { q, g, y0, libre, H }
}

// --- qué lleva la fachada, para que el lateral la siga al doblar la esquina ---
// { tramos: [[y0,y1,capa,color]] pintura de abajo arriba en la esquina, molduras: [{capa,color,pts:[[sale,y]]}], cima: hasta dónde sube el muro, filas: [{y,h,w}] un hueco tipo por planta, car: color de la carpintería }
export function gestos (T, w, n = 1) {
  const u = w / n; const mol = []; const col = []; let cad = null; let cima = 0; const P = i => [T.pos[i * 3], T.pos[i * 3 + 1], T.pos[i * 3 + 2]]; const C = i => [T.col[i * 3], T.col[i * 3 + 1], T.col[i * 3 + 2]]; const car = {}
  for (let t = 0; t + 5 < T.ind.length; t += 3) {
    const I = T.ind; if (I[t] !== I[t + 3] || I[t + 2] !== I[t + 4]) continue; const a = P(I[t]); const b = P(I[t + 1]); const c = P(I[t + 2]); const d = P(I[t + 5]); t += 3; const v = I[t]; const capa = NOM[T.capa[v]]; const color = C(v)
    if (/persiana|madera|liso/.test(capa) && a[2] < -0.04 && a[2] > -0.3 && Math.abs(c[2] - a[2]) < 0.01) { const s = Math.abs((c[0] - a[0]) * (c[1] - a[1])); if (s > 0.12 && Math.max(...color) > 0.25) (car[color.map(q => q.toFixed(2))] ||= [0, color])[0] += s * (capa === 'persiana' ? 2 : 1) }
    if (!/cal|revoco|sillar|piedra/.test(capa)) continue
    if (Math.abs(a[2]) < 0.012 && Math.abs(c[2]) < 0.012 && Math.min(a[0], b[0], d[0]) < 0.02 && Math.max(a[0], b[0]) < u && T.nor[v * 3 + 2] > 0.9) { const y0 = Math.min(a[1], c[1]); const y1 = Math.max(a[1], c[1]); if (y1 - y0 > 0.02) { col.push([y0, y1, capa, color]); cima = Math.max(cima, y1) } }
    if (Math.abs(b[0] - a[0]) < u * 0.8 || a[0] > 0.05 || Math.min(a[1], d[1]) < 1.8 || Math.max(a[2], d[2]) > 0.34 || Math.min(a[2], d[2]) < -0.01) { cad = null; continue }
    const p = [a[2], a[1]]; const q = [d[2], d[1]]; const f = cad && cad.pts[cad.pts.length - 1]; if (f && Math.hypot(f[0] - p[0], f[1] - p[1]) < 0.004) cad.pts.push(q); else mol.push(cad = { capa, color, pts: [p, q] })
  }
  for (const m of mol) { const k = mol.find(o => o !== m && o.pts && m.pts && Math.hypot(o.pts[o.pts.length - 1][0] - m.pts[0][0], o.pts[o.pts.length - 1][1] - m.pts[0][1]) < 0.004); if (k) { k.pts.push(...m.pts.slice(1)); m.pts = null } } // las cajas dan la cara de abajo aparte
  const molduras = mol.filter(m => m.pts && m.pts.length > 2 && Math.max(...m.pts.map(p => p[0])) > 0.03 && m.pts[0][0] < 0.02 && m.pts[m.pts.length - 1][0] < 0.06).sort((a, b) => a.pts[0][1] - b.pts[0][1]).filter((m, i, L) => !i || m.pts[0][1] > Math.max(...L[i - 1].pts.map(p => p[1])) - 0.03).slice(-3)
  const tr = []; for (const [y0, y1, k, c] of col.sort((a, b) => a[0] - b[0])) { const z = tr[tr.length - 1]; if (z && y1 <= z[1] + 0.02) continue; if (z && z[2] === k && c.every((q, i) => Math.abs(q - z[3][i]) < 0.012)) z[1] = y1; else { if (z) z[1] = y0; tr.push([y0, y1, k, c]) } }
  const filas = []; for (const v of (T.vanos || []).filter(v => Math.abs(v.z) < 0.4 && v.w > 0.5 && v.h > 0.95 && !v.dy).sort((a, b) => a.y + a.h - b.y - b.h)) { const top = v.y + v.h; const f = filas[filas.length - 1]; if (f && top - f.top < 1.5) f.l.push(v); else filas.push({ top, l: [v] }) }
  const mc = Object.values(car).sort((a, b) => b[0] - a[0])[0]
  return { tramos: tr.length && tr[0][0] < -0.8 && tr.length < 9 ? tr : null, molduras, cima, car: mc && mc[1], filas: filas.map(f => { const top = Math.max(...f.l.map(v => v.y + v.h)); const m = f.l.filter(v => v.h < 2.1 && v.w < 1.5)[0]; const v = m || f.l[0]; return { top, w: lim(v.w, 0.7, 1.15), h: m ? lim(m.h, 1, 1.9) : 1.55, y: m ? m.y : 0 } }) }
}

// --- muro pintado: rejilla de paños con huecos; las rayas de pintura pueden ir en cuesta y el color se ensucia por vértices ---
// tramos: [[f(x) cota de abajo, capa, color]...] de abajo arriba. ys: cotas donde se corta todo el paño. omite: [[y0,y1]] franjas que tapa una moldura. tinte(x,y) -> 0-1, cuánto se ensucia
function recorta (p, f, arriba) { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i]; const b = p[(i + 1) % p.length]; const s = (a[1] - f(a[0])) * arriba; const t = (b[1] - f(b[0])) * arriba; if (s >= -1e-5) o.push(a); if ((s > 1e-5 && t < -1e-5) || (s < -1e-5 && t > 1e-5)) { const k = s / (s - t); o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]) } } return o }
const SUCIO = [0.8, 0.72, 0.6] // hacia dónde tiran las salpicaduras de tierra
export function muro (M, x0, x1, y0, y1, tramos, { H = [], ys = [], omite = [], tinte = () => 0, prof = 0.16, uv = [0, 0], paso = M.lod ? 1e9 : 4.2 } = {}) {
  M.anota?.(H, 0); const orden = (a, b, l) => [a, ...[...new Set(l.filter(v => v > a + 0.015 && v < b - 0.015).map(v => +v.toFixed(3)))].sort((p, q) => p - q), b].filter((v, i, L) => !i || i === L.length - 1 || v - L[i - 1] > 0.004)
  const parte = l => l.flatMap((v, i) => { if (!i) return [v]; const n = Math.max(1, Math.ceil((v - l[i - 1]) / paso - 0.01)); return Array.from({ length: n }, (_, j) => l[i - 1] + (v - l[i - 1]) * (j + 1) / n) })
  const poli = (p, capa, color) => { if (p.length < 3) return; let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i]; const b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1] } if (s < 0.002) return; M.mat(capa, color); const c = M.c; const I = p.map(([x, y]) => { const t = tinte(x, y); return M.v([x, y, 0], [0, 0, 1], [x + uv[0], y + uv[1]], c.map((q, i) => q * (1 - t + t * SUCIO[i]))) }); for (let i = 2; i < p.length; i++) M.ind.push(I[0], I[i - 1], I[i]) }
  const X = parte(orden(x0, x1, M.lod ? [] : H.flatMap(h => [h.x, h.x + h.w])))
  for (let i = 0; i < X.length - 1; i++) {
    const a = X[i]; const b = X[i + 1]; const m = (a + b) / 2; const mio = M.lod ? [] : H.filter(h => m > h.x && m < h.x + h.w); const Y = orden(y0, y1, [...ys, ...(M.lod ? [] : H.filter(h => !h.sola).flatMap(h => [h.y, h.y + h.h])), ...mio.flatMap(h => [h.y, h.y + h.h])])
    for (let j = 0; j < Y.length - 1; j++) { const c = (Y[j] + Y[j + 1]) / 2; if (mio.some(h => c > h.y && c < h.y + h.h) || omite.some(o => c > o[0] && c < o[1])) continue; let p = [[a, Y[j]], [b, Y[j]], [b, Y[j + 1]], [a, Y[j + 1]]]; for (let k = 0; k < tramos.length && p.length > 2; k++) { const s = tramos[k + 1]; if (!s) { poli(p, tramos[k][1], tramos[k][2]); break } poli(recorta(p, s[0], -1), tramos[k][1], tramos[k][2]); p = recorta(p, s[0], 1) } }
  }
  if (M.lod) return; for (const h of H) { const y = h.y + h.h; const x = h.x + h.w / 2; let t = tramos[0]; for (const s of tramos) if (s[0](x) < y - 0.01) t = s; M.mat(t[1], t[2]); const c = [[h.x, h.y], [h.x + h.w, h.y], [h.x + h.w, y], [h.x, y]]; c.forEach((p, i) => { const q = c[(i + 1) % 4]; M.cuad([p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], -prof], [p[0], p[1], -prof]) }) }
}
function moldura (M, m, a, b, principal) { // con testas; de lejos sólo la cornisa, en una caja
  const s = Math.max(...m.pts.map(p => p[0])); const y0 = Math.min(...m.pts.map(p => p[1])); const y1 = Math.max(...m.pts.map(p => p[1])); M.mat(m.capa, m.color); if (M.lod) { if (principal && s > 0.08) M.caja(a, y0, 0, b, y1, s, 'tid'); return }
  M.moldura(m.pts, [[a, 0], [b, 0]]); for (let i = 1; i < m.pts.length - 1; i++) { const [p, q, r] = [m.pts[0], m.pts[i], m.pts[i + 1]]; if (Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) < 1e-6) continue; M.tri([b, p[1], p[0]], [b, q[1], q[0]], [b, r[1], r[0]], { n: [1, 0, 0] }); M.tri([a, p[1], p[0]], [a, r[1], r[0]], [a, q[1], q[0]], { n: [-1, 0, 0] }) }
}

// Lateral a otra calle o a un patio. S(x): el terreno de fuera, respecto al suelo de la casa. D: gestos() de la fachada; guia: [izq, der] en qué extremo está la fachada; vuelta: [izq, der] cuánto se alarga la cornisa para cerrar la esquina (1 = su propio vuelo).
// La puerta va donde el terreno la deja, con su umbral a la cota de la acera; las ventanas van en fila y las que quedarían enterradas se acortan o se quitan. El zócalo es una sola raya: a nivel, o paralela a la acera si la calle cae.
export function lateral (M, w, { alto, pl = 1, pared, zoc, P, r, puerta = true, pre = 0.8, reja = true, car, denso = 1, base = -1, cornisa = true, S = () => -0.1, D = null, vuelta = [0, 0], guia = [0, 0], pobre = false }) {
  const { q, tipo } = gastaLateral(w, { alto, pl, zoc, r, puerta, denso, S }); const hz = zoc[2]; const tapia = !D
  const filas = D && D.filas.length ? D.filas.slice(0, Math.max(1, pl)) : []; const h0 = alto - 0.2 - (pl - 1) * 3.2
  for (let k = filas.length; k < pl; k++) filas.push(k ? { top: h0 + (k - 1) * 3.2 + 2.45, w: 0.95, h: 1.5 } : { top: Math.max(1.02, hz + 0.05) + 1.45, w: 0.95, h: 1.45 })
  if (filas[0].top > alto - 0.35 || filas[0].top < 2) filas[0] = { top: Math.min(2.55, alto - 0.4), w: filas[0].w, h: 1.45 }; const n = w < 2.2 ? 1 : Math.max(1, Math.round(w / ((D ? 2.75 : 3.1) / denso))); const a = w / n
  const G = Array.from({ length: n }, (_, i) => { const l = [0.1, 0.35, 0.65, 0.9].map(t => S(a * (i + t))); return [Math.min(...l), Math.max(...l)] }); const ip = puerta ? Math.floor(q() * n) : -1; const cerca = G.map((_, i) => i).sort((p, s) => Math.abs(p - ip) - Math.abs(s - ip)); const dp = i => Math.max(S(a * (i + 0.5) - 0.4), S(a * (i + 0.5) + 0.4))
  const p = puerta ? cerca.find(i => dp(i) < 0.4 && dp(i) > -0.95) ?? -1 : -1; const ps = puerta && p < 0 ? cerca.find(i => dp(i) < -2.35) ?? -1 : -1; const pw = Math.min(1, w - 0.6); const H = []; const vac = pobre ? 0.3 : D ? 0.04 : 0.14
  const alza0 = Math.max(...G.map(g => g[1])) + 0.8 - (filas[0].top - filas[0].h); if (alza0 > 0) filas[0] = { ...filas[0], top: filas[0].top + Math.max(0, Math.min(alza0, 1.1, (pl > 1 ? filas[1].top - filas[1].h : alto) - 0.55 - filas[0].top)) } // en cuesta, la fila entera sube lo que dé el piso
  if (w > 1.5) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * a; filas.forEach((f, k) => {
      if (!k && i === p) { const y = dp(i) + 0.1; const t = lim(Math.max(f.top, y + 2.2), y + 2.1, Math.min(y + 2.95, alto - 0.35)); H.push({ x: x - pw / 2, y, w: pw, h: t - y, p: 1, sola: 1 }); return }
      const falta = q() < vac; const vw = Math.min(f.w, w - 0.7); let y = Math.max(f.top - f.h, k ? 0 : Math.min(1.02, f.top - 1.2)); const suelo = G[i][1] + (k ? 0.4 : 0.75); const baja = y < suelo; if (baja) y = suelo; if (!falta && f.top - y > 0.6 && f.top < alto - 0.1) H.push({ x: x - vw / 2, y, w: vw, h: f.top - y, sola: baja, k })
    })
    if (i === ps) H.push({ x: x - pw / 2, y: dp(i) + 0.1, w: pw, h: 2.1, p: 1, sola: 1 }); else if (G[i][1] < -1.7) H.push({ x: x - 0.32, y: -0.95, w: 0.64, h: 0.55, s: 1, sola: 1 }) // semisótano
  }
  // pintura: la de la fachada; lo que queda por debajo de 2,2 m baja con la calle
  const s0 = S(0.3); const s1 = S(Math.max(0.3, w - 0.3)); const caida = Math.abs(s1 - s0) > 0.45 || hz - Math.max(s0, s1) < 0.45; const ref = guia[0] ? s0 : guia[1] ? s1 : null; const des = !caida ? () => 0 : x => { const g = s0 + (s1 - s0) * lim(x / w, 0, 1); return Math.max(g + 0.55 - hz, ref === null ? g + 0.1 : g - ref) }
  let tr = D && D.tramos; if (!tr) tr = [[base, hz, zoc[0], zoc[1]], [hz, 99, ...pared]]; const tramos = tr.map(([y, , k, c], i) => [i && y < 2.2 ? x => y + des(x) : () => y, k, c]); const suelo = x => S(lim(x, 0.05, w - 0.05))
  const fina = D && !D.molduras.length && !pobre; const mol = D && !fina ? (cornisa ? D.molduras : []) : fina && cornisa ? [{ capa: pared[0], color: rgb(pared[1]), pts: [[0, alto - 0.12], [0.06, alto - 0.12], [0.06, alto - 0.02], [0, alto]] }] : cornisa ? [{ capa: 'cal', color: rgb(pared[1]), pts: M.lod ? [[0, alto - 0.18], [0.12, alto - 0.18], [0.12, alto]] : [[0, alto - 0.18], [0.042, alto - 0.153], [0.054, alto - 0.108], [0.12, alto - 0.063], [0.12, alto], [0, alto + 0.02]] }] : []
  const franja = m => [Math.min(...m.pts.map(p => p[1])), Math.max(...m.pts.map(p => p[1]))]; const ys = M.lod ? [alto - 0.5] : mol.length ? mol.flatMap(franja) : [alto - 0.35]
  if (!M.lod && !H.some(h => !h.sola)) ys.push(Math.max(s0, s1) + 1.2)
  const lomo = x => { const g = suelo(x); return y => y <= g ? 0.55 : 0.5 * (1 - suave((y - g) / 1.15)) }; const zz = w * 3.7
  const tinte = (x, y) => { let t = lomo(x)(y); if (!M.lod) { const v = H.find(h => !h.p && Math.abs(y - h.y) < 0.01 && x > h.x - 0.01 && x < h.x + h.w + 0.01); if (v) t = Math.max(t, 0.09) } if (y > alto - 0.4) t = Math.max(t, 0.05 + 0.07 * (0.5 + 0.5 * Math.sin(x * 1.7 + zz))); return t }
  muro(M, 0, w, M.lod ? base : Math.max(base, Math.min(...G.map(g => g[0]), S(0.05), S(w - 0.05)) - 0.6), alto + pre, tramos, { H, ys, omite: M.lod ? [] : mol.filter(m => m.pts[0][0] < 0.02 && m.pts[m.pts.length - 1][0] < 0.02).map(franja), tinte, uv: [q() * 2.4, q() * 2.4] })
  const cc = (D && D.car) || car; const hierros = reja && (!D || q() < 0.72); for (const h of H) if (h.p) B.puerta(M, h, { color: cc, paneles: 2, prof: 0.15, montante: h.h > 2.55 ? h.h - 2.15 : 0, suelo: Math.min(S(h.x), S(h.x + h.w)) }); else B.ventana(M, h, h.s ? { tipo: 'vidriera', color: cc, reja: true, prof: 0.12, alfeizar: false } : { tipo, postigo: cc, color: '#e4dfd0', reja: hierros && !h.k && h.y < G[Math.min(n - 1, Math.floor(h.x / a))][1] + 2.2, bajada: 0.3 + q() * 0.6, prof: 0.13 })
  mol.forEach((m, i) => { const s = Math.max(...m.pts.map(p => p[0])); moldura(M, m, -s * vuelta[0], w + s * vuelta[1], i === mol.length - 1) })
  if (!tapia && !M.lod && w > 3 && q() < 0.3) { const zo = tramos.length > 1 && tramos[1][0](w / 2) < 2.2 ? tramos[1] : null; const z = zo ? zo[0] : () => 9; for (let k = q() < 0.35 ? 2 : 1; k > 0; k--) { const b = 0.28 + q() * 0.4; const x = q() < 0.45 ? (q() < 0.5 ? b * 0.8 : w - b * 0.8) : b + q() * (w - 2 * b); const y = (z(x) < 2.6 ? z(x) : suelo(x) + 0.3) + b * (0.3 + q() * 0.5); if (libre(H, x, y, b * 1.2, b * 0.6)) desconchon(M, x, y, b, b * (0.3 + q() * 0.35), q, 0, [0.01, w - 0.01], (zo || tramos[0])[2], x => z(x) < 2.6 ? z(x) + 0.03 : suelo(x) - 0.1) } }
}
const libre = (H, x, y, a, b) => !H.some(h => x + a > h.x - 0.08 && x - a < h.x + h.w + 0.08 && y + b > h.y - 0.1 && y - b < h.y + h.h + 0.08)

// Desconchón: una zona de cal gastada que se funde con el muro y, en medio, el corro pequeño donde ya asoma el mortero. xs: hasta dónde llega el muro; pared: su color; abajo(x): la raya del zócalo, que no se pisa.
export function desconchon (M, x, y, a, b, r, k = 0, xs = [-1e9, 1e9], pared = '#f5f2ea', abajo = () => y - b * 0.75) {
  const f = Array.from({ length: 7 }, r); if (M.lod) return; const R = (t, g) => 0.8 + g * (0.2 * Math.sin(2 * t + f[0] * 6.3) + 0.16 * Math.sin(3 * t + f[1] * 6.3) + 0.13 * Math.sin(5 * t + f[2] * 6.3) + 0.12 * Math.sin(8 * t + f[3] * 6.3))
  const corro = (n, a, b, x, y, z, g, borde, centro) => { const c = rgb(borde); const e = rgb(centro); const I = []; const o = M.v([x, y, z], [0, 0, 1], [x + f[5] * 3, y + f[4] * 3], e); for (let i = 0; i < n; i++) { const t = i / n * 6.2832; const q = R(t, g); const X = lim(x + Math.cos(t) * a * q, ...xs); const Y = Math.max(abajo(X), y + Math.sin(t) * b * q); I.push(M.v([X, Y, z], [0, 0, 1], [X + f[5] * 3, Y + f[4] * 3], c)) } for (let i = 0; i < n; i++) M.ind.push(o, I[i], I[(i + 1) % n]) }
  M.mat('cal'); corro(12, a * 1.7, b * 1.7, x, y, 0.018, 0.5, pared, ['#d9cfbd', '#d3c9b8', '#dcd3c3'][k % 3])
  M.mat('revoco'); corro(15, a * 0.55, b * 0.6, lim(x + (f[6] - 0.5) * a * 0.5, ...xs), y, 0.036, 1.25, '#d8cebc', '#c9bda8')
}

// Medianera o muro trasero. tapa: hasta dónde lo cubre el vecino. Casi todo encalado; a veces la parte alta quedó en ladrillo o revoco.
export function trasera (M, w, yb, top, tapa, S, conMarca, ladrillo, K, pl, r, tendedero) {
  const { q, g, y0, libre: L, H = [] } = gastaTrasera(w, yb, top, tapa, S, conMarca, ladrillo, pl, r); const cal = q() < 0.14 && !K.fijo ? ['cal_vieja', '#f3efe6'] : K.pared; if (w < 0.9 || L < 0.7) { M.mat(...cal); plano(M, 0, yb, w, top); return }
  const vecino = tapa > -1e8; const e = q(); const alto = vecino && L > 1.3 && w > 2.5 && e < 0.17 ? (e < 0.075 ? ['ladrillo', '#c0ae9e'] : ['revoco', '#d6cbb9']) : null; const ym = alto ? y0 + Math.max(0, L - 2.6) * (0.3 + q() * 0.5) + 0.12 : 0
  const tr = alto && !(ym < y0 + 0.2) ? [[() => yb, ...cal], [() => ym, ...alto]] : [[() => yb, ...(alto || cal)]]; const V = alto ? [] : H; const suelo = x => vecino ? tapa : S(lim(x, 0.1, w - 0.1)); const f = q() * 6
  muro(M, 0, w, M.lod ? yb : Math.max(yb, vecino ? y0 - 0.6 : Math.min(...[0.1, w * 0.25, w * 0.5, w * 0.75, w - 0.1].map(x => S(x))) - 0.6), top, tr, { H: V, ys: M.lod ? [] : (vecino ? [top - 0.6] : [y0 + 0.9, top - 0.6]).filter(y => y > y0 + 0.3), prof: 0.2, uv: [q() * 2.4, q() * 2.4], tinte: (x, y) => { const h = y - suelo(x); return Math.max(vecino ? 0 : h < 0 ? 0.5 : 0.45 * (1 - suave(h / 1.3)), y > top - 0.1 ? 0.16 + 0.12 * Math.sin(x * 1.3 + f) : 0) } })
  if (M.lod) return
  for (const h of V) { M.mat('liso', '#2b2f31'); plano(M, h.x, h.y, h.x + h.w, h.y + h.h, -0.18); if (q() < 0.5) { M.mat('madera', '#8a7a62'); plano(M, h.x, h.y, h.x + h.w * 0.5, h.y + h.h, -0.13) } else B.reja(M, h.x, h.y, h.w, h.h, -0.05, { cada: 0.17 }) }
  if (L < 1.6 || w < 2) return
  if (!alto && q() < 0.16) { const b = 0.3 + q() * 0.45; const x = q() < 0.5 ? (q() < 0.5 ? b * 0.8 : w - b * 0.8) : b + q() * (w - 2 * b); const y = top - 0.3 - b * (0.5 + q() * 0.6); if (libre(V, x, y, b * 1.2, b * 0.6)) desconchon(M, x, y, b, b * (0.35 + q() * 0.4), q, 1 + Math.floor(q() * 2), [0.01, w - 0.01], cal[1], x => suelo(x) - 0.2) }
  if (q() < 0.3) { const x = q() < 0.5 ? 0.25 : w - 0.25; M.mat('chapa', '#b9b5a9').tubo([[x, Math.max(yb, y0 - 0.2), 0.06], [x, top - 0.75, 0.06]], 0.045, 4) }
  if (!vecino && w > 4 && q() < 0.22) tendedero(M, w * 0.2, Math.max(2.3, g + 2.3), 2.6, q)
}

// --- azotea ---
const SUELOS = [['cal_vieja', '#cfd1d4'], ['cal_vieja', '#bcbec0'], ['cal', '#c0c1c4'], ['hormigon', '#afb0b1'], ['hormigon', '#9c9b9c'], ['hormigon', '#888888'], ['azotea', '#ab9f98'], ['azotea', '#968982']] // en las fotos 022, 126 y 166 el suelo se ve más gris que los pretiles
const PESOS = [0.16, 0.2, 0.13, 0.2, 0.12, 0.05, 0.09, 0.05]
export const sueloAzotea = q => { let t = q(); return SUELOS[PESOS.findIndex(p => (t -= p) < 0) & 7] || SUELOS[0] }
// Lo que añade a cada azotea su propio azar q, sin mover lo que ya hay. cabe(a,b,x,z) dice si el sitio está libre y lo guarda pon(); caseton: [x,z] del casetón o nada
export function alberca (M, { q, w, cabe, pon, pared, area, caseton }) {
  const busca = (a, b, n = 8) => { for (let k = 0; k < n; k++) { const x = 0.4 + q() * Math.max(0, w - a - 0.8); const z = -1.6 - q() * 9; if (cabe(a, b, x, z)) { pon(a, b, x, z); return [x, z] } } return null }
  if (caseton && q() < 0.45) { const [x, z] = caseton; const izq = q() < 0.5; const a = 1.7; const X = izq ? x - a : x + 2.1; if (cabe(a - 0.06, 2.5, izq ? X : X + 0.06, z - 0.05)) { pon(a, 2.7, X, z); const [c, k] = q() < 0.5 ? ['teja', '#b9826c'] : ['chapa', '#a7a49a']; const y0 = 1.95; const y1 = 1.6; const [p, s] = izq ? [y1, y0] : [y0, y1]; M.mat(c, k).cuad([X, p, z], [X + a, s, z], [X + a, s, z - 2.6], [X, p, z - 2.6]); M.mat('madera', '#8a7760'); M.cuad([X + a, s - 0.03, z], [X, p - 0.03, z], [X, p - 0.03, z - 2.6], [X + a, s - 0.03, z - 2.6]); const e = izq ? X + 0.05 : X + a - 0.05; for (const t of [z - 0.1, z - 2.5]) M.caja(e - 0.04, 0, t - 0.04, e + 0.04, y1, t + 0.04, 'ab') } } // tejadillo arrimado al casetón
  let v; if (area > 80 && q() < 0.33 && (v = busca(2 + q() * 0.6, 1.9))) { // patinillo: ojo de luz con su murete
    const [x, z] = v; const a = 2; const b = 1.9; const h = 0.75; const g = 0.14; M.mat(...pared); M.caja(x, 0, z - b, x + a, h, z, 'ab'); for (const [p, s, t, u] of [[x, z - g, x + a, z], [x, z - b, x + a, z - b + g], [x, z - b + g, x + g, z - g], [x + a - g, z - b + g, x + a, z - g]]) M.cuad([p, h, u], [t, h, u], [t, h, s], [p, h, s])
    M.mat('cal', '#a9a59c'); const [i, d, f, t] = [x + g, x + a - g, z - g, z - b + g]; M.cuad([i, 0.03, t], [d, 0.03, t], [d, h, t], [i, h, t]); M.cuad([d, 0.03, f], [i, 0.03, f], [i, h, f], [d, h, f]); M.cuad([i, 0.03, f], [i, 0.03, t], [i, h, t], [i, h, f]); M.cuad([d, 0.03, t], [d, 0.03, f], [d, h, f], [d, h, t]); M.mat('liso', '#3b3a37').cuad([i, 0.03, f], [d, 0.03, f], [d, 0.03, t], [i, 0.03, t]) }
  if (area > 55 && q() < 0.45) { const x = w * (0.35 + q() * 0.3); const z0 = -0.4; for (const l of [8.5, 6.5, 5, 3.6]) if (cabe(0.18, l, x, z0)) { pon(0.18, l, x, z0); M.mat(...pared).caja(x, 0, z0 - l, x + 0.18, 0.55 + q() * 0.25, z0, 'b'); break } } // murete que parte la azotea
  if (q() < 0.35 && (v = busca(1.5 + q() * 1.5, 1.4 + q()))) { const [x, z] = v; const a = 1.5; const c = q() < 0.5 ? ['cal', '#f3f0e8'] : ['hormigon', '#a9a69e']; M.mat(...c).cuad([x, 0.02, z], [x + a, 0.02, z], [x + a * 1.1, 0.02, z - 1.35], [x + 0.1, 0.02, z - 1.5]) } // remiendo
}
