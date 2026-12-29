// Un obrero: levanta una tesela, le calcula la sombra de contacto y la luz de las farolas, y la deja casi lista para enviar.
import { parentPort, workerData } from 'node:worker_threads'
import fs from 'node:fs'
import crypto from 'node:crypto'
import v8 from 'node:v8'
import { createCanvas } from '@napi-rs/canvas'
import { Malla } from './malla.mjs'
import { cuantiza } from './empaqueta.mjs'
import { sombrea } from './rayos.mjs'
import { trenza, une, ordena, sella } from './compacta.mjs'
import { T, altura, mSuelo, mCiudad, normaliza } from './fuentes.mjs'
import { rasteriza } from './choque.mjs'
import { CAPAS } from './materiales.mjs'
const VER = 'v10'; const LAMPARAS = workerData.luces
const memo = new Map()
function tesela (x, z) { // geometría cruda (terreno + casas), con memoria corta
  const k = x + ',' + z; if (memo.has(k)) { const v = memo.get(k); memo.delete(k); memo.set(k, v); return v }
  const s = normaliza(mSuelo.suelo(x, z, T)); const c = normaliza(mCiudad.ciudad(x, z, T)); const q = {}
  for (const n of ['cerca', 'lejos']) { const M = new Malla(n === 'lejos' ? 1 : 0); const H = new Malla(0); for (const r of [s, c]) { if (r[n].M && r[n].M.nv) pega(M, r[n].M); if (r[n].H && r[n].H.nv) pega(H, r[n].H) } q[n] = { M, H } }
  q.luces = [...s.luces, ...c.luces]; memo.set(k, q); if (memo.size > 14) memo.delete(memo.keys().next().value); return q
}
function pega (A, B) { const b = A.nv; for (const k of ['pos', 'nor', 'uv', 'col', 'capa']) { const a = A[k]; const o = B[k]; for (let i = 0; i < o.length; i++) a.push(o[i]) } for (let i = 0; i < B.ind.length; i++) A.ind.push(B.ind[i] + b); for (const r of B.rotulos) A.rotulos.push({ ...r, v0: r.v0 + b }) }
function orla (M, x0, z0, x1, z1) { const o = new Malla(); o.pos = M.pos; const p = M.pos; for (let i = 0; i < M.ind.length; i += 3) { const a = M.ind[i] * 3; const b = M.ind[i + 1] * 3; const c = M.ind[i + 2] * 3; if (Math.max(p[a], p[b], p[c]) < x0 || Math.min(p[a], p[b], p[c]) > x1 || Math.max(p[a + 2], p[b + 2], p[c + 2]) < z0 || Math.min(p[a + 2], p[b + 2], p[c + 2]) > z1) continue; o.ind.push(M.ind[i], M.ind[i + 1], M.ind[i + 2]) } if (!o.ind.length) return null; const r = new Map(); const q = new Malla(); q.ind = o.ind.map(v => { let k = r.get(v); if (k === undefined) { k = q.pos.length / 3; r.set(v, k); q.pos.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]) } return k }); return q }
const firma = (...l) => { const h = crypto.createHash('sha1'); for (const a of l) h.update(typeof a === 'string' ? a : new Uint8Array(new Float32Array(a).buffer)); return h.digest('hex').slice(0, 20) }
function fotoRotulos (L) { return L.map(r => { const e = { ...(r.estilo || {}) }; const o = { texto: r.texto, w: r.w, h: r.h, estilo: e, v0: r.v0 }; if (e.molde) { const q = r.w / r.h; o.h = q > 1.15 ? 1.2 : 2.3; o.w = o.h * [0.45, 0.62, 0.85, 1.4, 1.9].reduce((a, b) => Math.abs(Math.log(b / q)) < Math.abs(Math.log(a / q)) ? b : a) } // el fondo de las tiendas, en pocos moldes: así la lámina guarda sitio para los letreros
    const nit = e.nitido || 1; if (typeof e.pinta === 'function') { const h = Math.max(24, Math.min(256, Math.round(o.h * 190 * nit))); const w = Math.max(24, Math.min(1024, Math.round(h * o.w / o.h))); const c = createCanvas(w, h); const g = c.getContext('2d'); g.fillStyle = e.fondo || '#ece6d8'; g.fillRect(0, 0, w, h); e.pinta(g, w, h); o.png = c.toBuffer('image/png'); e.foto = firma(o.png.toString('base64')); delete e.pinta } return o }) }
