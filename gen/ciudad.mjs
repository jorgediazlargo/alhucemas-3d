// Pone en su sitio casas y edificios singulares, tesela a tesela. ciudad(tx,tz,lado) -> {cerca:{M,H}, lejos:{M,H}, luces}. choques() -> [{p,y0,y1}].
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Malla, azar } from './malla.mjs'
import * as P from './piezas.mjs'
import { fijos } from './objs.mjs'
import { casa, asigna, lados, largo, nor, trocea, retoca, cuarteles, sitios, prepara, panos, conHojas, FACHADAS } from './casas.mjs'
const R = path.dirname(fileURLToPath(import.meta.url)) + '/../'
const json = (f, d) => fs.existsSync(R + f) ? JSON.parse(fs.readFileSync(R + f)) : d
let alt = () => 0; let pis = null
if (fs.existsSync(R + 'gen/altura.mjs')) { const m = await import('./altura.mjs'); alt = m.altura; pis = m.piso }
else if (fs.existsSync(R + 'gen/salida/altura.bin')) { const q = json('gen/salida/altura.json'); const b = fs.readFileSync(R + 'gen/salida/altura.bin'); const H = new Float32Array(b.buffer, b.byteOffset, q.nx * q.nz); alt = (x, z) => { const u = Math.max(0, Math.min(q.nx - 1.001, (x - q.x0) / q.paso)); const v = Math.max(0, Math.min(q.nz - 1.001, (z - q.z0) / q.paso)); const i = u | 0; const j = v | 0; const a = u - i; const c = v - j; const k = j * q.nx + i; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - c) + (H[k + q.nx] * (1 - a) + H[k + q.nx + 1] * a) * c } }
export const altura = alt; const piso = pis || ((x, z) => alt(x, z) + 0.14)
// Los estilos y las tiendas se reparten por orden: quitar o añadir una casa cambiaría las de medio pueblo. Por eso las retiradas siguen contando en el reparto, sin dibujarse
// (datos/casas_fuera.json: i, el puesto que tenían; c, la casa), y las añadidas después, con «luego», eligen al final.
const CRUDAS = json('datos/casas.json', []); const orden = CRUDAS.filter(c => !c.luego); for (const { i, c } of json('datos/casas_fuera.json', [])) orden.splice(i, 0, { ...c, fuera: 1 })
const todas = trocea(retoca(orden), { piso, azar }); todas.push(...cuarteles(todas)) // los solares del plano, con las casas anchas de las cuestas partidas en tramos
const nuevas = trocea(CRUDAS.filter(c => c.luego), { piso, azar }); const COM = json('datos/comercios.json', [])
export const estilos = asigna(todas, { azar, comercios: COM }); { const ya = new Set(todas.filter(c => !c.fuera).flatMap(c => [c.textos, ...(c.mas || [])]).filter(Boolean).map(t => t.nombre)); asigna(nuevas, { azar, comercios: COM.filter(q => !ya.has(q.n)), luego: true }) }
export const casas = [...todas.filter(c => !c.fuera), ...nuevas]
sitios(casas, json('datos/sitios.json', [])) // las tiendas y casas que se reconocen en las fotos, en su calle de verdad
export const lugares = json('datos/lugares.json', []).filter(l => !l.pendiente && fs.existsSync(`${R}gen/heroes/${l.id}.mjs`)); const YL = json('gen/salida/lugares_y.json', {})
prepara(casas, { altura: alt, piso, P, azar })
const MOD = {}; for (const l of lugares) MOD[l.id] ||= await import(`./heroes/${l.id}.mjs`)
const FIJOS = fijos(); const MF = {}; for (const f of FIJOS) MF[f.id] ||= await import(`./objetos/${f.id}.mjs`)
export const cotaLugar = l => l.y ?? YL[l.k || l.id] ?? alt(l.x, l.z) + 0.14
const deVar = (l, m, n) => (l.op && m.variantes && m.variantes[l.op.variante] && m.variantes[l.op.variante][n]) || m[n]
const giro = (l, x, z) => { const c = Math.cos(l.g || 0) * (l.e || 1); const s = Math.sin(l.g || 0) * (l.e || 1); return [l.x + c * x + s * z, l.z - s * x + c * z] }
const frente = c => { const i = c.fr[0] ?? 0; const [a, b] = lados(c.p)[i]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }
const enTesela = new Map(); let ladoIdx = 0
function indice (lado) { if (ladoIdx === lado) return; enTesela.clear(); ladoIdx = lado; const mete = (x, z, q) => { const k = Math.floor(x / lado) + ',' + Math.floor(z / lado); if (!enTesela.has(k)) enTesela.set(k, []); enTesela.get(k).push(q) }
  for (const c of casas) { if (c.t !== 'recinto' && c.t !== 'cuartel') { mete(...frente(c), { c }); continue } const v = new Set(); for (const [x, z] of panos(c)) { const k = Math.floor(x / lado) + ',' + Math.floor(z / lado); if (!v.has(k)) { v.add(k); mete(x, z, { c }) } } } for (const l of lugares) mete(l.x, l.z, { l }); for (const f of FIJOS) mete(f.x, f.z, { fijo: f }); for (const c of cables()) mete(c[0], c[2], { cable: c }) }
