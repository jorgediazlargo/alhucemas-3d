// Trabaja aparte para que la imagen no se pare: baja, descomprime y ordena los bytes de cada tesela.
import { MeshoptDecoder } from 'meshoptimizer/decoder'
import { trae, cuenta } from './trozos.js'
import { ordena } from './partes.js'
import { gunzipSync } from 'fflate'
async function abre (url, avisa) { const b = await trae(url, avisa); if (b[0] !== 0x1f || b[1] !== 0x8b) return b; if (typeof DecompressionStream === 'undefined') return gunzipSync(b); return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) }
let ult = 0; cuenta.mueve = () => { postMessage({ suma: cuenta.bajado - ult }); ult = cuenta.bajado }
onmessage = async ({ data: { k, url, modo, avisa } }) => {
  try {
    const b = await abre(url, avisa); if (modo === 'crudo') return postMessage({ k, b: b.buffer }, [b.buffer])
    await MeshoptDecoder.ready; const d = new DataView(b.buffer, b.byteOffset); const l = d.getUint32(4, true); const cab = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + l))); const o = 8 + l; const tr = []
    for (const p of cab.p) {
      const v = new Uint8Array(p.n * 20); MeshoptDecoder.decodeVertexBuffer(v, p.n, 20, b.subarray(o + p.a, o + p.a + p.la)); const i4 = new Uint8Array(p.i * 4); MeshoptDecoder.decodeIndexBuffer(i4, p.i, 4, b.subarray(o + p.b, o + p.b + p.lb)); const i32 = new Uint32Array(i4.buffer)
      const s = new Int16Array(v.buffer); const w = new Uint32Array(v.buffer); const n = p.n; const pos = new Int16Array(n * 4); const nor = new Uint32Array(n); const col = new Uint32Array(n); const uv = new Uint32Array(n); const bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]
      for (let i = 0; i < n; i++) { for (let j = 0; j < 4; j++) { const x = s[i * 10 + j]; pos[i * 4 + j] = x; if (j < 3) { if (x < bb[j]) bb[j] = x; if (x > bb[j + 3]) bb[j + 3] = x } } nor[i] = w[i * 5 + 2]; col[i] = w[i * 5 + 3]; uv[i] = w[i * 5 + 4] }
      p.pos = pos; p.nor = new Int8Array(nor.buffer); p.col = new Uint8Array(col.buffer); p.uv = new Int16Array(uv.buffer); p.bb = bb; p.ind = n < 65536 ? new Uint16Array(i32) : i32; if (p.tr) p.np = p.tr.map(t => ordena(p.ind, pos, t[2], t[3])); else p.np = ordena(p.ind, pos, 0, p.i); tr.push(p.pos.buffer, p.nor.buffer, p.col.buffer, p.uv.buffer, p.ind.buffer)
    }
    postMessage({ k, cab }, tr)
  } catch (e) { postMessage({ k, error: e.message }) }
}
