// Dónde pisa cada cosa: un plano del suelo de alrededor que dice, en cada punto, a cuántos centímetros está lo que se apoya en él (una casa, la fuente, un poste, un árbol, un banco) y a qué altura queda ahí el suelo.
// Con eso el sombreador (suelos/pie.glsl.js) oscurece el rincón, amontona la tierra y mancha el pie de las cosas, sin tocar la geometría y sin que haya que decirle dónde está cada una.
// Es fijo: sólo se rehace al andar unos metros o al llegar un trozo de pueblo, y repartido en cinco fotogramas.
import * as T from 'three'
import { U, mTodo, mCopias, mCopia } from './material.js'
import { PARTES } from './partes.js'
import { sin } from './sin.js'
const MUEBLE = /^(silla|bici|mesa_|caja|cesto|cantaro|carr|puesto|hamaca|sombrilla|toldo|vespa|moto|balon|red|barril|bidon|barca|bote)/ // lo que se quita y se pone: oscurece el suelo, pero no le da tiempo a criar tierra
export const TOPE = 0.55 // metros hasta donde se mide
Object.assign(U, { tHuella: { value: null }, uHuella: { value: new T.Vector4(0, 0, 0, 0) }, uHuellaY: { value: 0 } }) // centro (x,z), 1/ancho, si vale; altura de referencia
const v = { uH: { value: new T.Vector4() }, uHy: { value: 0 } } // el plano que se está haciendo, que aún no es el que se ve
const VERT = inst => /* glsl */`precision highp float; precision highp int; in vec4 position; in vec4 normal; uniform mat4 modelMatrix; uniform vec4 uH; uniform highp sampler2D tRebAlt; uniform highp sampler2D tPiso2; uniform vec4 uReb,uRebX[3],uRebZ[3]; ${inst ? 'in mat4 instanceMatrix;' : ''} out vec3 vW,vN; out float vA; flat out int vK;
float piso(vec2 p){ vec2 u=vec2(dot(clamp(p.x-uRebX[0],vec4(0.0),uRebX[1]),uRebX[2]),dot(clamp(p.y-uRebZ[0],vec4(0.0),uRebZ[1]),uRebZ[2])); return texture(tRebAlt,(u+0.5)*uReb.zw).r; }
void main(){ vec4 p=vec4(position.xyz${inst ? '/256.0' : ''},1.0); mat4 m=modelMatrix${inst ? '*instanceMatrix' : ''}; p=m*p; vN=normalize(mat3(m)*normal.xyz); vA=piso(p.xz); vK=int(position.w+0.5); vW=p.xyz; vec2 q=p.xz; float z=0.0;
#ifdef PIE
  vec2 g=vN.xz/max(length(vN.xz),0.001); vec2 u=(p.xz+g*0.12-uH.xy)*uH.z+0.5; if(all(greaterThan(u,vec2(0.0)))&&all(lessThan(u,vec2(1.0)))){ float s=textureLod(tPiso2,u,0.0).r; if(s>-50.0) vA=s+uH.w; }
  q+=g*clamp(p.y-vA,-2.0,40.0)*PIE; // la pared, de canto, no se vería desde arriba: se tumba, hacia fuera o hacia dentro
  vW.xz=q;
#else
  z=(p.y-uH.w)/-120.0;
#endif
  gl_Position=vec4((q.x-uH.x)*uH.z*2.0,(q.y-uH.y)*uH.z*2.0,z,1.0); }`
