// Polvo de los coches, humo de cocinas y barcos, rociones en las rocas y motas al contraluz. Cada cosa, una sola llamada; el movimiento va en el vértice (particulas/glsl.js) y aquí sólo se apunta dónde nace cada nube de polvo.
import * as T from 'three'
import { U } from './material.js'
import { NUBE_V, NUBE_F, MOTA_V, MOTA_F } from './particulas/glsl.js'
import { COCINAS, HORNOS, GRUA, ESCAPE, ROMPE } from './particulas/sitios.js'
// cuánto humo hay según la hora: cocinas (desayuno, comida y cena), barcos (al salir y al volver), grúa (horas de trabajo) y hornos de pan
const HORAS = [[[5.3, 0.1], [6.6, 0.55], [8, 0.6], [9.5, 0.25], [11.8, 0.7], [13, 1.2], [14.6, 1.1], [15.6, 0.3], [18.4, 0.3], [19.8, 1], [21.25, 1.1]], [[5.3, 1], [7.5, 1.1], [9, 0.6], [17, 0.6], [18.6, 1], [21.25, 0.7]], [[7, 0], [7.8, 1.2], [13.4, 1.2], [14, 0.3], [15.6, 0.3], [16, 1.2], [19, 1.2], [19.6, 0]], [[5.3, 0.8], [6.5, 1.2], [10.5, 1.2], [12.5, 0.9], [15, 0.2], [18, 0.4], [20, 0.8]]]
const segun = (L, h) => { let i = L.length - 1; while (i && L[i][0] > h) i--; const a = L[i]; const b = L[i + 1]; return b ? a[1] + (b[1] - a[1]) * Math.max(0, h - a[0]) / (b[0] - a[0]) : a[1] }
const suerte = i => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s) } // siempre la misma: las fotos salen iguales
const VIDA = 5.3; const LEJOS = 130 // lo que dura el polvo (s) y hasta dónde se levanta (m)
export class Particulas {
  constructor (J, movil) {
    this.J = J; this.movil = movil; this.nivel = 0; this.tam = new T.Vector2(); this.antes = new T.Vector3(1e9, 0, 0); this.n = 0; this.t0 = -99
    // tarjeta de ocho lados: la quinta parte menos de píxeles vacíos que un cuadrado
    const P = []; const I = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4; P.push(Math.sin(a) * 1.0824, Math.cos(a) * 1.0824, 0); if (i > 1) I.push(0, i, i - 1) } this.p = new T.Float32BufferAttribute(P, 3); this.i = I
    const mat = (v, f, u) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...U, ...u }, vertexShader: v, fragmentShader: f, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }) // la lámina ya está revelada y su alfa dice dónde hay cielo: no se toca
    this.suma = (o, orden) => { o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = orden; o.userData.sinSombra = 1; o.visible = false; J.e.add(o); return o }
    this.uHumo = { value: new T.Vector4() }; const nube = (tipo, n, k, lejos) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); const b = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', this.p); g.setIndex(this.i); g.setAttribute('a', a); g.setAttribute('b', b); g.instanceCount = n; const c = new T.Vector3(k, 1, lejos); const o = this.suma(new T.Mesh(g, mat(NUBE_V, NUBE_F, { uTipo: { value: tipo }, uHumo: this.uHumo, uCorte: { value: c } })), 7.4 + tipo * 0.1); return { a, b, g, c, o, n } }
    this.np = movil ? 130 : 380; this.polvo = nube(0, this.np, 0, LEJOS + 30); this.polvo.a.setUsage(T.DynamicDrawUsage); this.polvo.b.setUsage(T.DynamicDrawUsage); this.polvo.a.array.fill(-1e6); this.coches = []; this.crios = []
    const F = this.focos(movil); this.K = movil ? 9 : 11; this.humo = nube(1, F.length * this.K, this.K, 1500); this.nf = F.length
    for (let k = 0; k < this.K; k++) F.forEach((f, i) => { const j = (k * F.length + i) * 4; this.humo.a.array.set([f[0], f[1], f[2], suerte(i)], j); this.humo.b.array.set([k, f[3], f[4], f[5]], j) }) // por bocanadas: con menos instancias se quitan bocanadas, no chimeneas
    this.ns = movil ? 14 : 44; this.roca = nube(2, this.ns * 6, 0, 420); this.cercanas = Array.from({ length: ROMPE.length / 3 }, (_, i) => ({ i, d: 0 })); this.pr = new T.Vector3(1e9, 0, 0)
    this.nm = movil ? 110 : 420; const M = new Float32Array(this.nm * 4); for (let i = 0; i < M.length; i++) M[i] = suerte(i * 1.37 + 9); const g = new T.InstancedBufferGeometry(); g.setAttribute('position', this.p); g.setIndex(this.i); g.setAttribute('a', new T.InstancedBufferAttribute(M, 4)); this.uMotas = { value: new T.Vector3() }; this.motas = this.suma(new T.Mesh(g, mat(MOTA_V, MOTA_F, { uMotas: this.uMotas })), 7.7)
    this.tierra()
  }

  focos (movil) { // todo lo que echa humo: [x, y, z, clase, tamaño, a partir de qué actividad]
    const o = []; COCINAS.forEach((q, i) => { if (!movil || i < 14) o.push([...q, 0, i < 3 ? 1.25 : 0.8 + 0.35 * suerte(i + 50), i < 4 ? 0.02 : 0.08 + 0.85 * suerte(i + 20)]) }); for (const q of HORNOS) o.push([...q, 3, 0.9, 0.15]); o.push([...GRUA, 2, 1.5, 0.2])
    let n = 0; for (const t of this.J.co.t.values()) { const q = ESCAPE[t.id.split(':')[0]]; if (!q) continue; for (const v of t.din) { const fila = Math.abs(v.g0 + 2.58) < 0.35 && v.x < 1000; if (fila && (movil || n++ % 5)) continue; const s = Math.sin(v.g0) * v.e; const c = Math.cos(v.g0) * v.e; o.push([v.x + c * q[0] + s * q[2], v.y0 + q[1] * v.e, v.z - s * q[0] + c * q[2], 1, /^vel/.test(t.id) ? 2.1 : 1, fila ? 0.7 : 0.1]) } } // los abarloados al muelle tienen la máquina parada, menos alguno a la hora de salir
    return o }

  tierra () { // de día y en verano, el asfalto tiene polvo donde desembocan las calles de tierra: rejilla de 4 m con lo que cae cerca de alguna
    const w = this.gw = 520; this.gr = new Uint8Array(w * w); for (const c of this.J.vida.calles) { if (c.t === 'asf') continue; const r = c.w / 2 + 4; for (let i = 1; i < c.p.length; i++) { const [x0, z0] = c.p[i - 1]; const [x1, z1] = c.p[i]; const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 3) || 1; for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n; const z = z0 + (z1 - z0) * k / n; for (let v = Math.floor((z - r + 700) / 4); v <= (z + r + 700) / 4; v++) for (let u = Math.floor((x - r + 700) / 4); u <= (x + r + 700) / 4; u++) if (u >= 0 && v >= 0 && u < w && v < w) this.gr[v * w + u] = 1 } } } }

  suelta (w) { const c = w.cal; if (!c) return 0; if (c.t !== 'asf') return 1; const u = Math.floor((w.x + 700) / 4); const v = Math.floor((w.z + 700) / 4); if (u >= 0 && v >= 0 && u < this.gw && v < this.gw && this.gr[v * this.gw + u]) return 0.32; return /^(Carretera|Bajada|Camino)/.test(c.n) ? 0.22 : 0.07 } // cuánto polvo hay donde pisa: calle de tierra, boca de una de ellas, carretera sin bordillo, asfalto

  echa (x, y, z, vx, vz, tam, cuanto, t) { if (cuanto < 0.04) return; const i = this.n * 4; const A = this.polvo.a.array; const B = this.polvo.b.array; A[i] = x; A[i + 1] = y; A[i + 2] = z; A[i + 3] = t; B[i] = vx; B[i + 1] = vz; B[i + 2] = tam; B[i + 3] = Math.min(1, cuanto); this.n = (this.n + 1) % this.np; if (t > this.t0) this.t0 = t; this.nuevas = true }
  rueda (w, x, z, po, t) { const lado = this.par ? 1 : -1; this.par = !this.par; const s = Math.sin(w.g); const c = Math.cos(w.g); const v = Math.min(1.2, w.v / 6); const q = suerte(this.n + t); const g = w.tipo === 'camion' ? 1.4 : 1; this.echa(x - s * 1.35 + c * 0.62 * lado, w.y, z - c * 1.35 - s * 0.62 * lado, s * w.v * 0.24 + c * lado * (0.3 + 0.5 * q), c * w.v * 0.24 - s * lado * (0.3 + 0.5 * q), (0.55 + 0.35 * po + 0.3 * q) * g, po * v * Math.sqrt(v) * 1.05 * g, t) }

  estela () { // en una foto fija, o al llegar de golpe a otro sitio, el polvo ya tiene que estar en el aire: se rehace hacia atrás por la calle
    this.polvo.a.array.fill(-1e6); this.n = 0; this.nuevas = true; const p = this.J.cam.position; const t = U.uT.value; const N = this.J.vida.nudos
    for (const w of this.J.vida.rueda) { if (w.no || !(w.v > 0.5) || Math.hypot(w.x - p.x, w.z - p.z) > LEJOS) continue; const a = N[w.a]; const l = Math.min(w.v * VIDA * 0.9, Math.hypot(w.x - a.x, w.z - a.z)); const po = this.suelta(w); const s = Math.sin(w.g); const c = Math.cos(w.g); for (let d = l; d > 0; d -= this.paso) this.rueda(w, w.x - s * d, w.z - c * d, po, t - d / w.v) } }

  mueve (dt, cam) {
    const { J, nivel } = this; const p = cam.position; const t = U.uT.value; const h = J.hora; const { vida } = J; const { hay } = J.suelo; const alto = hay ? p.y - J.suelo.alto(p.x, p.z) : 0
    // polvo
    this.paso = (this.movil ? 1.05 : 0.55) * (1 + nivel * 0.8); if (dt === 0 || this.antes.distanceToSquared(p) > 3600) this.salto = true; this.antes.copy(p); if (this.salto && hay && vida.rueda.length) { this.salto = false; this.estela() }
    if (dt > 0 && hay && alto < 70) { for (let i = 0; i < vida.rueda.length; i++) { const w = vida.rueda[i]; const k = this.coches[i] ||= { x: 0, z: 0, s: 0, po: 0, no: true }; if (w.no || Math.hypot(w.x - p.x, w.z - p.z) > LEJOS) { k.no = true; continue } const d = k.no ? 9 : Math.hypot(w.x - k.x, w.z - k.z); k.x = w.x; k.z = w.z; if (d > 3) { k.no = false; k.s = 0; k.po = this.suelta(w); continue } k.po += (this.suelta(w) - k.po) * Math.min(1, dt * 1.6); k.s += d; while (k.s > this.paso) { k.s -= this.paso; this.rueda(w, w.x, w.z, k.po, t) } }
      for (let i = 0; i < vida.partidos.length; i++) { const m = vida.partidos[i]; const v = m.n[m.q]; if (!v || v.no || Math.hypot(v.x - p.x, v.z - p.z) > 45) continue; const u = Math.hypot(v.vx, v.vz); this.crios[i] = (this.crios[i] || 0) + (u > 1 ? u * dt : 0); if (this.crios[i] > 1.3) { this.crios[i] = 0; this.echa(v.x, v.y, v.z, v.vx * 0.2, v.vz * 0.2, 0.3, 0.16, t) } } } // y un poco, el que corre tras el balón
    const D = this.polvo; if (this.nuevas) { this.nuevas = false; D.a.needsUpdate = D.b.needsUpdate = true } D.o.visible = t - this.t0 < VIDA && t >= this.t0 - 0.01
    if (D.o.visible) { const A = D.a.array; const B = D.b.array; const m = cam.matrixWorld.elements; let s = 0; for (let i = 0; i < A.length; i += 4) { if (t - A[i + 3] > VIDA) continue; const dx = A[i] - p.x; const dz = A[i + 2] - p.z; if (m[8] * dx + m[10] * dz > 0) continue; const r = B[i + 2] * 1.3; const q = r * r / (dx * dx + dz * dz + 1); if (q < 0.17) s += q } const k = Math.min(1, 1.3 / (s + 0.001)); D.c.y += (k - D.c.y) * (dt ? Math.min(1, dt * 3) : 1) } // techo de píxeles: si entre todas taparían más de pantalla y media, se ralea el polvo
    // humo
    for (let i = 0; i < 4; i++) this.uHumo.value.setComponent(i, segun(HORAS[i], h)); const K = this.humo.c.x = Math.max(4, Math.round(this.K * (1 - nivel * 0.28))); this.humo.g.instanceCount = K * this.nf; this.humo.o.visible = true
    // rociones: sólo los de las rocas más cercanas
    if (this.pr.distanceToSquared(p) > 400) { this.pr.copy(p); for (const q of this.cercanas) q.d = Math.hypot(ROMPE[q.i * 3] / 10 - p.x, p.y, ROMPE[q.i * 3 + 1] / 10 - p.z); this.cercanas.sort((a, b) => a.d - b.d); this.moja() } this.roca.o.visible = this.cercanas[0].d < 420; this.roca.g.instanceCount = this.ns * (nivel > 1 ? 2 : 6)
    // motas: con el sol bajo y a pie de calle
    const S = U.uSol.value.y; const k = (nivel > 1 ? 0 : 1) * Math.max(0, Math.min(1, (0.56 - S) / 0.3)) * Math.max(0, Math.min(1, (U.uSolCol.value.x - 0.2) / 1.2)) * Math.max(0, Math.min(1, (9 - alto) / 4)); this.motas.visible = k > 0.01; if (this.motas.visible) { const y = J.r.getDrawingBufferSize(this.tam).y * (J.final ? J.final.esc : 1); this.uMotas.value.set(k, y * 0.5 * cam.projectionMatrix.elements[5], Math.max(1.6, y / 400)); this.motas.geometry.instanceCount = nivel ? this.nm >> 1 : this.nm }
  }

  moja () { const { a, b } = this.roca; for (let j = 0; j < this.ns; j++) { const { i } = this.cercanas[j]; const x = ROMPE[i * 3] / 10; const z = ROMPE[i * 3 + 1] / 10; const bloques = (x > 1130 && z < -190) || (x > 800 && x < 950 && z > -190 && z < -70) ? 2.1 : 0.6 // en el dique y el espigón, los bloques sobresalen de la orilla del plano
    for (let k = 0; k < 6; k++) { const o = (k * this.ns + j) * 4; a.array[o] = x; a.array[o + 1] = 0.05; a.array[o + 2] = z; a.array[o + 3] = suerte(i); b.array[o] = ROMPE[i * 3 + 2] / 10; b.array[o + 1] = k; b.array[o + 2] = 0.9 + 0.7 * suerte(i + 300); b.array[o + 3] = bloques } } a.needsUpdate = b.needsUpdate = true }
}
