// Repasa las placas de calle contra la pared que hay de verdad: node herramientas/placas.mjs [--dice]. Hay que repetirlo si cambian las casas.
// Cada placa tiene que apoyar entera en un muro macizo y llano. Si no, se corre lo justo por la misma pared; si no cabe, se quita y se avisa. También avisa de las señales que tocan algo. --dice sólo mira.
import fs from 'node:fs'
import * as T3 from 'three'
const F = 'datos/fijos/placas.json'; const antes = fs.readFileSync(F); const L = JSON.parse(antes); const escribe = !process.argv.includes('--dice'); let bien = false
process.on('exit', () => { if (!bien) fs.writeFileSync(F, antes) }); process.on('SIGINT', () => process.exit(1)); fs.writeFileSync(F, '[]') // la pared, sin las propias placas
const { mSuelo, mCiudad, normaliza, piso, T } = await import('../gen/fuentes.mjs'); const { escenaRayos } = await import('../gen/sombra.mjs'); const { CAPAS } = await import('../gen/materiales.mjs')
const SOLIDO = new Set(['cal', 'cal_vieja', 'revoco', 'piedra', 'ladrillo', 'sillar', 'hormigon', 'azulejo', 'liso'].map(n => CAPAS[n].i)); const memo = new Map()
const tesela = (i, j) => { const k = i + ',' + j; if (!memo.has(k)) { const l = [mCiudad.ciudad(i, j, T), mSuelo.suelo(i, j, T)].map(m => normaliza(m).cerca.M).filter(M => M && M.nv); memo.set(k, l.length ? { b: escenaRayos(l).bvh, capa: l.flatMap(m => m.capa) } : null) } return memo.get(k) }
const cerca = (x, z) => [...new Set([-12, 0, 12].flatMap(a => [-12, 0, 12].map(b => tesela(Math.floor((x + a) / T), Math.floor((z + b) / T)))))].filter(q => q && q.b); const R = new T3.Ray(); const V = new T3.Vector3()
const choque = (o, d, l) => { let m = null; R.origin.set(...o); R.direction.set(...d); for (const q of cerca(o[0], o[2])) { const h = q.b.raycastFirst(R, T3.DoubleSide, 0, l); if (h && (!m || h.distance < m.d)) m = { d: h.distance, n: h.face.normal, capa: q.capa[h.face.a] } } return m }
const FUERA = 0.7 // desde dónde se mira la pared
function apoya (f, s, h) { // distancia de la placa a la pared si se corre s metros a su derecha y h hacia arriba; null si ahí no apoya
  const c = Math.cos(f.g); const n = Math.sin(f.g); let a = 9; let b = -9
  for (const x of [-0.31, 0, 0.31]) for (const y of [-0.23, 0, 0.23]) { const q = choque([f.x + c * (s + x) + n * FUERA, f.y + h + y, f.z - n * (s + x) + c * FUERA], [-n, 0, -c], FUERA + 0.6); if (!q || !SOLIDO.has(q.capa) || Math.abs(q.n.x * n + q.n.z * c) < 0.995) return null; a = Math.min(a, q.d); b = Math.max(b, q.d) }
  return b - a < 0.008 && b < FUERA + 0.45 && a > 0.25 ? b - FUERA : null }
const SITIOS = []; for (let s = 0; s <= 3; s += 0.15) for (const h of [0, 0.2, -0.2, 0.4, -0.4]) for (const l of s ? [1, -1] : [1]) SITIOS.push([s * l, h]); SITIOS.sort((p, q) => Math.hypot(p[0], p[1] * 2) - Math.hypot(q[0], q[1] * 2))
const O = []; let corridas = 0; for (const f of L) { let m = null; for (const [s, h] of SITIOS) { const d = apoya(f, s, h); if (d !== null) { m = [s, h, d]; break } }
  if (!m) { console.log('  no apoya en ningún sitio, fuera:', f.op.t, f.x, f.z); continue } const [s, h, d] = m; if (s || h || Math.abs(d) > 0.004) corridas++; const c = Math.cos(f.g); const n = Math.sin(f.g); const r = v => +v.toFixed(3); O.push(s || h || Math.abs(d) > 0.004 ? { ...f, x: r(f.x + c * s - n * d), z: r(f.z - n * s - c * d), y: r(f.y + h) } : f) }
console.log(L.length, 'placas;', corridas, 'corridas;', L.length - O.length, 'fuera')
for (const f of JSON.parse(fs.readFileSync('datos/fijos/senales.json'))) { if (f.id !== 'senal') continue; const p = V.set(f.x + Math.sin(f.g) * 0.5, piso(f.x, f.z) + 2.1, f.z + Math.cos(f.g) * 0.5); let m = 0.35; for (const q of cerca(f.x, f.z)) { const h = q.b.closestPointToPoint(p, {}, 0, m); if (h) m = Math.min(m, h.distance) } if (m < 0.3) console.log('  señal con algo a', m.toFixed(2), 'm por delante:', f.op.t, f.x, f.z) }
if (escribe) { fs.writeFileSync(F, '[\n' + O.map(o => JSON.stringify(o)).join(',\n') + '\n]\n'); bien = true }
