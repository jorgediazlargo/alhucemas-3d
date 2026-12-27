import fs from 'node:fs'
import { Malla, azar } from '../gen/malla.mjs'
import * as P from '../gen/piezas.mjs'
import { altura } from './falso_altura.mjs'
const L = JSON.parse(fs.readFileSync('datos/lugares.json')).filter(l => !l.pendiente && fs.existsSync(`gen/heroes/${l.id}.mjs`)); const mods = {}; for (const l of L) mods[l.id] = await import(`../gen/heroes/${l.id}.mjs`)
const man = JSON.parse(fs.readFileSync('datos/manzanas.json')).man.filter(m => m.z)
export function ciudad (tx, tz, T) { const o = { luces: [] }; for (const lod of [0, 1]) { const M = new Malla(lod); const H = new Malla(lod)
  for (const l of L) if (Math.floor(l.x / T) === tx && Math.floor(l.z / T) === tz) { const m = mods[l.id]; const y = altura(l.x, l.z) + 0.14; M.en(l.x, y, l.z, l.g, M => { H.m = M.m; m.construye(M, { P, azar: azar(l.id), hojas: H, op: {} }) }, l.e || 1); if (!lod) for (const q of m.luces || []) { const s = Math.sin(l.g); const c = Math.cos(l.g); o.luces.push([l.x + q[0] * c + q[2] * s, y + q[1], l.z - q[0] * s + q[2] * c, q[3]]) } }
  for (const m of man) { const c = m.p.reduce((a, p) => [a[0] + p[0] / m.p.length, a[1] + p[1] / m.p.length], [0, 0]); if (Math.floor(c[0] / T) !== tx || Math.floor(c[1] / T) !== tz || L.some(l => Math.hypot(l.x - c[0], l.z - c[1]) < 45)) continue; const p = m.p.map(q => [c[0] + (q[0] - c[0]) * 0.8, c[1] + (q[1] - c[1]) * 0.8]); if (Math.max(...p.map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))) > 90) continue; M.mat('cal'); try { const y = altura(...c); M.prisma(p, y - 3, y + 6) } catch {} }
  o[lod ? 'lejos' : 'cerca'] = { M, H } } return o }
