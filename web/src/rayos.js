// Rayos de sol en el aire. dibuja() devuelve la textura (luz lineal, ya por uExp) que el paso final suma a la imagen.
// Ordenador: se camina por el rayo de la vista mirando en los mapas de sombra fijos si a cada trozo de aire le da el sol. Como los mapas y el polvo están quietos en el mundo, los haces también.
// Teléfono (o sin texturas de coma flotante): se difumina hacia el sol el hueco de cielo (alfa 0 de la lámina).
import * as T from 'three'
import { U } from './material.js'
const CERCA = 72; const LEJOS = 520 // hasta dónde llega el polvo de la calle y hasta dónde la calima (de ahí en adelante la pone niebla())
const VERT = 'precision highp float; in vec3 position; uniform mat4 uProyI; uniform mat3 uGiro; out vec2 q; out vec3 vD; void main(){ q=position.xy*0.5+0.5; vec4 p=uProyI*vec4(position.xy,1.0,1.0); vD=uGiro*(p.xyz/-p.z); gl_Position=vec4(position.xy,0.0,1.0); }' // vD avanza un metro de fondo
const CABEZA = 'precision highp float; precision highp int; in vec2 q; in vec3 vD;\n'
const FASE = /* glsl */`uniform vec3 uSol,uSolCol; uniform float uExp;
float fase(vec3 d){ float c=dot(normalize(d),uSol); const float g=0.66; return 0.60*(1.0-g*g)/(12.566*pow(1.0+g*g-2.0*g*c,1.5))+0.036; } // casi todo hacia el sol y un poco por igual, para que también se note de lado
`
const LEJANIA = `float lejania(float a){ return a<0.08?${LEJOS}.0:min(exp2((1.0-a)*10.8333)-1.0,${LEJOS}.0); }\n` // la vuelta de honda()
const MARCHA = CABEZA + LEJANIA + /* glsl */`precision highp sampler2DShadow; out vec2 sale;
uniform sampler2D tFondo,tRuido; uniform sampler2DShadow tS0,tS1; uniform mat4 mS0,mS1; uniform vec4 uSE0,uSE1; uniform vec3 uOjo,uSol; uniform float uT,uPiso; uniform int uPaso;
float lejana(vec3 w){ vec3 p=(mS1*vec4(w,1.0)).xyz; p.z-=0.8*uSE1.z; vec2 b=abs(p.xy-0.5); return max(b.x,b.y)<0.495?texture(tS1,p):1.0; }
void main(){
  ivec2 c=ivec2(gl_FragCoord.xy); float l=lejania(texelFetch(tFondo,min(c*uPaso+uPaso/2,textureSize(tFondo,0)-1),0).a); vec3 d=normalize(vD);
  ivec2 b=c&3; int e=b.x^b.y; float az=(float(((e&1)<<3)|((b.y&1)<<2)|(e&2)|((b.y&2)>>1))+0.5)/16.0; // trama de 4x4: el filtro de después junta las 16 y no queda grano
  float s=0.0; float L=min(l,${CERCA}.0); float n=float(PASOS); float ta=0.0;
  for(int i=0;i<PASOS;i++){ float f=(float(i)+1.0)/n; float tb=L*f*sqrt(f); float t=mix(ta,tb,az); vec3 w=uOjo+d*t;
    vec3 p=(mS0*vec4(w,1.0)).xyz; p.z-=0.15*uSE0.z; vec2 a=abs(p.xy-0.5); float sol=max(a.x,a.y)<0.495?texture(tS0,p):lejana(w);
    if(sol>0.0){ float h=max(w.y-uPiso,0.0); float r=textureLod(tRuido,w.xz/41.0+vec2(uT*0.0045,w.y/29.0-uT*0.002),2.0).r; float u=t/${CERCA}.0; // el polvo va a rodales que derivan con el aire
      s+=sol*(tb-ta)*(exp(-h/11.0)*(0.4+3.4*r)*(1.0-u*u)+0.14*exp(-max(w.y,0.0)/70.0)); }
    ta=tb; }
  #if LEJANOS>0
  if(l>L){ L=min(l,${LEJOS}.0); n=float(LEJANOS); ta=${CERCA}.0; float hs=smoothstep(0.05,0.15,uSol.y);
    for(int i=0;i<LEJANOS;i++){ float f=(float(i)+1.0)/n; float tb=${CERCA}.0+(L-${CERCA}.0)*f*f; float t=mix(ta,tb,az); vec3 w=uOjo+d*t; float u=t/${LEJOS}.0;
      s+=mix(1.0,lejana(w),hs)*(tb-ta)*0.14*exp(-max(w.y,0.0)/70.0)*(1.0-u*u); ta=tb; } }
  #endif
  sale=vec2(s,log2(max(l,0.1)));
}`
const JUNTA = CABEZA + /* glsl */`out vec2 sale; uniform sampler2D tA;
void main(){ ivec2 c=ivec2(gl_FragCoord.xy); ivec2 m=textureSize(tA,0)-1; float z=texelFetch(tA,c,0).g; vec2 s=vec2(0.0);
  for(int i=0;i<16;i++){ vec2 a=texelFetch(tA,clamp(c+ivec2(i&3,i>>2)-1,ivec2(0),m),0).rg; float e=(a.g-z)*5.0; s+=vec2(a.r,1.0)*exp2(-e*e); }
  sale=vec2(s.x/s.y,z); }`
