// Construye el pueblo entero: node gen/todo.mjs [--solo=mapa,paseo,objetos,choque,teselas]. Sólo rehace lo que ha cambiado (gen/salida/cache).
import { objetos, fijos } from './objs.mjs'
import { Worker } from 'node:worker_threads'
import fs from 'node:fs'
import zlib from 'node:zlib'
import v8 from 'node:v8'
import crypto from 'node:crypto'
import { loadImage } from '@napi-rs/canvas'
import { T, altura, piso, mSuelo, json, biblioteca, construye, lista } from './fuentes.mjs'
import { cuantiza, acercaUV } from './empaqueta.mjs'
import { sombrea } from './rayos.mjs'
import { trenza, une, ordena, sella } from './compacta.mjs'
import { atlas } from './rotulos.mjs'
import { hojas } from './hojas.mjs'
import { inunda, empaqueta, pies } from './choque.mjs'
import { mapa, fondo } from './mapa.mjs'
import { Malla } from './malla.mjs'
import { pinta } from './modelos.mjs'
import { ruedas, medidas, mallas, asienta } from './asienta.mjs'
const D = 'web/pub/m/'; fs.mkdirSync(D, { recursive: true }); fs.mkdirSync('gen/salida/cache', { recursive: true })
const t0 = Date.now(); const di = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6) + 's', ...a)
const N = +process.env.OBREROS || 4
// --- lo que se repite ---
const bib = await biblioteca(); const porId = new Map(); for (const b of bib) { porId.set(b.id, b); if (b.alias && !porId.has(b.alias)) porId.set(b.alias, b) }
const objs = objetos(); const faltan = {}; const copias = []; const usadas = new Set()
const ALIAS = { palma: 'palmera', palmera: 'palma', ...json('datos/alias.json', {}) }
const COCHES = bib.filter(b => b.d === 'coches' && !/moto|bici|carro/.test(b.id)); const hallar = (id, v = 0) => id === 'coche' && COCHES.length ? COCHES[v % COCHES.length] : [id, ALIAS[id]].flatMap(i => i ? [porId.get(`${i}:${v}`), porId.get(i)] : []).find(Boolean)
for (const q of objs) { const id = q.id || q.t || q.o; const b = hallar(id, q.v); if (!b) { faltan[id] = (faltan[id] || 0) + 1; continue } usadas.add(b.id); const y = q.y ?? piso(q.x, q.z) + (q.dy || 0); copias.push({ b, x: q.x, y, z: q.z, g: q.g || 0, e: q.e || 1, c: q.c || [1, 1, 1], f: q.f || 0, q }) }
if (Object.keys(faltan).length) di('objetos sin modelo:', JSON.stringify(faltan))
const VIDA = b => /gente|animales|flota/.test(b.d) || b.m.vida || /coche|barca|pesquero|traina|falucho|burro|gaviota|gato|cabra|perro|carro|bici|moto/.test(b.id)
const bibU = bib.filter(b => usadas.has(b.id) || VIDA(b) || b.d === 'coches' || b.d === 'gente')
const lucesDe = b => (b.op && b.m.lucesDe ? b.m.lucesDe(b.op) : b.m.luces) || []
const luces = []; for (const c of copias) for (const l of lucesDe(c.b)) { const s = Math.sin(c.g); const k = Math.cos(c.g); luces.push([c.x + (l[0] * k + l[2] * s) * c.e, c.y + l[1] * c.e, c.z + (-l[0] * s + l[2] * k) * c.e, l[3] || 1]) }
// farolas que se ven encendidas (charco por píxel y resplandor en el visor): las repetidas y las de la plaza y el parque. Las que están juntas alumbran como una
const focos = []; { const crudos = [...luces]; for (const f of fijos()) { const m = await import(`./objetos/${f.id}.mjs`); const e = f.e || 1; const s = Math.sin(f.g || 0) * e; const k = Math.cos(f.g || 0) * e; const y = f.y ?? piso(f.x, f.z) + (f.dy || 0); for (const q of (m.lucesDe ? m.lucesDe({ variante: f.v || 0, ...(f.op || {}) }) : m.luces) || []) crudos.push([f.x + q[0] * k + q[2] * s, y + q[1] * e, f.z - q[0] * s + q[2] * k, q[3]]) } for (const l of json('datos/lugares.json', [])) if (/^(parque|farola_rif)$/.test(l.id) && !l.pendiente) { const m = await import(`./heroes/${l.id}.mjs`); const y = l.y ?? json('gen/salida/lugares_y.json', {})[l.k || l.id] ?? altura(l.x, l.z) + 0.14; const s = Math.sin(l.g || 0); const k = Math.cos(l.g || 0); for (const q of m.luces || []) crudos.push([l.x + q[0] * k + q[2] * s, y + q[1], l.z - q[0] * s + q[2] * k, q[3]]) }
  for (const c of crudos) { const i = Math.min(1.6, c[3] ** 1.5); const j = focos.find(f => Math.hypot(f[0] / f[4] - c[0], f[2] / f[4] - c[2]) < 2.6 && Math.abs(f[1] / f[4] - c[1]) < 1); if (j) { j[0] += c[0]; j[1] += c[1]; j[2] += c[2]; j[3] += i; j[4]++ } else focos.push([c[0], c[1], c[2], i, 1]) } }