// Un paño de recinto que cae pegado a una fachada no se levanta: ahí la casa ya cierra la manzana y la tapia le taparía puertas y ventanas
const hayCasa = (() => { const E = casas.filter(c => !/recinto|cuartel|cementerio|patio|solar/.test(c.t)).map(({ p }) => ({ p, x: p.map(q => q[0]), z: p.map(q => q[1]) })).map(q => ({ p: q.p, c: [Math.min(...q.x), Math.max(...q.x), Math.min(...q.z), Math.max(...q.z)] })); const en = (p, x, z) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i]; const [c, e] = p[j]; if ((b > z) !== (e > z) && x < (c - a) * (z - b) / (e - b) + a) d = !d } return d }
  return (x, z, w, l) => { const n = nor(l); const L = largo(l); const u = [(l[1][0] - l[0][0]) / L, (l[1][1] - l[0][1]) / L]; let k = 0; for (let i = 0; i < 6; i++) { const t = ((i + 0.5) / 6 - 0.5) * w; if ([-0.6, 0.3, 0.9].some(d => { const X = x + u[0] * t - n[0] * d; const Z = z + u[1] * t - n[1] * d; return E.some(({ p, c }) => X > c[0] && X < c[1] && Z > c[2] && Z < c[3] && en(p, X, Z)) })) k++ } return k > 3 } })()
export function teselas (lado = 96) { indice(lado); return [...enTesela.keys()].map(k => k.split(',').map(Number)) }

export function ciudad (tx, tz, lado = 96) {
  indice(lado); const L = enTesela.get(tx + ',' + tz) || []; const o = { luces: [] }
  for (const lod of [0, 1]) {
    const M = new Malla(lod); const H = new Malla(lod)
    for (const { c, l, cable, fijo } of L) {
      if (c) { conHojas(H); const q = casa(M, c, alt, { P, azar, piso, solo: (x, z, w, l) => Math.floor(x / lado) === tx && Math.floor(z / lado) === tz && !(c.t === 'recinto' && l && hayCasa(x, z, w, l)) }); if (!lod) for (const v of q || []) if (v.length === 4 && v.every(Number.isFinite)) o.luces.push(v) }
      if (l) { const m = MOD[l.id]; const y = cotaLugar(l); M.en(l.x, y, l.z, l.g || 0, M => { H.m = M.m; m.construye(M, { P, azar: azar(l.k || l.id), hojas: H, op: l.op || {} }) }, l.e || 1); faldon(M, l, m, y); H.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; if (!lod) for (const q of deVar(l, m, 'luces') || []) { const w = giro(l, q[0], q[2]); o.luces.push([w[0], y + q[1] * (l.e || 1), w[1], q[3]]) } }
      if (cable && !lod) hilo(M, cable)
      if (fijo) ponFijo(M, H, fijo, lod ? null : o.luces)
    }
    o[lod ? 'lejos' : 'cerca'] = { M, H }
  } return o
}

// Mobiliario suelto cocido en la tesela. op.suelo(x, z): cuánto sube o baja la acera, en metros, en ese punto de la pieza (con su giro), para lo que va al ras en una cuesta.
function ponFijo (M, H, f, luces) {
  const m = MF[f.id]; const e = f.e || 1; const s = Math.sin(f.g || 0) * e; const k = Math.cos(f.g || 0) * e; const en = (x, z) => [f.x + k * x + s * z, f.z - s * x + k * z]; const y = f.y ?? piso(f.x, f.z) + (f.dy || 0); const op = { variante: f.v || 0, ...(f.op || {}), suelo: (x, z) => (piso(...en(x, z)) + (f.dy || 0) - y) / e }
  M.en(f.x, y, f.z, f.g || 0, M => { H.m = M.m; m.construye(M, { P, azar: azar(`${f.id}${f.x},${f.z}`), hojas: H, op }) }, e); H.m = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]
  if (luces) for (const q of (m.lucesDe ? m.lucesDe(op) : m.luces) || []) { const w = en(q[0], q[2]); luces.push([w[0], y + q[1] * e, w[1], q[3]]) }
}

