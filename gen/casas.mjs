// Levanta cada solar de datos/casas.json: casas entre medianeras, naves, villas, tapias y cementerio.
// casa(M, c, altura, {P, azar}) -> [[x,y,z,i]...] luces en coordenadas del mundo. M ya está en metros del mundo (x este, y arriba, z sur).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Malla } from './malla.mjs'
import * as B from './ligero.mjs'
import { pano, recerco } from './fachadas/_vivienda.mjs'
import { HUECO } from './hojas.mjs'
import { lateral, trasera, desconchon, gestos, sueloAzotea, alberca, gastaTendedero } from './muros.mjs'
export { lateral, desconchon }

const AQUI = path.dirname(fileURLToPath(import.meta.url))
export const FACHADAS = {}
for (const f of fs.readdirSync(AQUI + '/fachadas').sort()) {
  if (!f.endsWith('.mjs') || f.startsWith('_')) continue
  try { const m = await import('./fachadas/' + f); if (m.fachada) FACHADAS[m.id] = m } catch (e) { console.warn('fachada sin leer:', f, e.message) }
}
export const RESERVA = { comercio: 'base_comercio', vivienda: 'base_vivienda', moro: 'base_moro', obrero: 'base_obrero' }
// Fachadas de un comercio concreto: salen una sola vez (las coloca asigna()).
export const UNICAS = { singer: 'Calle del Soldado Español', farmacia: 'Calle Alhucemas', navazo: 'Calle General Primo de Rivera', bar_expres: 'Calle Alhucemas', foto_espana: 'Calle Alhucemas', casa_espana: 'Calle del Soldado Español', club: 'Calle Melilla', club_deportivo: 'Calle Melilla', concesionario: 'Avenida de José Antonio', volkswagen: 'Avenida de José Antonio', tejera: '' }
export const PARTE = new Set(['tienda_generica']) // dos locales iguales de ancho bajo un mismo techo
export const PESO = { oficial: 0.3, club: 0, corrida: 0.8, merengue: 0.8, tienda_generica: 2.6, mora: 2.2 }

const lados = p => p.map((a, i) => [a, p[(i + 1) % p.length]])
const largo = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1])
const nor = ([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] } // hacia fuera
export const dentro = (p, x, z) => { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i]; const b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) s = !s } return s }
const cen = p => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]
const mete = (p, d) => { const n = p.length; const L = lados(p).map(nor); return p.map((v, i) => { const a = L[(i + n - 1) % n]; const b = L[i]; const m = [a[0] + b[0], a[1] + b[1]]; const k = 2 * d / Math.max(0.4, m[0] * m[0] + m[1] * m[1]); return [v[0] - m[0] * k, v[1] - m[1] * k] }) }
const enLado = (M, l, y, f) => { const n = nor(l); M.en(l[1][0], y, l[1][1], Math.atan2(n[0], n[1]), f) } // fachada: x va de b hacia a
// Malla suelta que apunta los huecos de los muros que se dibujan en ella: así se sabe dónde hay puertas y ventanas sin preguntar a cada fachada.
const nueva = (M, baja) => { const T = new Malla(M.lod); T.vanos = []; T.anota = (H, z = 0) => { for (const h of H) { const o = ORIG.get(h) || { y: h.y, h: h.h, pie: h.pie }; ORIG.set(h, o); h.y = o.y; h.h = o.h; if (o.pie != null) h.pie = o.pie; const a = T.P([h.x, h.y, z]); const b = T.P([h.x + h.w, h.y, z]); const v = { ...h, x: Math.min(a[0], b[0]), w: Math.abs(b[0] - a[0]), z: (a[2] + b[2]) / 2, dy: 0 }; if (baja) baja(v, h); T.vanos.push(v) } }; const muro = T.muro; T.muro = function (x0, y0, x1, y1, H = [], o) { T.anota(H); return muro.call(T, x0, y0, x1, y1, H, o) }; return T }
const ORIG = new WeakMap()
// Acomoda cada puerta a su acera antes de dibujarla: la que queda alta baja (hueco, jambas y hojas) hasta 34 cm; la que quedaría hundida sube el umbral. En las tiendas el hueco se alarga hasta medio metro y sólo baja lo que pase de ahí.
const acomoda = (S, tienda) => (v, h) => {
  if (!esPuerta(v)) return; v.s = alza(S, v); const d = v.y - v.s; const dy = d < 0.04 ? Math.min(0.4, 0.08 - d) : d > 0.44 ? 0.34 - d : 0; if (!dy) return
  const e = dy > 0 ? -dy : tienda ? Math.min(0.5, -dy) : 0; h.y += dy; h.h += e; if (h.pie != null) h.pie += dy; Object.assign(v, { y: h.y, h: h.h, pie: h.pie, dy })
}
const esPuerta = v => v.y < 0.6 && v.h > 1.75 && v.w > 0.55 && Math.abs(v.z) < 0.4
const lim = (v, a, b) => Math.max(a, Math.min(b, v))
const correUV = (M, v0, u, v) => { for (let i = v0; i < M.nv; i++) if (NOM[M.capa[i]] !== 'rotulo') { M.uv[i * 2] += u; M.uv[i * 2 + 1] += v } } // para que dos paños vecinos no repitan la misma mancha
function pega (M, T) { const b = M.nv; for (const k of ['pos', 'nor', 'uv', 'col', 'capa']) { const A = M[k]; const B = T[k]; for (let i = 0; i < B.length; i++) A.push(B[i]) } for (let i = 0; i < T.ind.length; i++) M.ind.push(T.ind[i] + b); for (const r of T.rotulos) M.rotulos.push({ ...r, v0: r.v0 + b }) }
export const plano = (M, x0, y0, x1, y1, z = 0) => M.cuad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])
const dos = (M, a, b, c, d) => { M.cuad(a, b, c, d); M.cuad(b, a, d, c) }
import { LISTA as NOM } from './materiales.mjs'

// mira qué colores ha usado una fachada para que los otros lados de la casa sean suyos
function colores (T, w) {
  const v = {}; const z = {}; let zt = 0.9
  for (let i = 0; i < T.nv; i++) {
    if (Math.abs(T.pos[i * 3 + 2]) > 0.035) continue; const n = NOM[T.capa[i]]; if (!/cal|revoco|sillar|piedra/.test(n) || T.nor[i * 3 + 2] < 0.9) continue
    const c = [T.col[i * 3], T.col[i * 3 + 1], T.col[i * 3 + 2]]; const k = n + c.map(q => q.toFixed(2)); const y = T.pos[i * 3 + 1]
    if (y > 1.6) (v[k] ||= [0, n, c])[0]++; if (y < -0.9) (z[k] ||= [0, n, c, 0])[0]++
  }
  const M = o => Object.values(o).sort((a, b) => b[0] - a[0])[0]; const a = M(v); const b = M(z)
  if (b) { for (let i = 0; i < T.nv; i++) if (NOM[T.capa[i]] === b[1] && Math.abs(T.pos[i * 3 + 2]) < 0.035 && Math.abs(T.col[i * 3] - b[2][0]) + Math.abs(T.col[i * 3 + 2] - b[2][2]) < 0.01) zt = Math.max(b[3], T.pos[i * 3 + 1], b[3]) && (b[3] = Math.max(b[3], T.pos[i * 3 + 1])); zt = b[3] > 0.3 && b[3] < 2 ? b[3] : 0.9 }
  return { pared: a ? [a[1], a[2]] : ['cal', '#f8f5ec'], zoc: b ? [b[1], b[2], zt] : ['cal', '#97938b', 0.9] }
}
const CARP = ['#5d7d5f', '#6d8c94', '#7d5b40', '#8d7250', '#4d6d5b', '#97917f', '#5f82a0']

// --- quién hay al lado: para no adornar un muro que tapa la casa vecina y para que las naves pegadas salgan iguales ---
let CTX = null; let red = new Map(); let gemela = new Map(); let PLAN = new WeakMap(); const REJ = 24
const centroL = l => [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2]
export function prepara (casas, ctx) { // ctx: {altura, piso, P, azar}
  CTX = ctx; red = new Map(); gemela = new Map(); PLAN = new WeakMap(); const N = []
  for (const c of casas) { if (c.p.length < 3 || /solar|patio|recinto|cementerio|cuartel/.test(c.t)) continue; const X = c.p.map(q => q[0]); const Z = c.p.map(q => q[1]); for (let i = Math.floor(Math.min(...X) / REJ); i <= Math.floor(Math.max(...X) / REJ); i++) for (let j = Math.floor(Math.min(...Z) / REJ); j <= Math.floor(Math.max(...Z) / REJ); j++) { const k = i + ',' + j; if (!red.has(k)) red.set(k, []); red.get(k).push(c) } if (c.t === 'nave') N.push(c) }
  const padre = new Map(N.map(c => [c, c])); const raiz = c => { while (padre.get(c) !== c) c = padre.get(c); return c }; const dir = c => nor(lados(c.p)[c.fr[0] ?? 0])
  for (const a of N) for (const b of N) { if (a === b || Math.abs(dir(a)[0] * dir(b)[1] - dir(a)[1] * dir(b)[0]) > 0.12) continue; if (lados(a.p).some(l => { const n = nor(l); return [0.2, 0.5, 0.8].some(t => [0.8, 4, 8, 11].some(d => dentro(b.p, l[0][0] + (l[1][0] - l[0][0]) * t + n[0] * d, l[0][1] + (l[1][1] - l[0][1]) * t + n[1] * d))) })) padre.set(raiz(a), raiz(b)) }
  for (const c of N) gemela.set(c, raiz(c))
}
const quien = (c, x, z) => (red.get(Math.floor(x / REJ) + ',' + Math.floor(z / REJ)) || []).find(q => q !== c && dentro(q.p, x, z))
function tapado (c, l, d = 0.5) { // hasta qué cota tapan los vecinos el lado l de la casa c (-1e9 si algo queda al aire)
  const n = nor(l); let m = 1e9; for (const t of [0.12, 0.5, 0.88]) { const q = quien(c, l[0][0] + (l[1][0] - l[0][0]) * t + n[0] * d, l[0][1] + (l[1][1] - l[0][1]) * t + n[1] * d); if (!q) return -1e9; m = Math.min(m, q.t in RESERVA ? (({ y0, alto }) => y0 + alto + 0.5)(plan(q)) : CTX.altura(...cen(q.p)) + (q.pl > 1 ? 6 : 3)) } return m
}
const mundo = (l, x, z) => { const n = nor(l); const w = largo(l) || 1; const u = [(l[0][0] - l[1][0]) / w, (l[0][1] - l[1][1]) / w]; return [l[1][0] + u[0] * x + n[0] * z, l[1][1] + u[1] * x + n[1] * z] } // de coordenadas de fachada a mundo
const suelos = (l, y0, piso) => (x, z = 0.6) => Math.max(piso(...mundo(l, x, z)), z < 0.9 ? piso(...mundo(l, x, z + 0.35)) : -1e9) - y0 // acera respecto al suelo de la casa

function cotas (c, altura, piso = altura) { // edificios exentos. y0: suelo de la casa, a ras de la acera de su frente; yb: hasta dónde bajan los muros
  const L = lados(c.p); const l = L[c.fr[0] ?? 0]; const w = largo(l); const F = [0.05, 0.3, 0.5, 0.7, 0.95].map(t => Math.max(piso(...mundo(l, w * t, 0.5)), piso(...mundo(l, w * t, 1)))); const T = [...c.p, cen(c.p), ...L.map(centroL)].map(q => altura(...q))
  return [Math.max((Math.max(...F) + F[2]) / 2 + 0.1, Math.max(...T) - 1), Math.min(...F, ...T) - 0.7]
}
export function tendedero (M, x, y, w, r) { // cuerda entre dos palomillas y ropa
  if (M.lod) return gastaTendedero(x, w, r); const z = 0.5; M.mat('metal', '#6a5a4a'); for (const X of [x, x + w]) M.caja(X - 0.012, y, 0, X + 0.012, y + 0.025, z, 't'); M.mat('liso', '#d9d4c6').caja(x, y + 0.005, z - 0.03, x + w, y + 0.018, z - 0.018, 'id')
  let u = x + 0.12; while (u < x + w - 0.4) { const a = Math.min(0.35 + r() * 0.6, x + w - 0.05 - u); const b = 0.45 + r() * 0.7; const s = 0.03 + r() * 0.06; M.mat('tela', ['#f7f5ef', '#f7f5ef', '#eef1f4', '#b9cbd8', '#d8b9a8', '#e4d9a8', '#c98f86'][Math.floor(r() * 7)]); dos(M, [u, y - b, z + s], [u + a, y - b, z + s * 1.4], [u + a, y + 0.01, z - 0.024], [u, y + 0.01, z - 0.024]); u += a + 0.05 + r() * 0.25 }
}
export function casa (M, c, altura, { P, azar, piso = altura, solo }) {
  if (c.acera) { // la punta que pierde una casa cortada queda de acera, pegada al suelo
    const y = q => [q[0], altura(...q) + 0.142, q[1]]; const md = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const q = c.acera; M.mat('hormigon', '#c2baac')
    const cose = (a, b, d, k) => { if (k) { const [e, g, h] = [md(a, b), md(b, d), md(d, a)]; for (const t of [[a, e, h], [e, b, g], [h, g, d], [e, g, h]]) cose(...t, k - 1) } else { const s = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0; M.tri(y(a), y(s ? d : b), y(s ? b : d), { n: [0, 1, 0] }) } }
    for (let i = 1; i < q.length - 1; i++) cose(q[0], q[i], q[i + 1], M.lod ? 0 : 2)
  }
  const r = azar(c.s); const f = TIPOS[c.t] || TIPOS.casa; return f(M, c, altura, { P, azar, r, piso, solo }) || []
}

