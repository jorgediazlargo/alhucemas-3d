// El pueblo por trozos: cerca de ti, todo el detalle; más lejos, sólo volúmenes. Se baja lo que hace falta según andas.
import * as T from 'three'
import { mTodo, mHojaF } from './material.js'
import { cuenta } from './trozos.js'
export class Bajador { // reparte los encargos entre los obreros, varios a la vez (con el CDN frío lo que tarda es la espera, no los bytes); lo urgente, antes
  constructor (n = 2, aLaVez = 8) { this.max = Math.ceil(aLaVez / n); this.o = Array.from({ length: n }, () => { const w = new Worker(new URL(window.OBRERO || 'obrero.js', document.baseURI)); w.onmessage = e => this.llega(w, e.data); w.n = 0; return w }); this.cola = []; this.v = new Map(); this.k = 0 }
  pide (url, modo = 'tesela', avisa = true, orden = 0, de = null) { return new Promise((ok, mal) => { const q = { k: ++this.k, url: new URL(url, document.baseURI).href, modo, avisa, orden, de, ok, mal }; this.cola.push(q); this.anda() }) }
  anda () { while (this.cola.length) { const w = this.o.reduce((a, b) => b.n < a.n ? b : a); if (w.n >= this.max) return; let m = 0; this.cola.forEach((q, i) => { if (q.orden < this.cola[m].orden) m = i }); const q = this.cola.splice(m, 1)[0]; this.v.set(q.k, q); w.n++; w.postMessage({ k: q.k, url: q.url, modo: q.modo, avisa: q.avisa }) } }
  reordena (f) { this.cola = this.cola.filter(q => { const o = q.de ? f(q.de) : q.orden; if (o === null) { q.mal(Error('ya no hace falta')); return false } q.orden = o; return true }) } // al saltar de sitio, lo que se quedó atrás deja paso
  llega (w, d) { if ('suma' in d) { cuenta.bajado += d.suma; cuenta.mueve && cuenta.mueve(); return } w.n--; const q = this.v.get(d.k); this.v.delete(d.k); d.error ? q.mal(Error(d.error)) : q.ok(d.cab || d.b); this.anda() }
}
export function geo (q, esc = 256, guarda) {
  const g = new T.BufferGeometry(); const a = (n, d, s, k) => { const t = new T.BufferAttribute(d, s, k); t.onUpload(function () { this.array = null }); g.setAttribute(n, t) }
  const b = q.bb; g.boundingBox = new T.Box3(new T.Vector3(b[0], b[1], b[2]).multiplyScalar(esc === 1 ? 1 / 256 : 1), new T.Vector3(b[3], b[4], b[5]).multiplyScalar(esc === 1 ? 1 / 256 : 1)); g.boundingSphere = g.boundingBox.getBoundingSphere(new T.Sphere())
  a('position', q.pos, 4, false); a('normal', q.nor, 4, true); a('color', q.col, 4, true); a('uv', q.uv, 2, false); const x = new T.BufferAttribute(guarda ? q.ind.slice() : q.ind, 1); if (!guarda) x.onUpload(function () { this.array = null }); g.setIndex(x); g.setDrawRange(0, q.i); if (q.np && !q.hoja) grupos(g, q.tr ? q.np.reduce((a, b) => a.map((v, i) => v + b[i])) : q.np); return g
}
export function grupos (g, n) { g.clearGroups(); let i = 0; n.forEach((l, k) => { if (l) g.addGroup(i, l, k); i += l }) } // cada parte (partes.js), con su programa
export function pon (q, esc = 256, guarda) { const m = new T.Mesh(geo(q, esc, guarda), q.hoja ? mHojaF : mTodo); m.scale.setScalar(1 / esc); m.position.fromArray(q.o); m.updateMatrixWorld(true); m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; return m }
export class Teselas {
  constructor (escena, ind, baja, { base, radio, lejos, nombre }) { Object.assign(this, { e: escena, ind, baja, base, radio, lejos, R: nombre || (n => n) }); this.t = ind.t; this.c = new Map(); this.L = new Map(); this.f = new T.Vector3(1e9, 0, 0); this.cambio = null; this.mb = 0; this.tri = 0 }
  dist (x, z, l, p) { return Math.hypot(Math.max(x - p.x, 0, p.x - x - l), Math.max(z - p.z, 0, p.z - z - l)) }
  actualiza (p, fuerza) { // p: dónde está la cámara
    if (!fuerza && this.f.distanceToSquared(p) < 36) return; this.f.copy(p); const T0 = this.t; const h = Math.max(0, p.y - (this.suelo ? this.suelo.alto(p.x, p.z) : 0)); const R = Math.sqrt(Math.max(60 * 60, this.radio ** 2 - Math.max(0, h - 20) ** 2 * 1.4)); this.Ra = R
    const q = Math.ceil((this.radio + 80) / T0); const ci = Math.floor(p.x / T0); const cj = Math.floor(p.z / T0); const v = []
    for (let i = ci - q; i <= ci + q; i++) for (let j = cj - q; j <= cj + q; j++) { const k = i + ',' + j; const m = this.ind.cerca[k]; if (!m) continue; const d = this.dist(i * T0, j * T0, T0, p); if (d < R) v.push([d, k, i, j]) }
    v.sort((a, b) => a[0] - b[0]); for (const [d, k, i, j] of v) if (!this.c.has(k)) { const o = { x: i, z: j, est: 1, m: [] }; this.c.set(k, o); this.trae(k, o, d) }
    for (const [k, o] of this.c) if (this.dist(o.x * T0, o.z * T0, T0, p) > R + 50) { this.quita(k, o) }
    this.baja.reordena(o => this.c.get(o.x + ',' + o.z) === o ? this.dist(o.x * T0, o.z * T0, T0, p) : null)
    for (const g of this.ind.lejos) { const l = T0 * 4; const d = this.dist(g.x - l / 2, g.z - l / 2, l, p); const o = this.L.get(g.f); if (!o && d < this.lejos) { const n = { g, m: [], est: 1 }; this.L.set(g.f, n); this.traeL(g, n, d) } else if (o && o.est === 2 && d > this.lejos * 1.25 + 100) { for (const m of o.m) { this.e.remove(m); m.geometry.dispose() } this.L.delete(g.f) } }
  }
  async trae (k, o, d) { if (!this.listo && this.suma) this.suma(this.ind.cerca[k].b); try { const c = await this.baja.pide(this.base + this.R(`c_${o.x}_${o.z}.bin.gz`), 'tesela', !this.listo, d, o); if (this.c.get(k) !== o) return; o.pend = c } catch (e) { if (this.c.get(k) !== o) return; console.warn(e.message); if (this.c.get(k) === o) { this.c.delete(k); setTimeout(() => this.actualiza(this.f, true), 5000) } } }
  async traeL (g, o, d) { if (!this.listo && this.suma) this.suma(g.b); try { const c = await this.baja.pide(this.base + this.R(g.f), 'tesela', !this.listo, d + 60); if (this.L.get(g.f) !== o) return; o.pend = c } catch (e) { this.L.delete(g.f) } }
  sube () { // una por fotograma: así no hay tirones
    for (const o of this.L.values()) if (o.pend) { const c = o.pend; o.pend = null; for (const q of c.p) { const m = pon(q, 128, true); m.userData.lejos = 1; m.geometry.index.setUsage(T.DynamicDrawUsage); m.userData.ind = q.ind; m.userData.tr = q.tr; m.userData.np = q.hoja ? q.tr.map(t => [t[3]]) : q.np; this.e.add(m); o.m.push(m) } o.est = 2; this.tapa(o); this.avisa(o.g.x, o.g.z, 250); return true }
    let b = null; for (const o of this.c.values()) if (o.pend) { const d = this.dist(o.x * this.t, o.z * this.t, this.t, this.f); if (!b || d < b.d) b = { o, d } }
    if (!b) return false; const o = b.o; const c = o.pend; o.pend = null; for (const q of c.p) { const m = pon(q); this.e.add(m); o.m.push(m); this.mb += q.n * 20 + q.i * (q.n < 65536 ? 2 : 4) } o.est = 2; this.tapaDe(o); this.avisa((o.x + 0.5) * this.t, (o.z + 0.5) * this.t, 70); return true
  }
  previene (x, z) { const T0 = this.t; if (this.yendo || !this.listo) return false; const p = { x, z }; this.vistas ??= new Set(); let m = null; const ci = Math.floor(x / T0); const cj = Math.floor(z / T0); for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const k = i + ',' + j; if (!this.ind.cerca[k] || this.c.has(k) || this.vistas.has(k)) continue; const d = this.dist(i * T0, j * T0, T0, p); if (d < 50 && (!m || d < m.d)) m = { k, d, i, j } } if (!m) return true; this.vistas.add(m.k); this.yendo = true; fetch(this.base + this.R(`c_${m.i}_${m.j}.bin.gz`), { priority: 'low' }).then(r => r.arrayBuffer()).catch(() => {}).then(() => { this.yendo = false }); return false } // deja el trozo en la caché del navegador, de uno en uno
  avisa (x, z, r) { this.cambio && this.cambio(x, z, r) }
  quita (k, o) { for (const m of o.m) { this.e.remove(m); this.mb -= m.geometry.attributes.position.count * 20 + m.geometry.index.count * 2; m.geometry.dispose() } this.c.delete(k); if (o.est === 2) this.tapaDe(o) }
  tapaDe (o) { const f = `l_${Math.floor(o.x / 4)}_${Math.floor(o.z / 4)}.bin.gz`; const g = this.L.get(f); if (g && g.est === 2) this.tapa(g) }
  tapa (g) { // se queda lo que no está ya de cerca, junto por partes; las tapadas van al final: no se ven, pero la sombra lejana las usa
    for (const m of g.m) { const { ind, tr, np } = m.userData; const x = m.geometry.index; let n = 0; const tapa = tr.map(([a, b]) => { const c = this.c.get(a + ',' + b); return c && c.est === 2 }); const N = np[0].map(() => 0); const mete = (i, l) => { if (l) x.array.set(ind.subarray(i, i + l), n); n += l }
      const van = tr.map(t => t[2]); for (let p = 0; p < N.length; p++) tr.forEach((t, k) => { const l = np[k][p]; if (!tapa[k]) { mete(van[k], l); N[p] += l } van[k] += l })
      const ve = n; tr.forEach(([, , i, l], k) => { if (tapa[k]) mete(i, l) }); m.userData.todo = n; m.geometry.setDrawRange(0, ve); if (Array.isArray(m.material)) grupos(m.geometry, N); m.visible = ve > 0; x.needsUpdate = true } }
  falta (r, todo) { // lo de lejos cuenta poco, y al saltar de sitio sólo lo que se tiene delante
    let a = 0; for (const o of this.c.values()) if (o.est < 2 && this.dist(o.x * this.t, o.z * this.t, this.t, this.f) < r) a++; const l = this.t * 4; for (const o of this.L.values()) if (o.est < 2 && (todo || r > 300 || this.dist(o.g.x - l / 2, o.g.z - l / 2, l, this.f) < 90 + r * 4)) a += 0.2; return a }
}
