// Nubes con volumen. Marchar por dentro de una nube es caro, y una nube tarda minutos en cambiar: el cielo entero se calcula poco a poco, unas filas por fotograma, en una lámina que mira a todas partes, y se enseña siempre mezclando las dos últimas acabadas, corridas con el viento y con lo que ha andado el visitante.
// El coste por fotograma es fijo y pequeño, no depende de adónde se mire ni de la nitidez de la pantalla. Con prisa (volando deprisa, al cambiar la hora) la lámina se hace con menos puntos y acaba antes.
import * as T from 'three'
import { U } from './material.js'
import { sin } from './sin.js'
import { BASE, ALTO, MAPA, SITIO, RUIDO, FORMA } from './glsl/nubes/forma.js'
import { MARCHA, COLOR } from './glsl/nubes/luz.js'
const NO = sin('nubes'); const TIRA = 64 // filas de la tira donde se marcha
const LEJOS = 30000; const VACIO = 1280; const VX = 5; const VZ = 1.2 // hasta dónde se ven nubes, mayor hueco que se salta de una vez (metros) y el viento de forma.js (m/s)
Object.assign(U, { tNubeM: { value: null }, tNubeR: { value: null }, tNubA: { value: null }, tNubB: { value: null }, tNubC: { value: null }, tNubD: { value: null }, uNubA: { value: new T.Vector4(0, 0, 0, 1) }, uNubB: { value: new T.Vector4(0, 0, 0, 1) }, uNub: { value: 0 } })
// Media esfera en un cuadrado (octaedro girado): sin polos ni costuras. El horizonte es el borde, y hacia él se aprietan los puntos: ahí están las nubes lejanas y se mira siempre
const HOJA = /* glsl */`
#define CANTO 0.02
#define APRIETA 0.6
vec2 aHoja(vec3 d){ float y=max(d.y-CANTO,0.0),s=abs(d.x)+abs(d.z)+1e-6; float w=y/(y+s); vec2 p=d.xz/s*(1.0-w)/(1.0+APRIETA*w); return vec2(p.x+p.y,p.x-p.y)*0.5+0.5; }
vec3 deHoja(vec2 u){ u=u*2.0-1.0; vec2 p=vec2(u.x+u.y,u.x-u.y)*0.5; float r=abs(p.x)+abs(p.y); if(r>=1.0) return vec3(1.0,0.0,0.0); float w=(1.0-r)/(1.0+APRIETA*r); vec3 m=vec3(p.x,0.0,p.y)*(1.0-w)/max(r,1e-5); m.y=w; float a=dot(m,m),b=CANTO*w; return m*(sqrt(b*b+a*(1.0-CANTO*CANTO))-b)/a+vec3(0.0,CANTO,0.0); }
`
// Para el cielo: qué nube hay en una dirección. a: (sol, cielo, lejos, tapa). La lámina guarda la luz ya multiplicada por lo que tapa (sin cercos oscuros en los cantos) y a qué altura está lo que se ve; esa misma altura, muy suavizada (C y D), dice cuánto hay que correr cada nube
export const NUBES = NO ? 'vec4 veNube(vec3 d){ return vec4(0.0); } vec3 colorNube(vec4 q,vec3 d){ return vec3(0.0); }' : /* glsl */`
uniform highp sampler2D tNubA,tNubB,tNubC,tNubD; uniform vec4 uNubA,uNubB; uniform float uNub;
${HOJA}${COLOR}
vec4 unaN(highp sampler2D t,float h,vec3 d,vec4 o){ vec2 u=aHoja(normalize(d+o.xyz*d.y/(${BASE}.0+${ALTO}.0*h-cameraPosition.y))); vec4 q=texture(t,clamp(u*o.w-0.5,0.5,o.w-0.5)/vec2(textureSize(t,0))); return vec4(q.rg*q.rg*2.0,q.ba); } // o: lo andado (con el viento) desde que se calculó, y puntos de lado que ocupa
vec4 veNube(vec3 d){ if(d.y<=CANTO) return vec4(0.0); vec2 u=aHoja(d); vec4 q=mix(unaN(tNubA,texture(tNubC,u).r,d,uNubA),unaN(tNubB,texture(tNubD,u).r,d,uNubB),uNub); q.rgb/=max(q.a,0.001); q.b=min((${BASE}.0+${ALTO}.0*q.b-cameraPosition.y)/d.y/30000.0,1.0); return q; }
`
const CAB = 'precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; out vec4 sale;\n'
const LLENO = 'in vec3 position; void main(){ gl_Position=vec4(position.xy,0.0,1.0); }'
export class Nubes {
  constructor (r, movil, foto) {
    const LADO = this.lado = +new URLSearchParams(location.search).get('nubes') || (movil ? 768 : 1536); this.r = r; this.movil = movil; this.foto = foto; this.nivel = 0; this.v = this.giro = 0; this.p = new T.Vector3(); this.sol = new T.Vector3()
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.o = new T.Mesh(g); this.o.frustumCulled = false; this.o.matrixAutoUpdate = false; this.e = new T.Scene(); this.e.matrixWorldAutoUpdate = false; this.e.add(this.o); this.c = new T.Camera()
    const crea = (f, u = {}, vertexShader = LLENO) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: u, vertexShader, fragmentShader: CAB + f })
    const lam = (x, y, mas) => new T.WebGLRenderTarget(x, y, { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, ...mas }); const rep = { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }
    this.t = [0, 1, 2].map(() => { const t = lam(LADO, LADO); t.scissorTest = true; t.o = new T.Vector4(0, 0, 0, LADO); t.sol = new T.Vector3(); t.h = lam(64, 64); r.initRenderTarget(t); r.initRenderTarget(t.h); return t }) // enseñada antes, enseñada ahora, la que se está haciendo
    this.tira = lam(LADO, TIRA, { wrapT: T.RepeatWrapping }); this.tira.scissorTest = true; this.ensena(this.t[0], this.t[0])
    this.u = { tNubeM: U.tNubeM, tNubeR: U.tNubeR, tHueco: { value: null }, uSol: { value: new T.Vector3(0, 1, 0) }, uOjo: { value: new T.Vector3() }, uT: { value: 0 }, uLam: { value: new T.Vector3() }, uPaso: { value: 0 } }
    // uLam: puntos de lado, fila de la lámina donde empieza la tira, si es de día. La marcha: por lo vacío a saltos (tHueco dice cuánto falta hasta la nube más próxima), a pasos largos donde puede haber, y al tocarla vuelve atrás y entra a pasos finos
    this.m = crea(`uniform sampler2D tNubeM,tHueco; uniform sampler3D tNubeR; uniform vec3 uSol,uOjo; uniform float uT,uPaso; uniform vec3 uLam;
#define BASE ${BASE}.0
#define ALTO ${ALTO}.0
${HOJA}${SITIO}${FORMA}${MARCHA}
void main(){ sale=vec4(0.0); vec2 x=vec2(gl_FragCoord.x,gl_FragCoord.y+uLam.y); vec3 d=deHoja(x/uLam.x); if(d.y<=CANTO) return;
  float t=(BASE-uOjo.y)/d.y,fin=min((BASE+ALTO-uOjo.y)/d.y,${LEJOS}.0); if(t>=fin) return; float llano=max(length(d.xz),0.05);
  ivec2 k=ivec2(x)&1; t+=max(uPaso,t*0.005)*(float((k.x^k.y)*2+k.y)*0.25+0.125); // trama de 2x2 que al pasar la tira a la lámina se promedia justa: vale por cuatro veces más pasos
  float pasa=1.0,hondo=0.0,alto=0.0,cerca=0.0,cada=0.0; vec2 L=vec2(0.0),l=vec2(0.0);
  // Vueltas fijas y sin break: en algunas tarjetas (la del iMac), un bucle que se corta cuesta mucho más. Al acabar, las que sobran no hacen nada
  for(int i=0;i<${movil ? 72 : 120};i++) if(t<fin&&pasa>=0.02){ vec3 p=uOjo+d*t; float s=max(uPaso,t*0.005);
    if(cerca<0.5){ float h=(texture(tHueco,sitioN(p.xz+VUELCO*(p.y-BASE))).r*${VACIO}.0-60.0)/llano; if(h>s*3.0) t+=h; else if(densidadN(p,false)<=0.0) t+=s*3.0; else { t-=s*2.0; cerca=5.0; } }
    else { float q=densidadN(p,true); if(q>0.0){ cerca=5.0; if(cada<0.5){ l=luceN(p,d,hondo); cada=uLam.z<0.5?99.0:pasa>0.6?1.0:pasa>0.2?2.0:4.0; } cada-=1.0;
      float f=pasa*(1.0-exp(-q*s*0.026)); L+=f*l; alto+=f*p.y; pasa-=f; hondo+=q*s; } else if(eN<=0.0) cerca-=1.0; t+=s; } }
  float A=1.0-pasa; if(A<0.002) return; float h=(alto/A-BASE)/ALTO; float B=min(A/0.98,1.0)*(1.0-smoothstep(0.7,1.0,(alto/A-uOjo.y)/d.y/${LEJOS}.0)); sale=vec4(sqrt(min(L/A*B*0.5,1.0)),h*B,B); }`, this.u)
    this.mL = crea(`uniform sampler2D tTira; void main(){ sale=texture(tTira,(gl_FragCoord.xy+0.5)/vec2(textureSize(tTira,0))); }`, { tTira: { value: this.tira.texture } }) // de la tira a la lámina, promediando de cuatro en cuatro
    this.mH = crea('uniform sampler2D tHoja; uniform float uL; void main(){ vec2 q=vec2(0.0056,0.02); for(int i=0;i<256;i++){ vec2 o=(vec2(i&15,i>>4)-7.5)/7.5; q+=textureLod(tHoja,clamp((gl_FragCoord.xy+o*2.0)/64.0,0.0,1.0)*uL,0.0).ba*(1.0-abs(o.x))*(1.0-abs(o.y))/64.0; } sale=vec4(q.x/q.y,0.0,0.0,1.0); }', { tHoja: { value: null }, uL: { value: 1 } }) // la altura suavizada
    // El mapa y el ruido se pintan en la tarjeta: no hay nada que descargar
    const z = { value: 0 }; const N = 96; const eje = { value: new T.Vector2(1, 0) }; const tDe = { value: null }; const media = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float')
    const mMapa = crea(MAPA + 'void main(){ sale=vec4(mapaNube(gl_FragCoord.xy/512.0),0.0,0.0,1.0); }')
    const mRuido = crea(`uniform float z;${RUIDO}void main(){ sale=vec4(ruidoNube(vec3(gl_FragCoord.xy,z)/${N}.0),0.0,1.0); }`, { z })
    // Metros hasta la nube más próxima, primero por filas y luego por columnas. Cuenta como nube lo que pasa del umbral más bajo de todo el contorno
    const mHueco = crea(`uniform sampler2D tDe; uniform vec2 eje; flat in float vMin; void main(){ vec2 u=gl_FragCoord.xy/256.0; float m=1.0; for(float i=-32.0;i<=32.0;i+=1.0){ float q=texture(tDe,u+eje*i/256.0).r; q=eje.x>0.5?(q>vMin?0.0:1.0):q; m=min(m,length(vec2(q,i/32.0))); } sale=vec4(m,0.0,0.0,1.0); }`, { tDe, eje, uT: { value: 0 }, uSol: { value: new T.Vector3(0, 1, 0) } },
      `precision highp float; in vec3 position; uniform float uT; uniform vec3 uSol; flat out float vMin; ${SITIO} void main(){ vMin=9.0; for(int i=0;i<1024;i++) vMin=min(vMin,umbralN((vec2(i&31,i>>5)-15.5)*900.0)); gl_Position=vec4(position.xy,0.0,1.0); }`)
    const mapa = lam(512, 512, { ...rep, type: media ? T.HalfFloatType : T.UnsignedByteType }); const h1 = lam(256, 256, rep); const h2 = lam(256, 256, rep); const ruido = new T.WebGL3DRenderTarget(N, N, N, { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...rep }); ruido.texture.wrapR = T.RepeatWrapping
    const todos = [this.m, this.mL, this.mH, mMapa, mRuido, mHueco]; let ya = false
    // Todo esto, un poco en cada fotograma: ni la portada espera ni hay tirón
    this.pasos = (function * () { while (!ya) yield; this.pinta(mMapa, mapa); U.tNubeM.value = mapa.texture; yield; tDe.value = mapa.texture; this.pinta(mHueco, h1); yield; tDe.value = h1.texture; eje.value.set(0, 1); this.pinta(mHueco, h2); this.u.tHueco.value = h2.texture; h1.dispose(); for (let i = 0; i < N; i++) { if (i % 4 === 0) yield; z.value = i + 0.5; this.pinta(mRuido, ruido, i) } U.tNubeR.value = ruido.texture; for (const m of todos.slice(3)) m.dispose() }).call(this)
    this.acaba = () => { ya = true; if (this.pasos) for (;;) if (this.pasos.next().done) break; this.pasos = null }
    this.o.material = todos; const lista = () => { ya = true }; if (!foto) if (r.extensions.has('KHR_parallel_shader_compile')) r.compileAsync(this.e, this.c).then(lista, lista); else lista()
  }

  pinta (m, t, capa = 0) { const { r } = this; const a = r.autoClear; r.autoClear = false; this.o.material = m; r.setRenderTarget(t, capa); r.render(this.e, this.c); r.setRenderTarget(null); r.autoClear = a }

  // Filas de la lámina: se marcha en la tira y de ahí, promediando, a su sitio. Va una fila por detrás porque hace falta la siguiente, y se pasa de media tira en media tira: cambiar de lámina en cada fotograma costaba más que marchar
  filas (n) {
    const { c3, tira, L } = this; n = Math.min(n, L + 1 - this.fila)
    while (n > 0) { const y = this.fila % TIRA; const k = Math.min(n, TIRA - y, TIRA - 1 - this.fila + this.hecha); this.u.uLam.value.y = this.fila - y; tira.scissor.set(0, y, Math.min(L + 1, this.lado), k); this.pinta(this.m, tira); this.fila += k; n -= k; const h = this.fila - 1 - this.hecha; if (h >= TIRA / 2 || this.fila > L && h > 0) { c3.scissor.set(0, this.hecha, L, h); this.pinta(this.mL, c3); this.hecha += h } }
    if (this.fila <= L) return false; const { tHoja, uL } = this.mH.uniforms; tHoja.value = c3.texture; uL.value = L / this.lado; this.pinta(this.mH, c3.h); return true
  }

  ensena (a, b) { this.a = a; this.b = b; U.tNubA.value = a.texture; U.tNubB.value = b.texture; U.tNubC.value = a.h.texture; U.tNubD.value = b.h.texture; U.uNub.value = 0 }
  corre () { for (const [q, t] of [[U.uNubA.value, this.a], [U.uNubB.value, this.b]]) q.set(this.p.x - t.o.x, this.p.y - t.o.y, this.p.z - t.o.z, t.o.w) }
  // Dónde está el ojo (con el viento sumado) y a qué paso cambian las cosas: metros y giro del sol por segundo
  mira (cam, dt) { const { p, sol } = this; const { x, y, z } = cam.position; const t = U.uT.value; if (dt > 0) { const k = Math.min(1, dt * 4); this.v += (Math.hypot(x + t * VX - p.x, y - p.y, z + t * VZ - p.z) / dt - this.v) * k; this.giro += (sol.angleTo(U.uSol.value) / dt - this.giro) * k } else this.v = this.giro = 0; p.set(x + t * VX, y, z + t * VZ); sol.copy(U.uSol.value) }
  // Cuánto se nota lo vieja que es una lámina: 1 son 150 m andados o que el sol se haya movido 5 grados
  vieja (t) { return Math.hypot(this.p.x - t.o.x, this.p.y - t.o.y, this.p.z - t.o.z) / 150 + this.sol.angleTo(t.sol) / 0.087 }
  get M () { return Math.round(this.lado * [1, 0.75, 0.5][this.nivel]) } // puntos de lado de la lámina más fina
  // Cuántos fotogramas de 1/60 tarda una lámina de L puntos de lado; nunca tan pocos que se note la mezcla
  cuadros (L) { return Math.max(36, L * L / ((this.movil ? 4500 : 12000) * [1, 0.7, 0.45][this.nivel])) }
  // Una lámina se ve hasta dos vueltas después de empezada: se hace todo lo fina que se pueda sin que para entonces esté vieja
  empieza (cam, L) {
    const { u, p } = this; const { M } = this; const r = this.v / 150 + this.giro / 0.087; const vieja = Math.max(this.vieja(this.b), this.vieja(this.a) / 2) // si la que se va ya no vale (otra hora, o el cielo vacío del arranque), que se vaya pronto
    this.L = L || (vieja < 0.7 && r * this.cuadros(M) < 30 ? M : vieja < 1.4 && r * this.cuadros(M >> 1) < 30 ? M >> 1 : M >> 2)
    const t = this.c3 = this.t.find(t => t !== this.a && t !== this.b); t.o.set(p.x, p.y, p.z, this.L); t.sol.copy(this.sol); this.fila = this.hecha = this.resto = 0; this.de = U.uNub.value
    u.uOjo.value.copy(cam.position); u.uSol.value.copy(this.sol); u.uT.value = U.uT.value; u.uLam.value.set(this.L, 0, U.uNoche.value > 0.9 ? 0 : 1); u.uPaso.value = this.movil ? 22 : 13
  }

  // De golpe: a un cuarto de los puntos tras un salto lejos, y entera en las fotos (siempre sale la misma)
  ponte (cam, entera) { if (this.pasos) { if (!entera) return; this.acaba() } this.mira(cam, 0); this.empieza(cam, entera ? this.M : this.M >> 2); this.filas(1e4); this.ensena(this.c3, this.c3); this.corre(); this.empieza(cam) }
  dibuja (cam, dt = 1 / 60, tapado) {
    if (this.pasos) { if (this.foto) return this.ponte(cam, true); if (!this.pasos.next().done) return; this.pasos = null; this.mira(cam, 0); this.empieza(cam, this.M >> 2) }
    this.mira(cam, dt); this.corre(); let k = Math.min(1, dt * 60)
    if (tapado) k *= 4; else { const m = cam.matrixWorld.elements; const P = cam.projectionMatrix.elements; if (Math.atan((1 + P[9]) / P[5]) - Math.asin(m[9]) < 0.02) { if (this.vieja(this.b) < 0.5) return; k /= 4 } else if (this.v < 6 && this.L > this.M >> 2 || U.uNoche.value > 0.9) k /= 2 } // sin cielo a la vista sólo se mantiene al día; quieto o de noche, a medio paso
    if (this.L > this.M >> 2 && this.vieja(this.c3) > 1) this.empieza(cam) // ha cambiado la hora de golpe: la que se estaba haciendo ya no vale
    this.resto += this.L / this.cuadros(this.L) * k; const n = Math.floor(this.resto); this.resto -= n; const fin = this.filas(n); U.uNub.value = this.de + (1 - this.de) * Math.min(1, Math.max(0, this.fila - 1) / this.L)
    if (fin) { this.ensena(tapado ? this.c3 : this.b, this.c3); this.corre(); this.empieza(cam) }
  }
}
