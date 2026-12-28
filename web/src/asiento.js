// La sombra de debajo de los coches, aparcados y rodando: el suelo al que el coche tapa el cielo. Sin ella, a la sombra o con el cielo nublado parecen flotar. Una sola llamada.
import * as T from 'three'
import { U } from './material.js'
import { LUZ } from './luz.glsl.js'
const N = 12 // por coche: x, y, z, giro · cabeceo, balanceo, medio ancho, medio largo · media vía, eje delantero, eje trasero
const DE = [0.8, 2.1, 0.62, 1.25, -1.2] // por si un tipo no trae medidas
export class Asiento {
  constructor (J, ruedan) { // ruedan: sitios que se guardan, los primeros, para los coches en marcha
    this.J = J; const co = J.co; const L = []; for (const t of co.t.values()) if (t.d === 'coches' && t.n) for (let i = 0; i < t.n; i++) L.push([t, i])
    this.nr = ruedan; const n = this.n = ruedan + L.length; const D = this.D = new Float32Array(n * N); const b = this.b = new T.InstancedInterleavedBuffer(D, N); b.setUsage(T.DynamicDrawUsage)
    L.forEach(([t, i], k) => { const m = t.M.subarray(i * 16, i * 16 + 16); const e = t.P[i * 4 + 3]; this.pon(ruedan + k, t, m[12], m[13], m[14], Math.atan2(m[8], m[10]), Math.asin(-m[9] / e), Math.atan2(m[1], m[5])) })
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); for (const [q, o] of [['a', 0], ['b', 4], ['c', 8]]) g.setAttribute(q, new T.InterleavedBufferAttribute(b, 4, o)); g.instanceCount = n
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, vertexShader: `precision highp float; in vec3 position; in vec4 a,b,c; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; uniform vec3 uSol,uSolCol,uCieloA,uCieloH; out vec2 q; out vec3 vW; flat out vec4 m; flat out vec4 k;
void main(){ float lejos=1.0-smoothstep(110.0,190.0,distance(a.xyz,cameraPosition)); m=vec4(b.zw,c.x,lejos); float sol=dot(uSolCol,vec3(0.33))*uSol.y; k=vec4(c.yz,1.0/(1.0+sol/dot(mix(uCieloH,uCieloA,0.4),vec3(0.42))),0.0);
  if(b.z<=0.0||lejos<=0.0){ gl_Position=vec4(0.0,0.0,2.0,1.0); return; }
  q=position.xz*(b.zw+0.9); vec2 S=sin(b.xy),C=cos(b.xy); float u=q.x*S.y; vec3 p=vec3(q.x*C.y,u*C.x-q.y*S.x+0.045,u*S.x+q.y*C.x); float s=sin(a.w),z=cos(a.w); // el mismo giro que el coche (YXZ): la mancha va pegada a su plano
  vW=a.xyz+vec3(p.x*z+p.z*s,p.y,p.z*z-p.x*s); vec4 v=viewMatrix*vec4(vW,1.0); v.xyz*=0.998; gl_Position=projectionMatrix*v; }`, fragmentShader: LUZ + `in vec2 q; in vec3 vW; flat in vec4 m; flat in vec4 k; out vec4 sale;
float goma(vec2 p){ vec2 d=max(abs(p)-vec2(0.06,0.09),0.0); return exp(-dot(d,d)*150.0); }
void main(){
  vec2 d=abs(q)-m.xy+0.35; float t=length(max(d,0.0))+min(max(d.x,d.y),0.0)-0.35; // metros hasta el borde de la carrocería: dentro, negativo
  float o=t<0.0?0.66-0.32*t/sqrt(t*t+0.012):0.66-0.66*t/sqrt(t*t+0.10); o*=1.0-smoothstep(0.35,0.88,t); // cuánto cielo tapa: casi todo debajo, y cada vez menos al salir
  float r=0.85*goma(vec2(abs(q.x)-m.z,q.y>0.0?q.y-k.x:q.y-k.y)); if(max(o,r)<0.012) discard;
  o*=mix(1.0,max(k.z,0.45),sombra(vW,vec3(0.0,1.0,0.0))); o=1.0-(1.0-o)*(1.0-r); // al sol sólo falta la parte de luz que daba el cielo; donde pisa la goma, toda
  sale=vec4(0.02,0.018,0.016,(1.0-pow(1.0-o,0.75))*m.w); }` })
    const o = this.o = new T.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = 6; J.e.add(o)
  }

  pon (i, t, x, y, z, g, qx, qz) { const s = t.pisa || DE; this.D.set([x, y, z, g, qx, qz, s[0], s[1], s[2], s[3], s[4], 0], i * N) }
  rueda (i, w) { if (w.no) { this.D[i * N + 6] = 0; return } this.pon(i, this.J.co.t.get(w.tipo), w.x, w.y, w.z, w.g, w.qx, w.qz) }
  manda () { this.b.clearUpdateRanges(); this.b.addUpdateRange(0, this.nr * N); this.b.needsUpdate = true } // sólo cambian los que ruedan
}