// Se amplía mirando la profundidad de cada punto: cada uno toma la luz de los vecinos que están a su misma distancia
const AMPLIA = CABEZA + LEJANIA + FASE + /* glsl */`out vec4 sale; uniform sampler2D tA,tFondo; uniform int uSalto;
void main(){ ivec2 m=textureSize(tA,0)-1; ivec2 t=textureSize(tFondo,0); float z=1.0; for(int i=0;i<4;i++) z=min(z,texelFetch(tFondo,min(ivec2(gl_FragCoord.xy)*uSalto+ivec2(i&1,i>>1),t-1),0).a); // lo más hondo de 2x2: un cable de un punto no parpadea
  z=log2(max(lejania(z),0.1));
  vec2 p=q*vec2(m+1)-0.5; ivec2 c=ivec2(floor(p)); vec2 f=p-vec2(c); vec2 s=vec2(0.0);
  for(int i=0;i<4;i++){ ivec2 o=ivec2(i&1,i>>1); vec2 a=texelFetch(tA,clamp(c+o,ivec2(0),m),0).rg; float e=(a.g-z)*5.0; vec2 g=mix(1.0-f,f,vec2(o)); s+=vec2(a.r,1.0)*(g.x*g.y+0.01)*(exp2(-e*e)+0.0005); }
  sale=vec4(uSolCol*(uExp*0.0055*fase(vD)*36.0*(1.0-exp(-s.x/(s.y*36.0)))),1.0); }` // el aire se tapa a sí mismo: en campo abierto no blanquea y entre sombras se ven los haces
