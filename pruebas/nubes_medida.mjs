// Lo que cuestan las nubes en una tarjeta de verdad: node pruebas/nubes_medida.mjs carpeta[,carpeta...] salida.json [--vueltas=2] [--var=nombre:consulta,...]
// Se alternan las variantes para que lo que haga el ordenador mientras tanto les toque a todas. En cada sitio, quieto y volando a 36 m/s, imagen a imagen, esperando a que la tarjeta acabe.
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { sirve } from './servidor.mjs'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core'); const [web, sal] = process.argv.slice(2); const op = (k, d) => (process.argv.find(a => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3)
const SITIOS = { rif: [429.4, 535.2, 2.983, 0.1, 10.4], mar: [601.2, 252.6, 0, 0.18, 9.5], puerto: [925.8, -452, 1.6, 0.1, 18.6], noche: [415.4, 529.4, -2.89, 0.08, 21.67] }; const N = +op('n', 90)
const VAR = Object.fromEntries(op('var', 'sin:sin=nubes,con:,nivel2:nivel=2').split(',').map(q => q.split(/:(.*)/s))); const sv = await sirve(web.split(',')); const out = { dato: 'por sitio: [quieto mediana, media, p95, max, volando mediana, media, p95, max] en ms' }
const exe = process.env.CHROME_BIN; const b = await chromium.launch(exe ? { executablePath: exe, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] } : { channel: 'chrome', headless: false, args: ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--window-position=0,0', '--window-size=1940,1160'] })
try {
  for (const movil of op('solo', '') === 'mac' ? [false] : [false, true]) for (let v = 0; v < +op('vueltas', 2); v++) for (const [k, q] of Object.entries(VAR)) {
    const c = await b.newContext(movil ? { viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true } : { viewport: { width: 1920, height: 1000 }, deviceScaleFactor: 2 }); const p = await c.newPage(); const f = []; p.on('pageerror', e => f.push(e.message)); p.on('console', m => /THREE|INVALID|ERROR/.test(m.text()) && f.push(m.text().slice(0, 300)))
    const r = ((out[movil ? 'telefono' : 'mac'] ||= {})[k] ||= {}); try {
      await p.goto(sv.url + '?' + q); await p.waitForFunction('window.prueba&&prueba.J.listo', null, { timeout: 90000 }); out.tarjeta ||= await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) }); let ya = false
      for (const [n, [x, z, g, i, h]] of Object.entries(SITIOS)) {
        await p.evaluate(async ([q, ya]) => { const J = prueba.J; J.parado = false; J.pr(J.pr()); ya ? await J.va('libre', q) : await J.empieza('libre', q) }, [{ x, z, g, i, h }, ya]); ya = true; await p.waitForTimeout(1800)
        ;(r[n] ||= []).push(await p.evaluate(async N => {
          const J = prueba.J; const gl = J.r.getContext(); const u = new Uint8Array(4); J.parado = true; await new Promise(s => setTimeout(s, 200)); const o = []
          for (const vuela of [0, 1]) { const D = []; for (let k = 0; k < N + 8; k++) { if (vuela) J.andar.p.x += 0.6; const a = performance.now(); J.paso(1 / 60); J.dibuja(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, u); if (k > 7) D.push(performance.now() - a); if (k % 10 === 9) await new Promise(s => setTimeout(s, 4)) } const m = D.reduce((x, y) => x + y) / N; D.sort((x, y) => x - y); o.push(D[N >> 1], m, D[N * 0.95 | 0], D[N - 1]) }
          return o.map(x => +x.toFixed(1)) }, N)) }
      if (f.length) r.fallos = f.slice(0, 4)
    } catch (e) { r.error = String(e).slice(0, 300) } finally { await c.close() }
    fs.writeFileSync(sal, JSON.stringify(out)); console.log(movil ? 'telefono' : 'mac', k, JSON.stringify(r))
  }
} finally { await b.close(); sv.s.close() }
