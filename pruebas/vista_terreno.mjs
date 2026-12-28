// node pruebas/vista_terreno.mjs [números de vista, coma] [--rehaz] [--sincasas] : fotografía el terreno desde los sitios de las fotos de época.
import fs from 'node:fs'; import os from 'node:os'; import zlib from 'node:zlib'; import * as esb from 'esbuild'; import sharp from 'sharp'
import { suelo, teselas } from '../gen/suelo.mjs'; import { altura, SALIDA } from '../gen/altura.mjs'; import { Malla, azar } from '../gen/malla.mjs'; import { cuantiza, acercaUV, junta } from '../gen/empaqueta.mjs'; import * as P from '../gen/piezas.mjs'
import { sirve } from './servidor.mjs'; import { abreNavegador } from './navegador.mjs'
const D = '/tmp/vista_terreno'; const arg = process.argv.slice(2); const cual = arg.find(a => /^[\d,]+$/.test(a)); const h = (x, z, y = 1.7) => [x, altura(x, z) + y, z]
const V = [
  { n: 'cala desde el promontorio', foto: 51, desde: [850, 78, 470], a: [500, 26, 170], fov: 46, hora: 11 },
  { n: 'desde Morro Nuevo', foto: 153, desde: [1130, 122, -640], a: [560, 40, 260], fov: 52, hora: 9 },
  { n: 'desde el mar, playa', foto: 50, desde: [802, 2.2, 441], a: [600, 14, 225], fov: 50, hora: 9.5 },
  { n: 'ciudad y Morro', foto: 22, desde: [175, 142, 830], a: [660, 62, -40], fov: 48, hora: 15 },
  { n: 'puerto e islotes', foto: 136, desde: [768, 40, -62], a: [1040, 6, -190], fov: 48, hora: 15 },
  { n: 'muelle', foto: 147, desde: [1040, 17, -478], a: [820, 14, -370], fov: 54, hora: 10 },
  { n: 'plaza del Rif', foto: 145, desde: h(455, 612, 6), a: h(432, 555, 2), fov: 50, hora: 11 },
  { n: 'mirador', desde: h(402, 402, 1.7), a: [600, 8, 200], fov: 60, hora: 11 },
  { n: 'aérea', desde: [900, 520, 900], a: [300, 40, 0], fov: 55, hora: 10, radio: 900 },
  { n: 'orilla', desde: [604, 2.4, 330], a: [640, 1, 100], fov: 60, hora: 18.4 },
  { n: 'calle', desde: h(100, 262), a: h(200, 290), fov: 60, hora: 11 },
  { n: 'Peñón', desde: [3300, 14, 3300], a: [3965, 12, 3615], fov: 20, hora: 10 },
  { n: 'acantilado', foto: undefined, desde: [900, 3, 350], a: [960, 25, 520], fov: 60, hora: 17 },
  { n: 'avenida José Antonio', desde: h(296, 292), a: h(322, 160, 1), fov: 62, hora: 10 },
  { n: 'barrio de tierra', desde: h(262, 700), a: h(170, 575, 1), fov: 62, hora: 10 },
  { n: 'esquina', desde: h(212, 268, 3), a: h(222, 284, 0), fov: 62, hora: 10 },
  { n: 'bajada', desde: h(560, 57), a: h(640, 2, 3), fov: 62, hora: 10 },
  { n: 'escalera', desde: h(606, 78), a: h(585, 40, 1), fov: 62, hora: 10 },
  { n: 'dique', desde: [1190, 5, -370], a: [1262, 2, -268], fov: 62, hora: 10 },
  { n: 'atardecer desde el mar', desde: [1500, 9, 250], a: [500, 40, 100], fov: 40, hora: 19.6 }
]
if ('--rehaz' in Object.fromEntries(arg.map(a => [a, 1])) || !fs.existsSync(D + '/l.json')) {
  fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D + '/t', { recursive: true }); fs.mkdirSync(D + '/m'); for (const f of fs.readdirSync('web/pub/t')) fs.copyFileSync('web/pub/t/' + f, D + '/t/' + f)
  const N = []; const T = teselas(); let k = 0
  for (let i = 0; i < T.length; i += 40) { const p = []; for (const t of T.slice(i, i + 40)) { const s = suelo(t.tx, t.tz); const c = [t.tx * 96 + 48, t.tz * 96 + 48]; const o = [c[0], Math.round(altura(...c)), c[1]]; const dos = s.cerca.nv && s.lejos.nv; for (const [lod, M] of [[0, s.cerca], [1, s.lejos]]) if (M.nv) { acercaUV(M); p.push({ nombre: `${t.tx},${t.tz}`, ...cuantiza(M, null, null, o), o, meta: { lod, c, solo: dos ? 0 : 1 } }) } } fs.writeFileSync(`${D}/p${k}.bin.gz`, zlib.gzipSync(junta(p), { level: 1 })); N.push('p' + k++) }
  const G = suelo.lejosGlobal(); const g = G.malla; g.pos = g.pos.map(v => v / G.esc); const p = [{ nombre: 'lejos', ...cuantiza(g), o: [0, 0, 0], meta: { esc: G.esc } }]
  const Y = JSON.parse(fs.readFileSync(SALIDA + '/lugares_y.json')); for (const q of JSON.parse(fs.readFileSync('datos/lugares.json'))) { if (!(q.id in Y) || !fs.existsSync(`gen/heroes/${q.id}.mjs`)) continue; try { const m = await import(`../gen/heroes/${q.id}.mjs`); const M = new Malla(1); m.construye(M, { P, azar: azar(q.id), hojas: new Malla(1), op: {} }); const o = [q.x, Y[q.id], q.z]; const R = new Malla(1); R.en(0, 0, 0, q.g, () => R.une(M), q.e || 1); acercaUV(R); p.push({ nombre: q.id, ...cuantiza(R, null, null, o.map(() => 0)), o }) } catch (e) { console.log(q.id, e.message) } }
  if (!arg.includes('--sincasas') && fs.existsSync('datos/casas.json')) { const C = JSON.parse(fs.readFileSync('datos/casas.json')); for (let i = 0; i < C.length; i += 60) { const M = new Malla(1); const x0 = C[i].p[0][0]; const z0 = C[i].p[0][1]; for (const c of C.slice(i, i + 60)) { const y = Math.min(...c.p.map(q => altura(...q))); if (Math.abs(c.p[0][0] - x0) > 120 || Math.abs(c.p[0][1] - z0) > 120) continue; M.mat('cal', '#ece6d8').prisma(c.p.map(([x, z]) => [x - x0, z - z0]), y - 1, y + (c.pl || 1) * 3.5 + 1.2) } const o = [x0, 60, z0]; for (let j = 1; j < M.pos.length; j += 3) M.pos[j] -= 60; acercaUV(M); if (M.nv) p.push({ nombre: 'casas', ...cuantiza(M), o }) } }
  fs.writeFileSync(D + '/x.bin.gz', zlib.gzipSync(junta(p), { level: 1 })); N.push('x'); fs.writeFileSync(D + '/l.json', JSON.stringify({ partes: N, caja: JSON.parse(fs.readFileSync(SALIDA + '/fondo.json')).caja }))
}
fs.copyFileSync('web/pub/m/fondo.webp', D + '/m/fondo.webp'); await esb.build({ entryPoints: ['pruebas/banco_terreno.js'], bundle: true, format: 'esm', outfile: D + '/banco.js', logLevel: 'error' }); fs.writeFileSync(D + '/index.html', '<!doctype html><meta charset=utf-8><style>body{margin:0;overflow:hidden}</style><script type=module src=banco.js></script>')
const [w, a] = [960, 620]; const sv = await sirve([D]); const nav = await abreNavegador(); const pg = await nav.newPage({ viewport: { width: w, height: a } }); pg.on('console', c => { if ((c.type() === 'error' || /THREE|shader/i.test(c.text())) && !/status of 404|GPU stall/.test(c.text())) console.log('[consola]', c.text().slice(0, 1800)) }); pg.on('pageerror', e => console.log('[error]', e.message)); await pg.goto(sv.url); await pg.waitForFunction('window.listo', null, { timeout: 180000 })
const F = []; for (const i of cual ? cual.split(',').map(Number) : V.keys()) { const v = V[i]; const inf = await pg.evaluate(v => window.foto(v), v); console.log(i, v.n, JSON.stringify(inf)); const b = await pg.screenshot({ type: 'jpeg', quality: 90 }); const f = v.foto && `${os.homedir()}/alh/im/fotos/fotos/${String(v.foto).padStart(3, '0')}.jpg`; F.push(b); if (f && fs.existsSync(f)) F.push(await sharp(f).resize(w, a, { fit: 'contain', background: '#222' }).jpeg().toBuffer()) }
await nav.close(); sv.s.close(); const c = F.length > 1 ? 2 : 1; const filas = Math.ceil(F.length / c); await sharp({ create: { width: w * c, height: a * filas, channels: 3, background: '#222' } }).composite(F.map((f, i) => ({ input: f, left: (i % c) * w, top: Math.floor(i / c) * a }))).jpeg({ quality: 88 }).toFile('/tmp/terreno.jpg'); console.log('/tmp/terreno.jpg')
