// Siembra el monte bajo y lo deja en datos/mas/terreno.json (quita las matas de datos/objetos.json que caen en el monte y pone las suyas).
// node herramientas/monte.mjs   ·   se puede repetir; hay que repetirlo si cambian el terreno, las casas, las calles u objetos.json.
// Cada mata se apoya en la malla que se ve (no en la rejilla de cotas), así que ninguna flota ni cuelga de una pared.
import fs from 'node:fs'; import { suelo, teselas, ruido, enPinar, arenaF } from '../gen/suelo.mjs'; import { altura, clase } from '../gen/altura.mjs'; import { azar } from '../gen/malla.mjs'; import { CAPAS } from '../gen/materiales.mjs'
const SAL = 'datos/mas/terreno.json'; fs.rmSync(SAL, { force: true }) // sin él, pena.mjs y objs.mjs ven el pueblo como estaba
const A = azar('monte bajo'); const O = JSON.parse(fs.readFileSync('datos/objetos.json')); const monte = (x, z) => clase(x, z) === 'monte'
const CAJA = [-760, -900, 1330, 1130]; const MATA = ['matorral', 'mancha']
// --- la malla que se ve, en casillas de 4 m
const G = new Map(); const NAT = new Set(['monte', 'roca'].map(n => CAPAS[n].i)); let nt = 0
for (const { tx, tz } of teselas()) { if (tx * 96 + 96 < CAJA[0] || tx * 96 > CAJA[2] || tz * 96 + 96 < CAJA[1] || tz * 96 > CAJA[3]) continue; const M = suelo(tx, tz).cerca; const p = M.pos
  for (let t = 0; t < M.ind.length; t += 3) { const i = M.ind[t] * 3; const j = M.ind[t + 1] * 3; const k = M.ind[t + 2] * 3; const T = [p[i], p[i + 1], p[i + 2], p[j], p[j + 1], p[j + 2], p[k], p[k + 1], p[k + 2], NAT.has(M.capa[i / 3]) ? 1 : 0]; nt++
    for (let a = Math.floor(Math.min(T[0], T[3], T[6]) / 4); a <= Math.floor(Math.max(T[0], T[3], T[6]) / 4); a++) for (let b = Math.floor(Math.min(T[2], T[5], T[8]) / 4); b <= Math.floor(Math.max(T[2], T[5], T[8]) / 4); b++) { const q = a * 4096 + b; if (!G.has(q)) G.set(q, []); G.get(q).push(T) } } }