const FOCOS = focos.map(f => [f[0] / f[4], f[1] / f[4], f[2] / f[4], Math.min(2.5, f[3])].map(v => +v.toFixed(2)))
const VIAS = json('datos/calles.json', []).filter(q => q.p.length > 1).map(q => [+(q.c || q.w).toFixed(1), q.t === 'asf' ? 1 : 0, ...q.p.flat().map(v => +v.toFixed(1))])
{ const h = crypto.createHash('sha1').update(fs.readFileSync('gen/rayos.c')).update(fs.readFileSync('gen/sombra.mjs')).update(fs.readFileSync('gen/rayos.mjs')).digest('hex').slice(0, 12); const f = 'gen/salida/luz.txt'; if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== h) { for (const q of fs.readdirSync('gen/salida/cache')) if (!q.startsWith('o_')) fs.rmSync('gen/salida/cache/' + q); fs.writeFileSync(f, h); di('ha cambiado la luz: se vuelven a hornear las teselas') } }
di(bib.length, 'modelos;', bibU.length, 'en uso;', copias.length, 'copias;', luces.length, 'luces')
const rotB = []; const infoB = []
for (const b of bibU) { const huella = crypto.createHash('sha1').update('b5' + b.id + fs.readFileSync(b.f) + (b.m.huellaModelo ? b.m.huellaModelo(b.op) : '') + ['malla', 'piezas', 'rayos', 'materiales', 'empaqueta', 'sombra', 'hojas'].map(f => fs.readFileSync(`gen/${f}.mjs`)).join('') + fs.readFileSync('gen/rayos.c')).digest('hex').slice(0, 20); const f = `gen/salida/cache/o_${huella}.v8`
  try { let r = fs.existsSync(f) && v8.deserialize(fs.readFileSync(f)); if (r && r.pinta) r = null
    if (!r) { r = { partes: [], rad: 0, alto: 0, rot: [], choca: 0 }; for (const lod of [0, 1]) { const { M, H } = construye(b, lod); const S = new Malla(); S.cuad([-20, -0.02, 20], [20, -0.02, 20], [20, -0.02, -20], [-20, -0.02, -20]); const E = (b.m.rig ? [S] : [M, H, S]).filter(m => m.nv); const peso = b.m.pesoPaso
      for (const [k, m] of [['M', M], ['H', H]]) { if (!m.nv) continue; if (k === 'M') acercaUV(m); const c = sombrea(m, E, k === 'M' && !peso ? lucesDe(b) : []); for (let i = 0; i < m.nv; i++) { const p = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]]; const h = Math.hypot(p[0], p[2]); r.rad = Math.max(r.rad, h); r.alto = Math.max(r.alto, p[1]); if (k === 'M' && p[1] > 0.3 && p[1] < 1.5) r.choca = Math.max(r.choca, h); if (peso) c.lam[i] = peso(p, k === 'M' ? 'pieza' : 'hojas', i, lod); else if (k === 'H') c.lam[i] = Math.min(1, Math.max(0, p[1] / 8)) }
        if (k === 'M' && m.rotulos.length) for (const q of m.rotulos) { if (q.estilo && q.estilo.pinta) r.pinta = true; r.rot.push({ ...q, parte: r.partes.length }) }
        r.partes.push({ q: cuantiza(m, c.ao, c.lam), hoja: k === 'H', lod }) } } if (!r.pinta) fs.writeFileSync(f, v8.serialize(r)) }
    for (const p of r.partes) { p.q.pos = new Int16Array(p.q.pos); p.q.uv = new Int16Array(p.q.uv) }
    infoB.push({ b, r }); for (const q of r.rot) rotB.push({ ...q, uv: r.partes[q.parte].q.uv })
  } catch (e) { di('  ! falla', b.id, e.message.slice(0, 160)) } }
