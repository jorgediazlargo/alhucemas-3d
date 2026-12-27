// huellas de los edificios singulares ya colocadas en el mundo -> gen/salida/huellas.json (las usa terreno.py)
import fs from 'node:fs'
const L = JSON.parse(fs.readFileSync('datos/lugares.json')); const o = {}
for (const q of L) { const f = `gen/heroes/${q.id}.mjs`; if (q.pendiente || !fs.existsSync(f)) continue; try { const m = await import(process.cwd() + '/' + f); const e = q.e || 1; const c = Math.cos(q.g || 0) * e; const s = Math.sin(q.g || 0) * e; const v = q.op && m.variantes && m.variantes[q.op.variante]; const h = (v && v.huella) || m.huella || (m.huellas && m.huellas.flat()); if (h) o[q.k || q.id] = { x: q.x, z: q.z, g: q.g || 0, ...(q.y !== undefined ? { y0: q.y } : {}), p: h.map(([x, z]) => [q.x + c * x + s * z, q.z - s * x + c * z]) } } catch (e) { console.log(q.id, e.message.slice(0, 80)) } }
fs.writeFileSync('gen/salida/huellas.json', JSON.stringify(o)); console.log(Object.keys(o).length, 'edificios colocados')
