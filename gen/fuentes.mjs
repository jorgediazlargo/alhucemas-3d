// De dónde sale cada cosa: terreno, casas, objetos. Con FALSO=1 se usan los sustitutos de pruebas/.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { Malla, azar } from './malla.mjs'
import * as P from './piezas.mjs'
export const T = 96
const F = process.env.FALSO || ''
const usa = (n) => F.includes(n) || !fs.existsSync(`gen/${n}.mjs`) ? `pruebas/falso_${n}.mjs` : `gen/${n}.mjs`
const trae = f => import(pathToFileURL(path.resolve(f)))
export const altura = (await trae(usa('altura'))).altura
export const mSuelo = await trae(usa('suelo'))
export const mCiudad = await trae(usa('ciudad'))
export const json = (f, d = null) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : d
const esM = q => q && q.pos && q.ind
export function normaliza (r) { // lo que devuelva cada módulo -> {cerca:{M,H}, lejos:{M,H}, luces, cajas}
  const uno = q => !q ? { M: null, H: null } : esM(q) ? { M: q, H: null } : { M: q.M || q.malla || null, H: q.H || q.hojas || null }
  if (!r) return { cerca: uno(), lejos: uno(), luces: [] }
  if (esM(r)) return { cerca: uno(r), lejos: uno(), luces: [] }
  return { cerca: uno(r.cerca || r), lejos: uno(r.lejos), luces: r.luces || [], extra: r }
}
export async function biblioteca () { // módulos que se repiten: [{id, m, fichero}]
  const o = []; const vistos = new Set()
  for (const [d, R] of ['objetos', 'arboles', 'gente', 'coches', 'heroes', 'flota', 'animales'].flatMap(d => F.includes(d) ? [[d, 'pruebas/falsos/']] : [[d, 'gen/']])) { if (!fs.existsSync(R + d)) continue
    for (const f of fs.readdirSync(R + d).filter(f => f.endsWith('.mjs') && !f.startsWith('_')).sort()) { try { const m = await trae(`${R}${d}/${f}`); if (m.huellaModelo) m.huellaModelo(); const base = f.slice(0, -4); if (d === 'heroes' && !m.instancia) continue
      if (m.variantes) { const l = typeof m.variantes === 'number' ? Array.from({ length: m.variantes }, (_, i) => ({ id: i ? `${m.id || base}:${i}` : m.id || base, op: { variante: i } })) : m.variantes.map(v => ({ id: v.id || v, op: { variante: v.id || v } })); for (const { id, op } of l) if (!vistos.has(id)) { vistos.add(id); o.push({ id, alias: id === m.id ? base : undefined, m, d, op, f: `${R}${d}/${f}` }) } continue }
      if (!m.construye) continue; const id = m.id || base; if (vistos.has(id)) continue; vistos.add(id); o.push({ id, alias: base, m, d, f: `${R}${d}/${f}` }) } catch (e) { console.warn('  ! no carga', d + '/' + f, e.message.slice(0, 120)) } } }
  return o
}
export const construye = (b, lod) => { const M = new Malla(lod); const H = new Malla(lod); b.m.construye(M, { P, azar: azar(b.id), hojas: H, op: b.op || {} }); return { M, H } }
export function lista () { // qué teselas existen: las que tienen tierra o casas
  const o = new Map(); for (const m of [mSuelo, mCiudad]) if (m.teselas) for (const q of (typeof m.teselas === 'function' ? m.teselas(T) : m.teselas)) { const [x, z] = Array.isArray(q) ? q : [q.tx, q.tz]; o.set(x + ',' + z, [x, z]) }
  if (!o.size) for (let i = -7; i <= 13; i++) for (let j = -7; j <= 9; j++) o.set(i + ',' + j, [i, j]); return [...o.values()]
}
const mA = await trae(usa('altura')); export const piso = mA.piso || altura