di('modelos repetidos listos')
// --- teselas ---
const L = process.env.ZONA ? lista().filter(([x, z]) => { const [a, b, c, d] = process.env.ZONA.split(',').map(Number); return x >= a && z >= b && x <= c && z <= d }) : lista(); const obreros = Array.from({ length: N }, () => { const w = new Worker(new URL('./obrero.mjs', import.meta.url), { workerData: { luces }, resourceLimits: { maxOldGenerationSizeMb: 3000 } }); w.setMaxListeners(0); return w })
const reparte = (tareas, orden) => new Promise((ok, mal) => { const o = []; let hechas = 0; const colas = Array.from({ length: N }, () => []); tareas.forEach((t, i) => colas[orden(t, i)].push(i)); obreros.forEach((w, n) => { w.removeAllListeners('message'); w.removeAllListeners('error'); w.on('error', mal); const da = () => { let q = colas[n]; if (!q.length) { q = colas.reduce((a, b) => b.length > a.length ? b : a); if (!q.length) return } const i = q === colas[n] ? q.shift() : q.pop(); w.postMessage({ ...tareas[i], k: i }) }; w.on('message', m => { if (m.error) return mal(Error(JSON.stringify(tareas[m.k]).slice(0, 80) + ' ' + m.error)); o[m.k] = m.r; if (++hechas % 40 === 0) di('  ', hechas + '/' + tareas.length); if (hechas === tareas.length) ok(o); else da() }); da() }); if (!tareas.length) ok(o) })
const Lo = [...L].sort((a, b) => a[1] - b[1] || a[0] - b[0]); const H1 = await reparte(Lo.map(([x, z]) => ({ que: 'haz', x, z })), (t, i) => Math.floor(i / Lo.length * N)); const hechas = H1.filter(r => r.tri.cerca || r.tri.lejos)
di(hechas.length, 'teselas;', H1.filter(r => !r.viejo).length, 'nuevas;', Math.round(H1.reduce((s, r) => s + (r.tri.cerca || 0), 0) / 1000), 'mil triángulos cerca,', Math.round(H1.reduce((s, r) => s + (r.tri.lejos || 0), 0) / 1000), 'mil lejos')
// --- rótulos de todo el pueblo en una lámina ---
const M0 = []; for (const r of hechas) for (const n of ['cerca', 'lejos']) if (r.rot[n]) M0.push({ r, n, rotulos: r.rot[n], uv: [] })
if (rotB.length) for (const q of rotB) M0.push({ b: q, rotulos: [{ ...q, v0: 0 }], uv: [] })
for (const m of M0) for (const q of m.rotulos) if (q.png) { const im = await loadImage(Buffer.from(q.png)); q.estilo.pinta = (g, w, h) => g.drawImage(im, 0, 0, w, h) }
const ind = {}; const nr = await atlas(M0, 'web/pub/t/rotulos.webp', 4096); await hojas('web/pub/t/hojas.webp'); await (await import('sharp')).default('web/pub/t/rotulos.webp').resize(2048).webp({ quality: 86 }).toFile('web/pub/t/rotulos_m.webp'); let nm; for (let k = 0; ; k++) try { nm = await pinta('web/pub/t'); break } catch (e) { if (k > 4) throw e; di('modelo a medio escribir, espero:', e.message); await new Promise(s => setTimeout(s, 4000)) } ind.mod = nm ? JSON.parse(fs.readFileSync('web/pub/t/modelos.json')) : null; di(nr, 'rótulos;', nm, 'capas de modelos')
async function aWebp (f) { const s = (await import('sharp')).default; const b = await s(f).webp({ quality: 86, alphaQuality: 90 }).toBuffer(); fs.writeFileSync(f, b) }
for (const m of M0) if (m.b) for (let k = 0; k < 4; k++) { m.b.uv[(m.b.v0 + k) * 2] = Math.round(m.uv[k * 2] * 256); m.b.uv[(m.b.v0 + k) * 2 + 1] = Math.round(m.uv[k * 2 + 1] * 256) } else { m.r.uv ||= {}; m.r.uv[m.n] = m.rotulos.map(q => [q.v0, m.uv.slice(q.v0 * 2, q.v0 * 2 + 8)]) }
for (const f of fs.readdirSync(D)) if (/^[cl]_/.test(f)) fs.rmSync(D + f)
const C = await reparte(hechas.map(r => ({ que: 'cierra', f: r.f, uv: r.uv, salida: `${D}c_${r.x}_${r.z}.bin.gz` })), (t, i) => i % N)
Object.assign(ind, { t: T, cerca: {}, lejos: [], hecho: new Date().toISOString().slice(0, 10) })
for (const r of C) if (r.b) ind.cerca[r.x + ',' + r.z] = { b: r.b, y: r.y.map(v => Math.round(v)), t: r.tri }
const g4 = new Map(); for (const r of C) if (r.lejos.length) { const k = Math.floor(r.x / 4) + ',' + Math.floor(r.z / 4); if (!g4.has(k)) g4.set(k, []); g4.get(k).push(r) }
for (const [k, l] of g4) { const [gx, gz] = k.split(',').map(Number); const o = [(gx + 0.5) * 4 * T, l[0].o[1], (gz + 0.5) * 4 * T] // ±192 m no caben en int16/256: el grupo va a 1/128 m
  const partes = []; for (const hoja of [false, true]) { const ps = l.flatMap(r => r.lejos.filter(p => !!p.meta.hoja === hoja).map(p => ({ r, p }))); if (!ps.length) continue; const n = ps.reduce((s, q) => s + q.p.n, 0); const v = new Uint8Array(n * 20); const I = new Uint32Array(ps.reduce((s, q) => s + q.p.ind.length, 0)); let a = 0; let b = 0; const tr = []
    for (const { r, p } of ps) { v.set(p.v, a * 20); const d = new DataView(v.buffer, a * 20, p.n * 20); for (let i = 0; i < p.n; i++) for (let j = 0; j < 3; j++) d.setInt16(i * 20 + j * 2, Math.max(-32768, Math.min(32767, Math.round((d.getInt16(i * 20 + j * 2, true) / 256 + p.o[j] - o[j]) * 128))), true); for (let i = 0; i < p.ind.length; i++) I[b + i] = p.ind[i] + a; tr.push([r.x, r.z, b, p.ind.length]); a += p.n; b += p.ind.length }
    partes.push({ v, ind: I, n, o, meta: { tr, esc: 128, ...(hoja ? { hoja: 1 } : {}) } }) }
  const s = sella(partes); const f = `l_${gx}_${gz}.bin.gz`; fs.writeFileSync(D + f, s); ind.lejos.push({ f, b: s.length, x: o[0], z: o[2], t: partes.reduce((s, p) => s + p.ind.length / 3, 0) }) }