// Donde el terreno cae más que el zócalo del edificio, un muro de mampostería lo baja hasta el suelo.
const SINFALDON = /^(parque|farola_rif|quemado|puerto_depositos|puerto_grua)/
function faldon (M, l, m, y) {
  if (SINFALDON.test(l.id)) return; const hu = deVar(l, m, 'huella'); if (!hu) return; let p = hu.map(([a, b]) => giro(l, a, b)); let A = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; A += a[0] * b[1] - b[0] * a[1] }); if (A < 0) p = [...p].reverse(); M.mat('piedra', '#d9cfbd')
  p.forEach((a, i) => { const b = p[(i + 1) % p.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = Math.max(1, Math.round(L / 3)); for (let k = 0; k < n; k++) { const q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; const [u, v] = [q(k / n), q((k + 1) / n)]; const g = Math.min(alt(...u), alt(...v)); if (g > y - 0.9) continue; const s = y - 0.92; const f = g - 0.8; const e = [(b[1] - a[1]) / L * 0.03, -(b[0] - a[0]) / L * 0.03]; const w = [[v[0] + e[0], f, v[1] + e[1]], [u[0] + e[0], f, u[1] + e[1]], [u[0] + e[0], s, u[1] + e[1]], [v[0] + e[0], s, v[1] + e[1]]]; const d = Math.hypot(v[0] - u[0], v[1] - u[1]); M.cuad(...w, { uv: [[d, f], [0, f], [0, s], [d, s]] }) } })
}

// Cables entre postes: datos/cables.json = [[x0,z0,x1,z1,altura0,altura1,flecha,grosor,muro?]...] (alturas sobre el terreno). muro: si el hilo acaba en una casa, hacia dónde mira la pared; ahí lleva su palomilla. Los escribe herramientas/luz.mjs
function cables () { return json('datos/cables.json', []).map(c => [c[0], alt(c[0], c[1]) + c[4], c[1], c[2], alt(c[2], c[3]) + c[5], c[3], c[6], c[7], c[8]]) }
function hilo (M, [x0, y0, z0, x1, y1, z1, f, g, muro]) { // prisma de tres caras: se ve fino desde cualquier lado y cuesta menos que dos cintas cruzadas
  const l = Math.hypot(x1 - x0, z1 - z0) || 1; const n = Math.max(2, Math.min(5, Math.round(l / 6.5))); const u = [-(z1 - z0) / l, (x1 - x0) / l]; const p = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - f * 4 * t * (1 - t), z0 + (z1 - z0) * t]; const Q = [[0, 1.15], [1, -0.58], [-1, -0.58]]; const e = (o, [a, b]) => [o[0] + u[0] * a * g, o[1] + b * g, o[2] + u[1] * a * g]
  M.mat('liso', '#77736b'); for (let i = 0; i < n; i++) { const a = p(i / n); const b = p((i + 1) / n); for (let k = 0; k < 3; k++) { const q = Q[k]; const r = Q[(k + 1) % 3]; M.cuad(e(a, q), e(b, q), e(b, r), e(a, r)) } }
  if (muro !== undefined) M.en(x1, y1, z1, muro, () => { M.mat('metal', '#4b3a2e').caja(-0.012, -0.075, -0.11, 0.012, -0.05, 0.01, 't'); M.mat('liso', '#c9c2b2').cilindro(0, -0.05, 0, 0.036, 0.035, 0.02, 5) }) // z de la palomilla: 10 cm fuera de la pared
}

