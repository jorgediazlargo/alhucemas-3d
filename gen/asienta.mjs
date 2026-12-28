// Coches apoyados en sus cuatro ruedas: dónde toca el suelo cada rueda de cada modelo, y a qué altura y con qué inclinación hay que poner el coche para que ninguna quede en el aire.
import fs from 'node:fs'; import v8 from 'node:v8'
import { lee } from './modelos.mjs'
export const HUNDE = 0.012 // un neumático con el peso encima se aplasta algo más de un centímetro
const memo = new Map()
export function ruedas (id) { // [[x, y, z] x 4]: delante izquierda y derecha (x-, x+), detrás izquierda y derecha; el morro mira a z+
  if (memo.has(id)) return memo.get(id); if (!fs.existsSync(`gen/modelos/${id}/malla.json`)) return null
  const p = lee(id).niveles[0].p; const R = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const l = []; for (let i = 0; i < p.length; i += 3) if (p[i] * sx > 0.2 && p[i + 2] * sz > 0.3) l.push(i); const m = Math.min(...l.map(i => p[i + 1])); const q = l.filter(i => p[i + 1] < m + 0.04); const med = j => q.reduce((s, i) => s + p[i + j], 0) / q.length; return [med(0), m, med(2)] }); memo.set(id, R); return R
}
export function medidas (id) { // para la sombra de debajo (web/src/asiento.js): medio ancho, medio largo, media vía, eje delantero y eje trasero
  const R = ruedas(id); if (!R) return null; const p = lee(id).niveles[0].p; let a = 0; let l = 0; for (let i = 0; i < p.length; i += 3) if (p[i + 1] < 0.9) { a = Math.max(a, Math.abs(p[i])); l = Math.max(l, Math.abs(p[i + 2])) } return [a, l, (R[1][0] + R[3][0] - R[0][0] - R[2][0]) / 4, (R[0][2] + R[1][2]) / 2, (R[2][2] + R[3][2]) / 2].map(v => +v.toFixed(2))
}
export function mallas (hechas, T) { // cota exacta de la malla que se ve (teselas ya hechas): la más cercana a y, o null
  const por = new Map(hechas.map(r => [r.x + ',' + r.z, r.f])); const C = new Map()
  const trae = k => { if (!C.has(k)) { const f = por.get(k); C.set(k, f ? (d => d.partes.filter(p => p.nivel === 'cerca' && !p.hoja).map(p => ({ o: d.sal.o, P: new Int16Array(p.q.pos), I: p.q.ind })))(v8.deserialize(fs.readFileSync(f))) : []); if (C.size > 6) C.delete(C.keys().next().value) } return C.get(k) || [] }
  return (x, z, y, tol = 0.8) => { let m = null; for (const { o, P, I } of trae(Math.floor(x / T) + ',' + Math.floor(z / T))) { const X = (x - o[0]) * 256; const Z = (z - o[2]) * 256
    for (let t = 0; t < I.length; t += 3) { const a = I[t] * 4; const b = I[t + 1] * 4; const c = I[t + 2] * 4; const ax = P[a]; const bx = P[b]; const cx = P[c]; if (ax > X && bx > X && cx > X || ax < X && bx < X && cx < X) continue; const az = P[a + 2]; const bz = P[b + 2]; const cz = P[c + 2]; if (az > Z && bz > Z && cz > Z || az < Z && bz < Z && cz < Z) continue
      const d = (bx - ax) * (cz - az) - (cx - ax) * (bz - az); if (Math.abs(d) < 1) continue; const u = ((X - ax) * (cz - az) - (cx - ax) * (Z - az)) / d; const v = ((bx - ax) * (Z - az) - (X - ax) * (bz - az)) / d; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue
      const h = (P[a + 1] + (P[b + 1] - P[a + 1]) * u + (P[c + 1] - P[a + 1]) * v) / 256 + o[1]; if (Math.abs(h - y) < tol && (m === null || h > m)) m = h } } return m }
}
export function asienta (R, alto, { x, y, z, g }) { // -> {y, qx, qz, aire: lo que le queda en el aire a la rueda peor}
  const s = Math.sin(g); const k = Math.cos(g); const n = (a, b) => (a + b) / 2; const l = n(R[0][2], R[1][2]) - n(R[2][2], R[3][2]); const a = n(R[1][0], R[3][0]) - n(R[0][0], R[2][0]); let qx = 0; let qz = 0; let aire = 0
  const tope = v => Math.max(-0.35, Math.min(0.35, v)); const pie = ([u, h, v]) => { const x1 = u * Math.cos(qz) - h * Math.sin(qz); const y1 = u * Math.sin(qz) + h * Math.cos(qz); const v1 = y1 * Math.sin(qx) + v * Math.cos(qx); return [x + x1 * k + v1 * s, y + y1 * Math.cos(qx) - v * Math.sin(qx), z - x1 * s + v1 * k] }
  for (let i = 0; i < 4; i++) { // en cuesta las ruedas se corren un poco: unas vueltas bastan
    const P = R.map(pie); const f = P.map(p => alto(p[0], p[2], p[1]) ?? p[1]).map((h, i) => h - P[i][1]); qx = tope(qx - Math.atan2(n(f[0], f[1]) - n(f[2], f[3]), l)); qz = tope(qz + Math.atan2(n(f[1], f[3]) - n(f[0], f[2]), a)); y += (f[0] + f[1] + f[2] + f[3]) / 4 }
  qx = Math.round(qx * 100) / 100; qz = Math.round(qz * 100) / 100 // así viajan en copias.bin
  const f = R.map(pie).map(p => p[1] - (alto(p[0], p[2], p[1]) ?? p[1])); const c = f.reduce((s, v) => s + v, 0) / 4; aire = Math.max(...f) - c // con un suelo alabeado, baja hasta repartir: ninguna rueda más de un centímetro en el aire, ni las demás hundidas más de tres
  const baja = HUNDE + Math.min(0.03, Math.max(0, aire - HUNDE - 0.01)); return { y: y - c - baja, qx, qz, aire: aire - baja }
}
