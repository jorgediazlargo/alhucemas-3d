// Sombras fijas: dos mapas que sólo se vuelven a dibujar cuando cambias de sitio o de hora. Nunca tiemblan al andar.
import * as T from 'three'
import { U, mTodo, mHojaF } from './material.js'
import { MAPA } from './glsl/nubes/forma.js'
import { sin } from './sin.js'
const ANTES = sin('sombras'); const v4 = (...a) => ({ value: new T.Vector4(...a) })
Object.assign(U, { tSB: { value: null }, uSE0: v4(1, 1, 1, 0), uSE1: v4(1, 1, 1, 0), uSF0: v4(), uSF1: v4(), uSG: v4(), uSN: v4() })
const A3 = new T.Matrix3(); const G3 = new T.Vector3()
const inv = new T.Matrix4(); const rot = new T.Matrix4(); const B = new T.Matrix4()
export class Sombras {
  constructor (r, movil) {
    this.r = r; this.t = ANTES ? movil ? [1536, 1024] : [3072, 2048] : movil ? [1536, 1536] : [3072, 3072]; this.m = ANTES ? movil ? [70, 420] : [95, 620] : movil ? [70, 480] : [90, 640]; this.anda = ANTES ? [0.38, 0.38] : [0.16, 0.16]; this.alza = ANTES ? 45 : 18; this.nivel = 0; this.muestras = movil ? [8, 8, 4] : [12, 8, 4]; this.hechas = 0; this.sucio = true; this.antes = null; this.cada = movil ? 3 : 1; this.n = 0
    this.s = [0, 1].map(i => { const t = new T.WebGLRenderTarget(this.t[i], this.t[i], { depthTexture: new T.DepthTexture(this.t[i], this.t[i], T.UnsignedIntType), minFilter: T.NearestFilter, magFilter: T.NearestFilter, format: T.RedFormat }); t.depthTexture.compareFunction = T.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = T.LinearFilter; const c = new T.OrthographicCamera(-1, 1, 1, -1, 10, 3000); return { t, c, p: new T.Vector3(1e9, 0, 0), sucio: true } })
    U.tS0.value = this.s[0].t.depthTexture; U.tS1.value = this.s[1].t.depthTexture; U.uTexS.value.set(1 / this.t[0], 1 / this.t[1])
    if (!ANTES) this.bordes(movil)
  }

