// El ojo que se acostumbra: mide cuánta luz hay en la imagen y abre o cierra un poco la exposición, deprisa hacia la luz y despacio hacia la sombra.
import * as T from 'three'
import { U } from './material.js'
const W = 16; const H = 10; const N = 64 // rejilla de medida y barras del recuento
const PESO = new Float32Array(W * H).map((_, i) => { const x = ((i % W) + 0.5) / W * 2 - 1; const y = (Math.floor(i / W) + 0.5) / H * 2 - 1; return Math.exp(-1.4 * (x * x + y * y)) }); const TOTAL = PESO.reduce((a, b) => a + b)
const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
const luz = c => c.x * 0.21 + c.y * 0.72 + c.z * 0.07
export class Ojo {
  constructor (F, crea) {
    this.F = F; this.e = 0; this.a = 0; this.f = 1; this.turno = 0; this.antes = 0; this.golpe = performance.now(); this.p = new T.Vector3(1e9, 0, 0); this.b = new Uint8Array(W * H * 4); this.barra = new Float32Array(N); this.velo = document.querySelector('#velo')
    // uExp pasa a ser «exposición de la hora × ojo»: quien la escribe (ponHora) escribe la de la hora y quien la lee ya la ve con el ojo puesto. Ni se pisa ni se realimenta
    let base = U.uExp.value; Object.defineProperty(U.uExp, 'value', { get: () => base * this.f, set: v => { base = v }, enumerable: true, configurable: true })
    this.t = new T.WebGLRenderTarget(W, H, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false })
    // Cada casilla: media del logaritmo de la luz de 16 puntos, sin contar el cielo, y cuánto de la casilla no es cielo. Se devuelve a los negros lo que revela() les quita
    this.m = crea(`uniform sampler2D tFoto; void main(){ vec2 k=floor(gl_FragCoord.xy); float s=0.0,n=0.0; for(int i=0;i<16;i++){ vec4 t=texture(tFoto,(k+(vec2(i&3,i>>2)+0.5)/4.0)/vec2(${W},${H})); vec3 c=desrevela(t.rgb); float m=min(c.r,min(c.g,c.b)); c+=((m<0.04?sqrt(m/6.25):m+0.04)-m)*(1.0-0.65*uNoche); t.a=min(t.a*6.25,1.0); s+=t.a*log2(max(dot(c,vec3(0.21,0.72,0.07)),0.0005)); n+=t.a; }
 sale=vec4((s/max(n,0.001)+11.0)/16.0,n/16.0,0.0,1.0); }`, { tFoto: F.u.tFoto })
  }

  // Media de la luz en pasos, pesada al centro y sin el 12 % más oscuro ni el 12 % más claro
  lee (exp) {
    const { b, barra } = this; barra.fill(0); let s = 0; for (let i = 0; i < W * H; i++) { const p = PESO[i] * b[i * 4 + 1] / 255; barra[b[i * 4] >> 2] += p; s += p }
    this.hay = s / TOTAL; let a = 0; let m = 0; let n = 0; const q = s * 0.12; for (let i = 0; i < N; i++) { const p = Math.max(0, Math.min(a + barra[i], s - q) - Math.max(a, q)); a += barra[i]; m += p * i; n += p }
    return ((n ? m / n : 0) * 4 + 1.5) / 255 * 16 - 11 - Math.log2(exp) }

  // Lo que suele medirse a esa hora a pie de calle (ajustado con 16 sitios a 16 horas, error de 0,1 pasos): ahí el ojo no cambia nada
  normal () { return Math.log2(0.114 * luz(U.uSolCol.value) * Math.max(U.uSol.value.y, 0) ** 0.8 + 0.159 * (luz(U.uCieloA.value) + luz(U.uCieloH.value)) + 0.0087 * U.uLuz.value + 0.00036) }

  apunta (exp, normal, aire) {
    this.L = this.lee(exp); this.n = normal; const k = suave(0.15, 0.5, this.hay) * aire // si casi todo es cielo o se mira desde lo alto, la exposición de la hora
    const a = Math.max(-0.5, Math.min(0.6, (normal - this.L) * 0.45)) * k * (1 - 0.4 * U.uNoche.value); if (Math.abs(a - this.a) > 0.04 || !k) this.a = a
  }

  aire (cam) { const { suelo } = this.F; return suelo ? 1 - suave(4, 16, cam.position.y - suelo.tejado(cam.position.x, cam.position.z)) : 1 }
  salta () { this.e = this.a; this.f = 2 ** this.e }

  // Tras cada imagen: unas cinco veces por segundo pide la medida y la recoge cuando la tarjeta termina, sin pararla
  mira (cam) {
    this.cam = cam; const ya = performance.now(); if (this.p.distanceToSquared(cam.position) > 144) { this.golpe = ya; this.turno++; this.leyendo = false } this.p.copy(cam.position) // un salto así es un fundido: se coloca de golpe mientras el velo tapa
    if (this.leyendo || this.ciego || ya - this.antes < (this.golpe ? 50 : 200 + 100 * this.F.nivel)) return
    if (this.golpe && this.velo && this.velo.classList.contains('si')) this.golpe = ya; else if (ya - this.golpe > 500) this.golpe = 0
    this.antes = ya; this.leyendo = true; const { r } = this.F; const { turno } = this; const exp = U.uExp.value; const normal = this.normal(); const aire = this.aire(cam); this.F.pasa(this.m, null, this.t); r.setRenderTarget(null)
    r.readRenderTargetPixelsAsync(this.t, 0, 0, W, H, this.b).then(() => { if (turno !== this.turno) return; this.leyendo = false; this.apunta(exp, normal, aire); if (this.golpe) this.salta() }, () => { this.ciego = true; this.a = 0 })
  }

  mueve (dt) { const d = this.a - this.e; if (Math.abs(d) < 1e-4) return; this.e += d * (1 - Math.exp(-dt / (d < 0 ? 0.7 : 2.2))); this.f = 2 ** this.e }
  fija () { const { r } = this.F; this.turno++; this.leyendo = false; this.F.pasa(this.m, null, this.t); r.readRenderTargetPixels(this.t, 0, 0, W, H, this.b); r.setRenderTarget(null); this.apunta(U.uExp.value, this.normal(), this.aire(this.cam)); this.salta() }
}