function pintada (c, m, i, lod, S) { // dibuja la fachada m en el lado i, suelta; con locales iguales si la casa es más ancha que ella
  const T = nueva({ lod }, S && acomoda(S, c.t === 'comercio')); const w = largo(lados(c.p)[i]); const n = c.uno ? 1 : Math.max(1, Math.ceil(w / m.ancho[1] - 0.02)); const LZ = []; const BU = []; let R
  try { for (let k = 0; k < n; k++) T.en(w * k / n, 0, 0, 0, () => { R = m.fachada(T, { w: w / n, plantas: Math.max(m.plantas[0], Math.min(m.plantas[1], c.pl)), P: B.LIGERO, azar: CTX.azar(c.s + 7 + k * 31), textos: c.frentes?.[i] || (k && c.mas?.[k - 1]) || c.textos }); if (typeof R === 'number') R = { alto: R }; for (const q of R.luces || []) LZ.push([q[0] + w * k / n, ...q.slice(1)]); for (const q of R.bultos || []) BU.push([q[0] + w * k / n, ...q.slice(1)]) }) } catch (e) { return null }
  return R && R.alto > 2 && T.nv ? { T, w, R: { ...R, luces: LZ, bultos: BU } } : null
}
// A qué altura va cada casa: la puerta más alta de la fachada queda 10 cm sobre su acera; las demás bajan su umbral o llevan peldaños (asienta).
function plan (c) {
  let q = PLAN.get(c); if (q) return q; const { altura, piso } = CTX; let est = FACHADAS[c.est] || FACHADAS[RESERVA[c.t]] || FACHADAS.base_vivienda; let F = pintada(c, est, c.fr[0], 0); if (!F) { console.warn('falla fachada', est.id); est = FACHADAS[RESERVA[c.t]]; F = pintada(c, est, c.fr[0], 0) }
  const l = lados(c.p)[c.fr[0]]; const S = suelos(l, 0, piso); const V = F.T.vanos; const D = V.filter(esPuerta).map(v => alza(S, v) - v.y); let y0
  if (D.length) { const a = Math.max(...D); y0 = a + 0.1 - Math.min(0.22, Math.max(0, a - Math.min(...D) - 0.3)) } else y0 = [0.1, 0.5, 0.9].reduce((s, t) => s + S(F.w * t), 0) / 3 + 0.12
  for (const v of V) if (!esPuerta(v) && v.y < 2.2 && Math.abs(v.z) < 0.4) y0 = Math.max(y0, alza(S, v) - v.y + 0.12)
  if (c.t === 'comercio') for (const v of V.filter(esPuerta)) y0 = Math.max(y0, altura(...mundo(l, v.x + v.w / 2, -1.6)) - 0.15) // que el terreno no asome dentro de la tienda
  y0 = Math.max(y0, Math.max(...c.p.map(p => altura(...p)), altura(...cen(c.p))) - F.R.alto + 0.8); q = { est, y0, alto: F.R.alto }; PLAN.set(c, q); return q
}
const alza = (S, v) => (S(v.x + 0.1) + 2 * S(v.x + v.w / 2) + S(v.x + v.w - 0.1)) / 4 // acera delante de un hueco
export const plomo = (c) => { const { y0 } = plan(c); return y0 }
// Pega la fachada al terreno: los muros bajan hasta yb y lo que le falta a cada puerta (ya acomodada) son peldaños.
function asienta (T, S, yb) {
  const p = T.pos; for (let j = 0; j < T.nv; j++) { const y = p[j * 3 + 1]; const z = p[j * 3 + 2]; let d = 0; if (Math.abs(y + 1) < 0.02) d = yb - y; else if (z > 0.06 && z < 1.3 && y < -0.12 && !T.vanos.some(v => v.s != null && y > (v.pie ?? v.y) - 0.07 && p[j * 3] > v.x - 0.4 && p[j * 3] < v.x + v.w + 0.4)) d = Math.min(0, S(p[j * 3], z) - 0.14 - y); if (d) { p[j * 3 + 1] += d; if (Math.abs(T.nor[j * 3 + 1]) < 0.5) T.uv[j * 2 + 1] += d } }
  if (!T.lod) for (const v of T.vanos) if (v.s != null) { const pie = v.pie ?? v.y; if (pie - v.s > 0.2) B.peldanos(T, v.x, v.x + v.w, pie, Math.min(v.s, S(v.x, 0.9), S(v.x + v.w, 0.9)), { z0: v.sale || 0.3 }) }
}
export const mide = { pintada, plan, esPuerta, alza, suelos, tapado, lateral } // para las pruebas (herramientas/puertas.mjs)

function vivienda (M, c, altura, { P, azar, r, piso }) {
  const { est, y0, alto } = plan(c); const L = lados(c.p); const luces = []; const farol = (l, q) => { const [x, z] = mundo(l, q[0], q[2]); return [x, y0 + q[1], z, q[3] ?? 0.6] }; const S = i => suelos(L[i], y0, piso)
  const TT = [...c.p, cen(c.p), ...L.map(centroL), ...(c.cu || [])].map(q => altura(...q)); const FF = c.fr.flatMap(i => [0.05, 0.5, 0.95].map(t => piso(...mundo(L[i], largo(L[i]) * t, 0.7)))); const yb = Math.min(...TT, ...FF) - 0.5; const base = Math.min(-1, yb - y0)
  const pl = c.pl; const car = CARP[Math.floor(r() * CARP.length)]; const F = pintada(c, est, c.fr[0], M.lod, S(c.fr[0])); const K = colores(F.T, F.w); const pre = 0.55 + r() * 0.4; const moro = c.t === 'moro'
  const pon = (F, i) => {
    const T = F.T; const s = S(i); asienta(T, s, base); if (!M.lod) for (const [x, z, rad, f] of F.R.bultos) { const g = [[0, 0], [rad, 0], [-rad, 0], [0, rad]].map(q => s(x + q[0], z + q[1])); if (Math.max(...g) - Math.min(...g) < 0.2 && Math.abs(g[0]) < 0.7) T.en(x, g[0], z, 0, f) } // género de la puerta, apoyado en la acera
    enLado(M, L[i], y0, () => { for (let j = 0; j < T.nv; j++) { const p = M.P([T.pos[j * 3], T.pos[j * 3 + 1], T.pos[j * 3 + 2]]); const n = M.N([T.nor[j * 3], T.nor[j * 3 + 1], T.nor[j * 3 + 2]]); T.pos[j * 3] = p[0]; T.pos[j * 3 + 1] = p[1]; T.pos[j * 3 + 2] = p[2]; T.nor[j * 3] = n[0]; T.nor[j * 3 + 1] = n[1]; T.nor[j * 3 + 2] = n[2] } }); pega(M, T); for (const l of (F.R.luces || []).slice(0, 2)) luces.push(farol(L[i], l))
  }
  pon(F, c.fr[0]); const calle = new Set(c.fr); const plr = Math.max(1, Math.round((alto - 0.9) / 3.25))
  const vale = (G, i) => { if (!G || Math.abs(G.R.alto - alto) > 0.06) return false; const s = S(i); return G.T.vanos.every(v => { if (Math.abs(v.z) > 0.4 || v.y > 2.2) return true; const d = v.y - alza(s, v); return esPuerta(v) ? d > -0.3 && d < 0.95 : d > 0.1 }) } // una segunda fachada sólo si sus huecos no quedan enterrados ni colgados
  const N = L.length; const dobla = (i, j, s) => { const a = nor(L[i]); const b = nor(L[j]); const k = (a[0] * b[1] - a[1] * b[0]) * s; return !calle.has(j) || k < 0.02 ? 0 : a[0] * b[0] + a[1] * b[1] < 0 ? 1 : k }; let D = null
  for (const i of c.fr.slice(1)) {
    const w = largo(L[i]); let G = null
    if (c.frentes?.[i] && (G = pintada(c, FACHADAS[c.frentes[i].est] || est, i, M.lod, S(i)))) { pon(G, i); continue } // casa a medida: cada frente trae su hechura (datos/sitios.json)
    if (i !== c.ch && !est.reserva && c.t !== 'comercio' && w >= est.ancho[0] && w <= est.ancho[1]) { G = pintada(c, est, i, M.lod, S(i)); if (!vale(pintada(c, est, i, 0), i)) G = null }
    if (G) { pon(G, i); continue }
    if (est.reserva && w > 3.4 && r() < 0.6 && vale(pintada(c, est, i, 0), i)) { pon(pintada(c, est, i, M.lod, S(i)), i); continue }
    if (!D) { const Q = pintada(c, est, c.fr[0], 0); D = gestos(Q.T, Q.w, Math.max(1, Math.ceil(Q.w / est.ancho[1] - 0.02))) } const pl1 = D.cima > alto ? Math.min(1.5, Math.max(0.3, D.cima - alto)) : pre; const [sig, ant] = [(i + 1) % N, (i + N - 1) % N] // el lateral sigue la pintura, las molduras y el pretil de la fachada
    enLado(M, L[i], y0, () => { lateral(M, w, { alto, pl: plr, pared: K.pared, zoc: K.zoc, P, r, car, puerta: i === c.ch || r() < 0.5, pre: pl1, base, S: S(i), denso: moro ? 0.7 : 1, D, pobre: moro, guia: [sig === c.fr[0], ant === c.fr[0]], vuelta: [dobla(i, sig, 1), dobla(i, ant, -1)] }); M.mat(...(D.tramos ? D.tramos[D.tramos.length - 1].slice(2) : K.pared)).caja(0, alto, -0.2, w, alto + pl1, 0, 'fb') })
  }
  // medianeras y trasera
  const m0 = r(); const hp = c.cu ? sueloPatio(c, y0, altura) - y0 : 0
  L.forEach((l, i) => {
    if (calle.has(i)) return; const w = largo(l); if (w < 0.05) return; const n = nor(l); const m = centroL(l); const patio = c.cu && dentro(c.cu, m[0] + n[0] * 0.6, m[1] + n[1] * 0.6)
    enLado(M, l, y0, () => {
      if (patio && w > 1.6) { lateral(M, w, { alto, pl: plr, pared: K.pared, zoc: ['cal', '#d9d3c4', 0.5], P, r, car, pre, reja: false, denso: 0.8, cornisa: false, base, S: () => hp }); if (w > 3 && r() < 0.4) tendedero(M, w * 0.12, plr > 1 ? alto - 1.15 : 2.35, Math.min(3.2, w * 0.7), r) } else trasera(M, w, base, alto + pre, patio ? -1e9 : tapado(c, l) - y0, suelos(l, y0, altura), m0 < 0.55, m0 < 0.17, c.medianera ? { ...K, pared: c.medianera, fijo: 1 } : K, plr, r, tendedero)
      M.mat(...K.pared).caja(0, alto, -0.18, w, alto + pre, 0, 'fb' + (M.lod ? 'id' : ''))
    })
  })
  const az = r(); if (az < 0.36) r(); const qz = azar(c.s + 9001); M.mat(...sueloAzotea(qz)).poligono(c.p, y0 + alto)
  azotea(M, c, y0 + alto, L[c.fr[0]], pre, { P, r, K, car, q: qz })
  if (c.cu) patio(M, c, y0, yb, altura, { P, r, K, car })
  return luces
}

