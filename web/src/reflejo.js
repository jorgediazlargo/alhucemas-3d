// Lo que el mar refleja además del cielo: el pueblo visto del revés, desde debajo del agua.
import * as T from 'three'
import { U, mTodo, mCopias, mCopia, mGente, mHoja, mHojaF, allana, repon } from './material.js'
import { creaCascos } from './mar.js'
const V = new T.Matrix4(); const S = new T.Matrix4().makeScale(1, -1, 1); const X = new T.Matrix4().makeScale(-1, 1, 1); const L = 384 // lado de un trozo lejano
const MENUDO = new Set(['gente', 'objetos', 'coches']) // lo que en el agua no se distingue: sesenta llamadas de dibujo menos en el puerto
const CERCA = 60 // más allá, o volando alto, el pueblo se refleja con los volúmenes de lejos
export class Reflejo {
  constructor (J, movil) {
    this.J = J; this.movil = movil; this.nivel = 0; this.u = J.mar ? J.mar.material.uniforms : null; this.fuerza = 0; this.ta = 0; this.visto = -1e9; this.n = 0; this.tam = new T.Vector2(); if (!this.u) return
    this.c = new T.PerspectiveCamera(); this.c.matrixAutoUpdate = this.c.matrixWorldAutoUpdate = false; this.p = new T.Vector4(); this.q = new T.Vector4(); this.quita = []; this.rango = []; this.hay = new Set()
    J.co.espejo = () => this.fuerza > 0 // las copias que sólo se ven en el agua (un mástil que se sale por arriba) también hay que mandarlas
    if (J.vida.barcas.length) J.e.add(creaCascos(J.vida.barcas, J.co))
    this.testigo(J.r.getContext())
  }

