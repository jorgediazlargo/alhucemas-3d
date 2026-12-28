// node herramientas/modelos/lejos.mjs burro 420: rehace el nivel de lejos de un modelo aligerando el de cerca, para que no se le afilen las patas
import fs from 'node:fs'; import { MeshoptSimplifier as S } from 'meshoptimizer'
const [id, tri = 420] = process.argv.slice(2); const f = `gen/modelos/${id}/malla.json`; const m = JSON.parse(fs.readFileSync(f)); const q = m.niveles[0]; const n = q.p.length / 3; await S.ready
const at = new Float32Array(n * 5); for (let i = 0; i < n; i++) at.set([q.n[i * 3], q.n[i * 3 + 1], q.n[i * 3 + 2], q.uv[i * 2], q.uv[i * 2 + 1]], i * 5)
const [ix, err] = S.simplifyWithAttributes(new Uint32Array(q.i), new Float32Array(q.p), 3, at, 5, [0.15, 0.15, 0.15, 0.6, 0.6], null, tri * 3, 0.2, [])
const nuevo = new Map(); const o = { p: [], n: [], uv: [], i: [] }; for (const v of ix) { if (!nuevo.has(v)) { nuevo.set(v, nuevo.size); o.p.push(...q.p.slice(v * 3, v * 3 + 3)); o.n.push(...q.n.slice(v * 3, v * 3 + 3)); o.uv.push(...q.uv.slice(v * 2, v * 2 + 2)) } o.i.push(nuevo.get(v)) }
m.niveles[1] = o; m.tri[1] = o.i.length / 3; fs.writeFileSync(f, JSON.stringify(m)); console.log(id, m.tri, 'error', err.toFixed(3))