function azotea (M, c, y, l, pre, { P, r, K, car, q: qz }) {
  const w = largo(l); const n = nor(l); const g = Math.atan2(n[0], n[1]); const p = mete(c.p, 0.35); const C = Math.cos(g); const S = Math.sin(g); const W = (x, z) => [l[1][0] + C * x + S * z, l[1][1] - S * x + C * z]; const ocup = []; const moro = c.t === 'moro'
  const cabe = (a, b, x, z) => [[x, z], [x + a, z], [x + a, z - b], [x, z - b], [x + a / 2, z - b / 2]].every(q => dentro(p, ...W(...q))) && !ocup.some(o => x < o[0] + o[2] && x + a > o[0] && z > o[1] - o[3] && z - b < o[1])
  const sitio = (a, b) => { for (let k = 0; k < 9; k++) { const x = 0.35 + r() * Math.max(0, w - a - 0.7); const z = -2.2 - r() * 7; if (cabe(a, b, x, z)) { ocup.push([x - 0.4, z + 0.4, a + 0.8, b + 0.8]); return [x, z] } } return null }
  M.en(l[1][0], y, l[1][1], g, () => {
    let q; let cas = null
    if (moro && c.pl < 2 && r() < 0.4 && (q = sitio(3 + r() * 0.8, 3.2))) { // cuarto alto: un cubo encalado encima del otro
      const a = ocup[ocup.length - 1][2] - 0.8; const [x, z] = q; const h = 2.35 + r() * 0.35; const kp = r() < 0.5 ? K.pared : ['cal', '#faf7ef']; const v = { x: a * 0.62, y: 1.05, w: 0.55, h: 0.65 }; const u = { x: a * 0.18, y: 0.04, w: 0.8, h: 1.85 }
      if (M.lod) M.mat(...kp).caja(x, 0, z - 3.2, x + a, h + 0.3, z, 'b'); else { M.en(x, 0, z, 0, () => { pano(M, 0, a, [[0, h + 0.3, ...kp]], [u, v], { prof: 0.2, corte: false }); B.puerta(M, u, { color: car, hojas: 1, paneles: 1, prof: 0.14, suelo: 0.02 }); M.mat('liso', '#2b2f31'); plano(M, v.x, v.y, v.x + v.w, v.y + v.h, -0.18) }); M.mat(...kp).caja(x, 0, z - 3.2, x + a, h + 0.3, z, 'bfa'); M.caja(x, h, z - 3.2, x + a, h + 0.3, z - 3.02, 'btid'); M.mat('hormigon', '#cfc8ba').cuad([x, h, z], [x + a, h, z], [x + a, h, z - 3.2], [x, h, z - 3.2]); M.mat(...kp); for (const [s, t] of [[x, x + 0.18], [x + a - 0.18, x + a]]) M.caja(s, h, z - 3.02, t, h + 0.3, z - 0.18, 'bft'); M.caja(x, h, z - 0.18, x + a, h + 0.3, z, 'bf') }
    } else if (r() < (c.pl > 1 ? 0.62 : 0.4) && (q = sitio(2.1, 2.7))) {
      const [x, z] = q; cas = q; const h = 2.25; M.mat(...K.pared); if (M.lod) M.caja(x, 0, z - 2.7, x + 2.1, h, z, 'b'); else {
        const u = { x: 0.6, y: 0.04, w: 0.8, h: 1.9 }; M.en(x, 0, z, 0, () => { M.muro(0, 0, 2.1, h, [u], { prof: 0.12 }); B.puerta(M, u, { color: car, hojas: 1, prof: 0.1, paneles: 1, suelo: 0.02 }) }); M.mat(...K.pared).caja(x, 0, z - 2.7, x + 2.1, h, z, 'bfa')
        M.mat('cal', '#efeae0').caja(x - 0.1, h, z - 2.8, x + 2.2, h + 0.12, z + 0.1)
      }
    }
    if (!M.lod && moro) {
      if (r() < 0.28 && (q = sitio(1.3, 1.3))) { const [x, z] = q; M.en(x + 0.65, 0, z - 0.65, 0, () => { M.mat('revoco', '#c9ad86').torno([[0.62, 0], [0.6, 0.35], [0.42, 0.68], [0.15, 0.84], [0, 0.86]], 6); M.mat('liso', '#1e1a17').cuad([-0.17, 0.1, 0.61], [0.17, 0.1, 0.61], [0.13, 0.42, 0.57], [-0.13, 0.42, 0.57]) }) } // horno de pan
      if (r() < 0.2 && (q = sitio(1.5, 0.7))) { const [x, z] = q; M.mat('corteza', '#9a8468'); for (let k = 0; k < 7; k++) { const a = Math.floor(k / 3); M.gira('z', Math.PI / 2, () => M.cilindro(0, -1.4 + r() * 0.2, 0, 0.09, 0, 0.08, 5), [x, 0.09 + a * 0.16, z - 0.12 - (k % 3) * 0.2 - a * 0.08]) } } // leña
    }
    if (M.lod) return
    if (r() < 0.32 && (q = sitio(4, 1))) { // ropa tendida
      const [x, z] = q; M.mat('madera', '#8c7a62'); for (const X of [x, x + 4]) M.caja(X - 0.035, 0, z - 0.535, X + 0.035, 1.85, z - 0.465, 'b'); M.mat('liso', '#d9d4c6').caja(x, 1.76, z - 0.508, x + 4, 1.775, z - 0.492, 'id')
      let u = x + 0.2; while (u < x + 3.4) { const a = 0.45 + r() * 0.75; const b = 0.5 + r() * 0.75; if (u + a > x + 3.9) break; const s = 0.05 + r() * 0.1; M.mat('tela', ['#f7f5ef', '#f7f5ef', '#eef1f4', '#b9cbd8', '#d8b9a8', '#e4d9a8', '#9fb3a4'][Math.floor(r() * 7)]); dos(M, [u, 1.77 - b, z - 0.5 + s], [u + a, 1.77 - b, z - 0.5 + s * 1.4], [u + a, 1.77, z - 0.5], [u, 1.77, z - 0.5]); u += a + 0.06 + r() * 0.2 }
    }
    if (r() < 0.4 && (q = sitio(1.1, 1.1))) { const [x, z] = q; M.mat('hormigon', '#b7b4ab'); if (r() < 0.5) M.cilindro(x + 0.55, 0.5, z - 0.55, 0.48, 1.45, 0.48, 9); else M.caja(x, 0.5, z - 1.1, x + 1.1, 1.35, z, 'b'); M.mat('cal', '#e8e2d4').caja(x + 0.1, 0, z - 1, x + 1, 0.5, z - 0.1, 'ab') }
    if (r() < 0.5 && (q = sitio(0.5, 0.5))) { const [x, z] = q; M.mat(...K.pared).caja(x, 0, z - 0.5, x + 0.5, 1.15, z, 'b'); M.mat('teja', '#b0705a').caja(x - 0.05, 1.28, z - 0.55, x + 0.55, 1.36, z + 0.05); M.mat('liso', '#3a332c').caja(x + 0.08, 1.15, z - 0.42, x + 0.42, 1.28, z - 0.08, 'ab') }
    if (r() < 0.16 && (q = sitio(1.6, 0.5))) { const [x, z] = q; for (let k = 0; k < 3; k++) { M.mat('teja', '#b5694c').cilindro(x + 0.25 + k * 0.5, 0, z - 0.25, 0.11, 0.24, 0.15, 6); M.mat('liso', '#5f7d4a').esfera(x + 0.25 + k * 0.5, 0.42, z - 0.25, 0.2, 5) } }
    if (r() < 0.07 && (q = sitio(1.6, 1.3))) { const [x, z] = q; M.mat('madera', '#a08a68').caja(x, 0, z - 1.2, x + 1.5, 1.3, z, 'b'); M.mat('chapa', '#97958c').caja(x - 0.1, 1.3, z - 1.3, x + 1.6, 1.36, z + 0.1) } // palomar
    alberca(M, { q: qz, w, cabe, pon: (a, b, x, z) => ocup.push([x - 0.3, z + 0.3, a + 0.6, b + 0.6]), pared: K.pared, area: area(c.p), caseton: cas })
  })
}

function tapia (M, a, b, y, yb, h, color, { g = 0.18, tope = true, corta = 0 } = {}) { // muro bajo de a a b; fuera = normal exterior
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]); if (w < 0.2) return
  enLado(M, [a, b], y, () => { M.mat(...color); plano(M, 0, yb - y, w, h); if (!M.lod) { M.caja(0, 0, -g, w, h, 0, 'fba' + (tope ? '' : 'a')); if (tope) M.mat('cal', '#ece6d8').caja(-0.03, h, -g - 0.05, w + 0.03, h + 0.07, 0.05, 'b') } else M.caja(0, 0, -g, w, h, 0, 'fbid') })
}
const mismo = (l, p) => lados(p).some(m => { const n = nor(l); const k = nor(m); return Math.abs(n[0] * k[0] + n[1] * k[1]) > 0.98 && [l[0], l[1], [(l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2]].every(q => { const d = (q[0] - m[0][0]) * k[0] + (q[1] - m[0][1]) * k[1]; const t = ((q[0] - m[0][0]) * (m[1][0] - m[0][0]) + (q[1] - m[0][1]) * (m[1][1] - m[0][1])) / largo(m) ** 2; return Math.abs(d) < 0.25 && t > -0.06 && t < 1.06 }) })

const sueloPatio = (c, y0, altura) => Math.max(y0 - 0.05, ...c.cu.map(q => altura(...q) + 0.03))
let HOJAS = null // malla de hojas de la tesela (la pone ciudad.mjs)
export const conHojas = H => { HOJAS = H }
function mata (M, r) { // higuera, naranjo o parra que asoma por encima de la tapia
  M.mat('corteza', '#8d7a64').tubo([[0, -0.1, 0], [0.12, 1, 0.05], [0, 2, 0]], 0.08, 5); const H = HOJAS; if (!H) return; const u = H.m; H.m = M.m; const e = 0.9 + r() * 0.35; const [a, b, c, d] = HUECO[r() < 0.6 ? 'laurel' : 'parra']; H.mat('liso', ['#7f9a5c', '#8aa066', '#6f8a55'][Math.floor(r() * 3)])
  for (let i = 0; i < 16; i++) { const t = i * 2.4; const q = Math.sqrt((i + 0.5) / 16); const y = 2.45 + (1 - q) * 0.75 + (r() - 0.5) * 0.5; const p = [Math.cos(t) * q * 1.05 * e, y, Math.sin(t) * q * 1.05 * e]; const g = r() * 6.28; const s = (0.42 + r() * 0.2) * e; const X = [Math.cos(g) * s, (r() - 0.5) * s, Math.sin(g) * s]; const Y = [-Math.sin(g) * s * 0.5, s * 0.8, Math.cos(g) * s * 0.5]; const n = [p[0], (y - 2.2) * 1.2 + 0.4, p[2]]; H.cuad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([k, l]) => p.map((v, j) => v + X[j] * k + Y[j] * l)), { uv: [[a, b], [c, b], [c, d], [a, d]], n }) }
  H.m = u
}
function patio (M, c, y0, yb, altura, { P, r, K, car }) {
  const h = sueloPatio(c, y0, altura); M.mat(...[['losa', '#c4b8a4'], ['tierra', '#b3a086'], ['hormigon', '#bdb6a8'], ['azulejo', '#d2c6b4']][Math.floor(r() * 4)]).poligono(c.cu, h)
  const a = r() < 0.7 ? ['cal', '#f3efe4'] : ['cal_vieja', '#e9e2d3']; const H = 2.05 + r() * 0.4
  for (const l of lados(c.cu)) if (!mismo(l, c.p)) tapia(M, l[0], l[1], h, yb, H, a)
  if (c.an) {
    const p = mete(c.an, 0.03); const t = H + 0.2; const cn = cen(c.cu); M.mat(...a).prisma(p, h, h + t, { tapa: false }); M.mat(...(r() < 0.5 ? ['chapa', '#a39f94'] : ['hormigon', '#b9b1a3'])).poligono(p, h + t)
    if (!M.lod) { const l = lados(p).filter(l => largo(l) > 1.4 && !mismo(l, c.cu)).sort((a, b) => largo(b) - largo(a))[0]; if (l) enLado(M, l, h, () => { const w = largo(l); M.mat('madera', car); plano(M, w * 0.5 - 0.4, 0.03, w * 0.5 + 0.4, 1.95, 0.02); if (w > 3.2) { M.mat('vidrio'); plano(M, w * 0.5 + 0.9, 1, w * 0.5 + 1.5, 1.7, 0.02) } }) } void cn
  }
  if (!M.lod && r() < 0.35) { const q = cen(c.cu); if (dentro(mete(c.cu, 0.7), ...q)) M.en(q[0], h, q[1], r() * 6, () => { M.mat('piedra', '#c0b6a4').cilindro(0, 0, 0, 0.55, 0.7, 0.55, 9); M.mat('metal').tubo([[-0.5, 0.7, 0], [-0.5, 1.7, 0], [0.5, 1.7, 0], [0.5, 0.7, 0]], 0.025, 4) }) } // pozo
  else if (!M.lod && r() < 0.5) { const q = mete(c.cu, 1.1)[Math.floor(r() * c.cu.length)]; if (dentro(mete(c.cu, 0.8), ...q)) M.en(q[0], h, q[1], r() * 6, () => mata(M, r)) } // higuera que asoma por la tapia
}