const toca = (x, z) => { let m = null; for (const T of G.get(Math.floor(x / 4) * 4096 + Math.floor(z / 4)) || []) { const ux = T[3] - T[0]; const uz = T[5] - T[2]; const vx = T[6] - T[0]; const vz = T[8] - T[2]; const D = ux * vz - uz * vx; if (Math.abs(D) < 1e-7) continue; const a = ((x - T[0]) * vz - (z - T[2]) * vx) / D; const b = (ux * (z - T[2]) - uz * (x - T[0])) / D; if (a < -1e-4 || b < -1e-4 || a + b > 1.0001) continue; const uy = T[4] - T[1]; const vy = T[7] - T[1]; const y = T[1] + a * uy + b * vy; if (!m || y > m.y) { const nx = uy * vz - uz * vy; const nz = ux * vy - uy * vx; m = { y, n: Math.abs(D) / Math.hypot(nx, D, nz), mon: T[9] } } } return m }
const pisa = (x, z, r) => { const m = toca(x, z); if (!m || !m.mon) return null; let y = m.y; let hi = m.y; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = toca(x + a * r, z + b * r); if (!q) return null; y = Math.min(y, q.y); hi = Math.max(hi, q.y) } return { y: m.y, n: m.n, bajo: m.y - y, alto: hi - m.y } } // bajo: lo que cae el suelo alrededor del pie
// --- lo que no se pisa: casas, muebles, caminos
const R = new Map(); const mete = (x, z, r) => { const k = Math.floor(x / 12) + ',' + Math.floor(z / 12); if (!R.has(k)) R.set(k, []); R.get(k).push([x, z, r]) }
const LIBRES = new Set([...MATA, 'chumbera', 'pita', 'hierba', 'gaviota']); for (const o of O) if (!LIBRES.has(o.id)) mete(o.x, o.z, /casa/.test(o.id) ? 6.5 : /bungalow/.test(o.id) ? 8 : /pino|laurel|acacia|eucalipto|palm/.test(o.id) ? 1.1 : 1.6)
const Q = JSON.parse(fs.readFileSync('gen/salida/suelo.json')); for (const L of [...Q.muros, ...Q.bancales, Q.escalera]) for (const p of L) mete(p[0], p[1], L === Q.escalera ? 2.6 : 1.2)
const despejado = (x, z, d) => { const i = Math.floor(x / 12); const j = Math.floor(z / 12); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const [p, q, r] of R.get(a + ',' + b) || []) if (Math.hypot(x - p, z - q) < r + d) return false; for (let k = 0; k < 8; k++) if (!monte(x + Math.cos(k * 0.785) * (d + 0.9), z + Math.sin(k * 0.785) * (d + 0.9))) return false; return true }
const HU = JSON.parse(fs.readFileSync('gen/salida/huellas.json')); const cajas = Object.values(HU).map(h => { const X = h.p.map(q => q[0]); const Z = h.p.map(q => q[1]); return [Math.min(...X) - 3, Math.min(...Z) - 3, Math.max(...X) + 3, Math.max(...Z) + 3] })
const P = []; const V = new Map(); const cabe = (x, z, r) => { const i = Math.floor(x / 4); const j = Math.floor(z / 4); for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const [p, q, s] of V.get(a + ',' + b) || []) if (Math.hypot(x - p, z - q) < (r + s) * 0.62) return false; return true }
const pon = (id, x, z, e, y, v) => { const k = Math.floor(x / 4) + ',' + Math.floor(z / 4); if (!V.has(k)) V.set(k, []); V.get(k).push([x, z, RAD[id] * e]); P.push({ id, x: +x.toFixed(2), z: +z.toFixed(2), y: +y.toFixed(2), g: +(A() * 6.283).toFixed(2), e: +e.toFixed(2), ...(v ? { v } : {}) }) }
const RAD = { mancha: 2.6, matorral: 0.85, chumbera: 0.9, pita: 0.8, hierba: 0.22 }
const s3 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const hoya = (x, z, r) => { let s = 0; for (let k = 0; k < 8; k++) s += altura(x + Math.cos(k * 0.785) * r, z + Math.sin(k * 0.785) * r); return s / 8 - altura(x, z) }
function humedad (x, z) { // dónde crece: vaguadas, umbrías y cuestas medias; nada en lo pisado, poco en lo pelado
  const gx = (altura(x + 5, z) - altura(x - 5, z)) / 10; const gz = (altura(x, z + 5) - altura(x, z - 5)) / 10; const s = Math.hypot(gx, gz); const umbria = s > 0.1 ? gz / s * Math.min(1, s * 1.6) : 0 // el sur es +z: la ladera que sube hacia el sur mira al norte
  const corro = ruido(x + 400, z, 34) * 0.55 + ruido(x, z + 90, 13) * 0.45 - 0.5; return { s, v: 0.42 + corro * 2.5 + Math.max(-0.5, Math.min(0.6, hoya(x, z, 9) * 0.35 + hoya(x, z, 20) * 0.12)) + umbria * 0.16 + s3(0.1, 0.45, s) * 0.14 - s3(0.9, 1.5, s) * 0.45 - s3(0.02, 0.3, enPinar(x, z)) * 0.8 }
}
const enArena = (x, z) => arenaF(x, altura(x, z), z) > -0.05
const prueba = (id, x, z, e, v) => { const r = RAD[id] * e; if (id !== 'hierba' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => enArena(x + a * r * 0.75, z + b * r * 0.75))) return false; if (!monte(x, z) || arenaF(x, altura(x, z), z) > -0.12 || !cabe(x, z, r) || !despejado(x, z, r * 0.55) || cajas.some(c => x > c[0] && z > c[1] && x < c[2] && z < c[3])) return false; const q = pisa(x, z, Math.min(1.6, r * 0.6)); if (!q || q.y < 2.6 || q.n < (id === 'mancha' ? 0.66 : 0.6) || q.bajo > (id === 'mancha' ? 2.2 : 0.75) * Math.max(0.6, e) || q.alto > 2.6) return false; pon(id, x, z, e, q.y - q.bajo * (id === 'mancha' ? 0.6 : 0.5) - 0.04 * e, v); return true }
// --- la siembra, por zonas: [caja, manchas, corros de matorral]
const ZONAS = [[[378, 20, 700, 470], 760, 900], [[590, 380, 930, 680], 360, 520], [[600, -300, 860, 70], 250, 330], [[890, -820, 1330, -500], 290, 260], [[540, 640, 1010, 1110], 260, 260], [[-760, -900, 1330, 1130], 300, 1100], [[60, 760, 480, 1125], 150, 650]]
for (const [[x0, z0, x1, z1], nm, nc] of ZONAS) {
  const al = () => [A.entre(x0, x1), A.entre(z0, z1)]; let n = 0
  for (let k = 0; k < nm * 60 && n < nm; k++) { const [x, z] = al(); const h = humedad(x, z); if (h.v < A.entre(0.5, 0.95) || h.s > 1.25) continue; const e = Math.min(1.5, (0.42 + 0.75 * A() ** 1.6) * (0.75 + 0.5 * h.v)); n += prueba('mancha', x, z, e, h.s > 0.9 || A.si(0.4) ? 1 : 0) }
  let m = 0; let c = 0
  for (let k = 0; k < nc * 60 && c < nc; k++) { const [x, z] = al(); const h = humedad(x, z); if (h.v < A.entre(0.12, 0.75) || h.s > 1.5) continue; const G = 1 + Math.floor(A() ** 2.2 * 9); const an = 0.7 + G * 0.33; let q = 0 // un corro: una mata grande y sus hijas alrededor
    for (let i = 0; i < G; i++) { const a = A() * 6.283; const d = i ? an * Math.sqrt(A()) * 1.5 : 0; const X = x + Math.cos(a) * d; const Z = z + Math.sin(a) * d; const e = i ? 0.32 + 0.85 * A() ** 1.9 : 0.6 + 1.25 * A() ** 2.4; q += prueba('matorral', X, Z, e, 0) } if (q) { c++; m += q } }
  console.log([x0, z0, x1, z1].join(','), n, 'manchas;', c, 'corros,', m, 'matas')
}
// repisas del tajo: poca cosa y pequeña, sólo donde hay dónde agarrarse
{ let n = 0; for (let k = 0; k < 90000 && n < 420; k++) { const x = A.entre(560, 1250); const z = A.entre(-640, 640); const s = Math.hypot(altura(x + 3, z) - altura(x - 3, z), altura(x, z + 3) - altura(x, z - 3)) / 6; if (s < 1 || ruido(x, z, 9) < 0.45) continue; const m = toca(x, z); if (!m || m.n < 0.74) continue; n += prueba('matorral', x, z, 0.28 + 0.6 * A() ** 2, 0) } console.log(n, 'matas en las repisas') }
// hierba seca en matas, sólo en la cala: de lejos no se ve y en el puerto no hace falta
{ let n = 0; for (let k = 0; k < 60000 && n < 1500; k++) { const x = A.entre(480, 760); const z = A.entre(60, 460); if (ruido(x, z, 7) < 0.5) continue; n += prueba('hierba', x, z, 0.8 + 1.1 * A(), 0) } console.log(n, 'matas de hierba') }
// --- lo que se quita de objetos.json: todo el matorral y las manchas (los del pueblo se vuelven a poner tal cual), y los árboles y pitas que colgaban de una pared
const quita = [{ id: MATA, x: 285, z: 115, r: 1700 }]; const dentro = o => Math.hypot(o.x - 285, o.z - 115) <= 1700
let suelta = 0; for (const o of O) { if (MATA.includes(o.id)) { if (dentro(o) && (!monte(o.x, o.z) || o.x < CAJA[0] || o.x > CAJA[2] || o.z < CAJA[1] || o.z > CAJA[3])) P.push(o); continue }
  if (!/^(chumbera|pita|pino|acacia|laurel|adelfa|eucalipto|palm)/.test(o.id) || !monte(o.x, o.z)) continue; const q = pisa(o.x, o.z, 0.8); const arbol = /pino|acacia|laurel|euca|palm/.test(o.id); if (!q) continue
  if (q.n < 0.62 || q.bajo > 1.1 || arenaF(o.x, altura(o.x, o.z), o.z) > -0.05) { quita.push({ id: o.id, x: o.x, z: o.z }); suelta++ } else if (o.y === undefined && Math.abs(q.y - altura(o.x, o.z)) > 0.06) { quita.push({ id: o.id, x: o.x, z: o.z }); P.push({ ...o, y: +(q.y - q.bajo * 0.35 - (arbol ? 0.05 : 0.02)).toFixed(2) }) } }
console.log(suelta, 'plantas que colgaban, fuera;', quita.length, 'quitas;', P.length, 'puestas'); const C = {}; for (const o of P) C[o.id] = (C[o.id] || 0) + 1; console.log(C)
fs.mkdirSync('datos/mas', { recursive: true }); fs.writeFileSync(SAL, '{"quita":[\n' + quita.map(q => JSON.stringify(q)).join(',\n') + '\n],"pon":[\n' + P.map(q => JSON.stringify(q)).join(',\n') + '\n]}\n'); process.exit(0)