const RECT = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
export function choques () { // polígonos macizos en planta. y0/y1 absolutas.
  const o = []; const pon = (p, h = 6) => { const y = p.map(q => alt(q[0], q[1])); o.push({ p, y0: Math.min(...y) - 1, y1: Math.max(...y) + h }) }
  for (const c of casas) {
    if (c.t === 'patio') continue
    if (c.t === 'cuartel') { for (const [i, l] of lados(c.p).entries()) { const n = nor(l); const t = i === c.puerta[0] ? 2 / largo(l) : 0; const e = k => [l[0][0] + (l[1][0] - l[0][0]) * k, l[0][1] + (l[1][1] - l[0][1]) * k]; for (const [a, b] of t ? [[0, c.puerta[1] - t], [c.puerta[1] + t, 1]] : [[0, 1]]) pon([e(a), e(b), e(b).map((v, j) => v - n[j] * 0.25), e(a).map((v, j) => v - n[j] * 0.25)], 2.6) } continue }
    if (c.t === 'recinto' || c.t === 'cementerio' || c.t === 'solar') { for (const [i, l] of lados(c.p).entries()) { if (c.t === 'solar' && !c.fr.includes(i)) continue; const n = nor(l); const w = largo(l); if (w > 9 && c.t !== 'solar' && i === (c.t === 'recinto' ? 0 : 2)) continue; pon([l[0], l[1], [l[1][0] - n[0] * 0.25, l[1][1] - n[1] * 0.25], [l[0][0] - n[0] * 0.25, l[0][1] - n[1] * 0.25]], 2.3) } continue }
    pon(c.t === 'villa' ? c.p : c.lote || c.p, c.pl * 3.3 + 1)
    if (c.t === 'villa') for (const l of lados(c.lote)) { const n = nor(l); pon([l[0], l[1], [l[1][0] - n[0] * 0.25, l[1][1] - n[1] * 0.25], [l[0][0] - n[0] * 0.25, l[0][1] - n[1] * 0.25]], 1.4) }
  }
  for (const l of lugares) {
    const m = MOD[l.id]; const y = cotaLugar(l); const pn = (p, h) => o.push({ p: p.map(q => giro(l, q[0], q[1])), y0: y - 2, y1: y + h, id: l.id })
    if (m.choques) { for (const q of m.choques) pn(q.p || q, q.h || 6); continue }
    if (l.id === 'parque') { // sólo lo que estorba: templete, parterres con seto y farolas; el murete tiene sus pasos
      pn(Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * 3.4, Math.sin(i * Math.PI / 4) * 3.4]), 5); for (const d of m.PARTERRES || []) { try { const p = m.contorno(d, 1.5); if (Array.isArray(p) && Array.isArray(p[0])) pn(p, 0.9) } catch {} } for (const [x, z] of m.FAROLAS || []) pn(RECT(x - 0.2, z - 0.2, x + 0.2, z + 0.2), 3); continue }
    const hu = deVar(l, m, 'huella'); for (const h of m.huellas || (hu ? [hu] : [])) pn(h, 9)
  }
  return o
}

// Lo que hay en cada fachada de tienda, para poner gente, mesas y puestos donde toca: [{f, ramo, nombre, x, y, z, g, w, terraza}]. (x,z) es el centro de la fachada, a ras de acera; g, su giro (+z local sale a la calle).
// `terraza` son los sitios de las mesas en el mundo, [{x, y, z, g, sillas}], y sólo la traen las fachadas que dicen dónde va la suya (bar_expres). La escribe herramientas/fachadas.mjs en gen/salida/fachadas.json.
export function tiendas () {
  const o = []; for (const c of casas) { const m = FACHADAS[c.est]; if (!m || !(c.t === 'comercio' || c.textos)) continue; const l = lados(c.p)[c.fr[0]]; const n = nor(l); const w = largo(l); const u = [(l[0][0] - l[1][0]) / w, (l[0][1] - l[1][1]) / w]; const g = Math.atan2(n[0], n[1]); const en = (x, z) => { const X = l[1][0] + u[0] * x + n[0] * z; const Z = l[1][1] + u[1] * x + n[1] * z; return { x: +X.toFixed(2), y: +piso(X, Z).toFixed(2), z: +Z.toFixed(2) } }
    const ramo = { bar_expres: 'bar', farmacia: 'farmacia', singer: 'maquinas', foto_espana: 'fotografia', bebidas: 'ultramarinos', navazo: 'ultramarinos', casa_espana: 'casino', club: 'casino', volkswagen: 'taller' }[c.est] || c.textos?.ramo || null; const N = c.mas ? c.mas.length + 1 : 1; for (let k = 0; k < N; k++) { const t = k ? c.mas[k - 1] : c.textos; o.push({ f: c.est, ramo: k ? t.ramo : ramo, nombre: t?.nombre || m.TEXTOS?.nombre || null, ...en(w * (k + 0.5) / N, 0.6), g: +g.toFixed(3), w: +(w / N).toFixed(2), ...(m.terraza ? { terraza: m.terraza(w).map(q => ({ ...en(q.x, q.z), g: +g.toFixed(3), sillas: q.sillas })) } : {}) }) } }
  return o
}
