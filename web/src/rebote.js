// La luz rebotada que se calculó al construir la web (gen/rebote.mjs): una foto por altura y por hora señalada. Aquí se mezclan las dos horas vecinas en una textura 3D; sólo se rehace al cambiar la hora.
import * as T from 'three'
import { U } from './material.js'
export const NUDOS = [5.9, 6.6, 8, 10.2, 13.25, 16.4, 18.6, 20, 20.85] // horas calculadas. La primera y la última son la misma: de noche, con las farolas
const L = c => c.r !== undefined ? c.r * 0.3 + c.g * 0.59 + c.b * 0.11 : c.x * 0.3 + c.y * 0.59 + c.z * 0.11
export const fuerza = () => Math.max(1e-4, L(U.uSolCol.value) * 0.8 * Math.max(0.15, U.uSol.value.y) + L(U.uCieloH.value) * 0.35) // cuánta luz hay para rebotar: entre hora y hora, el rebote sube y baja con ella
Object.assign(U, { tReb: { value: null }, tRebAlt: { value: null }, uReb: { value: new T.Vector4(0, 1, 1, 1) }, uRebC: { value: new T.Vector4() }, uRebX: { value: [0, 1, 2].map(() => new T.Vector4()) }, uRebZ: { value: [0, 1, 2].map(() => new T.Vector4()) } })
const FOTO = globalThis.location && new URLSearchParams(location.search).has('foto')
const espera = () => new Promise(s => setTimeout(s, 12))
export class Rebote {
  constructor (J, ind, trae, movil) {
    this.J = J; this.r = J.r; this.fotos = new Map(); this.max = movil ? 2 : 3; this.a = this.b = -1; this.f = 0; this.h = -1; this.listo = this.carga(trae, ind.rebote[movil ? 'm' : 'g'].f).catch(e => console.warn('sin luz de rebote:', e.message))
  }

