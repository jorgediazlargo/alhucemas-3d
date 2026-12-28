// Malla -> bytes. 20 bytes por vértice: posición int16 (1/256 m) + capa, normal int8 + lámpara, color + sombra de contacto, uv int16 (1/256 m).
export function cuantiza (M, ao, lamp, o = [0, 0, 0]) {
  const n = M.nv; const pos = new Int16Array(n * 4); const nor = new Int8Array(n * 4); const col = new Uint8Array(n * 4); const uv = new Int16Array(n * 2); const c = v => Math.max(-32767, Math.min(32767, Math.round(v)))
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) { pos[i * 4 + j] = c((M.pos[i * 3 + j] - o[j]) * 256); nor[i * 4 + j] = Math.round(M.nor[i * 3 + j] * 127); col[i * 4 + j] = Math.max(0, Math.min(255, Math.round(M.col[i * 3 + j] * 255))) }
    pos[i * 4 + 3] = M.capa[i]; nor[i * 4 + 3] = lamp ? Math.round(lamp[i] * 127) : 0; col[i * 4 + 3] = ao ? Math.round(ao[i] * 255) : 255
    uv[i * 2] = c(M.uv[i * 2] * 256); uv[i * 2 + 1] = c(M.uv[i * 2 + 1] * 256)
  }
  if (M.rig) for (let i = 0; i < n; i++) { // la gente se mira de cerca: 1 mm en vez de 4, y a cambio la foto a 1/8 de punto y lo demás con menos escalones, que apenas pesa más
    for (let j = 0; j < 3; j++) { pos[i * 4 + j] = c((M.pos[i * 3 + j] - o[j]) * 1024); nor[i * 4 + j] = Math.max(-124, Math.min(124, Math.round(M.nor[i * 3 + j] * 31) * 4)); if (j) col[i * 4 + j] = Math.min(255, Math.round(col[i * 4 + j] / 5) * 5) }
    nor[i * 4 + 3] = Math.min(127, Math.round(nor[i * 4 + 3] / 4) * 4); col[i * 4 + 3] = Math.min(255, Math.round(col[i * 4 + 3] / 17) * 17); uv[i * 2] = c(M.uv[i * 2] * 64); uv[i * 2 + 1] = c(M.uv[i * 2 + 1] * 64)
  }
  const ind = n < 65536 ? new Uint16Array(M.ind) : new Uint32Array(M.ind)
  return { pos, nor, col, uv, ind, n }
}
export function acercaUV (M, rotulo = 31) { // resta a cada cara un múltiplo entero de la repetición para que uv quepa en ±128 m. Los rótulos no se tocan.
  const f = Math.floor
  for (let i = 0; i < M.ind.length; i += 3) for (const e of [0, 1]) { const q = [0, 1, 2].map(j => M.ind[i + j]); if (M.capa[q[0]] >= rotulo) continue; const v = M.uv[q[0] * 2 + e]; if (Math.abs(v) > 100) { const r = f(v / 60) * 60; for (const k of q) if (Math.abs(M.uv[k * 2 + e]) > 100) M.uv[k * 2 + e] -= r } }
}
export function junta (partes, meta = {}) { // [{nombre, ...cuantiza, o}] -> ArrayBuffer con cabecera JSON
  const cab = { ...meta, p: [] }; const bl = []; let off = 0; const mete = a => { const r = off; bl.push([off, a]); off += (a.byteLength + 3) & ~3; return r }
  for (const q of partes) cab.p.push({ ...(q.meta || {}), nombre: q.nombre, o: q.o || [0, 0, 0], n: q.n, i: q.ind.length, g: q.ind instanceof Uint32Array ? 4 : 2, pos: mete(q.pos), nor: mete(q.nor), col: mete(q.col), uv: mete(q.uv), ind: mete(q.ind) })
  let t = new TextEncoder().encode(JSON.stringify(cab)); while (t.length % 4) t = new Uint8Array([...t, 32]); const b = new Uint8Array(8 + t.length + off); new DataView(b.buffer).setUint32(0, 0x31363541, true); new DataView(b.buffer).setUint32(4, t.length, true); b.set(t, 8)
  for (const [o, a] of bl) b.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), 8 + t.length + o); return b
}
export function separa (buf) { // inverso, en el navegador
  const d = new DataView(buf); const l = d.getUint32(4, true); const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, l))); const b = 8 + l
  for (const q of cab.p) { q.pos = new Int16Array(buf, b + q.pos, q.n * 4); q.nor = new Int8Array(buf, b + q.nor, q.n * 4); q.col = new Uint8Array(buf, b + q.col, q.n * 4); q.uv = new Int16Array(buf, b + q.uv, q.n * 2); q.ind = q.g === 4 ? new Uint32Array(buf, b + q.ind, q.i) : new Uint16Array(buf, b + q.ind, q.i) }
  return cab
}
