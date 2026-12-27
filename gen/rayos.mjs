// Misma cuenta que contacto() de sombra.mjs, pero en C (50 veces más rápida). Si no hay compilador, se usa la de siempre.
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'
import { escenaRayos, contacto } from './sombra.mjs'
import os from 'node:os'
const EXE = 'gen/salida/rayos'
export function prepara () { try { if (!fs.existsSync(EXE) || fs.statSync(EXE).mtimeMs < fs.statSync('gen/rayos.c').mtimeMs) { fs.mkdirSync('gen/salida', { recursive: true }); const r = spawnSync('gcc', ['-O3', '-march=native', '-ffast-math', '-o', EXE, 'gen/rayos.c', '-lm']); return r.status === 0 } return true } catch { return false } }
const hay = prepara(); let k = 0
export function sombrea (M, mallas, luces = [], largo = 9) { // M: la malla que se pinta; mallas: todo lo que tapa
  if (!hay) return contacto(M, escenaRayos(mallas), { luces, largo })
  const n = M.nv; const P = M.pos; const N = M.nor; const cen = new Float32Array(n * 3); const cu = new Uint8Array(n)
  for (let t = 0; t < M.ind.length; t += 3) { const a = M.ind[t]; const b = M.ind[t + 1]; const c = M.ind[t + 2]; for (let j = 0; j < 3; j++) { const m = (P[a * 3 + j] + P[b * 3 + j] + P[c * 3 + j]) / 3; cen[a * 3 + j] += m; cen[b * 3 + j] += m; cen[c * 3 + j] += m } cu[a]++; cu[b]++; cu[c]++ }
  const memo = new Map(); const de = new Int32Array(n).fill(-1); const q = []
  for (let v = 0; v < n; v++) { if (!cu[v]) continue; const nx = N[v * 3]; const ny = N[v * 3 + 1]; const nz = N[v * 3 + 2]; const dx = cen[v * 3] / cu[v] - P[v * 3]; const dy = cen[v * 3 + 1] / cu[v] - P[v * 3 + 1]; const dz = cen[v * 3 + 2] / cu[v] - P[v * 3 + 2]; const l = Math.hypot(dx, dy, dz) || 1; const e = Math.min(l * 0.35, 0.10) / l; const x = P[v * 3] + dx * e + nx * 0.02; const y = P[v * 3 + 1] + dy * e + ny * 0.02; const z = P[v * 3 + 2] + dz * e + nz * 0.02; const key = Math.round(x * 50) + ',' + Math.round(y * 50) + ',' + Math.round(z * 50) + ',' + Math.round(nx * 10) + ',' + Math.round(ny * 10) + ',' + Math.round(nz * 10); let i = memo.get(key); if (i === undefined) { i = q.length / 6; memo.set(key, i); q.push(x, y, z, nx, ny, nz) } de[v] = i }
  let nt = 0; for (const m of mallas) nt += m.ind.length / 3; const tr = new Float32Array(nt * 9); let o = 0; for (const m of mallas) for (let i = 0; i < m.ind.length; i++) { const p = m.ind[i] * 3; tr[o++] = m.pos[p]; tr[o++] = m.pos[p + 1]; tr[o++] = m.pos[p + 2] }
  const f = `${os.tmpdir()}/r_${process.pid}_${Math.random().toString(36).slice(2, 8)}_${k++}`; const c = new Int32Array([nt, q.length / 6, luces.length]); const fd = fs.openSync(f, 'w'); fs.writeSync(fd, new Uint8Array(c.buffer)); fs.writeSync(fd, new Uint8Array(new Float32Array([largo]).buffer)); fs.writeSync(fd, new Uint8Array(tr.buffer)); fs.writeSync(fd, new Uint8Array(new Float32Array(q).buffer)); fs.writeSync(fd, new Uint8Array(new Float32Array(luces.flatMap(l => [l[0], l[1], l[2], l[3] || 1])).buffer)); fs.closeSync(fd)
  const r = spawnSync(EXE, [f, f + 's']); if (r.status !== 0) { fs.rmSync(f, { force: true }); return contacto(M, escenaRayos(mallas), { luces, largo }) } const b = fs.readFileSync(f + 's'); fs.rmSync(f); fs.rmSync(f + 's'); const s = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); const m = q.length / 6; const ao = new Float32Array(n); const lam = new Float32Array(n); for (let v = 0; v < n; v++) { ao[v] = de[v] < 0 ? 1 : s[de[v]]; lam[v] = de[v] < 0 ? 0 : s[m + de[v]] } return { ao, lam }
}
