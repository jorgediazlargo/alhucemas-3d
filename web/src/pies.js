// El suelo que tapan los pies: quien está de pie en la sombra no tiene sombra propia, y sin esto parece pegado encima. Sólo la gente de cerca; una sola llamada.
import * as T from 'three'
import { U } from './material.js'
import { LUZ } from './luz.glsl.js'
import { sin } from './sin.js'
const LEJOS = 30
export class Pies {
  constructor (J, movil) {
    this.J = J; this.max = movil ? 24 : 96; this.D = new Float32Array(this.max * 6); const b = this.b = new T.InstancedInterleavedBuffer(this.D, 6); b.setUsage(T.DynamicDrawUsage); const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); g.setAttribute('a', new T.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('b', new T.InterleavedBufferAttribute(b, 2, 4)); g.instanceCount = 0
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, vertexShader: `precision highp float; in vec3 position; in vec4 a; in vec2 b; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; uniform vec3 uSol,uSolCol,uCieloA,uCieloH; out vec2 q; out vec3 vW; flat out vec2 k;
void main(){ q=position.xz; vec2 l=q*vec2(0.46,0.42); float s=sin(a.w),c=cos(a.w); vec2 h=vec2(l.x*c+l.y*s,l.y*c-l.x*s); vW=a.xyz+vec3(h.x,dot(h,b)+0.045,h.y); // b: la cuesta
  float sol=dot(uSolCol,vec3(0.33))*uSol.y; k=vec2(1.0/(1.0+sol/dot(mix(uCieloH,uCieloA,0.4),vec3(0.42))),1.0-smoothstep(${(LEJOS * 0.7).toFixed(1)},${LEJOS.toFixed(1)},distance(a.xyz,cameraPosition))); vec4 v=viewMatrix*vec4(vW,1.0); v.xyz*=0.995; gl_Position=projectionMatrix*v; }`, fragmentShader: LUZ + `in vec2 q; in vec3 vW; flat in vec2 k; out vec4 sale;
void main(){ float r=dot(q,q); if(r>1.0) discard; float o=0.60*exp(-r*2.4)+0.34*exp(-r*10.0); o*=(1.0-r)*mix(1.0,max(k.x,0.40),sombra(vW,vec3(0.0,1.0,0.0))); sale=vec4(0.02,0.018,0.016,o*k.y); }` })
    const o = this.o = new T.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = 6; o.visible = !sin('pie'); J.e.add(o)
  }

  mueve (p) {
    if (!this.o.visible) return; const { D, J: { suelo: S, co } } = this; let n = 0
    const pon = (x, y, z, g) => { if (n >= this.max || Math.abs(x - p.x) > LEJOS || Math.abs(z - p.z) > LEJOS || Math.hypot(x - p.x, y - p.y, z - p.z) > LEJOS) return; const h = S.alto(x, z); const i = n * 6; let a = (S.alto(x + 0.5, z) - h) * 2; let b = (S.alto(x, z + 0.5) - h) * 2; if (Math.abs(h - y) > 0.3 || Math.abs(a) > 0.24 || Math.abs(b) > 0.24) a = b = 0 /* junto a un bordillo o encima de algo, a nivel */; D[i] = x; D[i + 1] = y; D[i + 2] = z; D[i + 3] = g; D[i + 4] = a; D[i + 5] = b; n++ }
    for (const t of co.t.values()) { if (t.d !== 'gente' || /sentad|banista/.test(t.id)) continue; for (let i = 0; i < t.n; i++) pon(t.P[i * 4], t.P[i * 4 + 1], t.P[i * 4 + 2], Math.atan2(t.M[i * 16 + 8], t.M[i * 16 + 10])) } // a los que andan ya se la pone vida.js
    this.g.instanceCount = n; this.b.clearUpdateRanges(); this.b.addUpdateRange(0, n * 6); this.b.needsUpdate = true
  }
}