  // Al dibujar un mapa se busca, una sola vez, dónde hay cantos (saltos de hondura) y a qué altura están: con eso el sombreador sabe lo ancha que es la penumbra y dónde no hace falta mirar más
  bordes (movil) {
    const { r } = this; const n = this.nb = this.t[0] / 4; const alto = n + 256; const X = r.extensions; const flota = X.has('EXT_color_buffer_float') || X.has('EXT_color_buffer_half_float'); const op = { depthBuffer: false, type: flota ? T.HalfFloatType : T.UnsignedByteType, format: flota ? T.RGFormat : T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }
    // el sol mide 0,53 grados: 0,46 cm de radio por metro, aquí 2,6 veces más para que se note. Sin decimales en la tarjeta, borde parejo
    this.b0 = new T.WebGLRenderTarget(n, n, op); this.b = new T.WebGLRenderTarget(n * 2, alto, op); this.b.scissorTest = true; U.tSB.value = this.b.texture; this.flota = flota; U.uSN.value.set(flota ? 0.00463 * 2.6 : 0, n / alto, 6, 0.5 / n)
    const m = (u, f) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'in vec3 position; void main(){ gl_Position=vec4(position.xy,0.0,1.0); }', fragmentShader: 'precision highp float; precision highp int; uniform highp sampler2D t; out vec4 sale;' + f })
    this.mb0 = m({ t: { value: null }, e: { value: new T.Vector3() } }, `uniform vec3 e; void main(){ // e: metros de hondura, hondura del centro, salto que ya cuenta
  ivec2 c=ivec2(gl_FragCoord.xy)*4-1; ivec2 M=textureSize(t,0)-1; float z[36]; for(int i=0;i<36;i++) z[i]=(texelFetch(t,clamp(c+ivec2(i%6,i/6),ivec2(0),M),0).r-e.y)*e.x; vec2 s=vec2(0.0);
  for(int y=1;y<5;y++) for(int x=1;x<5;x++){ int i=y*6+x; float a=z[i]; for(int k=1;k<7;k+=5){ float p=z[i-k],q=z[i+k]; float w=clamp((abs(p+q-2.0*a)-e.z)/(6.0*e.z),0.0,1.0); s+=vec2(min(a,min(p,q)),1.0)*w; } }
  sale=vec4(s,0.0,1.0); }`)
    this.mb1 = m({ t: { value: this.b0.texture }, e: { value: new T.Vector2() } }, `uniform vec2 e; void main(){ // e: columna de este mapa, lado
  vec2 u=gl_FragCoord.xy-vec2(e.x,0.0); vec2 s=vec2(0.0); for(int y=0;y<4;y++) for(int x=0;x<4;x++){ vec2 d=vec2(x,y)*2.0-3.0; s+=texture(t,(u+d)/e.y).rg*(1.0-0.85*min(length(d)/4.3,1.0)); } sale=vec4(s/16.0,0.0,1.0); }`)
    // La forma de las nubes: 10 km que se repiten, con un punto de más en cada borde para que no haya costura
    const mn = m({ t: { value: null }, e: { value: n } }, `uniform float e;${MAPA}void main(){ sale=vec4(mapaNube(fract((gl_FragCoord.xy-vec2(0.0,e)-1.0)/254.0)),0.0,0.0,1.0); }`)
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.bo = new T.Mesh(g, this.mb0); this.bo.frustumCulled = false; this.be = new T.Scene(); this.be.add(this.bo); this.bc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.b.viewport.set(0, n, 256, 256); this.b.scissor.set(0, n, 256, 256); this.pinta(mn, this.b); mn.dispose()
  }

  pinta (m, t) { const a = this.r.autoClear; this.r.autoClear = false; this.bo.material = m; this.r.setRenderTarget(t); this.r.render(this.be, this.bc); this.r.setRenderTarget(null); this.r.autoClear = a }
  canto (i, e) { // la textura de hondura se compara siempre (sombreador) menos aquí, que se lee tal cual
    const { r, nb: n } = this; const gl = r.getContext(); const t = this.s[i].t.depthTexture; const pon = (c, f) => { r.state.bindTexture(gl.TEXTURE_2D, r.properties.get(t).__webglTexture); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f) }
    pon(gl.NONE, gl.NEAREST); const u = this.mb0.uniforms; u.t.value = t; u.e.value.set(1 / e.z, e.w, 0.5 / (this.t[i] * e.x)); this.pinta(this.mb0, this.b0); pon(gl.COMPARE_REF_TO_TEXTURE, gl.LINEAR); u.t.value = null
    this.mb1.uniforms.e.value.set(i * n, n); this.b.viewport.set(i * n, 0, n, n); this.b.scissor.set(i * n, 0, n, n); this.pinta(this.mb1, this.b)
  }

  sol () { this.s[0].hora = this.s[1].hora = true; this.nSol = this.n } // ha cambiado la hora: se rehacen a saltos de medio grado, y otra vez cuando el sol se para
  toca (x, z, r) { this.s.forEach((q, i) => { if (Math.hypot(x - q.p.x, z - q.p.z) < this.m[i] * 1.2 + r) q.sucio = true }) } // ha llegado un trozo de pueblo
  actualiza (escena, foco, fuerza) {
    let hecho = false; const todo = this.sucio || fuerza; this.n++; this.gira = !this.gira; const noche = U.uSolCol.value.x + U.uSolCol.value.y < 0.001
    U.uSN.value.z = this.muestras[this.nivel]
    if (!ANTES) for (let i = 0; i < 2; i++) { // cada mapa vale hasta donde llega aunque quede por rehacer: al rehacerlo no cambia nada de lo que se ve
      const M = this.m[i]; const R = M * (1 - this.anda[i]); U['uSF' + i].value.set(foco.x, foco.z, R * (i ? 0.8 : 0.74), R * 0.97)
    }
    for (const i of this.gira ? [0, 1] : [1, 0]) {
      const q = this.s[i]; const lejos = Math.hypot(foco.x - q.p.x, foco.z - q.p.z) > this.m[i] * this.anda[i] || Math.abs(foco.y - q.p.y) > (i ? 45 : this.alza)
      if (noche) { q.sucio ||= todo; continue } // sin sol no hay sombras que dibujar
      if (q.basto && this.n - q.nu > 25) q.sucio = true
      const hora = q.hora && (!q.v || q.v.angleTo(U.uSol.value) > (i ? 0.013 : 0.008) || this.n - this.nSol > 12)
      if (!todo) { if (hecho || !(lejos || q.sucio || hora)) continue; if (!lejos && !hora && this.n % this.cada) continue } // una por fotograma
      hecho = true; q.sucio = q.hora = false; (q.v ||= new T.Vector3()).copy(U.uSol.value); q.basto = !!i && !ANTES && !todo && this.n - q.nu < 25; q.nu = this.n; this.dibuja(escena, foco, i, !ANTES && !q.basto)
    }
    if (this.flota && !noche) for (let i = 0; i < 2; i++) { const q = this.s[i]; if (!q.v) continue; G3.copy(U.uSol.value).sub(q.v).applyMatrix3(A3.setFromMatrix4(U['mS' + i].value)); const g = U.uSG.value; if (i) { g.z = G3.x; g.w = G3.y } else { g.x = G3.x; g.y = G3.y } } // lo que el sol ha andado desde entonces: la sombra se corre sin esperar al mapa nuevo
    this.sucio = false; return hecho
  }

  dibuja (escena, foco, i, fina) {
    const q = this.s[i]; const M = this.m[i]; const c = q.c; const sy = U.uSol.value.y; const My = ANTES ? M : Math.min(M, M * sy + (i ? 130 : 34) * Math.sqrt(1 - sy * sy)); const paso = 2 * M / this.t[i]; const pasoY = 2 * My / this.t[i]; q.p.copy(foco); if (this.antes) this.antes(foco, M, i)
    c.left = -M; c.right = M; c.bottom = -My; c.top = My; /* con el sol bajo el suelo se ve de canto: se aprovecha todo el mapa y las sombras largas no salen a escalones */ c.near = 10; c.far = 2600; c.updateProjectionMatrix(); c.position.copy(U.uSol.value).multiplyScalar(1200); c.up.set(0, 1, 0); c.lookAt(0, 0, 0); c.updateMatrixWorld()
    const p = foco.clone().applyMatrix4(inv.copy(c.matrixWorld).invert()); p.x = Math.round(p.x / paso) * paso; p.y = Math.round(p.y / pasoY) * pasoY; p.z = 0; c.position.add(p.applyMatrix4(rot.extractRotation(c.matrixWorld))); c.updateMatrixWorld()
    // Salvo que haya prisa (el sol corre, llegan trozos), la sombra lejana se dibuja con lo mismo que se ve: con el monte de lejos bajo el de cerca saldrían sombras donde no hay nada. Con prisa, con el pueblo de lejos (diez veces menos triángulos): las teselas de cerca se esconden si su grupo lejano ya ha llegado
    const quita = []; const pon = []; const rango = []; const G = i && !fina ? escena.children.filter(o => o.userData.lejos && o.userData.todo) : []; for (const o of G) { rango.push(o, o.geometry.drawRange.count, o.visible); o.visible = true; o.geometry.setDrawRange(0, o.userData.todo) }
    const cubierta = o => !fina && o.isMesh && (o.material === mTodo || o.material === mHojaF) && !o.userData.lejos && !o.userData.sinSombra && G.some(g => Math.abs(g.position.x - o.position.x) < 192 && Math.abs(g.position.z - o.position.z) < 192)
    for (const o of escena.children) { if (!o.isMesh || !o.visible) continue; if (i && cubierta(o)) { quita.push(o); o.visible = false; continue } const s = o.material.userData && o.material.userData.sombra; if (!s || o.userData.sinSombra) { quita.push(o); o.visible = false } else { pon.push(o, o.material); o.material = s } }
    const a = this.r.autoClear; this.r.autoClear = true; this.r.setRenderTarget(q.t); this.r.clear(); this.r.render(escena, c); this.r.setRenderTarget(null); this.r.autoClear = a
    for (let k = 0; k < pon.length; k += 2) pon[k].material = pon[k + 1]; for (const o of quita) o.visible = true; for (let k = 0; k < rango.length; k += 3) { rango[k].geometry.setDrawRange(0, rango[k + 1]); rango[k].visible = rango[k + 2] }
    B.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5 - (ANTES ? i ? 0.0004 : 0.00006 : 0), 0, 0, 0, 1); U['mS' + i].value.copy(B).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); this.hechas++
    if (!ANTES) { const e = U['uSE' + i].value; e.set(0.5 / M, 0.5 / My, 1 / 2590, (1200 - foco.dot(U.uSol.value) - 10) / 2590); this.canto(i, e) }
  }
}