di('teselas escritas:', (Object.values(ind.cerca).reduce((s, c) => s + c.b, 0) / 1e6).toFixed(1), 'MB cerca,', (ind.lejos.reduce((s, c) => s + c.b, 0) / 1e6).toFixed(1), 'MB lejos')
for (const w of obreros) await w.terminate()
// --- cada cosa, apoyada en el suelo que se ve (la malla, no la rejilla de cotas); lo que tiene ruedas, además, inclinado con la cuesta ---
{ const porT = new Map(hechas.map(r => [r.x + ',' + r.z, r])); const visto = new Map(); const ras = k => { if (!visto.has(k)) { const r = porT.get(k); visto.set(k, r ? v8.deserialize(fs.readFileSync(r.f)).ras : null) } return visto.get(k) }
  const celda = (i, j, y) => { const n = T * 2; const tx = Math.floor(i / n); const tz = Math.floor(j / n); const r = ras(tx + ',' + tz); if (!r) return null; const k = ((j - tz * n) * n + i - tx * n) * 4; const b = altura((i + 0.5) / 2, (j + 0.5) / 2); let m = null; for (let q = 0; q < 4; q++) { const v = r.suelo[k + q]; if (v === -32768) break; const h = b + v / 100; if (Math.abs(h - y) < 0.6 && (m === null || Math.abs(h - y) < Math.abs(m - y))) m = h } return m }
  const real = (x, z, y) => { const u = x * 2 - 0.5; const v = z * 2 - 0.5; const i = Math.floor(u); const j = Math.floor(v); const a = u - i; const b = v - j; let s = 0; let w = 0; for (const [p, q, e] of [[i, j, (1 - a) * (1 - b)], [i + 1, j, a * (1 - b)], [i, j + 1, (1 - a) * b], [i + 1, j + 1, a * b]]) { const h = celda(p, q, y); if (h !== null) { s += h * e; w += e } } return w > 0.3 ? s / w : y }
  let n = 0; let peor = 0; const tope = v => Math.max(-0.35, Math.min(0.35, v))
  const alto = mallas(hechas, T); const enAire = [] // los coches, siempre contra la malla: lo que traigan apuntado de un terreno anterior no vale
  for (const c of copias) if (c.b.d === 'coches' && ruedas(c.b.id)) { const { x, z, g } = c; const y = c.y; const r = asienta(ruedas(c.b.id), (x, z, h) => alto(x, z, h) ?? alto(x, z, piso(x, z), 1.5), { x, y: piso(x, z), z, g }); Object.assign(c, { y: r.y, qx: r.qx, qz: r.qz }); if (r.aire > 0.03) enAire.push(`${c.b.id} ${x},${z}: ${(r.aire * 100).toFixed(0)} cm`); if (Math.abs(y - r.y) > 0.03) n++ }
  if (enAire.length) di('coches con una rueda en el aire (mal sitio):', enAire.join(' · '))
  for (const c of copias) { const { b, q } = c; if (b.d === 'coches' && ruedas(b.id)) continue; if (q.qx !== undefined || q.qz !== undefined) { c.qx = q.qx || 0; c.qz = q.qz || 0; continue } if (q.y !== undefined || !/objetos|gente|coches|heroes|animales/.test(b.d) || b.id === 'poste_luz') continue; const y = piso(c.x, c.z)
    if (b.d === 'coches' || /^(carro|carreta|carrito|bici|moto|vespa|barca_varada)/.test(b.id)) { // cota bajo cada rueda: [media batalla, media vía]
      const [l, a] = /bici|moto/.test(b.id) ? [0.6, 0.15] : /carr/.test(b.id) ? [0.8, 0.6] : /camion|autobus/.test(b.id) ? [1.9, 0.8] : [1.22, 0.62]; const s = Math.sin(c.g); const k = Math.cos(c.g); const f = [[-a, l], [a, l], [-a, -l], [a, -l]].map(([u, v]) => { const x = c.x + u * k + v * s; const z = c.z - u * s + v * k; return real(x, z, piso(x, z)) })
      c.y = (f[0] + f[1] + f[2] + f[3]) / 4 + (q.dy || 0); c.qx = tope(Math.atan2((f[2] + f[3] - f[0] - f[1]) / 2, 2 * l)); c.qz = a > 0.2 ? tope(Math.atan2((f[1] + f[3] - f[0] - f[2]) / 2, 2 * a)) : 0; peor = Math.max(peor, Math.abs(f[0] + f[3] - f[1] - f[2]) / 4)
    } else c.y = real(c.x, c.z, y) + (q.dy || 0)
    if (Math.abs(c.y - y) > 0.03) n++ }
  di('apoyadas en el suelo:', n, 'copias corregidas más de 3 cm; peor alabeo bajo un coche', peor.toFixed(2), 'm') }