// Teléfono, dos pasadas de 8 muestras: cada muestra está un poco más cerca del sol y la segunda pasada encadena los tramos de la primera sin huecos (64 en total)
const HUECO = CABEZA + /* glsl */`out vec4 sale; uniform sampler2D tFoto; uniform vec3 uCentro;
void main(){ vec2 v=q-uCentro.xy; float s=0.0; for(int i=0;i<8;i++){ vec2 p=uCentro.xy+v*pow(0.82,(float(i)+0.5)/8.0); vec2 a=(p-uCentro.xy)*vec2(uCentro.z,1.0); s+=(1.0-texture(tFoto,p).a)*exp(-dot(a,a)*5.0); } sale=vec4(s/8.0,0.0,0.0,1.0); }`
const ESTIRA = CABEZA + FASE + /* glsl */`out vec4 sale; uniform sampler2D tA; uniform vec3 uCentro; uniform float uBorde,uTope;
void main(){ vec2 v=q-uCentro.xy; float s=0.0,n=0.0,k=1.0; for(int i=0;i<8;i++){ float g=1.0-float(i)*0.07; s+=g*texture(tA,uCentro.xy+v*k).r; n+=g; k*=0.82; } sale=vec4(min(uSolCol*(uExp*0.15*uBorde*fase(vD)*s/n),uTope)/uTope,1.0); }`
const VUELTAS = [[10, 4], [8, 2], [6, 0]] // cuántas veces se mira por el camino, de más a menos detalle. Va escrito en el programa: si es un dato, en las tarjetas de Apple cuesta varias veces más
export class Rayos {
  constructor (r, movil) {
    this.r = r; this.movil = movil; this.nivel = 0; this.fuerza = 0; this.suelo = null; this.x = this.y = this.k = 0; this.v = new T.Vector3(); this.antes = new T.Vector3(1e9, 0, 0); this.uT = 0
    const flota = r.extensions.has('EXT_color_buffer_float'); this.media = flota || r.extensions.has('EXT_color_buffer_half_float'); this.hondo = this.media && !movil
    // la luz final, en 11 bits por color si se puede; si no, en 8 y a escala
    this.color = flota ? { format: T.RGBFormat, type: T.UnsignedInt101111Type, internalFormat: 'R11F_G11F_B10F' } : this.media ? { format: T.RGBAFormat, type: T.HalfFloatType } : { format: T.RGBAFormat, type: T.UnsignedByteType }; this.tope = this.media ? 8 : 0.35
    const u = this.u = { uProyI: { value: new T.Matrix4() }, uGiro: { value: new T.Matrix3() }, uOjo: { value: new T.Vector3() }, uPiso: { value: 0 }, uPaso: { value: 1 }, uSalto: { value: 1 }, uCentro: { value: new T.Vector3() }, uBorde: { value: 0 }, uTope: { value: this.tope }, tFondo: { value: null }, tFoto: { value: null } }
    const crea = f => new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { ...U, ...u, tA: { value: null } }, vertexShader: VERT, fragmentShader: f })
    this.m = (this.hondo ? [MARCHA, JUNTA, AMPLIA] : [HUECO, ESTIRA]).map(crea); this.t = []
    this.marchas = this.hondo ? VUELTAS.map(([PASOS, LEJANOS], i) => { const m = i ? crea(MARCHA) : this.m[0]; m.defines = { PASOS, LEJANOS }; return m }) : []; this.listas = [1, 0, 0] // 1: ya se puede usar; 2: preparándose
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.o = new T.Mesh(g, this.m[0]); this.o.frustumCulled = false; this.e = new T.Scene(); this.e.add(this.o); this.c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  }

  laminas (x, y, k) { // k: cuántos puntos de pantalla mide cada uno de los rayos
    if (x === this.x && y === this.y && k === this.k) return; this.x = x; this.y = y; this.k = k; for (const t of this.t) t.dispose(); const crea = (n, o, filtro) => new T.WebGLRenderTarget(Math.ceil(x / n), Math.ceil(y / n), { depthBuffer: false, generateMipmaps: false, minFilter: filtro, magFilter: filtro, ...o })
    if (this.hondo) { const s = this.u.uSalto.value = x * y > 2.6e6 ? 2 : 1; const dos = { format: T.RGFormat, type: T.HalfFloatType }; this.t = [crea(k, dos, T.NearestFilter), crea(k, dos, T.NearestFilter), crea(s, this.color, T.LinearFilter)] } else this.t = [crea(k, { format: T.RedFormat, type: T.UnsignedByteType }, T.LinearFilter), crea(k, this.color, T.LinearFilter)]
  }

  async pide (i) { if (this.listas[i]) return; this.listas[i] = 2; try { const e = new T.Scene(); e.add(new T.Mesh(this.o.geometry, this.marchas[i])); if (this.r.extensions.has('KHR_parallel_shader_compile')) await this.r.compileAsync(e, this.c) } finally { this.listas[i] = 1 } }
  async prepara (turno) { for (let i = 1; i < this.marchas.length; i++) { await turno(); await this.pide(i) } }
  pasa (i) { this.o.material = this.m[i]; if (i) this.m[i].uniforms.tA.value = this.t[i - 1].texture; this.r.setRenderTarget(this.t[i]); this.r.render(this.e, this.c) }

  hace () { const f = Math.max(0, Math.min(1, (0.85 - U.uSol.value.y) / 0.65)); this.fuerza = f * f * (3 - 2 * f) * Math.min(1, Math.max(0, U.uSolCol.value.x * U.uExp.value - 0.02) * 4); return this.fuerza > 0.004 } // ni de noche ni a mediodía
  dibuja (lamina, cam) {
    if (!this.hace()) return null
    const { u } = this; const sol = U.uSol.value; const p = cam.projectionMatrix.elements
    const { width: x, height: y } = lamina; u.uProyI.value.copy(cam.projectionMatrixInverse); u.uGiro.value.setFromMatrix4(cam.matrixWorld);
    if (this.hondo) {
      const o = u.uOjo.value.setFromMatrixPosition(cam.matrixWorld); const n = this.nivel; if (this.suelo) { const s = this.suelo.alto(o.x, o.z); const dt = Math.max(0, U.uT.value - this.uT); this.uT = U.uT.value; const salto = this.antes.distanceToSquared(o) > 400; this.antes.copy(o); u.uPiso.value += (s - u.uPiso.value) * (salto ? 1 : 1 - Math.exp(-dt * 1.2)) } // el polvo se mide desde el suelo que se pisa, sin tirones en los bordes
      const k = Math.max(2, Math.min(6, Math.round(y / 440) + n)); this.laminas(x, y, k); u.uPaso.value = k; const q = Math.min(2, n); if (this.listas[q] === 1) this.m[0] = this.marchas[q]; else this.pide(q) // hasta que esté preparado se sigue con el que había, sin parar la imagen
      u.tFondo.value = lamina.texture
      this.pasa(0); this.pasa(1); this.pasa(2)
    } else {
      const v = this.v.copy(sol).transformDirection(cam.matrixWorldInverse); if (v.z > -0.05) { this.fuerza = 0; return null }
      const a = -p[0] * v.x / v.z - p[8]; const b = -p[5] * v.y / v.z - p[9]; const fuera = Math.max(Math.abs(a), Math.abs(b)); const w = Math.max(0, Math.min(1, (2.1 - fuera) / 0.9)); if (w <= 0) { this.fuerza = 0; return null } // con el sol lejos del cuadro no hay nada que estirar
      u.uCentro.value.set(a * 0.5 + 0.5, b * 0.5 + 0.5, x / y); u.uBorde.value = w * w * (3 - 2 * w); this.laminas(x, y, 4 + 2 * this.nivel); u.tFoto.value = lamina.texture; this.pasa(0); this.pasa(1); this.fuerza *= this.tope
    }
    return this.t[this.t.length - 1].texture
  }
}