// --- edificios exentos ---
import * as BA from './fachadas/_barrio.mjs'
function nave (M, c, altura, { P, azar, piso }) {
  const L = lados(c.p); const i = c.fr[0] ?? 0; const l = L[i]; const w = largo(l); const f = largo(L[(i + 1) % 4]); const jefa = gemela.get(c) || c; const r = azar(jefa.s); const q = azar(c.s + 3); const mil = c.z === 'militar' // las pegadas comparten sorteo: misma altura, tejado y zócalo
  const dosP = jefa.pl > 1; const h = dosP ? 6.4 : 3.5 + r() * 0.7; const car = CARP[Math.floor(r() * CARP.length)]; const pared = r() < 0.8 ? ['cal', '#f6f2e8'] : ['cal', '#efe7d6']; const zoc = ['cal', mil ? '#97938b' : ['#97938b', '#8f8d88', '#a19b90', '#97938b', '#a9b6c0'][Math.floor(r() * 5)]]; const pico = f * (0.2 + r() * 0.06); const tj = r() < 0.35 ? ['teja', ['#a57a66', '#9c7360', '#ab8672'][Math.floor(r() * 3)]] : ['chapa', ['#a3a096', '#98958a', '#b0aa9c'][Math.floor(r() * 3)]]; const alm = mil && r() < 0.34; const tipo = r() < 0.5 ? 'postigo' : 'vidriera'; const paso = 3.6; const pw = r() < 0.5 ? 1.25 : mil ? 1.7 : 2.2; const vh = dosP ? 1.35 : Math.min(1.5, h - 2.15); const cel = r() < 0.4; const fase = r() * 40; const torce = x => Math.sin(x * 0.9 + fase) * 0.045
  // tramos de 10-14 m, cada uno a la cota de su terreno; los que casi coinciden se funden en un cuerpo
  const N = Math.max(1, Math.round(w / 12)); const T = Array.from({ length: N }, (_, k) => { const X = [0.04, 0.35, 0.65, 0.96].map(t => w * (k + t) / N); const a = Math.max(...X.map(x => piso(...mundo(l, x, 0.6)))); const b = Math.max(...X.map(x => piso(...mundo(l, x, -f - 0.6)))); return { x0: w * k / N, x1: w * (k + 1) / N, y: Math.max(a + 0.12, b - 0.5) } })
  const C = []; for (const t of T) { const u = C[C.length - 1]; if (u && Math.max(u.y1, t.y) - Math.min(u.y0, t.y) < 0.35) { u.x1 = t.x1; u.y0 = Math.min(u.y0, t.y); u.y1 = Math.max(u.y1, t.y); u.n++ } else C.push({ x0: t.x0, x1: t.x1, y0: t.y, y1: t.y, n: 1 }) }
  const pegado = (x, z) => { const [a, b] = mundo(l, x, z); const v = quien(c, a, b); return v && v.t === 'nave' }; const del = pegado(w / 2, 0.6); const det = pegado(w / 2, -f - 0.6)
  C.forEach((u, k) => {
    const y = u.y1; const W = u.x1 - u.x0; const izq = C[k - 1]; const der = C[k + 1]
    // una cara de muro en tramos: basamento de piedra hasta el terreno, zócalo de 0,9 m sobre él, cal, huecos con carpintería. m(x) -> [x, z] en la nave
    const cara = (W, tr, m, { puerta = 0, ciego = false, alta = 0, p2 = paso, yo = h } = {}) => {
      const S = (x, d = 0.6) => { const [a, b] = m(x, d); return piso(...mundo(l, a, b)) - y }; const nt = Math.max(1, tr)
      for (let t = 0; t < nt; t++) {
        const X0 = W * t / nt; const X1 = W * (t + 1) / nt; const g = [0.02, 0.25, 0.5, 0.75, 0.98].map(q => S(X0 + (X1 - X0) * q)); const gm = Math.max(...g); const gn = Math.min(...g); const H = []; const nb = ciego || f < 3 ? 0 : Math.max(1, Math.round((X1 - X0) / p2)); const ip = puerta && t === nt >> 1 ? nb >> 1 : -1
        for (let j = 0; j < nb; j++) { const x = X0 + (X1 - X0) * (j + 0.5) / nb; if (j === ip) { const s = Math.max(S(x - puerta / 2), S(x + puerta / 2)) + 0.08; H.push({ x: x - puerta / 2, y: s, w: puerta, h: Math.min(yo - 0.5, s + (puerta > 1.6 ? 2.55 : 2.3)) - s, p: 1 }) } else { const t = 1.1 + vh; const s = Math.max(1.1, gm + 1); if (t - s > 0.55) H.push({ x: x - 0.44, y: s, w: 0.88, h: t - s, b: 1 }) }; if (alta) H.push({ x: x - 0.42, y: alta, w: 0.84, h: 1.25 }); if (gn < -2.6 && j !== ip) H.push({ x: x - 0.42, y: gm < -2.2 ? -1.75 : -1.3, w: 0.84, h: gm < -2.2 ? 1.15 : 0.7, b: 1 }) }
        const zb = gn - 0.6; const v0 = M.nv; const z0 = gm - gn > 0.5 ? gm : zb; const z1 = lim(gm + 0.9, zb + 0.2, yo - 0.4); pano(M, X0, X1, [...(z0 > zb ? [[zb, z0, 'piedra', '#b7a894']] : []), [z0, z1, ...zoc], [z1, yo, ...pared]], H, { prof: 0.16, corte: false, ys: [yo - 0.62] }); BA.gasta(M, v0, { hz: z1, s: fase + X0, suelo: z1 - 0.3, hondo: -99, k: 0.6, recta: [X0, X1, torce(X0), torce(X1)] })
        for (const q of H) if (q.p) { BA.hoja(M, q, { color: car, tablas: true }, Math.min(S(q.x), S(q.x + q.w))); recerco(M, q, { color: '#fbf8f0', g: 0.14 }) } else { B.ventana(M, q, { tipo, postigo: car, color: '#e4dfd0', prof: 0.13, alfeizar: false }); if (!M.lod) { M.mat('cal', '#e6dfd0'); plano(M, q.x - 0.06, q.y - 0.06, q.x + q.w + 0.06, q.y, 0.05); M.cuad([q.x - 0.06, q.y, 0.05], [q.x + q.w + 0.06, q.y, 0.05], [q.x + q.w + 0.06, q.y, 0], [q.x - 0.06, q.y, 0]); if (mil && q.b && q.y > 0) B.reja(M, q.x, q.y, q.w, q.h, 0.035, { cada: 0.25 }) } }
        if (M.lod || ciego) continue
        if (W > 14 && cel) { const x = X1 - 0.24; if (t < nt - 1 || !der) { const a = lim(gm, -9, 0) - 0.6; const t1 = yo * 0.62; M.mat(...pared); M.cuad([x, a, 0.42], [x + 0.46, a, 0.42], [x + 0.46, t1, 0.34], [x, t1, 0.34]); M.cuad([x, t1, 0.34], [x + 0.46, t1, 0.34], [x + 0.46, t1 + 0.45, 0], [x, t1 + 0.45, 0]); for (const [e, s] of [[x, -1], [x + 0.46, 1]]) { const v = [[e, a, 0], [e, a, 0.42], [e, t1, 0.34], [e, t1 + 0.45, 0]]; if (s > 0) v.reverse(); M.cuad(...v) } } } // contrafuerte
        if (q() < 0.55) BA.salta(M, q, X0, X1, z1, BA.conCerco(H), 1, zoc[1], { g: Math.max(gm, z0), k: 0.6, suelo: z1 - 0.3 }); if (q() < 0.2) { const a = 0.2 + q() * 0.35; const x = X0 + 1 + q() * (X1 - X0 - 2); const y = z1 + 0.3 + q() * 0.5; if (!H.some(h => x > h.x - a * 1.3 && x < h.x + h.w + a * 1.3)) BA.desconche(M, q, x, y, a, a * 0.55, ['revoco', '#d9ceb9']) }
      }
    }
    const O = { alta: dosP ? 4.5 : 0 }
    enLado(M, l, y, () => {
      M.en(u.x0, 0, 0, 0, () => cara(W, u.n, (x, d) => [u.x0 + x, d], { ...O, puerta: del ? 0 : k % 2 && w > 40 ? 1.2 : pw, ciego: del }))
      M.en(u.x1, 0, -f, Math.PI, () => cara(W, u.n, (x, d) => [u.x1 - x, -f - d], { ...O, ciego: det, puerta: k === C.length >> 1 && !det ? 1.2 : 0 }))
      if (!M.lod) { const co = [[0, h - 0.5], [0.09, h - 0.42], [0.09, h - 0.32], [0, h - 0.29]]; M.mat('cal', '#fbf8f0'); if (!del) M.moldura(co, [[u.x0, 0], [u.x1, 0]]); if (!det) M.moldura(co, [[u.x1, -f], [u.x0, -f]]) }
      const hastial = (m, ciego, resalta) => { // muro y triángulo de una pieza; el abanico desde el centro evita que la sombra del alero lo ponga gris
        cara(f, 1, m, { ...O, ciego: ciego || f < 5, p2: 3 }); M.mat(...pared); const c0 = [f / 2, h + pico * 0.38, 0]; const v = M.lod ? [[0, h, 0], [f, h, 0], [f / 2, h + pico, 0]] : [[0, h, 0], [f * 0.25, h, 0], [f * 0.75, h, 0], [f, h, 0], [f * 0.75, h + pico * 0.5, 0], [f / 2, h + pico, 0], [f * 0.25, h + pico * 0.5, 0]]; if (M.lod) M.tri(...v); else v.forEach((p, j) => M.tri(p, v[(j + 1) % v.length], c0))
        if (!ciego && !M.lod && f > 3) hueca(M, f, h, pico, cel, resalta && alm)
        if (resalta && alm) { const e = 4; const p = [[-0.12, h - 0.3], [f + 0.12, h - 0.3]]; const s = (f + 0.24) / 2 / (e + 0.5); for (let j = 0; j <= e; j++) { const y = h + pico * (j + 1) / (e + 1) + 0.35; p.push([f + 0.12 - s * j, y], [f + 0.12 - s * (j + 1), y]) } const R2 = p.slice(2).filter(q => q[0] > f / 2 + 0.01); M.mat(...pared).perfil([p[0], p[1], ...R2, [f / 2 + s / 2, h + pico + 0.35], [f / 2 - s / 2, h + pico + 0.35], ...R2.map(q => [f - q[0], q[1]]).reverse()], 0.0, 0.26) } } // hastial escalonado
      const alto = v => !v || v.y1 < y - 0.02
      if (alto(der)) M.en(u.x1, 0, 0, Math.PI / 2, () => hastial((x, d) => [u.x1 + d, -x], !!der, !der)); if (alto(izq)) M.en(u.x0, 0, -f, -Math.PI / 2, () => hastial((x, d) => [u.x0 - d, -f + x], !!izq, !izq))
      const a = 0.3; const b = f / 2; const v0 = izq ? 0 : 0.15; const v1 = der ? 0 : 0.15; const X0 = u.x0 - v0; const X1 = u.x1 + v1; const ym = h + pico + 0.04
      for (const [d, G] of [[del ? 0 : a, 1], [det ? 0 : a, -1]]) { const y = h - d * pico / b; const z = G > 0 ? d : -f - d; const [p, q] = G > 0 ? [X0, X1] : [X1, X0]; const ln = Math.hypot(b + d, pico); M.mat(...tj).cuad([p, y, z], [q, y, z], [q, ym, -b], [p, ym, -b], { uv: [[0, 0], [X1 - X0, 0], [X1 - X0, ln], [0, ln]] }); if (!M.lod) { M.mat(...pared).cuad([q, y - 0.04, z], [p, y - 0.04, z], [p, ym - 0.05, -b], [q, ym - 0.05, -b]); if (d) M.mat('madera', '#7d6b55').cuad([p, y - 0.05, z], [q, y - 0.05, z], [q, y + 0.01, z], [p, y + 0.01, z]) } }
      if (!M.lod) M.mat(...tj).caja(X0, h + pico, -b - 0.12, X1, h + pico + 0.1, -b + 0.12, 'b')
    })
  })
}
// Hastial de pabellón (fotos 128, 83 y 99): faja que sigue el tejado, imposta a la altura del alero y óculo con cerco o celosía de obra.
function hueca (M, f, h, pico, cel, escalonado) {
  M.mat('cal', '#fbf8f0'); M.caja(0, h - 0.5, 0, f, h - 0.36, 0.07, 't'); const u = [f / 2, pico]; const l = Math.hypot(...u); const g = 0.24; const d = [-u[1] / l * g, u[0] / l * g]
  if (!escalonado) for (const s of [1, -1]) { const X = x => s > 0 ? x : f - x; const a = [0, h - 0.06]; const b = [f / 2, h + pico - 0.06]; const Q = [[X(a[0] - d[0]), a[1] - d[1]], [X(b[0]), b[1] - g * l / u[0]], [X(b[0]), b[1]], [X(a[0]), a[1]]]; const z = 0.06; const q = Q.map(p => [...p, z]); const t = Q.map(p => [...p, 0]); if (s > 0) { M.cuad(...q); M.cuad(t[0], t[1], q[1], q[0]) } else { M.cuad(q[1], q[0], q[3], q[2]); M.cuad(t[1], t[0], q[0], q[1]) } }
  if (f < 5) return; const x = f / 2; const y = h + pico * 0.38
  if (cel) { const a = 0.42; const b = 0.3; M.mat('liso', '#2b2f31'); plano(M, x - a, y - b, x + a, y + b, 0.015); M.mat('cal', '#fbf8f0'); for (let i = 0; i <= 4; i++) plano(M, x - a + 2 * a * i / 4 - 0.05, y - b, x - a + 2 * a * i / 4 + 0.05, y + b, 0.035); for (const e of [-b - 0.08, -0.04, b]) plano(M, x - a - 0.05, y + e, x + a + 0.05, y + e + 0.08, 0.05); return }
  const p = (r, i, z) => [x + Math.cos(i * 0.7854 + 0.3927) * r, y + Math.sin(i * 0.7854 + 0.3927) * r, z]; M.mat('liso', '#2b2f31'); for (let i = 1; i < 7; i++) M.tri(p(0.3, 0, 0.02), p(0.3, i, 0.02), p(0.3, i + 1, 0.02)); M.mat('cal', '#fbf8f0'); for (let i = 0; i < 8; i++) M.cuad(p(0.28, i, 0.04), p(0.42, i, 0.04), p(0.42, i + 1, 0.04), p(0.28, i + 1, 0.04)); plano(M, x - 0.03, y - 0.3, x + 0.03, y + 0.3, 0.035); plano(M, x - 0.3, y - 0.03, x + 0.3, y + 0.03, 0.03)
}
function tejado (M, x0, z0, x1, z1, y, h, [m, k]) { // cuatro aguas con alero; x0<x1, z1<z0 (delante z0)
  const w = x1 - x0; const f = z0 - z1; const d = Math.min(w, f) / 2; const A = [x0, y, z0]; const B = [x1, y, z0]; const C = [x1, y, z1]; const D = [x0, y, z1]; const E = w > f ? [x0 + d, y + h, z0 - d] : [x0 + d, y + h, z0 - d]; const F = w > f ? [x1 - d, y + h, z0 - d] : [x0 + d, y + h, z1 + d]; const s = Math.hypot(d, h); M.mat(m, k)
  if (w > f) { M.cuad(A, B, F, E, { uv: [[0, 0], [w, 0], [w - d, s], [d, s]] }); M.cuad(C, D, E, F, { uv: [[0, 0], [w, 0], [w - d, s], [d, s]] }); M.tri(B, C, F, { uv: [[0, 0], [f, 0], [f / 2, s]] }); M.tri(D, A, E, { uv: [[0, 0], [f, 0], [f / 2, s]] }) } else { M.cuad(B, C, F, E, { uv: [[0, 0], [f, 0], [f - d, s], [d, s]] }); M.cuad(D, A, E, F, { uv: [[0, 0], [f, 0], [f - d, s], [d, s]] }); M.tri(A, B, E, { uv: [[0, 0], [w, 0], [w / 2, s]] }); M.tri(C, D, F, { uv: [[0, 0], [w, 0], [w / 2, s]] }) }
  M.mat('cal', '#f2ede2').cuad(D, C, B, A)
}
function villa (M, c, altura, { P, azar, r, piso }) { // casa suelta con jardín (viviendas de oficiales y empleados; fotos 46 y 36): muros con recerco y contraventanas, porche de arcos o pilares, teja a cuatro aguas o terraza
  const L = lados(c.p); const i = c.fr[0] ?? 0; const w = largo(L[i]); const f = largo(L[(i + 1) % 4]); const [y0, yb] = cotas(c, altura, piso); const pl = c.pl; const car = CARP[Math.floor(r() * CARP.length)]; const S = k => suelos(L[k], y0, piso); const al = azar(c.s + 9001)
  const pared = r() < 0.75 ? ['cal', '#f9f6ee'] : ['cal', ['#f1e2c0', '#e9e4cf', '#eed7c5'][Math.floor(r() * 3)]]; const zoc = r() < 0.4 ? ['piedra', '#b7a894', 0.75] : ['cal', al() < 0.3 ? '#a9b6c0' : '#97938b', 0.8]; const alto = pl * 3.15 + 0.35; const teja = r() < 0.55; const pre = teja ? 0 : 0.6; const luces = []; const base = yb - y0
  const nada = new Malla(M.lod); L.forEach((l, k) => lateral(nada, largo(l), { alto, pl, pared, zoc, P, r, car, pre, base, cornisa: true, denso: 0.95, S: S(k), puerta: k === i || k === (i + 2) % 4 })) // gasta los mismos sorteos que cuando los muros eran laterales: así no se mueve la chimenea
  const TJ = ['teja', teja ? ['#a87862', '#a0705a', '#ae846e'][Math.floor(r() * 3)] : '#a87862']; const hay = r() < 0.6; const izq = hay ? r() < 0.5 : al() < 0.5; const a = lim(w * 0.42, 2.6, 4.4); const px = w < 8 ? w / 2 : izq ? 0.4 + a / 2 : w - 0.4 - a / 2; const arcos = al() < 0.45; const marco = pared[1] === '#f9f6ee' ? (al() < 0.4 ? '#c9d3d6' : '#e9e3d4') : '#fbf9f2'; const esquina = al() < 0.45 ? ['cal', marco] : null; const contra = al() < 0.75; const fase = al() * 40
  L.forEach((l, k) => enLado(M, l, y0, () => {
    const W = largo(l); BA.muro(M, W, { alto, pl, pared, zoc, S: S(k), base, car, al, s: fase + k * 9, puerta: k === i || k === (i + 2) % 4, px: k === i ? px : null, contra: contra && k === i, marco: k === (i + 2) % 4 ? null : marco, esquina, tipo: 'vidriera', fino: k === i })
    if (teja) { if (!M.lod) M.mat('cal', '#fbf9f2').moldura([[0, alto - 0.3], [0.1, alto - 0.2], [0.2, alto - 0.04], [0.2, alto]], [[0, 0], [W, 0]]) } else { P.cornisa(M, [[0, 0], [W, 0]], alto - 0.18, { sale: 0.16, alto: 0.18, color: '#fbf9f2' }); M.mat(...pared).caja(0, alto, -0.18, W, alto + pre, 0, 'b'); if (!M.lod) { const n = Math.max(1, Math.round(W / 3)); for (let q = 0; q < n; q++) M.caja(W * q / n - 0.02, alto, -0.24, W * q / n + 0.36, alto + pre + 0.2, 0.05, 'b') } } // pretil con pilaretes
  }))
  enLado(M, L[i], y0, () => {
    if (teja) tejado(M, -0.45, 0.45, w + 0.45, -f - 0.45, alto, Math.min(w, f) * 0.23, TJ)
    const s = lim(Math.max(...[-0.4, 0, 0.4].map(t => S(i)(px + t))) + 0.09, base + 0.1, 0.7)
    if (hay) { BA.porche(M, px - a / 2, px + a / 2, 2, { pared, zoc: zoc[0] === 'cal' ? zoc[1] : '#97938b', base, y0: s, teja: teja && pl < 2 ? TJ : null, arcos, car, S: S(i) }); luces.push([l0(L[i], [px, 2.4, 1], y0)].flat()) } else if (!M.lod) { // tejadillo sobre la puerta
      const y = s + 2.75; M.mat(...TJ).cuad([px - 0.95, y, 0.75], [px + 0.95, y, 0.75], [px + 0.95, y + 0.36, 0], [px - 0.95, y + 0.36, 0]); M.mat('madera', '#8a7760'); M.cuad([px + 0.95, y - 0.05, 0.75], [px - 0.95, y - 0.05, 0.75], [px - 0.95, y + 0.3, 0], [px + 0.95, y + 0.3, 0]); M.cuad([px - 0.95, y - 0.05, 0.75], [px + 0.95, y - 0.05, 0.75], [px + 0.95, y + 0.01, 0.75], [px - 0.95, y + 0.01, 0.75]); for (const x of [px - 0.85, px + 0.85]) for (const k of [0, 1]) M.tri(...(k ? [[x, y - 0.55, 0], [x, y - 0.05, 0.65], [x, y + 0.2, 0]] : [[x, y - 0.05, 0.65], [x, y - 0.55, 0], [x, y + 0.2, 0]])) }
    if (!M.lod && r() < 0.7) { const y = alto + (teja ? 2.3 : 1.4); M.mat(...pared).caja(w * 0.7, alto, -f * 0.6, w * 0.7 + 0.55, y, -f * 0.6 + 0.55, 'b'); M.mat('teja', '#b0705a').caja(w * 0.7 - 0.06, y + 0.14, -f * 0.6 - 0.06, w * 0.7 + 0.61, y + 0.2, -f * 0.6 + 0.61); M.mat('liso', '#3a332c').caja(w * 0.7 + 0.07, y, -f * 0.6 + 0.07, w * 0.7 + 0.48, y + 0.14, -f * 0.6 + 0.48, 'ab') }
  })
  if (!teja) M.mat('azotea', '#c2ab99').poligono(c.p, y0 + alto)
  // cerca del jardín: murete, pilares con caperuza y empalizada o verja
  const Q = c.lote; const blanca = al() < 0.45; const cal = ['cal', '#f7f4ec']; lados(Q).forEach((l, k) => { const n = nor(l); const g = nor(L[i]); const fr = n[0] * g[0] + n[1] * g[1] > 0.9; const W = largo(l); const N = Math.max(1, Math.round(W / 3.4)); const y = q => altura(l[1][0] + (l[0][0] - l[1][0]) * q, l[1][1] + (l[0][1] - l[1][1]) * q)
    if (M.lod) { const a = y(0.5); enLado(M, l, a, () => { M.mat(...pared).caja(0, -0.8, -0.2, W, fr ? 0.9 : 1.6, 0, 'b') }); return }
    for (let s = 0; s < N; s++) { const a = Math.max(y(s / N), y((s + 1) / N)); const v0 = M.nv; enLado(M, l, a, () => { BA.cerca(M, W * s / N, W * (s + 1) / N, { frente: fr, puerta: fr && s === (N >> 1), pared: cal, zoc: '#a39f96', car, blanca, fin: s === N - 1 }); void v0 }) }
  })
  return luces
}
const l0 = (l, q, y0) => { const n = nor(l); const g = Math.atan2(n[0], n[1]); return [l[1][0] + Math.cos(g) * q[0] + Math.sin(g) * q[2], y0 + q[1], l[1][1] - Math.sin(g) * q[0] + Math.cos(g) * q[2], 0.5] }
function cubo (M, c, altura, { P, azar, r, piso }) { // casilla suelta de una planta: cal, zócalo, puerta con poyete y, a veces, emparrado
  const L = lados(c.p); const [y0, yb] = cotas(c, altura, piso); const alto = 3.3 + r() * 0.5; const al = azar(c.s + 9001); const pared = ['cal', ['#f5f0e4', '#f8f5ec', '#f3ead6'][Math.floor(al() * 3)]]; const car = CARP[Math.floor(r() * CARP.length)]; const top = alto + 0.42; const zoc = ['cal', al() < 0.3 ? '#a8c4d8' : '#a19d93', 0.75]; const fr = c.fr[0] ?? 0; const fase = al() * 40
  L.forEach((l, k) => enLado(M, l, y0, () => {
    const w = largo(l); const S = suelos(l, y0, piso); const H = BA.muro(M, w, { alto, top: alto, pl: 1, pared, zoc, S, base: yb - y0, car, al, s: fase + k * 9, puerta: k === fr, paso: 3.4, contra: false, marco: k === fr ? '#fdfbf5' : null, vw: 0.85, vh: 1.15, tipo: 'persiana' })
    M.mat(...pared); if (M.lod) M.caja(0, alto, -0.2, w, top, 0, 'b'); else { const n = Math.max(2, Math.round(w / 1.8)); const p = [[0, alto - 0.02], [w, alto - 0.02], [w, top + 0.05]]; for (let q = n - 1; q > 0; q--) p.push([w * q / n, top + (al() - 0.5) * 0.07]); p.push([0, top + 0.05]); M.perfil(p, -0.24, 0) }
    const h = H.find(h => h.p); if (!h || M.lod) return; const s = [-1.6, 0, 1.6].map(d => S(h.x + 0.55 + d, 1)); if (Math.max(...s) - Math.min(...s) > 0.35) return; const lado = h.x + 0.55 < w / 2 ? 1 : -1; M.en(h.x + 0.55 + lado * 1.6, s[1], 0.22, 0, () => BA.poyete(M, 1.5))
    if (al() < 0.55 && w > 4) M.en(h.x + 0.55, s[1], 0, al() * 0, () => parra(M, Math.min(3.6, w - 0.6), 2.3, al)) // emparrado delante de la puerta
  })); M.mat('hormigon', '#c4beb2').poligono(c.p, y0 + alto)
}
// Cuerpo trasero en el corazón de una manzana (vista aérea de 1942): cocina, cuarto o cobertizo de cal con azotea pobre. No da a la calle: sólo se dibujan los lados que quedan al aire, con un par de huecos.
function trasera2 (M, c, altura, { azar, r, piso }) {
  const L = lados(c.p); const [y0, yb] = cotas(c, altura, piso); const pl = c.pl; const alto = pl > 1 ? 5.9 + r() * 0.4 : 2.7 + r() * 0.8; const al = azar(c.s + 9001); const pared = ['cal', ['#f1ece0', '#f6f1e6', '#e9e2d2', '#efe5cf'][Math.floor(al() * 4)]]; const car = CARP[Math.floor(r() * CARP.length)]; const fr = c.fr[0] ?? 0; const fase = al() * 40; const top = alto + 0.25 + al() * 0.45; const base = yb - y0
  L.forEach((l, k) => { const w = largo(l); const t = tapado(c, l); if (t > y0 + top) return
    enLado(M, l, y0, () => {
      if (w < 2 || (M.lod && k !== fr)) M.mat(...pared).cuad([0, base, 0], [w, base, 0], [w, alto, 0], [0, alto, 0])
      else BA.muro(M, w, { alto, top: alto, pl, pared, zoc: ['cal', '#cfc8b8', 0.35], S: suelos(l, y0, piso), base, car, al, s: fase + k * 9, puerta: k === fr, paso: 4.6, contra: false, vw: 0.7, vh: 0.95, tipo: 'persiana' })
      M.mat(...pared).caja(0, alto, -0.18, w, top, 0, 'fb') }) })
  M.mat('hormigon', ['#c4beb2', '#b9b2a4', '#cbb9a4'][Math.floor(al() * 3)]).poligono(c.p, y0 + alto)
}
// Emparrado: cuatro palos, travesaños y hojas de parra por encima
function parra (M, a, v, al) {
  M.mat('corteza', '#8d7a64'); const y = 2.45; for (const x of [-a / 2, a / 2]) M.caja(x - 0.05, -0.3, v - 0.05, x + 0.05, y, v + 0.05, 'ab'); for (const x of [-a / 2, 0, a / 2]) M.caja(x - 0.035, y, 0, x + 0.035, y + 0.07, v + 0.25, 't'); for (const z of [0.6, 1.4, v]) M.caja(-a / 2 - 0.2, y + 0.07, z - 0.03, a / 2 + 0.2, y + 0.13, z + 0.03, 'id'); M.tubo([[-a / 2 + 0.15, -0.2, v - 0.1], [-a / 2 + 0.05, 1.2, v - 0.16], [-a / 2 + 0.2, y + 0.1, v - 0.1]], 0.045, 4)
  const H = HOJAS; if (!H) return; const u = H.m; H.m = M.m; const [p, q, r, s] = HUECO.parra; for (let i = 0; i < 20; i++) { H.mat('liso', ['#7f9a5c', '#8aa066', '#6f8a55'][i % 3]); const x = (al() - 0.5) * (a + 0.3); const z = 0.3 + al() * (v - 0.1); const g = al() * 6.28; const e = 0.4 + al() * 0.2; const t = (al() - 0.5) * 0.25; const X = [Math.cos(g) * e, t, Math.sin(g) * e]; const Z = [-Math.sin(g) * e, t, Math.cos(g) * e]; const w = y + 0.14 + al() * 0.12; H.cuad(...[[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([k, l]) => [x + X[0] * k + Z[0] * l, w + X[1] * k + Z[1] * l, z + X[2] * k + Z[2] * l]), { uv: [[p, q], [r, q], [r, s], [p, s]], n: [0, 1, 0.15] }) }
  H.m = u
}
const tirada = v => { let s = Math.abs(Math.round(v * 97)) % 2147483646 + 1; return () => { s = s * 16807 % 2147483647; return s / 2147483647 } }
// Tapia que va escalonando con el terreno. zoc: color del zócalo; roto(s): cuánto le falta arriba a cada paño; porton: hojas de madera en el paño `puerta`.
const PASO_R = 6; const pasoDe = (l, s, N) => { const q = (s + 0.5) / N; return [l[1][0] + (l[0][0] - l[1][0]) * q, l[1][1] + (l[0][1] - l[1][1]) * q] } // centro del paño s, contando desde l[1]
// Por dónde pasa la tapia de un recinto o de un cuartel: puede medir 200 m y una tesela sólo guarda hasta 128 m desde su centro, así que cada paño va en la tesela en la que cae
export const panos = c => [...(c.patio ? [c.patio] : []), ...lados(c.p).flatMap(l => { const N = Math.ceil(largo(l)); return Array.from({ length: N }, (_, s) => pasoDe(l, s, N)) })] // se mira cada metro: así vale también donde una entrada parte el lado
function sigue (M, l, altura, h, color, { paso = 5, puerta = -1, pilar = 0, zoc = null, roto = () => 0, porton = null, solo = null } = {}) {
  const W = largo(l); if (W < 0.4) return; const N = Math.max(1, Math.round(W / paso)); const y = q => altura(l[1][0] + (l[0][0] - l[1][0]) * q, l[1][1] + (l[0][1] - l[1][1]) * q)
  for (let s = 0; s < N; s++) {
    if (solo && !solo(...pasoDe(l, s, N), W / N, l)) continue
    const a = Math.max(y(s / N), y((s + 0.5) / N), y((s + 1) / N)); const b = Math.min(y(s / N), y((s + 0.5) / N), y((s + 1) / N)); const x0 = W * s / N; const x1 = W * (s + 1) / N; const c0 = x0 + (s ? 0 : 0.015); const c1 = x1 - (s < N - 1 ? 0 : 0.015); /* los cantos de las puntas, metidos 1,5 cm: en la esquina caerían en el mismo plano que el paño vecino y se pelearían por verse */ const zb = b - a - 0.7
    enLado(M, l, a, () => {
      if (s === puerta) { if (!porton || M.lod) return; const g = Math.min(x1 - x0, 2.6); const m = (x0 + x1) / 2; M.mat(...color); for (const [p, q] of [[x0, m - g / 2 + 0.12], [m + g / 2 - 0.12, x1]]) if (q - p > 0.1) M.caja(p, zb, -0.26, q, h + 0.12, 0.04, 'b'); M.mat('madera', porton); const [p, q] = [m - g / 2 + 0.12, m + g / 2 - 0.12]; M.caja(p, y((p + q) / 2 / W) - a + 0.06, -0.14, q, h - 0.12, -0.08, 'idb'); M.mat('liso', '#3a332c').caja(m - 0.015, 0.1, -0.08, m + 0.015, h - 0.14, -0.07, 'tab'); for (const t of [0.35, h - 0.45]) M.mat('madera', porton).caja(p, t, -0.08, q, t + 0.12, -0.045, 'tid'); return }
      const t = h - roto(s); if (zoc) { const z = lim(0.75, zb + 0.1, t - 0.2); const v0 = M.nv; const f = x0 * 1.3 + l[0][0]; M.mat('cal', zoc); plano(M, x0, zb, x1, z); M.mat(...color); plano(M, x0, z, x1, t); BA.gasta(M, v0, { hz: z, s: f, suelo: z - 0.2, hondo: -99, k: 0.5, recta: [x0, x1, Math.sin(f) * 0.04, Math.sin(f + 2) * 0.04] }); if (!M.lod) { const q = tirada(f); if (q() < 0.5) BA.salta(M, q, x0, x1, z, [], 1, zoc, { k: 0.5, suelo: z - 0.2 }) } M.mat(...color).caja(c0, zb, -0.22, c1, t, 0, 'bf') } else { M.mat(...color); plano(M, x0, zb, x1, t); M.caja(c0, zb, -0.22, c1, t, 0, 'bf') }
      if (!M.lod && t === h) { M.mat(...color); M.cuad([x0, h, 0.04], [x1, h, 0.04], [x1, h + 0.09, -0.11], [x0, h + 0.09, -0.11]); M.cuad([x1, h, -0.26], [x0, h, -0.26], [x0, h + 0.09, -0.11], [x1, h + 0.09, -0.11]); M.tri([x1, h, 0.04], [x1, h, -0.26], [x1, h + 0.09, -0.11]); M.tri([x0, h, -0.26], [x0, h, 0.04], [x0, h + 0.09, -0.11]) } // albardilla a dos aguas
      if (pilar && !M.lod) M.caja(x0 - 0.2, zb, -0.32, x0 + 0.2, h + 0.25, 0.1, 'b')
    })
  }
}
function solar (M, c, altura, { r }) {
  if (r() < 0.2 && !c.h) return; const L = lados(c.p); const h = c.h || 1.7 + r() * 0.7; const col = c.h ? ['piedra', '#b9a88f'] : r() < 0.6 ? ['cal', '#efe8d9'] : r() < 0.5 ? ['piedra', '#b9a88f'] : ['ladrillo', '#b09c8a']; const zoc = col[0] === 'cal' && r() < 0.7 ? '#97938b' : null; const car = CARP[Math.floor(r() * CARP.length)]; const k = r() * 100
  for (const i of c.fr) { const w = largo(L[i]); sigue(M, L[i], altura, h, col, { paso: 3.6, zoc, porton: car, roto: s => (s * 7 + Math.floor(k)) % 4 === 0 ? 0.25 + (k % 1) * 0.5 : 0, puerta: i === c.fr[0] && w > 6 && !c.h ? Math.floor(r() * Math.round(w / 3.6)) : -1 }) }
}
function recinto (M, c, altura, { solo }) { const L = lados(c.p); L.forEach((l, i) => sigue(M, l, altura, 2.3, ['cal', '#f4f0e5'], { paso: PASO_R, pilar: 1, zoc: '#97938b', solo, puerta: i === 0 ? Math.floor(largo(l) / 9) : -1 })) }
// Cuartel: la tapia que cierra un grupo de naves, con entrada, dos garitas, mástil, abrevadero y poyos en el patio. c.puerta: [lado, 0-1]; c.patio: [x,z] centro del patio; c.g: giro
function cuartel (M, c, altura, { solo = () => true }) { // cada cosa, en la tesela en la que cae: mide 200 m
  const cal = ['cal', '#f4f0e5']; const L = lados(c.p); const e = (l, t) => [l[0][0] + (l[1][0] - l[0][0]) * t, l[0][1] + (l[1][1] - l[0][1]) * t]; const [ip, tp] = c.puerta; const caja = (x, z, g, f) => M.en(x, altura(x, z), z, g, f)
  L.forEach((l, i) => { const W = largo(l); const t = 4.6 / W; for (const s of i === ip ? [[l[0], e(l, tp - t)], [e(l, tp + t), l[1]]] : [l]) sigue(M, s, altura, 2.6, cal, { paso: 7, zoc: '#97938b', solo }) })
  const l = L[ip]; const n = nor(l); const g = Math.atan2(n[0], n[1]); const W = largo(l); const p = e(l, tp); const yp = altura(...p) // entrada: paño almenado con arco
  if (solo(...p)) M.en(p[0], yp, p[1], g, () => {
    const a = 4.6; const o = { x: -1.6, y: -0.6, w: 3.2, h: 4.4, arco: 'herradura', pasos: 10 }; for (const s of [0, 1]) M.en(0, 0, s ? -0.7 : 0, s ? Math.PI : 0, () => pano(M, -a, a, [[-1.2, 0.85, 'cal', '#97938b'], [0.85, 5, ...cal]], [o], { prof: 0.35, corte: false })); M.mat(...cal); M.caja(-a, -1.2, -0.7, a, 5, 0, 'fatb'); M.caja(-a, 5, -0.7, a, 5.02, 0, 'ftb')
    if (M.lod) return; for (let k = 0; k < 9; k++) { const x = -a + (2 * a - 0.62) * k / 8; M.caja(x, 5.02, -0.7, x + 0.62, 5.5, 0, 'b'); M.caja(x + 0.16, 5.5, -0.55, x + 0.46, 5.72, -0.15, 'b') } M.caja(-a, 4.55, 0, a, 4.7, 0.1, 't'); for (const x of [-2.5, 2.5]) { M.cilindro(x, -0.6, 0.02, 0.2, 3.9, 0.17, 8); M.caja(x - 0.28, 3.9, 0, x + 0.28, 4.15, 0.3, 't') }
    M.mat('madera', '#5f6f58'); for (const s of [-1, 1]) M.en(s * 1.3, 0, -0.7, s * 1.25, () => M.caja(s > 0 ? -1.3 : 0, 0.05, -0.04, s > 0 ? 0 : 1.3, 2.7, 0.04, 'b')) // hojas abiertas
  })
  for (const s of [-1, 1]) { const t = tp + s * 6.4 / W; const q = e(l, t); if (solo(...p)) caja(q[0] + n[0] * 0.9, q[1] + n[1] * 0.9, g, () => { const u = { x: -0.32, y: 0.05, w: 0.64, h: 1.95, arco: 'medio', pasos: 6 }; M.en(0, 0, 0.6, 0, () => pano(M, -0.6, 0.6, [[-0.6, 0.6, 'cal', '#97938b'], [0.6, 2.5, ...cal]], [u], { prof: 0.2, corte: false })); M.mat('liso', '#2b2824'); plano(M, -0.4, 0, 0.4, 2.1, 0.38); M.mat(...cal).caja(-0.6, -0.6, -0.6, 0.6, 2.5, 0.6, 'fab'); M.caja(-0.7, 2.5, -0.7, 0.7, 2.62, 0.7); if (!M.lod) M.en(0, 2.62, 0, Math.PI / 4, () => M.torno([[0.8, 0], [0.05, 0.6], [0, 0.62]], 4)) }) } // garitas
  const [x, z] = c.patio; if (!solo(x, z)) return; caja(x, z, c.g, () => {
    M.mat('cal', '#e9e4d8').caja(-1, -0.5, -1, 1, 0.3, 1, 'b'); M.caja(-0.55, 0.3, -0.55, 0.55, 0.6, 0.55, 'b'); M.mat('liso', '#eceae2').cilindro(0, 0.6, 0, 0.07, 9, 0.04, 6); if (M.lod) return; M.mat('tela', '#a8232b'); dos(M, [0.05, 7.5, 0], [1.9, 7.4, 0.25], [1.9, 8.65, 0.25], [0.05, 8.8, 0]); M.mat('tela', '#1f6b43'); for (const [k, d] of [[1, 0.02], [-1, -0.02]]) { const P = Array.from({ length: 5 }, (_, i) => { const t = Math.PI / 2 + i * 2.5133; return [0.98 + Math.cos(t) * 0.33, 8.1 + Math.sin(t) * 0.33, 0.125 + d + Math.cos(t) * 0.045] }); P.forEach((a, i) => { const b = P[(i + 1) % 5]; const u = [(b[1] - a[1]), -(b[0] - a[0])]; const m = Math.hypot(...u); const [q, w] = [u[0] / m * 0.03, u[1] / m * 0.03]; const v = [[a[0] - q, a[1] - w, a[2]], [b[0] - q, b[1] - w, b[2]], [b[0] + q, b[1] + w, b[2]], [a[0] + q, a[1] + w, a[2]]]; M.cuad(...v); M.cuad(v[1], v[0], v[3], v[2]) }) } }) // mástil: bandera roja con la estrella verde
  if (M.lod) return; const C = Math.cos(c.g); const D = Math.sin(c.g); const en = (u, v) => [x + C * u + D * v, z - D * u + C * v]
  { const q = en(-15, -12); caja(...q, c.g, () => { M.mat('cal', '#dcd6c8'); M.caja(-3, -0.6, -0.5, 3, 0.62, 0.5, 'ba'); for (const [a, b, d, f] of [[-3, -0.5, 3, -0.36], [-3, 0.36, 3, 0.5], [-3, -0.36, -2.86, 0.36], [2.86, -0.36, 3, 0.36]]) M.cuad([a, 0.62, f], [d, 0.62, f], [d, 0.62, b], [a, 0.62, b]); M.mat('vidrio', '#4a6468').cuad([-2.86, 0.5, 0.36], [2.86, 0.5, 0.36], [2.86, 0.5, -0.36], [-2.86, 0.5, -0.36]); M.mat(...cal).caja(-0.4, 0.62, -0.5, 0.4, 1.5, -0.15, 'b'); M.mat('metal').tubo([[0, 1.15, -0.15], [0, 1.15, 0.1], [0, 1.02, 0.12]], 0.025, 4) }) } // abrevadero
  for (const [u, v] of [[12, -9], [16, -9], [-6, 11], [6, 11]]) { const q = en(u, v); caja(...q, c.g, () => M.mat('cal', '#e9e4d8').caja(-1.2, -0.4, -0.22, 1.2, 0.45, 0.22, 'b')) }
}
function cementerio (M, c, altura, { r }) {
  const L = lados(c.p); L.forEach((l, i) => sigue(M, l, altura, 2.4, ['cal', '#f8f5ec'], { paso: 5, pilar: 1, puerta: i === 2 ? 5 : -1 })); const a = c.p[0]; const u = [(c.p[1][0] - a[0]), (c.p[1][1] - a[1])]; const v = [(c.p[3][0] - a[0]), (c.p[3][1] - a[1])]; const g = Math.atan2(nor(L[0])[0], nor(L[0])[1]); const nu = Math.round(Math.hypot(...u) / 3.1); const nv = Math.round(Math.hypot(...v) / 3.8)
  for (let i = 1; i < nu; i++) for (let j = 1; j < nv; j++) { if (r() < 0.3 || i === nu >> 1 || j === nv >> 1) continue; const s = i / nu; const t = j / nv; const x = a[0] + u[0] * s + v[0] * t; const z = a[1] + u[1] * s + v[1] * t; M.en(x, altura(x, z), z, g, () => { const h = 0.25 + r() * 0.3; M.mat(r() < 0.7 ? 'cal' : 'sillar', r() < 0.7 ? '#f3efe4' : '#c4baa8').caja(-0.45, -0.3, -1, 0.45, h, 1, 'b'); if (M.lod) return; M.mat('cal', '#f6f3ea').caja(-0.05, h, -0.95, 0.05, h + 0.95, -0.85, 'b'); M.caja(-0.28, h + 0.55, -0.95, 0.28, h + 0.66, -0.85) }) }
}
const TIPOS = { trasera: trasera2, casa: vivienda, comercio: vivienda, vivienda, moro: vivienda, obrero: vivienda, nave, villa, cubo, solar, patio: () => {}, recinto, cementerio, cuartel }

// --- retoques de los solares antes de levantar nada ---
// Recorta con una recta: se queda el lado donde n·p <= d. Cada lado guarda de cuál viene (-1: el corte).
function recorta (P, n, d) { const o = []; P.p.forEach((a, i) => { const b = P.p[(i + 1) % P.p.length]; const e = P.e[i]; const s = a[0] * n[0] + a[1] * n[1] - d; const t = b[0] * n[0] + b[1] * n[1] - d; if (s <= 0) o.push([a, t > 0 && s === 0 ? -1 : e]); if ((s < 0 && t > 0) || (s > 0 && t < 0)) { const k = s / (s - t); o.push([[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], s < 0 ? -1 : e]) } }); return o.length > 2 ? { p: o.map(q => q[0]), e: o.map(q => q[1]) } : null }
const cruces = (p, n, d) => { let k = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((a[0] * n[0] + a[1] * n[1] < d) !== (b[0] * n[0] + b[1] * n[1] < d)) k++ }); return k }
const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2)
// En las cuestas parte las casas anchas en dos o tres pegadas, cada una a la altura de su acera; en los barrios moros, también en llano, para que salgan cubos desiguales.
export function trocea (casas, { piso, azar }) {
  const o = []
  for (const c of casas) {
    if (!(c.t in RESERVA) || !c.fr.length || c.p.length < 4) { o.push(c); continue } const L = lados(c.p); const l = L[c.fr[0]]; const w = largo(l); const min = c.t === 'comercio' || c.t === 'vivienda' ? 5 : 4.5; const S = suelos(l, 0, piso); const g = [0.03, 0.27, 0.5, 0.73, 0.97].map(t => S(w * t)); const caida = Math.max(...g) - Math.min(...g); const moro = c.t === 'moro' && w > 9.4 && azar(c.s + 5)() < 0.6
    const n = Math.min(Math.floor(w / min), caida > 0.7 ? Math.ceil(caida / 0.6) : moro ? 2 : 1); if (n < 2) { o.push(c); continue }
    const u = [(l[1][0] - l[0][0]) / w, (l[1][1] - l[0][1]) / w]; const d0 = l[0][0] * u[0] + l[0][1] * u[1]; const K = Array.from({ length: n - 1 }, (_, k) => d0 + w * (k + 1 + (moro ? (azar(c.s + 9)() - 0.5) * 0.3 : 0)) / n); if (K.some(d => cruces(c.p, u, d) !== 2 || (c.cu && ![0, 2].includes(cruces(c.cu, u, d))) || (c.an && ![0, 2].includes(cruces(c.an, u, d))) || (c.lote && ![0, 2].includes(cruces(c.lote, u, d))))) { o.push(c); continue }
    const parte = (p, k) => { let q = { p, e: p.map((_, i) => i) }; if (k < n - 1) q = recorta(q, u, K[k]); if (q && k > 0) q = recorta(q, [-u[0], -u[1]], -K[k - 1]); return q && area(q.p) > 0.5 ? q : null }
    const T = []; for (let k = 0; k < n; k++) { const q = parte(c.p, k); if (!q || area(q.p) < 14) break; const fr = c.fr.map(i => q.e.indexOf(i)).filter(i => i >= 0 && largo(lados(q.p)[i]) > 0.3); if (q.e[fr[0]] !== c.fr[0]) break; const t = { ...c, p: q.p, fr, s: c.s + k * 7919, w: +largo(lados(q.p)[fr[0]]).toFixed(2) }; delete t.ch; const ch = q.e.indexOf(c.ch ?? -9); if (ch >= 0) t.ch = ch; for (const m of ['cu', 'an', 'lote']) if (c[m]) { const v = parte(c[m], k); if (v && area(v.p) > (m === 'cu' ? 4 : 2)) t[m] = v.p; else delete t[m] } if (!t.cu) delete t.an; if (moro && k % 2 && c.pl < 2 && azar(c.s + 11)() < 0.3) t.pl = 2; T.push(t) }
    if (T.length === n) o.push(...T); else o.push(c)
  } return o
}
// Solares mal puestos en el plano. Va por sitio y no por número, para que aguante si se rehace datos/casas.json.
export function retoca (casas) {
  const en = (x, z, d = 4) => casas.filter(c => c.p.length > 2 && Math.hypot(...cen(c.p).map((v, i) => v - [x, z][i])) < d); const fuera = new Set()
  for (const c of en(217, 151.5, 8).filter(c => c.t === 'comercio' || c.t === 'vivienda')) { const q = Math.max(...c.p.map(p => p[1])) > 155 ? recorta({ p: c.p, e: c.p.map((_, i) => i) }, [0, -1], -153) : null; const i = q ? q.e.indexOf(c.fr[0]) : -1; if (q && i >= 0 && area(q.p) > 25) { c.p = q.p; c.fr = c.fr.map(f => q.e.indexOf(f)).filter(f => f >= 0); c.w = largo(lados(c.p)[c.fr[0]]); for (const k of ['cu', 'an', 'lote', 'ch']) delete c[k] } else fuera.add(c) } // la Junta era un edificio exento: nada pegado a su costado sur
  const N = casas.filter(c => c.t === 'nave'); for (let i = 0; i < N.length; i++) for (let j = 0; j < N.length; j++) { if (i === j || fuera.has(N[i]) || fuera.has(N[j]) || area(N[i].p) > area(N[j].p)) continue; const X = N[i].p.map(q => q[0]); const Z = N[i].p.map(q => q[1]); let a = 0; let b = 0; for (let x = Math.min(...X) + 0.5; x < Math.max(...X); x++) for (let z = Math.min(...Z) + 0.5; z < Math.max(...Z); z++) if (dentro(N[i].p, x, z)) { a++; if (dentro(N[j].p, x, z)) b++ } if (b > 50 && b > a * 0.3) fuera.add(N[i]) } // naves una encima de otra
  return casas.filter(c => !fuera.has(c))
}
// La tapia del cuartel del oeste, alrededor de sus naves
export function cuarteles (casas) {
  const N = casas.filter(c => c.t === 'nave' && c.z === 'militar').filter(c => { const [x, z] = cen(c.p); return x > -385 && x < -165 && z > 520 && z < 720 }); if (N.length < 6) return []
  const n0 = nor(lados(N[0].p)[0]); const u = Math.abs(n0[0]) > Math.abs(n0[1]) ? [n0[1], -n0[0]] : n0; const g = Math.atan2(u[0], u[1]) + (u[1] < 0 ? Math.PI : 0); const n = [Math.sin(g), Math.cos(g)]; const t = [n[1], -n[0]]; const Q = N.flatMap(c => c.p); const E = v => { const l = Q.map(q => q[0] * v[0] + q[1] * v[1]); return [Math.min(...l) - 5, Math.max(...l) + 5] }; const [a0, a1] = E(t); const [b0, b1] = E(n); const P = (a, b) => [t[0] * a + n[0] * b, t[1] * a + n[1] * b]
  const p = [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)]; const A = area(p) && p.reduce((s, q, i) => { const r = p[(i + 1) % 4]; return s + q[0] * r[1] - r[0] * q[1] }, 0) > 0 ? p : [...p].reverse(); const L = lados(A); const i = L.map((l, i) => [nor(l)[0] * n[0] + nor(l)[1] * n[1], i]).sort((x, y) => y[0] - x[0])[0][1]
  return [{ t: 'cuartel', z: 'militar', pl: 1, calle: '', s: 1943, fr: [i], p: A, w: 0, puerta: [i, 0.5], patio: cen(A), g }]
}