const malla = (inst, def, f, extra) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, defines: def, uniforms: { ...U, ...v, tPiso2: { value: null }, uAlto: { value: 1 } }, vertexShader: VERT(inst), fragmentShader: 'precision highp float; in vec3 vW,vN; in float vA; flat in int vK; uniform vec4 uH; uniform highp sampler2D tPiso2; uniform float uAlto; out vec4 sale;' + f, side: T.DoubleSide, ...extra })
const SUELO = max => `void main(){ if(abs(vN.y)<0.5||vW.y>vA+${max}) discard; sale=vec4(vW.y-uH.w,0.0,0.0,1.0); }`
const PIE = /* glsl */`void main(){ if(abs(vN.y)>0.72) discard; vec2 g=normalize(vN.xz); float s=texture(tPiso2,(vW.xz-uH.xy)*uH.z+0.5).r+uH.w; float h=vW.y-s; if(h<-0.04||h>0.34) discard; float d=max(h,0.0)*PIE; sale=vec4(d,uAlto,s-uH.w,1.0); gl_FragDepth=d; }`
const DENTRO = /* glsl */`void main(){ if(abs(vN.y)>0.72) discard; vec2 g=normalize(vN.xz); float s=texture(tPiso2,(vW.xz-uH.xy+g*0.16)*uH.z+0.5).r; float h=vW.y-s-uH.w; if(s<-50.0||h<-0.02||h>0.13) discard; sale=vec4(s,0.0,0.0,1.0); }` // el suelo de fuera se mete diez centímetros por debajo de lo que pisa: así el borde no duda entre la calle y la acera
const TIRA = /* glsl */`precision highp float; precision highp int; uniform highp sampler2D t,s; uniform sampler2D tRuido; uniform vec4 uH; uniform float paso; out vec4 sale;`
export class Huella {
  constructor (r, co, movil) {
    this.r = r; this.co = co; this.M = movil ? 28 : 48; const L = this.L = movil ? 1024 : 2048; this.p = new T.Vector3(1e9, 0, 0); this.f = new T.Vector3(); this.n = 0; this.fase = 0; this.sucio = true
    const X = r.extensions; this.vale = !sin('pie') && (X.has('EXT_color_buffer_float') || X.has('EXT_color_buffer_half_float')); if (!this.vale) { const t = new T.DataTexture(new Uint8Array([255, 0, 0, 0]), 1, 1); t.needsUpdate = true; U.tHuella.value = t; return }
    const T1 = (format, depthBuffer, f = T.NearestFilter) => new T.WebGLRenderTarget(L, L, { format, type: T.HalfFloatType, depthBuffer, minFilter: f, magFilter: f, generateMipmaps: false })
    this.a = T1(T.RedFormat, true); this.b = T1(T.RGBAFormat, true); this.c = T1(T.RGBAFormat, false); this.g = T1(T.RedFormat, false); this.d = [T1(T.RGBAFormat, false, T.LinearFilter), T1(T.RGBAFormat, false, T.LinearFilter)]; U.tHuella.value = this.d[1].texture
    const no = new T.RawShaderMaterial({ visible: false }); const s = malla(false, {}, SUELO('0.8')); const o = malla(false, {}, SUELO('0.36')); const w = malla(false, { PIE: '0.30' }, PIE); const b = malla(false, { PIE: '0.30' }, PIE); b.uniforms.uAlto.value = 0.45; const c = malla(true, { PIE: '0.30' }, PIE); const cm = this.mueble = malla(true, { PIE: '0.30' }, PIE); cm.uniforms.uAlto.value = 0.7; for (const m of [w, b, c, cm]) m.uniforms.tPiso2.value = this.g.texture
    this.suelo = PARTES.map(p => p === 'obra' ? o : s); this.pie = PARTES.map(p => p === 'obra' ? w : p === 'losa' ? b : no); this.copia = c; const d = malla(false, { PIE: '-0.80' }, DENTRO, { depthTest: false, depthWrite: false }); d.uniforms.tPiso2.value = this.a.texture; this.dentro = PARTES.map(p => p === 'obra' || p === 'losa' ? d : no)
    const tira = f => new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, s: { value: this.g.texture }, paso: { value: 2 * this.M / L }, tRuido: U.tRuido, uH: v.uH }, vertexShader: 'in vec3 position; void main(){ gl_Position=vec4(position.xy,0.0,1.0); }', fragmentShader: TIRA + f }) // la distancia exacta sale en dos tiras: primero a lo ancho y luego a lo alto
    this.copion = tira('void main(){ sale=texelFetch(t,ivec2(gl_FragCoord.xy),0); }')
    const busca = (c, d, mas) => tira(`void main(){ ivec2 c=ivec2(gl_FragCoord.xy); float y=texelFetch(s,c,0).r; vec3 m=vec3(9.0,0.0,0.0); int M=textureSize(t,0).x-1; for(int i=-12;i<=12;i++){ vec3 q=texelFetch(t,clamp(c+${c},ivec2(0),ivec2(M)),0).rgb; float l=float(i)*paso; float d=${d}; if(d<m.x&&abs(q.b-y)<0.05+0.12*abs(l)) m=vec3(d,q.gb); } ${mas} }`) // lo que pisa más abajo o más arriba que este punto no cuenta: el canto de una acera no ensucia la acera
    this.h = busca('ivec2(i,0)', 'q.r+abs(l)', 'sale=vec4(m,1.0);'); this.k = busca('ivec2(0,i)', 'length(vec2(q.r,l))', `sale=vec4(min(m.x,${TOPE.toFixed(2)}),m.x<${TOPE.toFixed(2)}?m.y:0.0,y,smoothstep(0.42,0.70,textureLod(tRuido,(uH.xy+(gl_FragCoord.xy*paso-0.5/uH.z))/2.3+0.11,0.0).r));`) // a: por dónde se amontona más la tierra, para no buscarlo en cada punto de la pantalla
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.o = new T.Mesh(g, this.h); this.o.frustumCulled = false; this.e = new T.Scene(); this.e.add(this.o); this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const M = this.M; this.arriba = new T.OrthographicCamera(-M, M, M, -M, 0, 400); this.arriba.rotation.set(-Math.PI / 2, 0, 0) // sólo sirve para descartar lo que no cae dentro
  }

  toca (x, z, l) { if (Math.hypot(x - this.p.x, z - this.p.z) < this.M * 1.5 + l) this.sucio = true }
  a_ (t, f, limpia) { const { r } = this; const a = r.autoClear; const c = r.getClearColor(new T.Color()); const al = r.getClearAlpha(); r.autoClear = false; r.setRenderTarget(t); if (limpia !== undefined) { r.setClearColor(new T.Color(limpia, limpia, limpia), 1); r.clear() } f(); r.setRenderTarget(null); r.setClearColor(c, al); r.autoClear = a }
  tira (m, t, de) { m.uniforms.t.value = de.texture; this.o.material = m; this.a_(t, () => this.r.render(this.e, this.cam)) }
  escena (e, m, copias) { // cada cosa con el material de esta prueba, y lo que no pisa, fuera
    const fuera = []; const pon = []; for (const o of e.children) { if (!o.visible) continue; const n = !o.isMesh || o.userData.lejos ? null : o.material === mTodo ? m : copias && (o.material === mCopia || o.material === mCopias) && !/gente|animal/.test(o.userData.d) ? MUEBLE.test(o.userData.id) ? this.mueble : this.copia : null; if (n) { pon.push(o, o.material); o.material = n } else { fuera.push(o); o.visible = false } }
    this.arriba.position.set(this.p.x, this.p.y + 200, this.p.z); this.arriba.updateMatrixWorld(); this.r.render(e, this.arriba); for (let i = 0; i < pon.length; i += 2) pon[i].material = pon[i + 1]; for (const o of fuera) o.visible = true
  }

  actualiza (escena, foco, ya) { // antes de co.llena(cam), que vuelve a dejar las copias como toca
    if (!this.vale || !U.tRebAlt.value || !U.tReb.value) return; this.n++; const lejos = Math.hypot(foco.x - this.p.x, foco.z - this.p.z) > 10
    if (!this.fase) { if (!ya && !lejos && !(this.sucio && this.n % 40 === 0)) return; this.sucio = false; const q = 2 * this.M / this.L; this.p.set(Math.round(foco.x / q) * q, foco.y, Math.round(foco.z / q) * q) }
    do { const { p, a, b, c } = this; v.uH.value.set(p.x, p.z, 0.5 / this.M, p.y)
      if (this.fase === 0) this.a_(a, () => this.escena(escena, this.suelo), -99)
      else if (this.fase === 1) { this.tira(this.copion, this.g, a); this.a_(this.g, () => this.escena(escena, this.dentro)) } else if (this.fase === 2) { this.co.llena(null, { p, r: this.M, min: 0 }); this.a_(b, () => this.escena(escena, this.pie, true), 9) }
      else if (this.fase === 3) this.tira(this.h, c, b)
      else { this.tira(this.k, this.d[0], c); this.d.reverse(); U.tHuella.value = this.d[1].texture; U.uHuella.value.set(p.x, p.z, 0.5 / this.M, 1); U.uHuellaY.value = p.y }
      this.fase = (this.fase + 1) % 5 } while (ya && this.fase)
  }
}
