// Los coches en marcha, ¿tocan el suelo? node pruebas/ruedan.mjs [carpeta de la web] -> cuántos centímetros quedan sus ejes por encima (+) o por debajo (-) de la calzada, subiendo y bajando
import { sirve } from './servidor.mjs'; import { abreNavegador } from './navegador.mjs'
const sv = await sirve([process.argv[2] || 'gen/salida/web']); const nav = await abreNavegador(); const pg = await nav.newPage({ viewport: { width: 320, height: 200 } }); pg.on('pageerror', e => console.log('[error]', e.message))
await pg.goto(`${sv.url}?foto&x=185&z=430&y=1.7&h=12`); await pg.waitForFunction('window.prueba&&window.prueba.J.listo', null, { timeout: 90000 })
const r = await pg.evaluate(() => { const J = prueba.J; const S = J.suelo; const o = { sube: [], baja: [], llano: [] }
  for (const [x, z] of [[185, 430], [90, 350], [330, 300], [530, -40], [290, 270]]) { J.foto(x, S.alto(x, z) + 1.7, z, 0, 0, 12, 60); J.vida.nuevo = true; J.vida.tn = 0; for (let i = 0; i < 1500; i++) { J.vida.mueve(1 / 60, J.cam); if (i < 90 || i % 5) continue
    for (const w of J.vida.rueda) { if (w.no || w.v < 3) continue; const s = Math.sin(w.g); const c = Math.cos(w.g); const f = [1.2, -1.2].map(d => w.y - Math.sin(w.qx) * d - S.alto(w.x + s * d, w.z + c * d)); const p = Math.sin(w.qx); o[p > 0.04 ? 'baja' : p < -0.04 ? 'sube' : 'llano'].push(...f.map(v => v * 100)) } } }
  return Object.fromEntries(Object.entries(o).map(([k, l]) => { l.sort((a, b) => a - b); const q = f => +(l[Math.floor(l.length * f)] ?? NaN).toFixed(1); return [k, { n: l.length, p5: q(0.05), mediana: q(0.5), p95: q(0.95), max: q(0.999) }] })) })
console.table(r); await nav.close(); sv.s.close()