// --- biblioteca de instancias, de lejos (primero) y de cerca ---
ind.tipos = {}; const recorta = (q, v, i) => ({ pos: q.pos.slice(v * 4), nor: q.nor.slice(v * 4), col: q.col.slice(v * 4), uv: q.uv.slice(v * 2), ind: Uint32Array.from(q.ind.slice(i), k => k - v), n: q.n - v }) // la gente que carga algo sólo manda la carga: el cuerpo lo pone web/src/carga.js
for (const lod of [0, 1]) { const ps = []; for (const { b, r } of infoB) { ind.tipos[b.id] = { r: +r.rad.toFixed(2), a: +r.alto.toFixed(2), d: b.d, pisa: b.d === 'coches' ? medidas(b.id) || undefined : undefined, p: b.m.pesoPaso ? 1 : 0, rig: b.m.rig, vel: b.m.vel, q: b.m.quieto ? 1 : undefined }; for (const p of r.partes) if (p.lod === lod) { const t = ordena(une(trenza(b.m.base ? recorta(p.q, ...b.m.corte(lod)) : p.q))); ps.push({ ...t, meta: { id: b.id, hoja: p.hoja ? 1 : 0, paso: b.m.pesoPaso ? 1 : 0, base: b.m.base } }) } } if (!ps.length) continue; const s = sella(ps); const f = lod ? 'objetos_l.bin.gz' : 'objetos.bin.gz'; fs.writeFileSync(D + f, s); ind[lod ? 'objL' : 'obj'] = { f, b: s.length }; di(f, (s.length / 1e6).toFixed(2), 'MB', Math.round(ps.reduce((s, p) => s + p.ind.length / 3, 0) / 1000), 'mil triángulos') }
{ const b = zlib.gzipSync(fs.readFileSync('datos/gente/huesos.bin'), { level: 9 }); fs.writeFileSync(D + 'huesos.bin.gz', b); ind.huesos = { f: 'huesos.bin.gz', b: b.length } } // los movimientos de la gente
{ const ids = infoB.map(i => i.b.id); const l = copias.filter(c => ids.includes(c.b.id)); const f = new Float32Array(l.length * 5); const u = new Uint8Array(l.length * 4); const t = new Uint16Array(l.length); l.forEach((c, i) => { f.set([c.x, c.y, c.z, c.g, c.e], i * 5); u.set([...c.c.slice(0, 3).map(v => Math.max(0, Math.min(255, Math.round(v * 255)))), Math.round((c.f || 0) * 255)], i * 4); t[i] = ids.indexOf(c.b.id) }); const h = Buffer.from(JSON.stringify({ n: l.length, ids, inc: 1, focos: FOCOS, vias: VIAS })); const p = Buffer.alloc((4 - h.length % 4) % 4, 32); const c = Buffer.alloc(4); c.writeUInt32LE(h.length + p.length); const b = zlib.gzipSync(Buffer.concat([c, h, p, Buffer.from(f.buffer), Buffer.from(u.buffer), Buffer.from(t.buffer), Buffer.from(Int8Array.from(l.flatMap(c => [Math.round((c.qx || 0) * 100), Math.round((c.qz || 0) * 100)])).buffer)]), { level: 9 }); fs.writeFileSync(D + 'copias.bin.gz', b); ind.copias = { f: 'copias.bin.gz', b: b.length } }
// --- por dónde se anda ---
{ const andable = r => r.x >= -6 && r.x < 15 && r.z >= -7 && r.z < 12; const hA = hechas.filter(andable); const radio = new Map(infoB.map(i => [i.b.id, i.r.choca])); const ob = copias.filter(c => c.b.d !== 'gente' && radio.get(c.b.id) > 0 && !/toldo|cable|barca|pesquero|traina/.test(c.b.id)).map(c => [c.x, c.z, Math.min(2.2, radio.get(c.b.id) * c.e)]); const calles = json('datos/calles.json', []); const se = calles.flatMap(c => c.p.flatMap((p, i) => i ? Array.from({ length: Math.ceil(Math.hypot(p[0] - c.p[i - 1][0], p[1] - c.p[i - 1][1]) / 8) }, (_, k, a) => [c.p[i - 1][0] + (p[0] - c.p[i - 1][0]) * k / 1 * 8 / Math.max(8, Math.hypot(p[0] - c.p[i - 1][0], p[1] - c.p[i - 1][1])), c.p[i - 1][1] + (p[1] - c.p[i - 1][1]) * k * 8 / Math.max(8, Math.hypot(p[0] - c.p[i - 1][0], p[1] - c.p[i - 1][1]))]) : [p]))
  const q = inunda(T, hA.map(r => [r.x, r.z]), i => v8.deserialize(fs.readFileSync(hA[i].f)).ras, se, ob, altura, copias.filter(c => c.b.d === 'arboles').map(c => { const i = infoB.find(i => i.b.id === c.b.id); return [c.x, c.z, i.r.rad * c.e, c.y + i.r.alto * c.e] })); const b = zlib.gzipSync(empaqueta(q), { level: 9 }); fs.writeFileSync(D + 'choque.bin.gz', b); ind.choque = { f: 'choque.bin.gz', b: b.length }; const { fino, ...q0 } = q; fs.writeFileSync('gen/salida/choque.bin', v8.serialize(q0)); { const p = pies(q, [...calles, ...json('datos/vida.json').paseos]); const b = zlib.gzipSync(p.b, { level: 9 }); fs.writeFileSync(D + 'pies.bin.gz', b); ind.pies = { f: 'pies.bin.gz', b: b.length }; di('suelo fino para los pies:', p.n, 'celdas,', (b.length / 1024) | 0, 'KB') } di('suelo pisable:', Math.round(q.pisable / 4), 'm²', (b.length / 1024) | 0, 'KB') }
