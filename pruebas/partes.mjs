// Cuánto pesa cada parte del aspecto: node pruebas/partes.mjs cruce web_a web_b "web_b?sin=paredes" "web_b?sin=luz" [--vueltas=3]
// Alterna las variantes en el mismo sitio, sin tarjeta gráfica: vale la proporción con la primera, no los ms.
import { readFileSync } from 'node:fs'; import { sirve } from './servidor.mjs'; import { abreNavegador } from './navegador.mjs'
const [sitio, ...webs] = process.argv.slice(2).filter(q => !q.startsWith('--')); const vueltas = +(process.argv.find(q => q.startsWith('--vueltas='))?.slice(10) || 3)
const V = eval('(' + readFileSync(new URL('./coste.mjs', import.meta.url), 'utf8').match(/const V = (\{.*?\})/)[1] + ')'); const P = V[sitio]; P[5] ??= 10.5
const L = await Promise.all(webs.map(async w => { const [d, q] = w.split('?'); const sv = await sirve([d]); const nav = await abreNavegador(); const pg = await nav.newPage({ viewport: { width: 640, height: 400 } }); await pg.goto(`${sv.url}?foto&x=${P[0]}&z=${P[1]}&y=1.7&h=10${q ? '&' + q : ''}`); await pg.waitForFunction('window.prueba&&window.prueba.J.listo', null, { timeout: 100000 }); await pg.evaluate('prueba.J.parado=true'); return { w, pg, nav, sv, ms: [] } }))
const mide = n => ([x, z, y, g, t, h, n]) => (async () => { const J = prueba.J; J.foto(x, y > 20 ? y : J.suelo.alto(x, z) + y, z, g, t, h, 62); await J.toma(); const G = J.r.getContext(); const p = new Uint8Array(4); const pinta = () => { J.dibuja(); G.readPixels(0, 0, 1, 1, G.RGBA, G.UNSIGNED_BYTE, p) }; pinta(); const t0 = performance.now(); for (let i = 0; i < n; i++) pinta(); return (performance.now() - t0) / n })()
for (const l of L) await l.pg.evaluate(mide(), [...P, 1])
for (let r = 0; r < vueltas; r++) for (const l of r % 2 ? [...L].reverse() : L) l.ms.push(await l.pg.evaluate(mide(), [...P, 2]))
const med = l => Math.min(...l); // la más rápida: lo demás es ruido del ordenador
 const b = med(L[0].ms); for (const l of L) console.log(sitio, l.w.split('/').pop().padEnd(22), med(l.ms).toFixed(0).padStart(5), 'ms', (med(l.ms) / b).toFixed(2) + 'x', l.ms.map(x => x.toFixed(0)).join(' '))
await Promise.all(L.map(async l => { await l.nav.close(); l.sv.s.close() }))
