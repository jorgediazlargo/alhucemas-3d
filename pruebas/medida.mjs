// Cuánto cuesta cada mejora de luz en una tarjeta de verdad: node pruebas/medida.mjs carpeta[,carpeta...] salida.json [--movil] [--solo=variante,variante] [--mas=nombre:consulta,...]
// En cada sitio dibuja imágenes de una en una y espera a que la tarjeta acabe cada una (leyendo un punto): sin eso se acumulan en cola y la media engaña.
// Se mide a dos nitideces: lo que crece con los puntos es del sombreador, y el resto es geometría y procesador. La primera carpeta manda sobre las siguientes.
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { sirve } from './servidor.mjs'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core'); const [web, sal] = process.argv.slice(2); const op = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3); const movil = process.argv.includes('--movil'); const solo = op('solo', '').split(',').filter(Boolean); const VECES = +op('veces', 40); const DENS = op('dens', movil ? '1.5,0.9' : '1.75,1').split(',').map(Number)
const SITIOS = { rif: [429.4, 535.2, 2.983, 0.1, 10.4], principal_tarde: [230.5, 193, 0.023, -0.02, 18.3], puerto: [925.8, -452, 1.6, 0, 18.6], playa: [601.2, 252.6, -1.2, -0.03, 9.6], noche: [415.4, 529.4, -2.89, 0.08, 21.67] }
const L = ['particulas', 'rebote', 'camara', 'sombras', 'mar', 'rayos', 'nubes']; const VAR = { nada: 'sin=todo', todo: '', ...Object.fromEntries(L.map(k => ['sin_' + k, 'sin=' + k])), ...Object.fromEntries(L.map(k => ['con_' + k, 'sin=' + L.filter(q => q !== k)])), bordes2: 'muestras=2', bordes0: 'muestras=0', ...Object.fromEntries(op('mas', '').split(',').filter(Boolean).map(q => q.split(':'))) }
const sv = await sirve(web.split(',')); const out = { movil, tarjeta: '', dens: DENS, dato: 'por sitio: mediana de ms a cada nitidez, la misma primera midiendo en tandas, ms de procesador, sombras rehechas, llamadas, Mtri; con todo, también en nivel 1 y 2', ms: {} }
const exe = process.env.CHROME_BIN; const op2 = exe ? { executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] } : { channel: 'chrome', headless: false, args: ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--window-position=0,0', '--window-size=1940,1160'] }
const b = await chromium.launch(op2)
try {
  for (const v of Object.keys(VAR).filter(v => !solo.length || solo.includes(v))) {
    const c = await b.newContext(movil ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: +op('ancho', 1920), height: +op('alto', 1000) }, deviceScaleFactor: 2 }); const p = await c.newPage(); const f = []; p.on('pageerror', e => f.push(e.message)); p.on('console', m => /THREE|INVALID/.test(m.text()) && f.push(m.text().slice(0, 300)))
    try {
      await p.goto(sv.url + '?' + VAR[v]); await p.waitForFunction('window.prueba&&prueba.J.listo', null, { timeout: 180000 }); if (!out.tarjeta) out.tarjeta = await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) })
      const r = out.ms[v] = {}; let ya = false
      for (const [n, [x, z, g, i, h]] of Object.entries(SITIOS).filter(([n]) => op('sitios', n).split(',').includes(n))) {
        await p.evaluate(async ([q, ya]) => { const J = prueba.J; J.parado = false; J.pr(J.pr()); ya ? await J.va('libre', q) : await J.empieza('libre', q) }, [{ x, z, g, i, h }, ya]); ya = true; await p.waitForTimeout(3000)
        r[n] = await p.evaluate(async ([VECES, DENS, niveles]) => {
          const J = prueba.J; const gl = J.r.getContext(); const u = new Uint8Array(4); J.parado = true; await new Promise(s => setTimeout(s, 300)); const med = a => a.sort((x, y) => x - y)[a.length >> 1]
          const mide = async () => { const D = []; const P = []; for (let k = 0; k < VECES + 6; k++) { const a = performance.now(); J.paso(1 / 60); J.dibuja(); const m = performance.now(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, u); if (k > 5) { D.push(performance.now() - a); P.push(m - a) } if (k % 10 === 9) await new Promise(s => setTimeout(s, 4)) } let lote = 1e9; for (let b = 0; b < 3; b++) { const a = performance.now(); const n = Math.max(3, VECES >> 1); for (let k = 0; k < n; k++) { J.paso(1 / 60); J.dibuja() } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, u); lote = Math.min(lote, (performance.now() - a) / n); await new Promise(s => setTimeout(s, 20)) } J.r.resetState(); return [+lote.toFixed(2), +med(D).toFixed(2), +med(P).toFixed(2)] }
          const s0 = prueba.estado().sombras; const T = []; for (const d of DENS) { J.pr(d); T.push(await mide()) } J.pr(DENS[0]); const N = []; if (niveles) { for (const n of [1, 2]) { J.ponNivel(n); N.push((await mide())[1]) } J.ponNivel(0) } const e = prueba.estado(); return [...T.map(t => t[1]), T[0][0], T[0][2], e.sombras - s0, e.llamadas, +(e.tri / 1e6).toFixed(2), ...N]
        }, [VECES, DENS, v === 'todo']) }
      if (f.length) r.fallos = f.slice(0, 4)
    } catch (e) { out.ms[v] = { ...out.ms[v], error: String(e).slice(0, 300) } } finally { await c.close() }
    fs.writeFileSync(sal, JSON.stringify(out)); console.log(v, JSON.stringify(out.ms[v]))
  }
} finally { await b.close(); sv.s.close() }
