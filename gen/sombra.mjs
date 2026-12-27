// La luz viaja como raíz cuadrada (el sombreador la eleva): así caben los charcos y la penumbra en 7 bits. Alcance 14 m; misma cuenta en rayos.c y en web/src/material.js (foco).
// Sombra de contacto por vértice (rayos contra lo que hay alrededor) y luz de farola. Se calcula una vez, aquí, y viaja en el color.
import * as T from 'three'
import { MeshBVH } from 'three-mesh-bvh'
export function escenaRayos (mallas, suelo) { // mallas: [Malla] en coordenadas de mundo
  let nv = 0; let ni = 0; for (const m of mallas) { nv += m.nv; ni += m.ind.length }
  const p = new Float32Array(nv * 3); const i = new Uint32Array(ni); let a = 0; let b = 0
  for (const m of mallas) { p.set(m.pos, a * 3); for (let k = 0; k < m.ind.length; k++) i[b + k] = m.ind[k] + a; a += m.nv; b += m.ind.length }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(new T.BufferAttribute(i, 1)); return { bvh: new MeshBVH(g, { maxLeafTris: 6 }), suelo }
}
const RAYOS = (() => { const l = []; const n = 40; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const f = i * 2.399963; const r = Math.sqrt(u); l.push([r * Math.cos(f), Math.sqrt(1 - u), r * Math.sin(f)]) } return l })()
const ray = new T.Ray(); const dir = new T.Vector3()
export function contacto (M, E, { largo = 9, luces = [] } = {}) {
  const n = M.nv; const ao = new Float32Array(n); const lam = new Float32Array(n); const P = M.pos; const Nn = M.nor
  const cen = new Float32Array(n * 3).fill(0); const cu = new Uint8Array(n) // cada vértice se mira un poco hacia dentro de su cara, para no caer dentro del vecino
  for (let t = 0; t < M.ind.length; t += 3) { const q = [M.ind[t], M.ind[t + 1], M.ind[t + 2]]; for (const v of q) for (let j = 0; j < 3; j++) cen[v * 3 + j] += (P[q[0] * 3 + j] + P[q[1] * 3 + j] + P[q[2] * 3 + j]) / 3; for (const v of q) cu[v]++ }
  const memo = new Map()
  for (let v = 0; v < n; v++) {
    if (!cu[v]) { ao[v] = 1; continue }
    const nx = Nn[v * 3]; const ny = Nn[v * 3 + 1]; const nz = Nn[v * 3 + 2]; const d = [0, 1, 2].map(j => cen[v * 3 + j] / cu[v] - P[v * 3 + j]); const l = Math.hypot(...d) || 1; const e = Math.min(l * 0.35, 0.10) / l
    const x = P[v * 3] + d[0] * e + nx * 0.02; const y = P[v * 3 + 1] + d[1] * e + ny * 0.02; const z = P[v * 3 + 2] + d[2] * e + nz * 0.02
    const key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)},${nx.toFixed(1)},${ny.toFixed(1)}`; const g = memo.get(key); if (g) { ao[v] = g[0]; lam[v] = g[1]; continue }
    const t = Math.abs(ny) > 0.9 ? [1, 0, 0] : [0, 1, 0]; let ux = t[1] * nz - t[2] * ny; let uy = t[2] * nx - t[0] * nz; let uz = t[0] * ny - t[1] * nx; const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul; const wx = ny * uz - nz * uy; const wy = nz * ux - nx * uz; const wz = nx * uy - ny * ux
    let s = 0; ray.origin.set(x, y, z); const hs = E.suelo ? E.suelo(x, z) : -1e9
    for (const r of RAYOS) {
      dir.set(ux * r[0] + nx * r[1] + wx * r[2], uy * r[0] + ny * r[1] + wy * r[2], uz * r[0] + nz * r[1] + wz * r[2]); ray.direction.copy(dir)
      let q = 1e9; if (dir.y < -0.02 && hs > -1e8) q = Math.max(0, (y - hs) / -dir.y)
      const h = E.bvh.raycastFirst(ray, T.DoubleSide, 0, Math.min(largo, q)); if (h) q = h.distance
      s += q >= largo ? 1 : dir.y < -0.02 && !h ? 0.30 + 0.70 * (q / largo) : Math.pow(q / largo, 0.8)
    }
    let L = 0; for (const f of luces) { const dx = f[0] - x; const dy = f[1] - y; const dz = f[2] - z; const D = dx * dx + dy * dy + dz * dz; if (D > 196) continue; const m = Math.sqrt(D); const c = (dx * nx + dy * ny + dz * nz) / m; if (c <= 0) continue; const k = c / (1 + D * 0.16) * (1 - D / 196) ** 2 * Math.min(2.5, (f[3] || 1) ** 1.5); if (k < 0.002) continue; dir.set(dx / m, dy / m, dz / m); ray.direction.copy(dir); if (!E.bvh.raycastFirst(ray, T.DoubleSide, 0.05, m - 0.5)) L += k }
    ao[v] = Math.min(1, s / RAYOS.length); lam[v] = Math.sqrt(Math.min(1, L)); memo.set(key, [ao[v], lam[v]])
  }
  return { ao, lam }
}
