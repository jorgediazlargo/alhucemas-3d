// Lo que se repite alrededor del Hotel Mohamed V y de Villa Roca: el pinar de su ladera, los coches de la explanada y lo que estorba en los sitios de antes y de ahora.
// node herramientas/hotel.mjs -> datos/mas/hotel.json. Va después de relieve.sh y antes de monte.mjs. Se puede repetir.
import fs from 'node:fs'; import { clase } from '../gen/altura.mjs'; import { azar } from '../gen/malla.mjs'; import * as H from '../gen/heroes/hotel_mohamed_v.mjs'; import * as V from '../gen/heroes/villa_roca.mjs'
const lee = f => JSON.parse(fs.readFileSync(f)); const O = lee('datos/objetos.json'); const Q = lee('gen/salida/calles65.json'); const HU = lee('gen/salida/huellas.json'); const L = lee('datos/lugares.json'); const A = azar('hotel')
const dentro = (p, x, z) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i]; const [c, d] = p[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) r = !r } return r }
const dSeg = (x, z, a, b) => { const u = b[0] - a[0]; const v = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))); return Math.hypot(x - a[0] - u * t, z - a[1] - v * t) }
const hasta = (p, x, z) => dentro(p, x, z) ? 0 : Math.min(...p.map((a, i) => dSeg(x, z, a, p[(i + 1) % p.length])))
const PIN = Q.pinar_hotel[0]; const LOMA = Q.pinar[0]; const AHORA = [HU.hotel_mohamed_v.p, HU.villa_roca.p]
const ANTES = [[478, -45], [570, -45], [570, 34], [478, 34]]; const VILLA = [[620, -82], [660, -82], [660, -46], [620, -46]]; const PINAR = [[495, 32], [560, 30], [604, 70], [592, 113], [518, 108]] // dónde estaban
const COCHE = /^(citroen|peugeot|escarabajo|land_rover|seat|juvaquatre|berlina|renault|simca|taxi|jeep)/; const MATA = /^(matorral|mancha|pita|chumbera|hierba)$/ // de las matas se ocupa monte.mjs
const quita = []; const fuera = o => quita.push({ id: o.id, x: o.x, z: o.z, r: 0.05 }); const coches = []
for (const o of O) {
  if (AHORA.some(p => hasta(p, o.x, o.z) < 4) || MATA.test(o.id) && hasta(AHORA[0], o.x, o.z) < 45 && clase(o.x, o.z) !== 'monte') { fuera(o); continue } if (MATA.test(o.id)) continue
  if (COCHE.test(o.id) && (hasta(ANTES, o.x, o.z) < 1 || hasta(AHORA[0], o.x, o.z) < 34 && clase(o.x, o.z) === 'asfalto')) { fuera(o); coches.push(o); continue }
  if ((dentro(PINAR, o.x, o.z) || dentro(ANTES, o.x, o.z)) && o.id === 'pino' && !dentro(PIN, o.x, o.z) && !dentro(LOMA, o.x, o.z)) { fuera(o); continue }
  if ((dentro(ANTES, o.x, o.z) || dentro(VILLA, o.x, o.z)) && /^(palma|palmera|adelfa|laurel|buganvilla)$/.test(o.id)) fuera(o)
}
const pon = []; const mete = (id, x, z, e, k = {}) => pon.push({ id, x: +x.toFixed(2), z: +z.toFixed(2), g: +(A() * 6.283).toFixed(3), e: +e.toFixed(2), ...k })
// pinos apretados al pie del hotel (fotos 50 y 51) y los claros que dejan el hotel y la villa en el pinar de arriba
const siembra = (p, paso, n) => { const c = p.map(q => q[0]); const d = p.map(q => q[1]); const x0 = Math.min(...c); const z0 = Math.min(...d); const w = Math.max(...c) - x0; const h = Math.max(...d) - z0; for (let i = 0; i < n; i++) { const x = x0 + A() * w; const z = z0 + A() * h; if (!dentro(p, x, z) || p !== PIN && !dentro(LOMA, x, z) || [0, 1, 2, 3, 4, 5].some(k => clase(x + Math.cos(k) * 1.8, z + Math.sin(k) * 1.8) !== 'monte') || AHORA.some(q => hasta(q, x, z) < 4.5)) continue; const cerca = q => Math.hypot(q.x - x, q.z - z) < paso; if (pon.some(cerca) || O.some(q => q.id === 'pino' && !quita.some(u => u.x === q.x && u.z === q.z) && cerca(q))) continue; mete('pino', x, z, 0.62 + A() * 0.4) } }
siembra(PIN, 4.1, 2500); siembra(VILLA, 5.2, 300); siembra(ANTES, 5.2, 500)
for (const [M, id] of [[H, 'hotel_mohamed_v'], [V, 'villa_roca']]) { const l = L.find(q => q.id === id); const c = Math.cos(l.g); const s = Math.sin(l.g); for (const [a, x, z, e] of M.arboles) mete(a === 'palmera' ? 'palma' : a, l.x + c * x + s * z, l.z - s * x + c * z, e) }
const sitios = Q.aparca.filter(a => a.donde === 'hotel'); sitios.forEach((a, i) => { if (A() < 0.14 || !coches.length) return; const o = coches[i % coches.length]; pon.push({ id: o.id, x: +(a.x + (A() - 0.5) * 0.3).toFixed(2), z: +(a.z + (A() - 0.5) * 0.3).toFixed(2), g: +(a.g + (A() - 0.5) * 0.1 + (A() < 0.3 ? Math.PI : 0)).toFixed(3), e: 1, ...(o.c ? { c: o.c } : {}) }) })
fs.writeFileSync('datos/mas/hotel.json', '{"quita":[\n' + quita.map(q => JSON.stringify(q)).join(',\n') + '\n],"pon":[\n' + pon.map(q => JSON.stringify(q)).join(',\n') + '\n]}\n')
const cuenta = v => Object.entries(v.reduce((q, o) => { q[o.id] = (q[o.id] || 0) + 1; return q }, {})).map(q => q.join(' ')).join(', '); console.log('quita', cuenta(quita)); console.log('pone', cuenta(pon))
