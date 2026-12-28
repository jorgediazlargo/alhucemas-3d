// La gente que lleva algo comparte malla con su tipo de base: se descarga sólo lo que carga y aquí se junta, con los brazos doblados para agarrarlo.
const gira = (z, y, a) => [z * Math.cos(a) - y * Math.sin(a), z * Math.sin(a) + y * Math.cos(a)]
export function brazo (y, z, ny, nz, u, w, [h, c], j) { // u, w: cuánto sigue al hombro y al codo; h, c: ángulos; j: articulaciones (malla.json, rig.j)
  const [,,,,,, sy, sz, ey, ez] = j; const a = gira(z - sz, y - sy, h); const e = gira(ez - sz, ey - sy, h); const b = gira(z - ez, y - ey, h + c); const n = gira(nz, ny, h * u + c * w)
  return [y * (1 - u) + (sy + a[1]) * (u - w) + (sy + e[1] + b[1]) * w, z * (1 - u) + (sz + a[0]) * (u - w) + (sz + e[0] + b[0]) * w, n[1], n[0]]
}
export function suma (b, x, rig, pose = {}) { // b: la persona; x: lo que lleva (los dos ya descomprimidos)
  const une = (k, s) => { const o = new b[k].constructor(b.n * s + x.n * s); o.set(b[k].subarray(0, b.n * s)); o.set(x[k].subarray(0, x.n * s), b.n * s); return o }; const pos = une('pos', 4); const nor = une('nor', 4); const col = une('col', 4); const ind = new b.ind.constructor(b.i + x.i); ind.set(b.ind.subarray(0, b.i)); for (let i = 0; i < x.i; i++) ind[b.i + i] = x.ind[i] + b.n
  for (let i = 0; i < b.n; i++) { const m = col[i * 4] & 7; const l = m === 3 ? pose.L : m === 4 ? pose.R : null; if (!l) continue; const k = i * 4; const r = brazo(pos[k + 1] / 1024, pos[k + 2] / 1024, nor[k + 1], nor[k + 2], col[k + 1] / 255, col[k + 2] / 255, l, rig.j); pos[k + 1] = Math.round(r[0] * 1024); pos[k + 2] = Math.round(r[1] * 1024); nor[k + 1] = Math.max(-127, Math.min(127, Math.round(r[2]))); nor[k + 2] = Math.max(-127, Math.min(127, Math.round(r[3]))) }
  return { ...x, pos, nor, col, uv: une('uv', 2), ind, n: b.n + x.n, i: b.i + x.i }
}
