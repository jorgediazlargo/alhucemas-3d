// Sombras fijas: dos mapas que sólo se vuelven a dibujar cuando cambias de sitio o de hora. Nunca tiemblan al andar.
import * as T from 'three'
import { U, mTodo, mHojaF } from './material.js'
const inv = new T.Matrix4(); const rot = new T.Matrix4(); const B = new T.Matrix4()
export class Sombras {
  constructor (r, movil) {
    this.r = r; this.t = movil ? [1536, 1024] : [3072, 2048]; this.m = movil ? [70, 420] : [95, 620]; this.hechas = 0; this.sucio = true; this.antes = null; this.cada = movil ? 3 : 1; this.n = 0
    this.s = [0, 1].map(i => { const t = new T.WebGLRenderTarget(this.t[i], this.t[i], { depthTexture: new T.DepthTexture(this.t[i], this.t[i], T.UnsignedIntType), minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RedFormat }); t.depthTexture.compareFunction = T.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = T.LinearFilter; const c = new T.OrthographicCamera(-1, 1, 1, -1, 10, 3000); return { t, c, p: new T.Vector3(1e9, 0, 0), sucio: true } })
    U.tS0.value = this.s[0].t.depthTexture; U.tS1.value = this.s[1].t.depthTexture; U.uTexS.value.set(1 / this.t[0], 1 / this.t[1])
  }

  sol () { this.s[0].hora = this.s[1].hora = true; this.nSol = this.n } // ha cambiado la hora: se rehacen a saltos de medio grado, y otra vez cuando el sol se para
  toca (x, z, r) { this.s.forEach((q, i) => { if (Math.hypot(x - q.p.x, z - q.p.z) < this.m[i] * 1.2 + r) q.sucio = true }) } // ha llegado un trozo de pueblo
  actualiza (escena, foco, fuerza) {
    let hecho = false; const todo = this.sucio || fuerza; this.n++; this.gira = !this.gira; const noche = U.uSolCol.value.x + U.uSolCol.value.y < 0.001
    for (const i of this.gira ? [0, 1] : [1, 0]) {
      const q = this.s[i]; const lejos = Math.hypot(foco.x - q.p.x, foco.z - q.p.z) > this.m[i] * 0.38 || Math.abs(foco.y - q.p.y) > 45
      if (noche) { q.sucio ||= todo; continue } // sin sol no hay sombras que dibujar
      const hora = q.hora && (!q.v || q.v.angleTo(U.uSol.value) > (i ? 0.013 : 0.008) || this.n - this.nSol > 12)
      if (!todo) { if (hecho || !(lejos || q.sucio || hora)) continue; if (!lejos && !hora && this.n % this.cada) continue } // una por fotograma
      hecho = true; q.sucio = q.hora = false; (q.v ||= new T.Vector3()).copy(U.uSol.value); this.dibuja(escena, foco, i)
    }
    this.sucio = false; return hecho
  }

  dibuja (escena, foco, i) {
    const q = this.s[i]; const M = this.m[i]; const c = q.c; const paso = 2 * M / this.t[i]; q.p.copy(foco); if (this.antes) this.antes(foco, M, i)
    c.left = c.bottom = -M; c.right = c.top = M; c.near = 10; c.far = 2600; c.updateProjectionMatrix(); c.position.copy(U.uSol.value).multiplyScalar(1200); c.up.set(0, 1, 0); c.lookAt(0, 0, 0); c.updateMatrixWorld()
    const p = foco.clone().applyMatrix4(inv.copy(c.matrixWorld).invert()); p.x = Math.round(p.x / paso) * paso; p.y = Math.round(p.y / paso) * paso; p.z = 0; c.position.add(p.applyMatrix4(rot.extractRotation(c.matrixWorld))); c.updateMatrixWorld()
    // la sombra lejana se dibuja con el pueblo de lejos (diez veces menos triángulos): las teselas de cerca se esconden si su grupo lejano ya ha llegado
    const quita = []; const pon = []; const rango = []; const G = i ? escena.children.filter(o => o.userData.lejos && o.userData.todo) : []; for (const o of G) { rango.push(o, o.geometry.drawRange.count, o.visible); o.visible = true; o.geometry.setDrawRange(0, o.userData.todo) }
    const cubierta = o => o.isMesh && (o.material === mTodo || o.material === mHojaF) && !o.userData.lejos && !o.userData.sinSombra && G.some(g => Math.abs(g.position.x - o.position.x) < 192 && Math.abs(g.position.z - o.position.z) < 192)
    for (const o of escena.children) { if (!o.isMesh || !o.visible) continue; if (i && cubierta(o)) { quita.push(o); o.visible = false; continue } const s = o.material.userData && o.material.userData.sombra; if (!s || o.userData.sinSombra) { quita.push(o); o.visible = false } else { pon.push(o, o.material); o.material = s } }
    const a = this.r.autoClear; this.r.autoClear = true; this.r.setRenderTarget(q.t); this.r.clear(); this.r.render(escena, c); this.r.setRenderTarget(null); this.r.autoClear = a
    for (let k = 0; k < pon.length; k += 2) pon[k].material = pon[k + 1]; for (const o of quita) o.visible = true; for (let k = 0; k < rango.length; k += 3) { rango[k].geometry.setDrawRange(0, rango[k + 1]); rango[k].visible = rango[k + 2] }
    B.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5 - (i ? 0.0004 : 0.00006), 0, 0, 0, 1); U['mS' + i].value.copy(B).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); this.hechas++
  }
}