  // ¿Se ve mar de verdad, a menos de medio kilómetro? Se pregunta a la tarjeta con un disco invisible: con casas delante no pasa ni un punto y el reflejo no se dibuja
  testigo (gl) {
    const g = new T.CircleGeometry(450, 24).rotateX(-Math.PI / 2); const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, colorWrite: false, depthWrite: false, vertexShader: 'precision highp float; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(position.x+cameraPosition.x,0.0,position.z+cameraPosition.z,1.0); }', fragmentShader: 'precision mediump float; out vec4 sale; void main(){ sale=vec4(0.0); }' })
    const o = this.disco = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3.5; o.userData.sinSombra = 1; o.matrixAutoUpdate = false; const k = gl.createQuery(); let fase = 0 // 0 libre, 1 contando, 2 esperando respuesta
    o.onBeforeRender = () => { if (!fase) { gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, k); fase = 1 } }; o.onAfterRender = () => { if (fase === 1) { gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); fase = 2 } }
    this.mira = t => { if (fase === 2 && gl.getQueryParameter(k, gl.QUERY_RESULT_AVAILABLE)) { if (gl.getQueryParameter(k, gl.QUERY_RESULT)) this.visto = t; fase = 0 } }; this.J.e.add(o)
  }

  dibuja (r, e, cam) {
    if (!this.u) return; const t = performance.now(); const dt = Math.min(0.1, (t - this.ta) / 1000); this.ta = t; this.mira(t); const y = cam.position.y; const foto = this.J.modo === 'foto'
    const alto = Math.min(1, Math.max(0, (130 - y) / 50)) // desde muy alto casi no hay reflejo que ver
    const quiere = y > 0.15 && this.nivel < 2 && (foto || t - this.visto < 400) ? alto : 0
    this.fuerza = foto ? quiere : this.fuerza < quiere ? Math.min(quiere, this.fuerza + dt * 3) : Math.max(quiere, this.fuerza - dt * 3); this.u.uReflejo.value = this.fuerza
    if (this.fuerza <= 0 || y <= 0.15) { this.fuerza = this.u.uReflejo.value = 0; return }
    if (!foto && this.n++ & 1) return // uno sí y otro no: el mar busca en la lámina con la cámara con que se hizo, así que no tiembla
    this.camara(cam); this.lamina(r); this.escena(r, e, cam)
  }

  // La cámara del otro lado del espejo. Sale con izquierda y derecha cambiadas (si no, los triángulos quedarían del revés) y un poco más abierta, para que al ondularse no falte borde
  camara (cam) {
    const { c, p, q } = this; c.matrixWorld.multiplyMatrices(S, cam.matrixWorld).multiply(X); c.matrixWorldInverse.copy(c.matrixWorld).invert(); const P = c.projectionMatrix.copy(cam.projectionMatrix).elements; P[8] *= -0.92; P[9] *= 0.92; P[0] *= 0.92; P[5] *= 0.92
    // el plano de recorte es el agua (4 cm por debajo, para que no quede rendija en los cascos): matriz oblicua de Lengyel
    const m = c.matrixWorldInverse.elements; const a = m[4]; const b = m[5]; const d = m[6]; p.set(a, b, d, 0.04 - a * m[12] - b * m[13] - d * m[14])
    // el mar se mira con la matriz sin torcer y sin espejo: la dirección ya reflejada cae en su sitio
    this.u.uMR.value.multiplyMatrices(c.projectionMatrix, V.multiplyMatrices(X, cam.matrixWorldInverse))
    q.set((Math.sign(p.x) + P[8]) / P[0], (Math.sign(p.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); p.multiplyScalar(2 / p.dot(q)); P[2] = p.x; P[6] = p.y; P[10] = p.z + 1; P[14] = p.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
  }

  lamina (r) {
    const v = r.getDrawingBufferSize(this.tam); const k = Math.min(this.movil ? 0.34 : 0.5, (this.movil ? 460 : 1120) / Math.max(v.x, v.y)) * (this.nivel ? 0.7 : 1); const x = Math.max(8, Math.round(v.x * k)); const y = Math.max(8, Math.round(v.y * k)); if (this.t && this.t.width === x && this.t.height === y) return
    if (this.t) this.t.dispose(); this.t = new T.WebGLRenderTarget(x, y, { depthBuffer: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true }); this.u.tReflejo.value = this.t.texture; this.u.uTamR.value.set(x, y)
  }

  // Sólo entra lo construido: ni mar, ni cielo, ni manchas, ni partículas. Todo vuelve a su sitio al acabar
  escena (r, e, cam) {
    const { quita, rango, hay } = this; const te = this.J.te; const co = this.J.co; const p = cam.position; const alta = p.y > 25; const lujo = !this.movil && !this.nivel && !alta; const cerca = alta ? -1 : CERCA; quita.length = rango.length = 0; hay.clear()
    const clave = o => (Math.floor(o.position.x / L) + 500) * 1000 + Math.floor(o.position.z / L); const dist = o => te.dist(Math.floor(o.position.x / L) * L, Math.floor(o.position.z / L) * L, L, p); const fin = lujo || alta && !this.movil ? 1600 : 900 // los montes del fondo llegan aparte, en el horizonte
    for (const o of e.children) if (o.userData.lejos && o.userData.todo) { const d = dist(o); if (d <= cerca) continue; hay.add(clave(o)); rango.push(o, o.geometry.drawRange.count, o.visible); o.visible = d < fin; o.geometry.setDrawRange(0, o.userData.todo) }
    for (const o of e.children) { if (!o.visible) continue; const m = o.material; const vale = m === mTodo || m === mCopia || m === mCopias || m === mHojaF || (m === mHoja || m === mGente) && lujo || o === co.halos; if (!vale || MENUDO.has(o.userData.d) || (m === mTodo || m === mHojaF) && !o.userData.lejos && !o.userData.sinSombra && hay.has(clave(o))) { quita.push(o); o.visible = false } }
    const post = U.uPost.value; U.uPost.value = 1; const a = r.getClearAlpha(); r.setClearAlpha(0); r.setRenderTarget(this.t); r.clear(); allana(e); r.render(e, this.c); repon(); r.setRenderTarget(null); r.setClearAlpha(a); U.uPost.value = post
    for (const o of quita) o.visible = true; for (let k = 0; k < rango.length; k += 3) { rango[k].geometry.setDrawRange(0, rango[k + 1]); rango[k].visible = rango[k + 2] }
  }
}