function cercaUV (M, cx, cz) { // las uv sólo caben en ±128 m: se corren múltiplos de 48 m (todas las fotos de material se repiten en un divisor de 48). Si dos caras necesitan distinto corrimiento, el vértice se parte en dos
  const P = 48; const c = [Math.round(cx / P) * P, Math.round(-cz / P) * P]; const hecho = new Map(); const mio = new Map(); const n0 = M.nv
  for (let i = 0; i < M.ind.length; i += 3) { const q = [M.ind[i], M.ind[i + 1], M.ind[i + 2]]; if (M.capa[q[0]] === 31) continue; const s = [0, 1].map(e => { const v = q.map(k => M.uv[k * 2 + e]); const a = Math.min(...v); const b = Math.max(...v); if (a - c[e] > -110 && b - c[e] < 110) return a > -100 && b < 100 && Math.abs(M.nor[q[0] * 3 + 1]) < 0.7 ? 0 : c[e]; return Math.round((a + b) / 2 / P) * P })
    for (let j = 0; j < 3; j++) { const k = q[j]; const t = s[0] + '_' + s[1]; const u = mio.get(k); if (u === undefined) { mio.set(k, t); hecho.set(k + '/' + t, k); continue } if (u === t) continue; let w = hecho.get(k + '/' + t); if (w === undefined) { w = M.nv; for (const [n, d] of [['pos', 3], ['nor', 3], ['uv', 2], ['col', 3]]) for (let z = 0; z < d; z++) M[n].push(M[n][k * d + z]); M.capa.push(M.capa[k]); hecho.set(k + '/' + t, w); mio.set(w, t) } M.ind[i + j] = w } }
  for (const [k, t] of mio) { const [a, b] = t.split('_').map(Number); M.uv[k * 2] -= a; M.uv[k * 2 + 1] -= b } void n0
}
// De noche hay luz en una de cada tres ventanas; siempre las mismas, y las dos hojas de una ventana, a la vez
const VIDRIO = CAPAS.vidrio.i
function ventanas (m, lam) {
  for (let t = 0; t < m.ind.length; t += 3) { const v = m.ind[t]; if (m.capa[v] !== VIDRIO) continue; const c = [0, 1, 2].map(j => m.pos[v * 3 + j]); const k = Math.sin(Math.round(c[0] / 1.9) * 12.9898 + Math.round(c[1] / 2.6) * 37.719 + Math.round(c[2] / 1.9) * 78.233) * 43758.5453; const f = k - Math.floor(k); for (let j = 0; j < 3; j++) lam[m.ind[t + j]] = f < 0.34 ? 0.35 + f * 1.5 : 0 }
}
function hazla (x, z) {
  const q = tesela(x, z); const x0 = x * T; const z0 = z * T; const o = [x0 + T / 2, Math.round(altura(x0 + T / 2, z0 + T / 2)), z0 + T / 2]; const sal = { x, z, o, rot: {}, tri: {} }
  const vec = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i || j) { const v = orla(tesela(x + i, z + j).cerca.M, x0 - 10, z0 - 10, x0 + T + 10, z0 + T + 10); if (v) vec.push(v) }
  const luces = [...LAMPARAS, ...q.luces]; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i || j) luces.push(...tesela(x + i, z + j).luces)
  const L = luces.filter(l => l[0] > x0 - 30 && l[0] < x0 + T + 30 && l[2] > z0 - 30 && l[2] < z0 + T + 30)
  const h = firma(VER, ...['cerca', 'lejos'].flatMap(n => ['M', 'H'].flatMap(k => [q[n][k].pos, q[n][k].ind, q[n][k].col, q[n][k].uv, q[n][k].capa])), ...vec.flatMap(v => [v.pos]), L.flat(), JSON.stringify(q.cerca.M.rotulos.map(r => [r.texto, r.w, r.h, r.estilo && Object.values(r.estilo).join()])))
  const f = `gen/salida/cache/${h}.v8`; if (fs.existsSync(f)) { fs.utimesSync(f, new Date(), new Date()); const m = v8.deserialize(fs.readFileSync(f)); return { ...m.sal, f, viejo: true } }
  const partes = []
  for (const n of ['cerca', 'lejos']) {
    const { M, H } = q[n]; if (!M.nv && !H.nv) continue; const E = n === 'cerca' ? [M, ...vec] : [M]
    for (const [k, m] of [['M', M], ['H', H]]) { if (!m.nv) continue; const hoja = k === 'H'; const rot = m.rotulos.map(r => r.v0); if (!hoja) cercaUV(m, x0 + T / 2, z0 + T / 2); const c = sombrea(m, E, hoja ? [] : L); if (hoja) for (let i = 0; i < m.nv; i++) c.lam[i] = Math.min(1, Math.max(0, (m.pos[i * 3 + 1] - altura(m.pos[i * 3], m.pos[i * 3 + 2])) / 8))
      if (!hoja) ventanas(m, c.lam)
      const z = cuantiza(m, c.ao, c.lam, o); partes.push({ nivel: n, hoja, q: z }); if (rot.length) sal.rot[n] = fotoRotulos(m.rotulos); sal.tri[n] = (sal.tri[n] || 0) + m.ind.length / 3 }
  }
  sal.y = [1e9, -1e9]; for (let i = 1; i < q.cerca.M.pos.length; i += 3) { const v = q.cerca.M.pos[i]; if (v < sal.y[0]) sal.y[0] = v; if (v > sal.y[1]) sal.y[1] = v }
  const ras = rasteriza([q.cerca.M, ...vec], x0, z0, T, altura)
  fs.writeFileSync(f, v8.serialize({ sal, partes, ras })); return { ...sal, f }
}
function cierra ({ f, uv, salida }) { // con los rótulos ya colocados en su lámina: une, ordena, comprime
  const { partes, sal } = v8.deserialize(fs.readFileSync(f)); const P = { cerca: [], lejos: [] }
  for (const p of partes) { if (!p.hoja && uv && uv[p.nivel]) for (const [v0, c] of uv[p.nivel]) for (let k = 0; k < 4; k++) { p.q.uv[(v0 + k) * 2] = Math.round(c[k * 2] * 256); p.q.uv[(v0 + k) * 2 + 1] = Math.round(c[k * 2 + 1] * 256) }
    const t = une(trenza(p.q)); P[p.nivel].push({ ...(p.nivel === 'cerca' ? ordena(t) : t), o: sal.o, meta: p.hoja ? { hoja: 1 } : {} }) }
  const r = { x: sal.x, z: sal.z, o: sal.o, y: sal.y }; if (P.cerca.length) { const b = sella(P.cerca); fs.writeFileSync(salida, b); r.b = b.length; r.tri = P.cerca.reduce((s, p) => s + p.ind.length / 3, 0); r.nv = P.cerca.reduce((s, p) => s + p.n, 0) }
  r.lejos = P.lejos; return r
}
parentPort.on('message', m => { try { const r = m.que === 'haz' ? hazla(m.x, m.z) : cierra(m); parentPort.postMessage({ k: m.k, r }) } catch (e) { parentPort.postMessage({ k: m.k, error: e.stack }) } })
