// Moverse como en un juego: W A S D coge el ratón, Esc lo suelta, y quien va con los botones no nota nada. node pruebas/teclado.mjs [docs]
import { sirve } from './servidor.mjs'; 
import { abreNavegador } from './navegador.mjs'
const W = process.argv[2] || 'docs'
const b = await abreNavegador(); const sv = await sirve([W])
const p = await (await b.newContext({ viewport: { width: 960, height: 600 } })).newPage(); const fallos = []; p.on('pageerror', e => fallos.push(e.message)); p.on('console', m => m.type() === 'error' && !/GPU stall/.test(m.text()) && fallos.push(m.text().slice(0, 200)))
const E = () => p.evaluate(() => { const A = prueba.J.andar; return { x: A.p.x, z: A.p.z, y: A.p.y, g: A.g, i: A.i, cog: A.cogido, lock: !!document.pointerLockElement, ruta: !!A.ruta, barra: document.querySelector('#barra').checkVisibility(), modo: prueba.J.modo, vuela: A.vuela } }); const esp = ms => p.waitForTimeout(ms)
let mal = 0; const di = (ok, t, x = '') => { if (!ok) mal++; console.log(ok ? ' bien' : ' MAL ', t, x) }
const calma = () => p.waitForFunction('prueba.J.modo==="libre"&&!document.querySelector("#velo").classList.contains("si")&&!document.body.classList.contains("estreno")', null, { timeout: 60000 })
await p.goto(sv.url); await p.waitForFunction('window.prueba&&prueba.J.listo', null, { timeout: 120000 })
await p.keyboard.press('w'); await esp(300); di(!(await E()).lock, 'en la portada no coge el ratón')
await p.click('#bLibre'); await calma(); await p.waitForSelector('#consejo:not([hidden])', { timeout: 20000 });
let a = await E(); await p.mouse.move(500, 300); await p.mouse.move(600, 300); let c = await E(); di(c.g === a.g && !c.lock, 'antes de pulsar tecla, el ratón va suelto')
await p.keyboard.down('ArrowUp'); await esp(500); await p.keyboard.up('ArrowUp'); di(!(await E()).lock, 'las flechas no cogen el ratón')
a = await E(); await p.keyboard.down('w'); await esp(7000); c = await E(); di(c.lock && c.cog, 'W coge el ratón'); di(!c.barra, 'los botones se apartan'); const d = [c.x - a.x, c.z - a.z]; const l = Math.hypot(...d); di(l > 0.5 && (-Math.sin(a.g) * d[0] - Math.cos(a.g) * d[1]) / l > 0.9, 'W avanza', l.toFixed(1) + ' m');
await p.mouse.move(700, 300, { steps: 5 }); await esp(200); let q = await E(); di(q.g < c.g, 'ratón a la derecha mira a la derecha, andando', ((q.g - c.g) * 57.3).toFixed(1) + '°'); await p.mouse.move(700, 250, { steps: 5 }); await esp(200); let r = await E(); di(r.i > q.i, 'ratón arriba mira arriba', ((r.i - q.i) * 57.3).toFixed(1) + '°'); await p.keyboard.up('w')
for (const [k, sg] of [['d', 1], ['a', -1]]) { await esp(700); a = await E(); await p.keyboard.down(k); await esp(1000); await p.keyboard.up(k); c = await E(); const e = [c.x - a.x, c.z - a.z]; const n = Math.cos(a.g) * e[0] - Math.sin(a.g) * e[1]; di(n * sg > 0.2, k.toUpperCase() + ' va de lado', n.toFixed(1) + ' m') }
a = await E(); await p.mouse.down(); await p.mouse.up(); await esp(200); c = await E(); di(!c.ruta && c.lock, 'un clic con el ratón cogido no manda a ningún sitio')
await p.evaluate('document.exitPointerLock()'); await esp(500); c = await E(); di(!c.lock && !c.cog && c.barra, 'al soltarlo vuelven los botones');
await esp(1500); await p.mouse.click(480, 430); await esp(500); c = await E(); di(c.lock && !c.ruta, 'después, un clic en la imagen lo vuelve a coger')
await p.evaluate('document.exitPointerLock()'); await esp(1500); await p.click('#adelante'); await esp(200); await p.mouse.click(480, 430); await esp(300); c = await E(); di(!c.lock && c.ruta, 'si usa los botones, el clic vuelve a llevar al sitio')
a = await E(); await p.mouse.move(300, 200); await p.mouse.down(); await p.mouse.move(400, 200, { steps: 4 }); await p.mouse.up(); c = await E(); di(Math.abs(c.g - a.g) > 0.1 && !c.lock, 'arrastrar sigue mirando')
await p.click('[data-a=lugares]'); await esp(300); await p.keyboard.press('w'); await esp(300); di(!(await E()).lock, 'con una hoja abierta no coge el ratón'); await p.click('.cierra')
await p.click('#bAntigua'); await esp(300); await p.keyboard.press('w'); await esp(300); di(!(await E()).lock, 'en la foto antigua tampoco'); await p.click('#bColor'); await esp(500)
await p.evaluate('prueba.J.vuela(true)'); await esp(4000); a = await E(); await p.keyboard.down('w'); await esp(9000); await p.keyboard.up('w'); c = await E(); di(c.lock && c.vuela && Math.hypot(c.x - a.x, c.z - a.z) > 1, 'volando también'); 
await p.evaluate('prueba.J.inicio()'); await p.waitForFunction('prueba.J.modo==="portada"', null, { timeout: 30000 }); await esp(500); c = await E(); di(!c.lock, 'al volver al inicio lo suelta')
di(!fallos.length, 'sin errores', fallos.join(' | ')); await b.close(); console.log(mal ? mal + ' MAL' : 'TODO BIEN'); process.exit(mal ? 1 : 0)
