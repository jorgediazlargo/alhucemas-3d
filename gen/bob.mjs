// Pone en una Malla una pieza modelada con Bob (herramientas/bob.mjs). Toma los materiales del pueblo: en el guion, mat("cal", color="#f7f4ec").
import fs from 'node:fs'
import { CAPAS } from './materiales.mjs'
import { Malla } from './malla.mjs'
const datos = new Map(); const lee = id => { if (!datos.has(id)) datos.set(id, JSON.parse(fs.readFileSync(new URL(`./bob/${id}.json`, import.meta.url)))); return datos.get(id) }
// partes: expresión regular o función(nombre) para poner sólo algunas · capas: {capaDelGuion: ['capa','#color']} · lado: arista máxima en metros (la sombra de contacto va por vértice: los paños grandes necesitan cortes)
export function pon (M, id, { x = 0, y = 0, z = 0, giro = 0, escala = 1, partes, capas = {}, lado = 3 } = {}) {
  const quiere = !partes ? () => true : typeof partes === 'function' ? partes : n => partes.test(n)
  M.en(x, y, z, giro, () => { for (const q of lee(id)[M.lod ? 1 : 0]) {
    if (!quiere(q.n)) continue; const c = capas[q.capa] || [q.capa, q.color]; if (!CAPAS[c[0]]) throw Error(`${id}/${q.n}: material desconocido ${c[0]}`); M.mat(c[0], c[1])
    const memo = new Map(); const V = k => [[q.p[k * 3] / 1000, q.p[k * 3 + 1] / 1000, q.p[k * 3 + 2] / 1000], [q.nor[k * 3] / 100, q.nor[k * 3 + 1] / 100, q.nor[k * 3 + 2] / 100]]
    const vert = (p, n, w) => { const uv = Malla.uvDe(p, w); const k = [...p, ...n, ...uv].map(v => v.toFixed(3)).join(); let i = memo.get(k); if (i === undefined) { i = M.v(p, n, uv); memo.set(k, i) } return i }
    const medio = (a, b) => { const n = a[1].map((v, i) => v + b[1][i]); const l = Math.hypot(...n) || 1; return [a[0].map((v, i) => (v + b[0][i]) / 2), n.map(v => v / l)] }
    const cara = (a, b, c) => { // corta siempre por la arista más larga: las dos caras vecinas la cortan en el mismo punto y no quedan rendijas
      const L = [[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(p[0][0] - q[0][0], p[0][1] - q[0][1], p[0][2] - q[0][2])); const m = Math.max(...L); if (m > lado && !M.lod) { const e = L.indexOf(m); const t = [a, b, c]; const p = t[e]; const q = t[(e + 1) % 3]; const r = t[(e + 2) % 3]; const h = medio(p, q); cara(p, h, r); cara(h, q, r); return }
      const u = b[0].map((v, i) => v - a[0][i]); const v = c[0].map((w, i) => w - a[0][i]); const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...w); if (l < 1e-7) return; const n = w.map(k => k / l); M.ind.push(...[a, b, c].map(s => vert(s[0], s[1], n)))
    }
    for (let t = 0; t < q.i.length; t += 3) cara(V(q.i[t]), V(q.i[t + 1]), V(q.i[t + 2]))
  } }, escala); return M
}