ind.mapa = await mapa(D, hechas.filter(r => r.x >= -6 && r.x < 15 && r.z >= -7 && r.z < 12)); ind.fondo = await fondo(D); di('mapa y fondo del mar')
if (mSuelo.suelo.lejosGlobal) { const { malla: M, esc, o } = mSuelo.suelo.lejosGlobal(); for (let i = 0; i < M.pos.length; i++) M.pos[i] = (M.pos[i] - o[i % 3]) / esc; for (let i = 0; i < M.uv.length; i++) M.uv[i] = Math.max(-127, Math.min(127, M.uv[i])); const q = ordena(une(trenza(cuantiza(M)))); const s = sella([{ ...q, o, meta: { esc: 256 / esc } }]); fs.writeFileSync(D + 'horizonte.bin.gz', s); ind.horizonte = { f: 'horizonte.bin.gz', b: s.length } }
// --- extras de terreno (montañas, mar, fondo) que deje gen/suelo.mjs en web/pub/m ---
ind.extra = {}; for (const f of fs.readdirSync(D)) if (!/^([cl]_|objetos|copias|choque|indice|mapa|paseo|fondo|horizonte|pies)/.test(f)) ind.extra[f] = fs.statSync(D + f).size
for (const f of fs.readdirSync('web/pub/t')) (ind.tex ||= {})[f] = fs.statSync('web/pub/t/' + f).size
const v = crypto.createHash('sha1'); for (const f of fs.readdirSync(D).sort()) if (f !== 'indice.json') v.update(fs.readFileSync(D + f)); for (const f of fs.readdirSync('web/pub/t').sort()) v.update(fs.readFileSync('web/pub/t/' + f)); ind.v = v.digest('hex').slice(0, 10)
fs.writeFileSync(D + 'indice.json', JSON.stringify(ind))
if (fs.existsSync('gen/paseo.mjs')) { const { paseo } = await import('./paseo.mjs'); ind.paseo = await paseo(D, altura); fs.writeFileSync(D + 'indice.json', JSON.stringify(ind)); di('paseo', ind.paseo && ind.paseo.dur) }
{ const { rebote } = await import('./rebote.mjs'); const q = await rebote(di); if (q) { ind.rebote = q; fs.writeFileSync(D + 'indice.json', JSON.stringify(ind)) } } // la luz que rebota, con todo ya en su sitio
// limpia la caché vieja (más de 3 días)
for (const f of fs.readdirSync('gen/salida/cache')) { const p = 'gen/salida/cache/' + f; if (Date.now() - fs.statSync(p).mtimeMs > 3 * 864e5) fs.rmSync(p) }
di('hecho'); process.exit(0)