// Pone cada tienda y cada fachada documentada en su sitio (datos/sitios.json), después del reparto y sin tocar a las demás: la casa se busca por el centro de su planta y cada frente por su punto medio.
// La casa que tenía ese comercio por sorteo se queda con los rótulos de la que ahora lo recibe.
export function sitios (casas, L) {
  const busca = ([x, z], nave, d = 3.5) => { const o = casas.filter(c => (c.t in RESERVA || (nave && c.t === 'nave')) && c.p.length > 2).map(c => [Math.hypot(...cen(c.p).map((v, i) => v - [x, z][i])), c]).sort((a, b) => a[0] - b[0])[0]; return o && o[0] < d ? o[1] : null }
  const lado = (c, q) => c.fr.map(i => [Math.hypot(...centroL(lados(c.p)[i]).map((v, k) => v - q[k])), i]).sort((a, b) => a[0] - b[0])[0][1]; const sin = new Map(); const hechas = new Set()
  for (const s of L) {
    const c = busca(s.en, s.exenta); if (!c) { console.warn('sitio sin casa:', s.n || s.en); continue } hechas.add(c)
    const viejos = [c.textos, ...(c.mas || [])].filter(Boolean); delete c.mas; delete c.textos; for (const t of viejos) sin.set(t.nombre, t); c.uno = 1
    if (s.corta) { const { p, e } = recorta({ p: c.p, e: c.p.map((_, i) => i) }, s.corta.slice(0, 2), s.corta[2]); const f0 = c.fr; c.acera = recorta({ p: c.p, e: c.p.map(() => 0) }, [-s.corta[0], -s.corta[1]], -s.corta[2]).p; c.p = p; c.fr = [e.indexOf(-1), ...f0.map(f => e.indexOf(f)).filter(f => f >= 0)]; for (const k of ['cu', 'an', 'lote', 'ch']) delete c[k] }
    if (s.exenta) c.fr = c.p.map((_, i) => i) // edificio suelto: huecos por los cuatro lados
    if (s.frente) { const i = lado(c, s.frente); c.fr = [i, ...c.fr.filter(f => f !== i)] } c.w = +largo(lados(c.p)[c.fr[0]]).toFixed(2)
    Object.assign(c, { t: s.t || c.t, est: s.est || 'a_medida', pl: s.pl || c.pl, medianera: s.medianera }); if (s.textos || s.hechura) c.textos = { ...s.textos, ...(s.hechura && { hechura: s.hechura }) }
    if (s.otros) { c.frentes = { [c.fr[0]]: c.textos }; for (const o of s.otros) c.frentes[lado(c, o.en)] = { est: 'a_medida', ...(o.textos || {}), hechura: { ...s.hechura, bandera: null, rotulo: null, toldos: null, recogido: null, mirador: null, ...o.hechura } } }
    if (c.ch != null && c.frentes?.[c.ch]) delete c.ch
  }
  // lo que sobró por sorteo
  const nombres = new Set(L.map(s => s.textos?.nombre || s.nombre).filter(Boolean)); const est = new Set(L.map(s => s.est).filter(e => e in UNICAS)); const libres = [...sin.values()].filter(t => !nombres.has(t.nombre) && !t.hechura)
  for (const c of casas) { if (hechas.has(c)) continue; if (est.has(c.est)) { c.est = c.t === 'comercio' ? 'base_comercio' : 'base_vivienda'; if (c.t === 'comercio') c.textos = libres.shift(); c.uno = 0 }
    if (c.textos && nombres.has(c.textos.nombre)) c.textos = libres.shift() || { nombre: '', arabe: '' }; if (c.mas) c.mas = c.mas.map(t => nombres.has(t.nombre) ? libres.shift() || t : t) }
}

