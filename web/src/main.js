// Alhucemas, verano de 1965. Junta todo: imagen, descarga por trozos, paseo guiado, andar, hora, sonido.
import * as T from 'three'
import { U, aligera, repon, deNoche, preparaLlanas } from './material.js'
import { ponHora, creaCielo } from './cielo.js'
import { Sombras } from './sombras.js'
import { cargaTexturas, cargaPisos, cargaModelos } from './texturas.js'
import { cargaPena } from './terreno.glsl.js' // terreno
import { trae, cuenta } from './trozos.js'
import { Bajador, Teselas, pon } from './teselas.js'
import { ponHuesos } from './gente.glsl.js'
import { lee as leeHuesos } from './huesos.js'
import { Copias } from './copias.js'
import { creaMar } from './mar.js'
import { Andar, Suelo } from './andar.js'
import { Vida } from './vida.js'
import { Guia, cubre, destapa } from './guia.js'
import { Sonido } from './sonido.js'
import { Plano } from './mapa.js'
import { Interfaz } from './interfaz.js'
import { Final } from './final.js'
import { Particulas } from './particulas.js'
import { Reflejo } from './reflejo.js'
import { Rayos } from './rayos.js'
import { Rebote } from './rebote.js'
import { Nubes } from './nubes.js'; import { Lluvia } from './lluvia.js'; import { Huella } from './huella.js'
import { sin } from './sin.js'
import { Ritmo } from './ritmo.js'
const Q = new URLSearchParams(location.search); const $ = s => document.querySelector(s); const num = (k, d) => Q.has(k) ? +Q.get(k) : d
const tactil = matchMedia('(pointer:coarse)').matches; const movil = Q.has('movil') ? Q.get('movil') !== '0' : tactil; const FOTO = Q.has('foto')
const B = window.BASE || { m: 'm/', t: 't/' }; const R = n => (window.HUELLA && window.HUELLA[n]) || n // nombres con huella al publicar
const J = window.juego = { modo: 'portada', movil, hora: num('h', 9.2), color: 0, T }
const lienzo = $('#c'); let r
try { r = new T.WebGLRenderer({ canvas: lienzo, antialias: Q.has('sinfinal'), depth: Q.has('sinfinal'), powerPreference: 'high-performance', alpha: false, stencil: false }) } catch { $('.carga b').textContent = 'Este aparato no puede enseñar imágenes en 3D. Pruebe con otro más nuevo.'; throw Error('sin WebGL2') }
r.autoClear = true; r.info.autoReset = false; const e = new T.Scene(); e.matrixWorldAutoUpdate = false; const cam = new T.PerspectiveCamera(55, 1, 0.12, 26000); Object.assign(J, { r, e, cam, U })
const prMax = FOTO ? num('pr', 1) : Math.min(devicePixelRatio || 1, movil ? 1.5 : 1.75); let pr = prMax
const mide = limpia => { limpia = limpia === true; const w = innerWidth; const h = innerHeight; r.setPixelRatio(pr); r.setSize(w, h, false); cam.aspect = w / h; if (!(J.andar && J.andar.zoomPropio)) cam.fov = num('fov', w < h ? 66 : 55); { const p = J.modo === 'portada' && !FOTO; if (p) w > h ? cam.setViewOffset(w, h, -w * 0.26, h * 0.02, w, h) : cam.setViewOffset(w, h, 0, h * 0.24, w, h); else if (J.modo === 'paseo' && !limpia) cam.setViewOffset(w, h, 0, h * (w > h ? 0.13 : 0.15), w, h); else if (cam.view) cam.clearViewOffset() } cam.updateProjectionMatrix() }; J.mide = mide; addEventListener('resize', mide); mide()
lienzo.addEventListener('webglcontextlost', ev => { ev.preventDefault(); const a = J.andar; try { sessionStorage.setItem('vuelta', JSON.stringify([a.p.x, a.p.z, a.g, J.hora])) } catch {} setTimeout(() => location.reload(), 600) })
const ui = J.ui = new Interfaz(J, { movil, tactil })

