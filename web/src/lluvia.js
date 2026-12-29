// Por dónde corre el agua: el pueblo visto desde arriba, a plomo. Con eso cada punto de una pared sabe si tiene encima una cornisa, una repisa o un alero, y a cuánto: de ahí cuelgan los churretes (suelos/muro.glsl.js).
// Es fijo: sólo se rehace al andar unos metros o al llegar un trozo de pueblo.
import * as T from 'three'
import { U, mTodo } from './material.js'
import { sin } from './sin.js'
Object.assign(U, { tLluvia: { value: null }, uLluvia: { value: new T.Vector4(0, 0, 0, 0) }, uLluviaY: { value: new T.Vector2(0, 1) } }) // centro (x,z), 1/ancho, si vale; altura de arriba y grueso
const ALTO = 90
export class Lluvia {
  constructor (r, movil) {
    const L = movil ? 1024 : 2048; this.M = movil ? 36 : 52; this.r = r; this.p = new T.Vector3(1e9, 0, 0); this.n = 0
    this.t = new T.WebGLRenderTarget(L, L, { depthTexture: new T.DepthTexture(L, L, T.UnsignedShortType), minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RedFormat }); this.t.depthTexture.minFilter = this.t.depthTexture.magFilter = T.NearestFilter; U.tLluvia.value = this.t.depthTexture
    const M = this.M; this.c = new T.OrthographicCamera(-M, M, M, -M, 0, ALTO); this.c.rotation.set(-Math.PI / 2, 0, 0)
  }

  toca (x, z, l) { if (Math.hypot(x - this.p.x, z - this.p.z) < this.M * 1.5 + l) this.sucio = true }
  actualiza (escena, foco, ya) {
    if (sin('paredes')) return
    this.n++; if (!ya && !(Math.hypot(foco.x - this.p.x, foco.z - this.p.z) > 14 || (this.sucio && this.n % 30 === 0))) return
    this.sucio = false; const paso = 2 * this.M / this.t.width; this.p.set(Math.round(foco.x / paso) * paso, foco.y, Math.round(foco.z / paso) * paso); const { c, r } = this; c.position.set(this.p.x, foco.y + ALTO * 0.6, this.p.z); c.updateMatrixWorld()
    const fuera = []; const pon = []; for (const o of escena.children) { if (!o.visible || !o.isMesh) continue; if (o.material !== mTodo || o.userData.lejos) { fuera.push(o); o.visible = false } else { pon.push(o); o.material = mTodo.userData.sombra } }
    const a = r.autoClear; r.autoClear = true; r.setRenderTarget(this.t); r.clear(); r.render(escena, c); r.setRenderTarget(null); r.autoClear = a; for (const o of pon) o.material = mTodo; for (const o of fuera) o.visible = true
    U.uLluvia.value.set(this.p.x, this.p.z, 0.5 / this.M, 1); U.uLluviaY.value.set(c.position.y, ALTO)
  }
}