  async carga (trae, f) {
    const J = this.J; if (!FOTO) while (!J.listo) await new Promise(s => setTimeout(s, 200)) // que no le quite sitio a la portada
    const b = await trae(f); const l = new DataView(b.buffer, b.byteOffset).getUint32(0, true); const cab = this.cab = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + l))); this.d = b.subarray(4 + l); const { w, h } = cab; await J.suelo.listo
    const pon = (u, t) => { t.forEach(([a, b, p], i) => { u[0].setComponent(i, a); u[1].setComponent(i, b - a); u[2].setComponent(i, 1 / p) }) }; pon(U.uRebX.value, cab.x); pon(U.uRebZ.value, cab.z); const caja = t => [t[0][0], t[t.length - 1][1]]; const [x0, x1] = caja(cab.x); const [z0, z1] = caja(cab.z); U.uRebC.value.set(x0, z0, x1, z1)
    const eje = t => { const o = []; for (const [a, b, p] of t) for (let x = a; x < b - 0.01; x += p) o.push(x); o.push(t[t.length - 1][1]); return o }; const X = eje(cab.x); const Z = eje(cab.z); const a = new Uint16Array(w * h); for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) a[j * w + i] = T.DataUtils.toHalfFloat(J.suelo.alto(X[i], Z[j])); if (j % 100 === 99) await espera() } // altura del suelo en cada sonda: la misma tabla con la que se pusieron
    const t = U.tRebAlt.value = new T.DataTexture(a, w, h, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; this.cielo = await this.trae(0)
    const o = this.lamina = new T.WebGL3DRenderTarget(w, h, 6, { depthBuffer: false, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); const v = T.ClampToEdgeWrapping; o.texture.wrapS = o.texture.wrapT = o.texture.wrapR = v
    this.u = { A0: { value: null }, A1: { value: null }, B0: { value: null }, B1: { value: null }, C: { value: null }, k: { value: new T.Vector3() } }; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
    const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.u, defines: { DIR: 0 }, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'in vec3 position; void main(){ gl_Position=vec4(position,1.0); }', fragmentShader: /* glsl */`precision highp float;
uniform sampler2D A0,A1,B0,B1,C; uniform vec3 k; out vec4 sale; // A y B, las dos horas: 0 color (raíz), 1 de qué lado viene. k: peso de cada una y escala común
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec3 a=texelFetch(A0,p,0).rgb; vec3 b=texelFetch(B0,p,0).rgb; a*=a*k.x; b*=b*k.y; vec4 c=texelFetch(C,p,0);
  #if DIR
  const vec3 L=vec3(0.3,0.59,0.11); float x=dot(a,L)+1e-6; float y=dot(b,L); sale=vec4(mix(texelFetch(A1,p,0).rgb,texelFetch(B1,p,0).rgb,y/(x+y)),c.g);
  #else
  sale=vec4(sqrt((a+b)/k.z),c.r);
  #endif
}` }); this.m = [m, m.clone()]; this.m[1].defines = { DIR: 1 }; this.m[1].uniforms = this.u; this.o = new T.Mesh(g, m); this.o.frustumCulled = false; this.e = new T.Scene(); this.e.add(this.o); this.c = new T.Camera(); this.hay = true
    await this.busca(true); U.tReb.value = o.texture; if (FOTO) { this.mueve(0); U.uReb.value.x = 1 }
  }

  async trae (n) { // las láminas de una hora: primero las tres del cielo (n = 0), y luego seis por hora
    if (this.fotos.has(n)) return this.fotos.get(n); const o = []; const i0 = n ? 3 + (n - 1) * 6 : 0; for (let i = i0; i < (n ? i0 + 6 : 3); i++) { const [a, l] = this.cab.p[i]; const im = await createImageBitmap(new Blob([this.d.subarray(a, a + l)], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); const t = new T.Texture(im); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.flipY = false; t.needsUpdate = true; this.r.initTexture(t); im.close(); o.push(t); if (this.J.listo) await espera() } // de una en una, para que no haya tirón
    if (n) this.fotos.set(n, o); return o
  }

  tramo (h) { let k = 0; while (k < NUDOS.length - 2 && h > NUDOS[k + 1]) k++; return k }
  async busca (ya) { // baja a la tarjeta las dos horas entre las que estamos
    if (this.buscando) { return } this.buscando = true; for (;;) { const k = this.tramo(this.J.hora); const a = k || NUDOS.length - 1; const b = k + 1; await this.trae(a); await this.trae(b); if (this.tramo(this.J.hora) !== k) continue; if (a !== this.a || b !== this.b) { const sigue = !ya && (a === this.b || b === this.a); this.f = !sigue ? -1 : a === this.b ? 0 : 1; this.a = a; this.b = b; this.sucio = true } break }
    for (const [n, l] of this.fotos) { if (this.fotos.size <= this.max) break; if (n !== this.a && n !== this.b) { l.forEach(t => t.dispose()); this.fotos.delete(n) } } this.buscando = false
  }

  async ponte () { await this.listo; while (this.buscando) await espera(); await this.busca(true); this.f = -1; this.sucio = true; this.mueve(0) } // para las fotos: la hora exacta, ya
  mueve (dt) {
    if (!this.hay) return; const h = this.J.hora; if (this.a < 0) return; if (U.uReb.value.x < 1 && U.tReb.value) U.uReb.value.x = Math.min(1, U.uReb.value.x + dt * 0.6)
    const k = this.tramo(h); if ((k || NUDOS.length - 1) !== this.a || k + 1 !== this.b) { this.busca(); if (Math.abs(h - this.h) > 0.004) { this.escala(this.f, h) } return } // mientras llega la hora nueva, sigue la vieja con la fuerza que toca
    const f = Math.max(0, Math.min(1, (h - NUDOS[k]) / (NUDOS[k + 1] - NUDOS[k]))); if (!this.sucio && f === this.f) return
    this.f = this.f < 0 || dt === 0 ? f : f > this.f ? Math.min(f, Math.max(this.f + dt * 1.5, f - 0.15)) : Math.max(f, Math.min(this.f - dt * 1.5, f + 0.15)); this.sucio = false; this.escala(this.f, h); this.mezcla()
  }

  escala (f, h) { // cuánto vale el blanco de cada foto a esta hora. La de noche (farolas) no depende del sol, y va rebajada: a oscuras el ojo la agranda
    const S = fuerza(); const N = NUDOS.length - 1; const { r, f: F } = this.cab; const v = this.u.k.value; const de = n => r[n - 1] * (n === N ? 0.6 : S / F[n - 1]); const a = de(this.a); const b = de(this.b); v.set((1 - f) * a, f * b, Math.max(a, b)); U.uReb.value.y = v.z; this.h = h
  }

  mezcla () {
    const { r, u, lamina: o } = this; const A = this.fotos.get(this.a); const B = this.fotos.get(this.b); const antes = r.getRenderTarget(); const ac = r.autoClear; r.autoClear = false
    for (let i = 0; i < 6; i++) { const e = i % 3; u.A0.value = A[e * 2]; u.A1.value = A[e * 2 + 1]; u.B0.value = B[e * 2]; u.B1.value = B[e * 2 + 1]; u.C.value = this.cielo[e]; this.o.material = this.m[i < 3 ? 0 : 1]; r.setRenderTarget(o, i); r.render(this.e, this.c) }
    r.setRenderTarget(antes); r.autoClear = ac; U.uReb.value.z = 1 / this.cab.w; U.uReb.value.w = 1 / this.cab.h
  }
}
