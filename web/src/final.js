// El paso final: el pueblo se dibuja en una lámina con los bordes suavizados y aquí se le añade lo que hace la cámara antes de enseñarlo: el resplandor de lo que quema, el ojo que se acostumbra a la luz, un poco de viñeta y grano.
import * as T from 'three'
import { U, mHoja, mHojaF } from './material.js'
import { REVELA } from './glsl/revela.js'
import { Ojo } from './ojo.js'
import { sin } from './sin.js'
const CAB = `precision highp float; uniform vec2 uFoto; uniform float uNoche,uExp,uPost,uT; in vec2 q; out vec4 sale;
${REVELA}`
// Lo que quema se reparte y lo demás casi no: un peso suave, sin umbral. Lo que se quita a un punto (final) es lo que se da a sus vecinos (cadena)
const QUEMA = 'vec3 quema(vec3 c){ float l=max(c.r,max(c.g,c.b)); l*=l; return c*l/(l+1.0); }\n'
const CODIGO = { false: '#define VE(c) (c)\n#define PON(c) (c)\n', true: '#define VE(c) ve8(c)\n#define PON(c) pon8(c)\nvec3 ve8(vec3 c){ c*=c; return c/max(1.0-c,0.004); }\nvec3 pon8(vec3 c){ return sqrt(c/(1.0+c)); }\n' } // sin texturas de coma flotante, la luz viaja apretada en 8 bits
const TRECE = `vec3 a=G(-2,-2),b=G(0,-2),c=G(2,-2),d=G(-2,0),e=G(0,0),f=G(2,0),g=G(-2,2),h=G(0,2),i=G(2,2),j=G(-1,-1),k=G(1,-1),l=G(-1,1),m=G(1,1);
 vec3 A=(j+k+l+m)*0.25,B=(a+b+d+e)*0.25,C=(b+c+e+f)*0.25,D=(d+e+g+h)*0.25,E=(e+f+h+i)*0.25;`
