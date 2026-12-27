// De bytes a geometría de three, y descarga que se reanuda sola si la red falla.
import * as T from 'three'
import { separa } from '../../gen/empaqueta.mjs'
export const cuenta = { bajado: 0, total: 0, mueve: null }
export async function trae (url, avisa = true) { // con Range: si se corta, sigue por donde iba
  let b = []; let n = 0; let espera = 400
  for (let k = 0; ; k++) {
    try {
      const c = new AbortController(); let t = setTimeout(() => c.abort(), 12000); const r = await fetch(url, { signal: c.signal, headers: n ? { Range: `bytes=${n}-` } : {} }); if (!r.ok) throw Object.assign(Error(url + ' ' + r.status), { fin: r.status === 404 }); if (n && r.status !== 206) { if (avisa) cuenta.bajado -= n; b = []; n = 0 }
      const l = r.body.getReader(); for (;;) { const { done, value } = await l.read(); clearTimeout(t); if (done) break; t = setTimeout(() => c.abort(), 12000); b.push(value); n += value.length; if (avisa) { cuenta.bajado += value.length; cuenta.mueve && cuenta.mueve() } espera = 400 }
      break
    } catch (e) { if (e.fin || k > 40) throw e; await new Promise(s => setTimeout(s, espera)); espera = Math.min(6000, espera * 1.7) }
  }
  const o = new Uint8Array(n); let i = 0; for (const x of b) { o.set(x, i); i += x.length } return o
}
export async function abre (url, avisa) { const b = await trae(url, avisa); if (b[0] !== 0x1f || b[1] !== 0x8b) return b.buffer; return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() }
export function geometria (q, inst) {
  const g = new T.BufferGeometry(); const a = (n, d, s, k) => { const t = new T.BufferAttribute(d, s, k); t.onUpload(function () { this.array = null }); g.setAttribute(n, t) }
  let mx = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < q.n; i++) for (let j = 0; j < 3; j++) { const v = q.pos[i * 4 + j]; if (v < mx[j]) mx[j] = v; if (v > mx[j + 3]) mx[j + 3] = v }
  if (inst) mx = mx.map(v => v / 256)
  g.boundingBox = new T.Box3(new T.Vector3(...mx.slice(0, 3)), new T.Vector3(...mx.slice(3))); g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere())
  a('position', q.pos, 4, false); a('normal', q.nor, 4, true); a('color', q.col, 4, true); a('uv', q.uv, 2, false); const x = new T.BufferAttribute(q.ind, 1); x.onUpload(function () { this.array = null }); g.setIndex(x); g.setDrawRange(0, q.i); return g
}
export { separa }
export function malla (q, mat) { const m = new T.Mesh(geometria(q), mat); m.scale.setScalar(1 / 256); m.position.fromArray(q.o); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; return m }
