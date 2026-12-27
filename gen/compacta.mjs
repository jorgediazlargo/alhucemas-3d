// Empaquetado de las teselas: une vértices iguales, ordena para la tarjeta gráfica y comprime (meshopt + gzip). 20 bytes por vértice.
import { MeshoptEncoder } from 'meshoptimizer'
import zlib from 'node:zlib'
await MeshoptEncoder.ready
export function trenza (q) { // {pos,nor,col,uv,ind,n} -> {v:Uint8Array(n*20), ind:Uint32Array, n}
  const b = new Uint8Array(q.n * 20); const d = new DataView(b.buffer)
  for (let i = 0; i < q.n; i++) { const o = i * 20; for (let j = 0; j < 4; j++) d.setInt16(o + j * 2, q.pos[i * 4 + j], true); for (let j = 0; j < 4; j++) { d.setInt8(o + 8 + j, q.nor[i * 4 + j]); b[o + 12 + j] = q.col[i * 4 + j] } d.setInt16(o + 16, q.uv[i * 2], true); d.setInt16(o + 18, q.uv[i * 2 + 1], true) }
  return { v: b, ind: Uint32Array.from(q.ind), n: q.n }
}
export function une (q) { // vértices idénticos, uno solo; fuera los triángulos sin superficie
  const w = new Uint32Array(q.v.buffer, q.v.byteOffset, q.n * 5); let t = 1; while (t < q.n * 2) t *= 2; const H = new Int32Array(t).fill(-1); const R = new Uint32Array(q.n); let m = 0; const o = new Uint32Array(q.n * 5)
  for (let i = 0; i < q.n; i++) { let h = 2166136261; for (let j = 0; j < 5; j++) { h = Math.imul(h ^ w[i * 5 + j], 0x9E3779B1); h ^= h >>> 15 } let k = (h >>> 0) & (t - 1); for (;;) { const e = H[k]; if (e < 0) { H[k] = m; o.set(w.subarray(i * 5, i * 5 + 5), m * 5); R[i] = m++; break } let ok = true; for (let j = 0; j < 5; j++) if (o[e * 5 + j] !== w[i * 5 + j]) { ok = false; break } if (ok) { R[i] = e; break } k = (k + 1) & (t - 1) } }
  const I = new Uint32Array(q.ind.length); let c = 0; const pv = new Int16Array(o.buffer); const ig = (a, b) => pv[a * 10] === pv[b * 10] && pv[a * 10 + 1] === pv[b * 10 + 1] && pv[a * 10 + 2] === pv[b * 10 + 2]
  for (let i = 0; i < q.ind.length; i += 3) { const a = R[q.ind[i]]; const b = R[q.ind[i + 1]]; const d = R[q.ind[i + 2]]; if (a === b || b === d || a === d || ig(a, b) || ig(b, d) || ig(a, d)) continue; I[c++] = a; I[c++] = b; I[c++] = d }
  return { v: new Uint8Array(o.buffer, 0, m * 20), ind: I.slice(0, c), n: m }
}
export function ordena (q, trozos) { // trozos: [[desde,hasta]] de índices que deben seguir juntos (una tesela dentro de su grupo)
  const [r, u] = MeshoptEncoder.reorderMesh(trozos ? q.ind.slice() : q.ind, true, false); const v = new Uint8Array(u * 20)
  for (let i = 0; i < q.n; i++) if (r[i] !== 0xffffffff) v.set(q.v.subarray(i * 20, i * 20 + 20), r[i] * 20)
  if (trozos) { const I = q.ind.map(i => r[i]); return { v, ind: I, n: u } } // con trozos sólo se reordenan los vértices
  return { v, ind: q.ind, n: u }
}
export function sella (partes, meta = {}) { // [{v,ind,n,meta,o}] -> gzip
  const cab = { ...meta, p: [] }; const bl = []; let off = 0
  for (const q of partes) { const a = MeshoptEncoder.encodeVertexBuffer(q.v, q.n, 20); const b = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(q.ind.buffer, q.ind.byteOffset, q.ind.byteLength), q.ind.length, 4); cab.p.push({ ...(q.meta || {}), o: q.o || [0, 0, 0], n: q.n, i: q.ind.length, a: off, la: a.length, b: off + a.length, lb: b.length }); bl.push(a, b); off += a.length + b.length }
  const t = new TextEncoder().encode(JSON.stringify(cab)); const o = new Uint8Array(8 + t.length + off); const d = new DataView(o.buffer); d.setUint32(0, 0x32363541, true); d.setUint32(4, t.length, true); o.set(t, 8); let k = 8 + t.length; for (const x of bl) { o.set(x, k); k += x.length }
  return zlib.gzipSync(o, { level: 9 })
}