const PIDE = new URLSearchParams(location.search).get('muestras') // ?muestras=4, 2 o 0, para medir lo que cuestan los bordes suaves
const ESC = new URLSearchParams(location.search).get('escala') // ?escala=1 dibuja la escena con todos los puntos de la pantalla, para comparar
const PUNTOS = 2.6e6 // (3.05e6 hasta el aspecto de foto: ese 15 % menos de puntos paga lo que cuesta) puntos de la escena con los que se arranca: a partir de ahí se dibuja algo más pequeña y el paso final la amplía sin perder nitidez
// Ampliar y afilar: cada punto se aleja un poco de la media de sus cuatro vecinos, menos donde el contraste ya es grande, y nunca se sale de lo que hay alrededor
const AFILA = `uniform sampler2D tFoto; uniform vec3 uAfila;
vec3 foto(){ vec3 c=texture(tFoto,q).rgb; if(uAfila.z<=0.0) return c; vec3 a=texture(tFoto,q-vec2(uAfila.x,0.0)).rgb,b=texture(tFoto,q+vec2(uAfila.x,0.0)).rgb,d=texture(tFoto,q-vec2(0.0,uAfila.y)).rgb,e=texture(tFoto,q+vec2(0.0,uAfila.y)).rgb;
 vec3 m=min(c,min(min(a,b),min(d,e))),M=max(c,max(max(a,b),max(d,e))); vec3 w=sqrt(clamp(min(m,1.0-M)/max(M,0.004),0.0,1.0))*uAfila.z; return clamp((c-w*(a+b+d+e))/(1.0-4.0*w),m,M); }
`
const LADO = 27 // el nivel más pequeño mide unos 27 puntos: así el resplandor ocupa lo mismo en cualquier pantalla
export class Final {
  constructor (r, movil) {
    this.r = r; this.movil = movil; this.nivel = 0; this.cedio = 0; this.escala = 0 /* 0: según los puntos que tenga la pantalla */; this.pesa(); this.t = null; this.cuenta = [0, 0]; this.tam = new T.Vector2(); this.v = []; const simple = sin('camara'); U.uPost.value = simple ? 1 : 2
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.o = new T.Mesh(g); this.o.frustumCulled = false; this.o.matrixAutoUpdate = false; this.e = new T.Scene(); this.e.matrixWorldAutoUpdate = false; this.e.add(this.o); this.c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const crea = (cuerpo, uniforms, mas) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...U, ...uniforms }, vertexShader: 'in vec3 position; out vec2 q; void main(){ q=position.xy*0.5+0.5; gl_Position=vec4(position.xy,0.0,1.0); }', fragmentShader: CAB + cuerpo, ...mas })
    this.u = { tFoto: { value: null }, tRayos: { value: null }, uRayos: { value: 0 }, tLuz: { value: null }, uPaso: { value: 1 }, tA: { value: null }, uAfila: { value: new T.Vector3() } }; const { tFoto, tRayos, uRayos, tLuz, uPaso, tA, uAfila } = this.u
    if (simple) { this.m = crea(AFILA + 'uniform sampler2D tRayos; uniform float uRayos; void main(){ vec3 c=foto(); if(uRayos>0.0) c=revelaMas(c,texture(tRayos,q).rgb*uRayos); sale=vec4(antigua(c),1.0); }', { tFoto, tRayos, uRayos, uAfila }); return }
    const gl = r.getContext(); const flota = gl.getExtension('EXT_color_buffer_float'); const media = flota || gl.getExtension('EXT_color_buffer_half_float'); const COD = QUEMA + CODIGO[!media]
    this.tipo = flota ? { format: T.RGBFormat, type: T.UnsignedInt101111Type } : media ? { type: T.HalfFloatType } : {}
    // Primera reducción: se promedia ya revelado (eso solo ya amansa los destellos) y cada grupo pesa menos cuanto más brilla, para que un punto de sol en el agua no parpadee
    this.m1 = crea(COD + `uniform sampler2D tA; uniform float uPaso; vec3 G(int x,int y){ return texture(tA,q+vec2(x,y)*uPaso/vec2(textureSize(tA,0))).rgb; }
void suma(vec3 c,float p,inout vec4 s){ c=quema(desrevela(c)); float l=max(c.r,max(c.g,c.b)); c*=1.0+mix(vec3(2.0),vec3(2.0,1.0,0.1),uNoche)*smoothstep(9.0,18.0,l); p/=1.0+0.1*l; s+=vec4(c,1.0)*p; }
void main(){ ${TRECE} vec4 s=vec4(0.0); suma(A,0.5,s); suma(B,0.125,s); suma(C,0.125,s); suma(D,0.125,s); suma(E,0.125,s); sale=vec4(PON(s.rgb/s.a),1.0); }`, { tA, uPaso })
    this.m2 = crea(COD + `uniform sampler2D tA; vec3 G(int x,int y){ return VE(texture(tA,q+vec2(x,y)/vec2(textureSize(tA,0))).rgb); }
void main(){ ${TRECE} sale=vec4(PON(A*0.5+(B+C+D+E)*0.125),1.0); }`, { tA })
    // Ampliación en tienda, mezclada con lo que ya había en ese nivel
    this.m3 = crea(COD + `uniform sampler2D tA; vec3 G(int x,int y){ return VE(texture(tA,q+vec2(x,y)/vec2(textureSize(tA,0))).rgb); }
void main(){ sale=vec4(PON((G(-1,-1)+G(1,-1)+G(-1,1)+G(1,1)+2.0*(G(0,-1)+G(-1,0)+G(1,0)+G(0,1))+4.0*G(0,0))/16.0),0.80); }`, { tA }, { transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor })
    this.m = crea(COD + AFILA + `uniform sampler2D tRayos,tLuz; uniform float uRayos;
float azar(vec2 p){ vec3 v=fract(p.xyx*0.1031); v+=dot(v,v.yzx+33.33); return fract((v.x+v.y)*v.z); }
void main(){ vec3 c=desrevela(foto()); c+=(VE(texture(tLuz,q).rgb)-quema(c))*mix(0.20,0.36,uNoche); if(uRayos>0.0) c+=texture(tRayos,q).rgb*uRayos;
 vec2 v=q-0.5; c=asoma(c*(1.0-0.30*dot(v,v))); c=antigua(c); // viñeta: un cuarto de paso en las esquinas
 vec2 z=gl_FragCoord.xy+floor(fract(floor(uT*24.0)*vec2(0.7548777,0.5698403))*512.0); float l=dot(c,vec3(0.3,0.59,0.11)); // grano de película, 24 veces por segundo; más en los medios
 c+=(azar(z)+azar(z+vec2(71.0,113.0))-1.0)*(1.0+(1.5+2.5*uFoto.x)*4.0*l*(1.0-l))/255.0; sale=vec4(c,1.0); }`, { tFoto, tRayos, uRayos, tLuz, uAfila })
    this.ojo = new Ojo(this, crea)
  }

  // La lámina: 8 bits por color (ya revelado, ver glsl/revela.js) y en el cuarto dato, 0 donde sólo hay cielo. con `hondo`, la distancia al ojo (honda(), en luz.glsl.js)
  pesa ([k, n] = [1, 4]) { // en las paradas pesadas del paseo (guia.js): cuánto se encoge además la escena y con cuántas muestras de bordes
    const dura = k < 1; const era = () => this.escala || this.base; if (dura && !this.previa) this.previa = era()
    // si en la parada anterior no llegaba, no se vuelve de golpe a lo de antes; y lo que se encogió en las pesadas no se queda para las demás
    if (this.cedio) { this.escala = dura ? Math.min(era(), Math.max(this.poco, this.cedio * 1.05)) : Math.min(this.previa || era(), Math.max(0.6, this.cedio * 1.12)); this.cedio = 0 } else if (!dura && this.previa && this.escala) this.escala = Math.min(this.previa, Math.max(0.6, this.escala))
    if (!dura) this.previa = 0; this.parada = k; this.tope = n
  }
  get base () { const { x, y } = this.r.getDrawingBufferSize(this.tam); return Math.max(this.poco, Math.min(1, Math.sqrt(PUNTOS / (x * y)))) } // lo que toca según los puntos de la pantalla
  get poco () { return this.r.getPixelRatio() >= 1.5 ? 0.555 : 0.6 } // lo menos con lo que se arranca (0,60 siempre hasta el aspecto de foto: baja en la misma proporción que los puntos)
  get piso () { return this.r.getPixelRatio() >= 1.5 ? 0.5 : 0.6 } // menos que esto ya se ve borroso
  get esc () { if (ESC) return +ESC; if (this.movil) return this.escala || 1; const k = this.base; return this.escala > k && this.parada >= 1 ? this.escala : Math.min(this.escala || k, Math.max(this.piso, k * this.parada)) }
  encoge () { const k = this.esc; if (this.movil || ESC || k < this.piso + 0.02) return false; const n = Math.max(this.piso, k * 0.9); if (this.parada < 1) { this.parada = n / this.base; this.cedio = n } /* en una parada pesada, tanto sólo mientras dure */ else this.escala = n; return true }
  lamina () { this.r.getDrawingBufferSize(this.tam); const k = this.esc; const x = Math.round(this.tam.x * k); const y = Math.round(this.tam.y * k); this.u.uAfila.value.set(1 / x, 1 / y, k < 0.99 ? 0.16 : 0); const samples = PIDE ? +PIDE : this.nivel || (!this.movil && this.r.getPixelRatio() * k >= 1.5) ? 2 : this.movil ? 4 : this.tope /* con los puntos tan juntos, dos o cuatro muestras se ven igual */; if (this.t && this.t.width === x && this.t.height === y && this.t.samples === samples) return this.t; if (this.t) this.t.dispose()
    this.t = new T.WebGLRenderTarget(x, y, { samples, depthBuffer: true, storeMultisampledDepthBuffer: false, resolveDepthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }); this.u.tFoto.value = this.t.texture; return this.t }

  // Al acabar la escena, y antes de juntar las muestras, se dice que la profundidad ya no hace falta: si no, las tarjetas de Apple la sacan entera a la memoria (94 MB por imagen con 4 muestras a 3360x1750)
  suelta () { const o = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)), new T.RawShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, colorWrite: false, vertexShader: 'void main(){ gl_Position=vec4(2.0,2.0,2.0,1.0); }', fragmentShader: 'precision lowp float; void main(){}' }))
    const gl = this.r.getContext(); o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = 1e6; o.userData.sinSombra = 1; o.onAfterRender = r => { if (r.getRenderTarget() === this.t) gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]) }; return o }

  pasa (m, a, t) { this.u.tA.value = a; this.o.material = m; this.r.setRenderTarget(t); this.r.render(this.e, this.c) }
  // Los niveles del resplandor: desde un cuarto de resolución, o desde media si la pantalla es pequeña
  niveles () {
    const { width: w, height: h } = this.t; const a = Math.min(w, h) < 700 ? 1 : 2; if (this.v.w === w && this.v.h === h && this.v.a === a) return this.v
    for (const t of this.v) t.dispose(); const n = Math.max(a + 1, Math.min(this.movil ? 5 : 6, Math.round(Math.log2(Math.sqrt(w * h) / LADO)))); this.v = Object.assign([], { w, h, a })
    for (let i = a; i <= n; i++) this.v.push(new T.WebGLRenderTarget(Math.max(1, w >> i), Math.max(1, h >> i), { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, ...this.tipo })); return this.v }

  resplandor () {
    const V = this.niveles(); const { r } = this; const auto = r.autoClear; this.u.uPaso.value = V.a; this.pasa(this.m1, this.t.texture, V[0]); for (let i = 1; i < V.length; i++) this.pasa(this.m2, V[i - 1].texture, V[i])
    r.autoClear = false; for (let i = V.length - 1; i > 0; i--) this.pasa(this.m3, V[i].texture, V[i - 1]); r.autoClear = auto; this.u.tLuz.value = V[0].texture }

  dibuja (e, cam, rayos) { const { r, u } = this; const t = this.lamina(); this.honda(!!(this.hondo && rayos && rayos.hace())); r.setRenderTarget(t); r.clear(); const I = r.info.render; const a = I.calls; const b = I.triangles; r.render(e, cam); this.honda(false); this.cuenta = [I.calls - a, I.triangles - b] /* sólo la escena, sin reflejo ni resplandor */; if (rayos) { u.tRayos.value = rayos.dibuja(t, cam); u.uRayos.value = u.tRayos.value ? rayos.fuerza : 0 } if (this.ojo) this.resplandor(); this.pasa(this.m, null, null); if (this.ojo) this.ojo.mira(cam) }
  honda (si) { U.uHonda.value = si ? 1 : 0; mHoja.blendAlpha = mHojaF.blendAlpha = si ? 0.566 : 1 } // las hojas, como si todas estuvieran a 25 m
  mueve (dt) { if (this.ojo) this.ojo.mueve(dt) }
  adapta () { if (this.ojo) this.ojo.fija() } // para las fotos fijas: deja el ojo ya acostumbrado
}
