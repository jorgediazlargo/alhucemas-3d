// Piezas modeladas con Bob (https://github.com/Bndrwe/bob): node herramientas/bob.mjs iglesia_portada [...]   (sin nombres: todas)
// gen/bob/<id>.pipe -> gen/bob/<id>.json (geometría de cerca y de lejos). El .json va al repo: para construir la web no hace falta Bob.
// Bob se busca en $BOB, en ~/alh/bin/bob o en el PATH. El guion puede empezar por «lod = 0»: se ejecuta otra vez con lod=1 para el nivel lejano.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'
const D = 'gen/bob/'; const casa = path.join(os.homedir(), 'alh/bin/bob'); const BOB = process.env.BOB || (fs.existsSync(casa) ? casa : 'bob')
const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(D).filter(f => f.endsWith('.pipe')).map(f => f.slice(0, -5))
const aS = v => v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055
function nivel (id, lod) {
  const guion = fs.readFileSync(D + id + '.pipe', 'utf8'); const tieneLod = /^lod\s*=/m.test(guion); const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'bob-')), id + '.glb')
  const inf = JSON.parse(execFileSync(BOB, ['eval', '--json', '--scene', ...(tieneLod ? ['--set', 'lod=' + lod] : []), '--out', tmp, path.resolve(D + id + '.pipe')], { maxBuffer: 1 << 28 }))
  if (!lod) { for (const w of inf.warnings || []) if (!/is no preset/.test(w)) console.log('  aviso:', w); for (const [n, p] of Object.entries(inf.parts || {})) if (!p.watertight) console.log('  no es un sólido cerrado:', n) }
  const b = fs.readFileSync(tmp); fs.rmSync(path.dirname(tmp), { recursive: true }); const l = b.readUInt32LE(12); const j = JSON.parse(b.subarray(20, 20 + l)); const bin = b.subarray(20 + l + 8)
  const lee = i => { const a = j.accessors[i]; const v = j.bufferViews[a.bufferView]; const o = (v.byteOffset || 0) + (a.byteOffset || 0); const n = a.count * ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 })[a.type]; const T = { 5126: [4, 'readFloatLE'], 5123: [2, 'readUInt16LE'], 5125: [4, 'readUInt32LE'], 5121: [1, 'readUInt8'] }[a.componentType]; const r = new Array(n); for (let k = 0; k < n; k++) r[k] = bin[T[1]](o + k * T[0]); return r }
  const sal = []
  const nodo = (k, t) => { const n = j.nodes[k]; if (n.rotation || n.scale || n.matrix) throw Error(id + ': nodo girado o escalado, no esperado: ' + n.name); const q = (n.translation || [0, 0, 0]).map((v, i) => v + t[i])
    if (n.mesh !== undefined) for (const p of j.meshes[n.mesh].primitives) {
      const m = j.materials?.[p.material] || {}; const f = m.pbrMetallicRoughness?.baseColorFactor || [0.8, 0.8, 0.8]; const plano = f.slice(0, 3).every(v => Math.abs(v - 0.8) < 1e-4)
      sal.push({ n: n.name, capa: m.name, ...(plano ? {} : { color: f.slice(0, 3).map(v => +aS(v).toFixed(3)) }), p: lee(p.attributes.POSITION).map((v, i) => Math.round((v + q[i % 3]) * 1000)), nor: lee(p.attributes.NORMAL).map(v => Math.round(v * 100)), i: p.indices === undefined ? Array.from({ length: j.accessors[p.attributes.POSITION].count }, (_, i) => i) : lee(p.indices) }) }
    for (const h of n.children || []) nodo(h, q) }
  for (const k of j.scenes[j.scene || 0].nodes) if (j.nodes[k].mesh !== undefined || j.nodes[k].children) nodo(k, [0, 0, 0])
  return sal
}
for (const id of ids) { const r = [nivel(id, 0), nivel(id, 1)]; fs.writeFileSync(`${D}${id}.json`, JSON.stringify(r)); console.log(id, r.map(n => n.reduce((s, p) => s + p.i.length / 3, 0) + ' triángulos').join(' cerca, ') + ' lejos;', [...new Set(r[0].map(p => p.capa))].join(' ')) }
