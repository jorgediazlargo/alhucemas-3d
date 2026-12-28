// Lo que alumbra de noche y por dónde ruedan los coches: dos láminas pequeñas que se dibujan aquí mismo con los datos de copias.bin, y el resplandor de cada farola.
import * as T from 'three'
import { U } from './material.js'
import { LUZ } from './luz.glsl.js'
const ALC = 14 // hasta dónde llega una farola (igual que en gen/sombra.mjs)
export function ponFocos (F) { // F: [[x,y,z,intensidad]]. Cada casilla de 4 m guarda la farola más cercana: el charco de luz se calcula por píxel
  if (!F || !F.length) return; const L = 4; const x0 = Math.floor(Math.min(...F.map(f => f[0])) / L) * L - 16; const z0 = Math.floor(Math.min(...F.map(f => f[2])) / L) * L - 16; const w = Math.ceil((Math.max(...F.map(f => f[0])) + 16 - x0) / L); const h = Math.ceil((Math.max(...F.map(f => f[2])) + 16 - z0) / L)
  const d = new Uint16Array(w * h * 4); const m = new Float32Array(w * h).fill(1e9); const H = T.DataUtils.toHalfFloat; const r = Math.ceil((ALC + 3) / L)
  for (const [x, y, z, i] of F) { const a = Math.floor((x - x0) / L); const b = Math.floor((z - z0) / L); for (let v = b - r; v <= b + r; v++) for (let u = a - r; u <= a + r; u++) { if (u < 0 || v < 0 || u >= w || v >= h) continue; const cx = x0 + (u + 0.5) * L; const cz = z0 + (v + 0.5) * L; const q = (cx - x) ** 2 + (cz - z) ** 2; const k = v * w + u; if (q >= m[k]) continue; m[k] = q; d[k * 4] = H(x - cx); d[k * 4 + 1] = H(y); d[k * 4 + 2] = H(z - cz); d[k * 4 + 3] = H(i) } }
  const t = new T.DataTexture(d, w, h, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; U.tFoco.value = t; U.uCajaF.value.set(x0, z0, L, 1)
}
export function ponVias (V) { // V: [[ancho de calzada, asfalto?, x,z, x,z...]]. Distancia al eje de la calle (R), confianza (G) y media calzada (B): de ahí salen las roderas
  if (!V || !V.length) return; const N = 1024; const L = 1.6; const x0 = -620; const z0 = -560; const d = new Uint8Array(N * N * 4); const m = new Float32Array(N * N).fill(1e9); const o = new Int16Array(N * N).fill(-1)
  V.forEach((q, n) => { const hw = q[0] / 2; for (let i = 4; i < q.length; i += 2) { const [ax, az, bx, bz] = q.slice(i - 2, i + 2); const ux = bx - ax; const uz = bz - az; const l = Math.hypot(ux, uz) || 1; const R = hw + 2.5; for (let v = Math.max(0, Math.floor((Math.min(az, bz) - R - z0) / L)); v <= Math.min(N - 1, (Math.max(az, bz) + R - z0) / L); v++) for (let u = Math.max(0, Math.floor((Math.min(ax, bx) - R - x0) / L)); u <= Math.min(N - 1, (Math.max(ax, bx) + R - x0) / L); u++) {
    const x = x0 + (u + 0.5) * L - ax; const z = z0 + (v + 0.5) * L - az; const t = Math.max(0, Math.min(1, (x * ux + z * uz) / (l * l))); const e = Math.hypot(x - ux * t, z - uz * t); if (e > R) continue; const k = v * N + u; const s = (x * uz - z * ux) / l < 0 ? -e : e
    if (o[k] >= 0 && o[k] !== n) d[k * 4 + 1] = 0; else if (o[k] < 0) d[k * 4 + 1] = 255 // en los cruces no se marcan
    if (e < m[k]) { m[k] = e; o[k] = n; d[k * 4] = Math.round(128 + Math.max(-7.9, Math.min(7.9, s)) * 16); d[k * 4 + 2] = Math.min(255, hw * 16); d[k * 4 + 3] = 255 } } } })
  const t = new T.DataTexture(d, N, N); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.tVia.value = t; U.uCajaV.value.set(x0, z0, 1 / (N * L), 1)
}
export function creaHalos (F) { // una tarjeta aditiva por farola encendida; todas en una sola llamada
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('a', new T.InstancedBufferAttribute(new Float32Array(F.flat()), 4)); g.instanceCount = F.length
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, vertexShader: `precision highp float; in vec3 position; in vec4 a; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; uniform float uLuz; out vec2 q; out float k,z;
void main(){ q=position.xy; vec4 v=viewMatrix*vec4(a.xyz,1.0); float d=length(v.xyz); float r=max(2.3,d*0.018)*(0.75+0.25*min(a.w,1.5)); z=clamp(0.15/r,0.028,0.065); k=uLuz*(0.55+0.45*min(a.w,1.3))*(1.0-0.75*smoothstep(150.0,1400.0,d)); v.xyz*=1.0-min(0.34/d,0.5); v.xy+=q*r; gl_Position=projectionMatrix*v; }`, fragmentShader: LUZ + `in vec2 q; in float k,z; out vec4 sale; // re: con el paso final completo el resplandor lo pone la cámara y aquí queda menos
void main(){ float l=length(q); if(l>1.0) discard; float b=(1.0-l)*(1.0-l); float re=uPost>1.5?0.45:1.0; vec3 c=vec3(1.0,0.66,0.34)*(0.42*b*b+0.60*b*b*b*b)*re+vec3(1.0,0.90,0.70)*(1.0-smoothstep(z*0.7,z*1.9,l)); sale=vec4(min(c*k,1.0),1.0); if(uFoto.x>0.0) sale.rgb=mix(sale.rgb,vec3(dot(sale.rgb,vec3(0.36,0.52,0.12))),uFoto.x); }` })
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = 8; o.visible = false; o.userData.sinSombra = 1; return o
}