// --- cargar: primero lo justo para la postal ---
let techo = 0; let ultimo = performance.now(); cuenta.total = 900000
const barra = () => { const f = Math.max(techo, Math.min(1, cuenta.bajado / cuenta.total)); techo = f; ultimo = performance.now(); ui.carga(f) }; cuenta.mueve = barra
const lento = setInterval(() => { if (performance.now() - ultimo > 7000) ui.lento(navigator.onLine === false ? 'No hay conexión. Seguimos en cuanto vuelva…' : 'Internet va despacio. Seguimos intentándolo…') }, 1500)
const baja = new Bajador(movil ? 1 : 2); const ind = J.ind = JSON.parse(new TextDecoder().decode(await trae(B.m + R('indice.json'))))
const vuelta = (() => { try { const v = JSON.parse(sessionStorage.getItem('vuelta')); sessionStorage.removeItem('vuelta'); return v } catch { return null } })()
const INI = FOTO ? { x: num('x', 0), z: num('z', 0), y: num('y', 1.7) } : ui.portada
const pideT = f => trae(f); const suma = n => { cuenta.total += n || 0 }; cuenta.total = cuenta.bajado; for (const f of ['color.webp', 'rugosidad.webp', 'normal.webp', movil ? 'rotulos_m.webp' : 'rotulos.webp', 'ruido.webp', 'hojas.webp']) suma(ind.tex[f]); for (const k of [...FOTO ? ['choque'] : [], 'objL', 'huesos', 'copias', 'horizonte', 'fondo']) if (ind[k]) suma(ind[k].b); suma(ind.mapa.j)
const pide = (f, modo, b, orden) => { suma(b); return baja.pide(B.m + R(f), modo, !J.listo, orden) }
const te = J.te = new Teselas(e, ind, baja, { base: B.m, nombre: R, radio: num('radio', movil ? 125 : 235), lejos: movil ? 1500 : 4000 })
te.suma = suma
const im = async f => createImageBitmap(new Blob([await trae(B.m + R(f))]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
const tex = cargaTexturas(r, pideT, B.t, movil, R); const fotos = () => ind.mod?.n ? cargaModelos(r, f => trae(f, false), B.t, movil, R, ind.mod) : null; const pOL = ind.objL ? baja.pide(B.m + R(ind.objL.f), 'tesela', true, -9) : null; const pHu = ind.huesos ? baja.pide(B.m + R(ind.huesos.f), 'crudo', true, -9) : null; const pCo = baja.pide(B.m + R(ind.copias.f), 'crudo', true, -9); const pHo = ind.horizonte ? baja.pide(B.m + R(ind.horizonte.f), 'tesela', true, -8) : null; const pFo = ind.fondo ? im('fondo.webp') : null; const pMa = trae(B.m + R('mapa.json'))
te.actualiza(new T.Vector3(INI.x, INI.y, INI.z), true)
// Por dónde se pisa y a qué altura no hace falta para ver la portada: llega por detrás y sólo se espera al ponerse a andar
const suelo = J.suelo = new Suelo(INI.y - 9); const pCh = baja.pide(B.m + R(ind.choque.f), 'crudo', FOTO, FOTO ? -10 : 121).then(b => { suelo.llena(b); te.suelo = suelo; if (J.sombras) J.sombras.sucio = true; return ind.pies && baja.pide(B.m + R(ind.pies.f), 'crudo', false, FOTO ? -10 : 122).then(b => suelo.pies(b)).catch(() => {}) }); if (FOTO) await pCh
const co = J.co = new Copias(e, ind.tipos || {}, movil); if (pHu) ponHuesos(leeHuesos(await pHu), Object.values(ind.tipos).map(t => t.rig)); if (pOL) co.modelos(await pOL, 'lejos'); co.coloca(await pCo)
const suelos = () => cargaPisos(r, f => trae(f, false), B.t, movil, R) // suelos
const pena = () => cargaPena(r, f => trae(B.t + R(f), false), movil) // terreno
await tex; if (FOTO) await Promise.all([fotos(), pena(), suelos()])
const cielo = creaCielo(); e.add(cielo); if (pHo) for (const q of (await pHo).p) { const m = pon(q, q.esc); m.userData.sinSombra = 1; m.renderOrder = 3; e.add(m) }
{ let t; if (pFo) { t = new T.Texture(await pFo); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; J.mar = creaMar(t, ind.fondo.caja); J.mar.userData.sinSombra = 1; e.add(J.mar) } }
const S = J.sombras = new Sombras(r, movil); const LL = J.lluvia = new Lluvia(r, movil); const HU = J.huella = new Huella(r, co, movil); te.cambio = (x, z, l) => { S.toca(x, z, l); LL.toca(x, z, l); HU.toca(x, z, l) }; const sombrea = fuerza => { if (!deNoche()) { LL.actualiza(e, foco, fuerza); HU.actualiza(e, foco, fuerza) } const h = S.actualiza(e, foco, fuerza); if (!S.hechas) { const c = U.uSolCol.value; const x = c.x; c.x = 0.01; S.actualiza(e, foco, true); c.x = x } return h } // si se arranca de noche, los mapas de sombra hay que dibujarlos una vez: sin ellos la tarjeta no pinta nada
S.antes = (p, M, i) => { const min = i ? (movil ? 2 : 0.9) : 0; co.llena(null, { p, r: M, min }) }
const red = JSON.parse(new TextDecoder().decode(await pMa)); const andar = J.andar = new Andar(lienzo, suelo, cam); andar.palosi = tactil || movil; andar.puede = () => J.modo === 'libre' && !J.antigua && !cubre.tapado && $('#hoja').hidden; andar.alCoger = si => ui.cogido(si); const plano = J.plano = new Plano(J, red, B.m + R('mapa.webp'))
J.rot = red.rot; const vida = J.vida = new Vida(J, red.calles, movil); const guia = J.guia = ind.paseo ? new Guia(J, ind.paseo, trae(B.m + R('paseo.bin'), false)) : null; const son = J.son = new Sonido(J)
const rayos = J.rayos = sin('rayos') ? null : new Rayos(r, movil); const final = J.final = Q.has('sinfinal') ? null : new Final(r, movil); if (final && rayos) final.hondo = rayos.hondo; if (final) e.add(final.suelta())
const reflejo = J.reflejo = sin('mar') ? null : new Reflejo(J, movil); const particulas = J.particulas = sin('particulas') ? null : new Particulas(J, movil);
const nubes = J.nubes = sin('nubes') ? null : new Nubes(r, movil, FOTO)
const rebote = J.rebote = sin('rebote') || !ind.rebote ? null : new Rebote(J, ind, f => trae(B.m + R(f), false), movil)
if (final) final.suelo = suelo // para saber si se mira desde lo alto
if (rayos) rayos.suelo = suelo
// Si el aparato va justo, cada mejora se aligera (0 completa, 1 y 2 más ligera) antes de bajar la nitidez
J.nivel = num('nivel', 0); const ponNivel = J.ponNivel = n => { J.nivel = n; for (const q of [final, rayos, reflejo, particulas, J.sombras, nubes]) if (q) q.nivel = n }; ponNivel(J.nivel)

// --- hora y color ---
let hPuesta = 0; J.ponHora = h => { J.hora = h; if (Math.abs(h - hPuesta) < 0.004) return; const antes = hPuesta; hPuesta = h; ponHora(h); S.sol(); if (antes && Math.floor(antes) !== Math.floor(h) && Math.abs(h - antes) < 1) son.campana(Math.floor(h)) }; J.ponHora(J.hora)
const ani = {}; J.anima = (k, a, s, f) => { ani[k] = { de: f, a, t: 0, s } } // valores que cambian poco a poco
J.ponColor = (c, s = 1.4) => { J.color = c; J.anima('foto', [c === 2 ? 1 : 0, c === 1 ? 1 : 0], s, [U.uFoto.value.x, U.uFoto.value.y]) }
U.uFoto.value.set(FOTO ? num('bn', 0) : 1, num('film', 0))

// --- cambiar de modo ---
const objetosCerca = () => { if (J.pedidos || !ind.obj) return; J.pedidos = true; baja.pide(B.m + R(ind.obj.f), 'tesela', false, movil ? 40 : 5).then(c => { co.modelos(c, 'cerca'); S.sol() }).catch(() => { J.pedidos = false }) }
const velo = async f => { await cubre(); f(); const t0 = performance.now(); te.actualiza(cam.position, true); if (nubes) { cam.updateMatrixWorld(); nubes.ponte(cam) } const r = () => { const t = performance.now() - t0; return t < 2500 ? (movil ? 45 : 80) : t < 5000 ? 40 : 14 }; while (te.falta(r()) >= 1 && performance.now() - t0 < 15000) { await new Promise(s => setTimeout(s, 80)); if (performance.now() - t0 > 2500) ui.aviso('Un momento, estamos llegando…', 900) } S.sol(); await destapa() }
// Al entrar, todo es una foto antigua; se queda así un momento y el color va llegando despacio
let tEs; const estrena = () => { clearTimeout(tEs); delete ani.foto; J.color = 0; U.uFoto.value.set(1, 0); document.body.classList.add('estreno'); J.estreno = true; return () => { clearTimeout(tEs); tEs = setTimeout(() => { document.body.classList.remove('estreno'); J.estreno = false; if (!J.antigua) J.ponColor(0, 9) }, 2800) } }
J.empieza = async (modo, q, sigue) => { if (J.modo !== 'portada' || J.entrando) return; J.entrando = true; son.enciende(); son.calla(false); objetosCerca(); ui.cierra(); const suelta = estrena(); ui.sal(); try { if (history.state !== 'dentro') history.pushState('dentro', '') } catch {} try { await J.va(modo, q, sigue) } finally { J.entrando = false; suelta() } }
// Volver a la postal de entrada
J.inicio = async () => { if (J.modo === 'portada' || J.volviendo) return; J.volviendo = true; ui.cierra(); J.ponAntigua(false, true); clearTimeout(tEs); J.estreno = false; document.body.classList.remove('estreno'); if (guia) guia.para(); son.calla(true); await velo(() => { J.modo = 'portada'; andar.activo = false; andar.vuela = false; andar.quieto(); delete ani.hora; delete ani.foto; J.ponHora(num('h', 9.2)); J.color = 0; U.uFoto.value.set(1, 0); ui.modo('portada'); ui.entra(); paso(0) }); J.volviendo = false }
addEventListener('popstate', () => { if (J.modo === 'portada') return; if (ui.cierra()) { try { history.pushState('dentro', '') } catch {} return } J.inicio() })
// «Ver como foto antigua»: blanco y negro, marco de postal y todo lo demás fuera
J.antigua = false; J.ponAntigua = (si, ya) => { if (si === J.antigua) return; J.antigua = si; clearTimeout(tEs); J.estreno = false; document.body.classList.remove('estreno'); document.body.classList.toggle('antigua', si); if (si) { J.antes = { color: J.color, seguia: J.modo === 'paseo' && !guia.parado }; if (J.modo === 'paseo') guia.pausa(true); andar.quieto(); J.ponColor(2, 1.6); ui.marco() } else { if (!ya) J.ponColor(J.antes.color, 2.5); if (!ya && J.antes.seguia && J.modo === 'paseo') guia.pausa(false) } }
// Los coches se paran a unos nueve metros de la cámara del paseo (vida.js, conduce); si es ella la que se les echa encima, se quitan; tras un fundido no hay ninguno a menos de r metros
J.despeja = r => { const p = cam.position; for (const w of vida.rueda) { if (w.no) continue; const d = Math.hypot(w.x - p.x, w.z - p.z); if (d > 22 || Math.abs(w.y - p.y) > 8) continue; const detras = (w.x - p.x) * Math.sin(cam.rotation.y) + (w.z - p.z) * Math.cos(cam.rotation.y) > 0; if (d < (detras ? r + 1 : r - 0.8)) w.no = true }
  const ya = U.uT.value; const mx = -Math.sin(cam.rotation.y); const mz = -Math.cos(cam.rotation.y); for (const v of vida.pasea) { if (v.no || v.jefe || !v.t) continue; const dx = v.x - p.x; const dz = v.z - p.z; const d = Math.hypot(dx, dz); if (d > 6 || Math.abs(v.y - p.y) > 5) continue; if (d < 3.5 && dx * mx + dz * mz < d * 0.4) { v.no = true; continue } const ux = (v.t.b[0] - v.t.a[0]) * v.dir; const uz = (v.t.b[1] - v.t.a[1]) * v.dir; if (ux * dx + uz * dz < 0 && !(ya - v.vuelto < 4)) { v.dir *= -1; v.vuelto = ya } } } // quien viene hacia la cámara se da la vuelta antes de taparla; el que ya no se ve, se quita
J.aparta = r => { const p = cam.position; for (const w of vida.rueda) if (!w.no && Math.hypot(w.x - p.x, w.z - p.z) < r) w.no = true; for (const v of vida.pasea) if (!v.no && Math.hypot(v.x - p.x, v.z - p.z) < 5) v.no = true }
J.va = async (modo, q, sigue) => { // modo: 'paseo' | 'libre'
  if (modo === 'paseo' && !guia) modo = 'libre'
  if (modo === 'paseo') { andar.activo = false; andar.vuela = false; andar.quieto(); await guia.listo; await velo(() => { J.modo = 'paseo'; guia.empieza(sigue); ui.modo('paseo'); J.aparta(26) }); return }
  if (!suelo.hay) { ui.aviso('Un momento, estamos llegando…', 1500); await suelo.listo }
  const s = q || ui.lugar('rif') || { x: 428, z: 598, g: 0.2, i: 0.05 }; const alta = innerWidth < innerHeight && s.gv !== undefined; const alAire = s.y > 6; await velo(() => { if (guia) guia.para(); J.modo = 'libre'; andar.quieto(); andar.vuela = false; andar.activo = true; andar.zoomPropio = false; const g = alta ? s.gv : s.g; const i = (alta ? s.iv : s.i) || 0; if (alAire) { andar.p.set(s.x, s.y - andar.ojo, s.z); andar.g = g; andar.i = i; andar.vuela = true } else andar.pon(s.x, s.z, g, i); andar.aplica(); if (s.h) { delete ani.hora; J.ponHora(s.h) } ui.modo('libre') }); ui.primera()
}
J.quedate = async () => { // dejar el paseo aquí mismo
  await suelo.listo
  const p = cam.position.clone(); const g = cam.rotation.y; guia.para(); J.modo = 'libre'; andar.activo = true; const alto = p.y - suelo.tejado(p.x, p.z) > 4 || p.y - suelo.alto(p.x, p.z) > 4 || !suelo.cabe(p.x, p.z); if (alto) { andar.p.copy(p); andar.p.y -= andar.ojo; andar.g = g; andar.i = Math.max(-0.6, cam.rotation.x); andar.v.set(0, 0, 0); andar.vuela = true } else { andar.vuela = false; andar.pon(p.x, p.z, g, cam.rotation.x) } ui.modo('libre'); ui.primera() }
J.vuela = (si, y) => { if (si === andar.vuela) return; if (si) { andar.p.y = Math.max(suelo.tejado(andar.p.x, andar.p.z) + 3, y || andar.p.y + andar.ojo); andar.sube = 1.5; if (!y) setTimeout(() => { andar.sube = 0 }, 1500); else andar.sube = 0; andar.v.set(0, 0, 0); andar.ruta = null; if (!y) andar.i = Math.min(andar.i, -0.12) } else { const s = suelo.libre(andar.p.x, andar.p.z); return velo(() => { andar.vuela = false; andar.pon(s[0], s[1], andar.g, 0); ui.modo('libre') }) } andar.vuela = si; ui.modo('libre') }
const ray = new T.Raycaster(); const marca = new T.Mesh(new T.RingGeometry(0.42, 0.6, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0.9, depthWrite: false })); marca.visible = false; marca.matrixAutoUpdate = false; marca.renderOrder = 9; e.add(marca)
andar.alTocar = (x, y) => { if (J.modo === 'paseo') return guia.pausa(); if (J.modo !== 'libre' || andar.vuela) return; ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const q = suelo.toca(ray.ray.origin, ray.ray.direction); if (!q) return; const f = andar.ve(q.x, q.z); if (f) { ui.movio(); marca.position.set(f[0], suelo.alto(f[0], f[1]) + 0.06, f[1]); marca.updateMatrix(); marca.matrixWorld.copy(marca.matrix); marca.visible = true } }
andar.alMover = () => { marca.visible = false; ui.movio() }; andar.alAndar = () => ui.movio()

// --- cada fotograma ---
const foco = new T.Vector3(); let ta = 0; const med = J.med = new Ritmo(
  () => { if (final && !movil && final.esc < 0.99 && !med.tope) { if (final.parada < 1) return; const a = final.escala; final.escala = Math.min(1, final.esc * 1.14); return () => { final.escala = a } } /* va sobrado: más puntos */ if (pr < prMax && !med.subido) { med.subido = true; const a = pr; pr = Math.min(prMax, pr * 1.18); mide(); return () => { pr = a; mide() } } },
  suave => { if (final && final.encoge()) return /* lo primero, dibujar algo más pequeño: es lo que más ahorra y lo que menos se nota */; if (J.nivel < 2) ponNivel(J.nivel + 1); else if (suave) return; else if (pr > prMax * 0.6) { pr = Math.max(prMax * 0.6, pr * 0.84); med.tope = pr; mide() } else if (te.radio > 90) { te.radio *= 0.8; te.actualiza(cam.position, true) } })
const paso = (dt, solo) => {
  J.dt = dt
  U.uT.value += dt; for (const k in ani) { const a = ani[k]; a.t += (k === 'foto' ? Math.min(0.5, (performance.now() - (a.ya || performance.now())) / 1000) : dt) / a.s; a.ya = performance.now(); const f = Math.min(1, a.t); const s = f * f * (3 - 2 * f); if (k === 'foto') U.uFoto.value.set(a.de[0] + (a.a[0] - a.de[0]) * s, a.de[1] + (a.a[1] - a.de[1]) * s); if (k === 'hora') J.ponHora(a.de + (a.a - a.de) * s); if (f >= 1) delete ani[k] }
  if (J.modo === 'paseo') guia.mueve(dt); else if (J.modo === 'libre') { andar.mueve(dt); if (marca.visible && !andar.ruta) marca.visible = false } else if (J.modo === 'portada') { const p = ui.portada; const a = Math.sin(U.uT.value * 0.05) * 0.03; cam.position.set(p.x + Math.sin(U.uT.value * 0.07) * 4, p.y, p.z); cam.rotation.set(p.i, p.g + a, 0, 'YXZ') }
  { const c = cam.position; const n = J.modo !== 'libre' || andar.vuela ? (c.y - suelo.tejado(c.x, c.z) > 10 ? 1 : 0.12) : 0.12; if (n !== cam.near) { cam.near = n; cam.updateProjectionMatrix() } }
  cam.updateMatrixWorld(); foco.set(cam.position.x, suelo.alto(cam.position.x, cam.position.z), cam.position.z); te.actualiza(cam.position); if (te.sube() && cubre.tapado) { const t0 = performance.now(); while (performance.now() - t0 < 14 && te.sube()); } vida.mueve(dt, cam); if (particulas) particulas.mueve(dt, cam); if (final) final.mueve(dt); sombrea(); co.llena(cam)
}
const dibuja = () => { r.info.reset(); if (nubes) nubes.dibuja(cam, J.dt); if (rebote) rebote.mueve(J.dt || 0); if (reflejo) reflejo.dibuja(r, e, cam); aligera(e, cam); final ? final.dibuja(e, cam, rayos) : r.render(e, cam); repon() }
const cuadro = t => {
  requestAnimationFrame(cuadro); if (J.parado) return; const dt = Math.min(0.06, (t - ta) / 1000 || 0.016); const real = t - ta; ta = t; const a = performance.now(); paso(dt); if (cubre.tapado) { if (nubes) nubes.dibuja(cam, dt, true); plano.mueve(t); son.mueve(dt); med.t = []; return } dibuja(); med.js += (performance.now() - a - med.js) * 0.05; plano.mueve(t); son.mueve(dt)
  if (real < 250 && J.listo && !J.fija) med.apunta(real)
}
J.toma = async (q = 0.86) => { if (rebote) await rebote.ponte(); te.actualiza(cam.position, true); const t0 = performance.now(); while (te.falta(1e9) > 0.001 && performance.now() - t0 < 20000) { te.sube(); await new Promise(s => setTimeout(s, 5)) } vida.nuevo = true; vida.tn = 0; vida.mueve(0.02, cam); cam.updateMatrixWorld(); foco.set(cam.position.x, suelo.alto(cam.position.x, cam.position.z), cam.position.z); sombrea(true); co.llena(cam); if (particulas) particulas.mueve(0, cam); if (nubes) nubes.ponte(cam, true); if (final) { dibuja(); final.adapta() } dibuja(); return lienzo.toDataURL('image/jpeg', q) } // para las pruebas y las miniaturas
J.paso = paso; J.dibuja = dibuja; J.pr = v => { if (v) { pr = v; J.fija = true; mide() } return pr }
if (FOTO) { document.body.className = 'foto'; J.modo = 'foto'; J.parado = true; const y0 = Q.has('aire') ? 0 : suelo.alto(INI.x, INI.z); cam.position.set(INI.x, y0 + INI.y, INI.z); cam.rotation.set(num('t', 0), num('a', 0), 0, 'YXZ'); cam.updateMatrixWorld(); if (ind.obj && !Q.has('sinobj')) { co.modelos(await baja.pide(B.m + R(ind.obj.f), 'tesela', false), 'cerca') } te.actualiza(cam.position, true) } else requestAnimationFrame(cuadro)
const t1 = performance.now(); for (;;) { if (FOTO) while (te.sube()); if (te.falta(FOTO ? 1e9 : 120, true) <= (FOTO ? 0.001 : 0.9)) break; if (performance.now() - t1 > 60000) break; await new Promise(s => setTimeout(s, FOTO ? 10 : 60)) }
if (FOTO && rebote) await rebote.listo; if (FOTO) await preparaLlanas(r, cam)
if (FOTO) { vida.puebla(cam, 60); vida.mueve(0.01, cam); S.sucio = true; foco.set(INI.x, suelo.alto(INI.x, INI.z), INI.z); sombrea(true); co.llena(cam); if (particulas) particulas.mueve(0, cam); if (final) { dibuja(); final.adapta() } dibuja(); J.foto = (x, y, z, a, t, h, fov) => { if (h) J.ponHora(h); cam.position.set(x, y, z); cam.rotation.set(t, a, 0, 'YXZ'); if (fov) { cam.fov = fov; cam.updateProjectionMatrix() } cam.updateMatrixWorld() } }
// Lo que se prepara para la noche no puede estorbar a quien está pulsando botones: espera a que lleve cinco segundos sin tocar nada, salvo que ya esté oscureciendo
let tocado = performance.now(); for (const n of ['pointerdown', 'keydown', 'wheel']) addEventListener(n, () => { tocado = performance.now() }, { passive: true, capture: true })
const calma = async () => { do await new Promise(s => setTimeout(s, U.uNoche.value < 0.3 ? 600 : 100)); while (document.hidden || cubre.tapado || (U.uNoche.value < 0.3 && performance.now() - tocado < 5000)) }
clearInterval(lento); J.listo = te.listo = true; ui.carga(1); ui.preparado(); if (!FOTO) suelos().catch(() => {}).then(pena).catch(() => {}).then(fotos).catch(() => {}).then(() => rayos && rayos.prepara(calma)).catch(() => {}).then(() => preparaLlanas(r, cam, calma)).catch(() => {})
if (vuelta && !FOTO) J.empieza('libre', { x: vuelta[0], z: vuelta[1], g: vuelta[2], h: vuelta[3] }); else if (Q.has('ir') && !FOTO) { const l = ui.lugar(Q.get('ir')); if (l) J.empieza('libre', l) }
document.addEventListener('visibilitychange', () => { J.parado = FOTO || document.hidden; son.calla(document.hidden || J.modo === 'portada'); if (document.hidden && J.modo === 'paseo') guia.apunta(); ta = performance.now() })
window.prueba = { J, estado: () => ({ modo: J.modo, listo: J.listo, llamadas: final ? final.cuenta[0] : r.info.render.calls, tri: final ? final.cuenta[1] : r.info.render.triangles, todas: r.info.render.calls, geo: r.info.memory.geometries, tex: r.info.memory.textures, prog: r.info.programs.length, js: +med.js.toFixed(2), ms: med.ms, pr, mb: +(te.mb / 1e6).toFixed(1), cerca: te.c.size, lejos: te.L.size, copias: co.vistas, sombras: S.hechas, p: cam.position.toArray().map(v => +v.toFixed(1)), falta: te.falta(120), hora: +J.hora.toFixed(2) }) }