// Reparte estilos: que quepan, que no se repitan a la vista y que los comercios con nombre salgan una vez.
const FIJOS = [{ n: 'Panadería Luna', x: 218, z: -403, t: 'obrero', est: 'obrera' }] // foto 144: panadería del Barrio Obrero, frente a la fuente
// luego: casas añadidas después del primer reparto; eligen al final, sin fachadas únicas ni tiendas documentadas, para no cambiar las de nadie
export function asigna (casas, { azar, comercios = [], luego = false }) {
  const r = azar(luego ? 'luego' : 'estilos'); const uso = {}; const libres = Object.values(FACHADAS).filter(m => !(m.id in UNICAS) && !m.unica); const H = casas.filter(c => c.t in RESERVA && c.fr.length); const ang = c => largo(lados(c.p)[c.fr[0]]); const med = c => centroL(lados(c.p)[c.fr[0]]); const lejos = (c, x, z) => { const m = med(c); return Math.hypot(m[0] - x, m[1] - z) }
  for (const c of H) if (c.t === 'comercio' && (c.z === 'moro' || c.z === 'haddu') && azar(c.s + 13)() < 0.6) c.t = 'moro' // en los barrios moros, pocas tiendas de rótulo español
  for (const f of luego ? [] : FIJOS) { const m = FACHADAS[f.est]; const c = H.filter(c => c.t === f.t && ang(c) >= m.ancho[0] && ang(c) <= m.ancho[1]).sort((a, b) => lejos(a, f.x, f.z) - lejos(b, f.x, f.z))[0]; const d = comercios.find(q => q.n === f.n); if (c && lejos(c, f.x, f.z) < 30) { c.est = f.est; c.fijo = 1; c.pl = 1; c.textos = { nombre: f.n, arabe: d?.ar || '', ramo: d?.r } } }
  const PIDE = { farmacia: c => c.fr.length > 1 && c.p.length > 3, navazo: c => c.fr.length > 1, foto_espana: c => c.fr.length > 1 && med(c)[0] > 120 && med(c)[0] < 260 }; const PLANTAS = { farmacia: 2 }
  for (const [id, calle] of luego ? [] : Object.entries(UNICAS)) { const m = FACHADAS[id]; if (!m) continue; const cabe = c => !c.est && ang(c) >= m.ancho[0] && ang(c) <= m.ancho[1] && c.pl >= m.plantas[0] - 1 && c.pl <= m.plantas[1] + 1 && /centro|este/.test(c.z); const l = H.filter(c => c.calle === calle && cabe(c)); const pide = PIDE[id] || (() => true); const c = [l.filter(pide), PIDE[id] ? H.filter(c => cabe(c) && pide(c)) : [], l, H.filter(cabe)].find(q => q.length)?.sort((a, b) => Math.abs(a.p[0][1] - 420) - Math.abs(b.p[0][1] - 420))[0]; if (c) { c.est = id; c.t = m.tipo; c.pl = PLANTAS[id] || Math.max(m.plantas[0], Math.min(m.plantas[1], c.pl)); c.fijo = 1 } }
  const fijos = new Set(FIJOS.map(f => f.n)); const doc = luego ? [] : comercios.filter(q => q.doc && !q.fachada && !fijos.has(q.n)); const inv = comercios.filter(q => !q.doc); let d = 0; let k = 0; const hechas = H.filter(c => c.fijo).map(c => [...med(c), c.est, c])
  const toca = (R, c) => { const m = med(c); for (let j = 0; j < 12; j++) { const q = inv[(k + j) % inv.length]; if (!hechas.some(h => h[3].textos && Math.hypot(h[0] - m[0], h[1] - m[1]) < 45 && [h[3].textos, ...(h[3].mas || [])].some(t => t.ramo === q.r && !/bar|ultra|tejidos/.test(q.r)))) { [inv[(k + j) % inv.length], inv[k % inv.length]] = [inv[k % inv.length], q]; break } } return inv[k++ % inv.length] } // dos relojerías seguidas, no
  for (const c of H) {
    const m0 = med(c)
    if (!c.fijo) {
      const w = ang(c); let l = libres.filter(m => m.tipo === c.t && w >= m.ancho[0] && w <= m.ancho[1] * (PARTE.has(m.id) ? 2 : 1) && c.pl >= m.plantas[0] && c.pl <= m.plantas[1]); const bu = l.filter(m => !m.reserva); if (bu.length > 3) l = bu
      const cerca = {}; for (const h of hechas) { const q = Math.hypot(h[0] - m0[0], h[1] - m0[1]); if (q < 26) cerca[h[2]] = Math.max(cerca[h[2]] || 0, q < 15 ? 3 : 1) } const pena = c.t === 'vivienda' ? 1 : 0.15; const mu = Math.max(1, ...l.map(m => (uso[m.id] || 0) / (PESO[m.id] ?? 1))); const o = {}; const ord = m => o[m.id] ??= ((uso[m.id] || 0) + r()) / (PESO[m.id] ?? 1) * (0.75 + r() * 0.5) / mu + (cerca[m.id] || 0) * pena * (m.reserva ? 0.4 : 1); const m = l.map(m => [ord(m), m]).sort((a, b) => a[0] - b[0])[0]?.[1] || FACHADAS[RESERVA[c.t]]; c.est = m.id
    }
    uso[c.est] = (uso[c.est] || 0) + 1
    if (c.t === 'comercio' && !c.fijo) { const q = c.z !== 'sur' && d < doc.length && (!doc[d].calle || doc[d].calle === c.calle) && r() < 0.35 ? doc[d++] : inv.length ? toca(r, c) : null; const tx = q => ({ nombre: q.n, ...(q.ar ? { arabe: q.ar } : { arabe: '' }), ramo: q.r }); if (q) c.textos = tx(q); if (PARTE.has(c.est) && inv.length) c.mas = [tx(toca(r, c))] }
    if (!c.fijo) hechas.push([...m0, c.est, c])
  }
  return uso
}
export { FACHADAS as default, nor, lados, largo }
