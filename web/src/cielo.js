// Cielo, sol y colores del día. La hora manda; nada parpadea porque sólo se recalcula cuando cambia.
import * as T from 'three'
import { U } from './material.js'
import { LUZ } from './luz.glsl.js'
import { NUBES as VOLUMEN } from './nubes.js'
import { sin } from './sin.js'
const V = (r, g, b) => [r, g, b]
// hora: sol [color], cielo arriba, horizonte, halo del sol, rebote del suelo, niebla, exposición, noche
const NOCHE = [V(0, 0, 0), V(0.0030, 0.0050, 0.0125), V(0.0095, 0.0130, 0.0240), V(0.006, 0.004, 0.004), V(0.0085, 0.0100, 0.0150), V(0.0085, 0.0115, 0.0210), 2.7, 1] // noche clara de verano: se adivinan las casas blancas
const C = [
  [5.3, ...NOCHE],
  [5.9, V(0, 0, 0), V(0.016, 0.030, 0.080), V(0.13, 0.095, 0.105), V(0.30, 0.12, 0.05), V(0.016, 0.016, 0.022), V(0.09, 0.08, 0.095), 2.3, 0.75],
  [6.6, V(0.9, 0.42, 0.18), V(0.075, 0.14, 0.29), V(0.66, 0.43, 0.32), V(1.3, 0.62, 0.31), V(0.10, 0.080, 0.068), V(0.52, 0.40, 0.36), 1.5, 0.2],
  sin('luz') ? [8, V(3.0, 2.2, 1.48), V(0.135, 0.27, 0.56), V(0.74, 0.74, 0.74), V(1.1, 0.78, 0.46), V(0.29, 0.245, 0.195), V(0.68, 0.69, 0.72), 0.92, 0] : [8, V(3.0, 2.45, 1.85), V(0.120, 0.255, 0.56), V(0.68, 0.72, 0.77), V(1.1, 0.78, 0.46), V(0.29, 0.245, 0.195), V(0.68, 0.69, 0.72), 0.92, 0],
  sin('luz') ? [12, V(3.85, 3.55, 3.08), V(0.150, 0.300, 0.560), V(0.66, 0.77, 0.88), V(0.7, 0.62, 0.5), V(0.43, 0.385, 0.32), V(0.66, 0.72, 0.80), 0.69, 0] : [12, V(4.05, 3.85, 3.55), V(0.086, 0.232, 0.60), V(0.47, 0.65, 0.90), V(0.7, 0.64, 0.55), V(0.36, 0.345, 0.32), V(0.56, 0.68, 0.84), 0.56, 0],
  sin('luz') ? [17, V(3.7, 3.2, 2.5), V(0.155, 0.295, 0.540), V(0.73, 0.76, 0.80), V(1.0, 0.74, 0.48), V(0.39, 0.335, 0.265), V(0.69, 0.70, 0.73), 0.80, 0] : [17, V(3.8, 3.35, 2.75), V(0.092, 0.240, 0.58), V(0.54, 0.68, 0.86), V(1.0, 0.74, 0.48), V(0.39, 0.335, 0.265), V(0.69, 0.70, 0.73), 0.80, 0],
  [19, V(2.7, 1.78, 1.00), V(0.112, 0.225, 0.40), V(0.84, 0.69, 0.53), V(1.5, 0.84, 0.42), V(0.32, 0.255, 0.20), V(0.70, 0.58, 0.49), 1.18, 0.05],
  [20.0, V(0.95, 0.36, 0.13), V(0.064, 0.115, 0.225), V(0.41, 0.31, 0.28), V(1.05, 0.42, 0.16), V(0.085, 0.075, 0.075), V(0.36, 0.27, 0.27), 1.7, 0.4],
  [20.45, V(0.10, 0.03, 0.01), V(0.030, 0.062, 0.140), V(0.185, 0.160, 0.172), V(0.46, 0.18, 0.065), V(0.030, 0.034, 0.042), V(0.14, 0.13, 0.15), 2.1, 0.68],
  [20.85, V(0, 0, 0), V(0.0105, 0.0205, 0.060), V(0.062, 0.056, 0.080), V(0.16, 0.055, 0.024), V(0.012, 0.013, 0.019), V(0.050, 0.047, 0.066), 2.5, 0.9],
  [21.25, ...NOCHE]
]
const mz = (a, b, t) => a + (b - a) * t
export function ponHora (h) {
  h = Math.max(5.3, Math.min(21.25, h)); let i = 0; while (i < C.length - 2 && h > C[i + 1][0]) i++
  const a = C[i]; const b = C[i + 1]; const t = (h - a[0]) / (b[0] - a[0]); const v = k => a[k].map((x, j) => mz(x, b[k][j], t))
  U.uSolCol.value.fromArray(v(1)); U.uCieloA.value.fromArray(v(2)); U.uCieloH.value.fromArray(v(3)); U.uCieloS.value.fromArray(v(4)); U.uSuelo.value.fromArray(v(5)); U.uNiebla.value.fromArray(v(6)); U.uExp.value = mz(a[7], b[7], t); U.uNoche.value = mz(a[8], b[8], t); { const q = Math.max(0, Math.min(1, (U.uNoche.value - 0.42) / 0.3)); U.uLuz.value = q * q * (3 - 2 * q) } // las farolas se encienden hacia las 20:15
  // sol de finales de junio a 35,25° N; mediodía solar hacia las 13:15 de reloj
  const lat = 35.25 * Math.PI / 180; const dec = 21 * Math.PI / 180; const H = (Math.max(6.1, Math.min(20.35, h)) - 13.25) / 24 * 2 * Math.PI
  const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H)); const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) // desde el sur, + al oeste
  const A = Math.max(alt, 0.035); U.uSol.value.set(-Math.sin(az) * Math.cos(A), Math.sin(A), Math.cos(az) * Math.cos(A)).normalize() // x este, z sur
}
// Con ?sin=nubes, las pintadas de antes
const PINTADAS = /* glsl */`  if(d.y>0.01){ vec2 p=d.xz/(d.y+0.12)*0.055+vec2(uT*0.00003,0.0); float n=fb(p*vec2(1.0,1.7)); float q=smoothstep(0.56,0.80,n)*smoothstep(0.01,0.14,d.y)*0.70; vec2 a=normalize(d.xz+1e-5); float n2=fb(a*(0.30+d.y*1.7)+vec2(uT*0.00002+0.13,0.05)); float ba=smoothstep(0.55,0.67,n2)*smoothstep(0.04,0.11,d.y)*(1.0-smoothstep(0.20,0.42,d.y))*0.80; // cirros altos y, bajos, bancos de cúmulos con la panza gris
    float l=clamp(0.75+(n-fb(p+uSol.xz*0.012))*5.0,0.45,1.2); float l2=clamp(0.62+(n2-fb(a*(0.318+d.y*1.7)+vec2(uT*0.00002+0.13,0.05)))*7.0,0.42,1.12); vec3 nb=uSolCol*0.23+uCieloH*0.55+uCieloS*0.10; c=mix(c,nb*l2,ba); c=mix(c,nb*l,q); }
`
// Cirros altos pintados y, por delante, las nubes con volumen (nubes.js), que tapan el sol y las estrellas
const NUBES = sin('nubes') ? PINTADAS : /* glsl */`  if(d.y>0.01){ vec2 p=d.xz/(d.y+0.12)*0.055+vec2(uT*0.00003,0.0); float n=fb(p*vec2(1.0,1.7)); float q=smoothstep(0.56,0.80,n)*smoothstep(0.01,0.14,d.y)*0.55; float l=clamp(0.75+(n-fb(p+uSol.xz*0.012))*5.0,0.45,1.2); c=mix(c,(solN()*0.26+uCieloH*0.50+uCieloS*0.10)*l,q);
    vec4 v=veNube(d); if(v.a>0.0){ v.a=min(v.a*1.015,1.0); c=mix(c,colorNube(v,d),v.a); } } // la marcha se para al 99 %: sin ese pico, el disco del sol atravesaría la nube más gorda
`
export function creaCielo () {
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, depthWrite: false, depthTest: true, side: T.BackSide, vertexShader: 'precision highp float; in vec3 position; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; out vec3 vD; void main(){ vD=position; mat4 v=viewMatrix; v[3]=vec4(0,0,0,1); gl_Position=(projectionMatrix*v*vec4(position,1.0)).xyww; }', fragmentShader: LUZ + /* glsl */`
in vec3 vD; out vec4 sale; uniform sampler2D tRuido;${VOLUMEN}
float fb(vec2 p){ return texture(tRuido,p).r*0.5+texture(tRuido,p*2.03+0.31).r*0.27+texture(tRuido,p*4.1+0.7).r*0.15+texture(tRuido,p*8.3+0.1).r*0.08; }
void main(){ vec3 d=normalize(vD); vec3 c=cielo(d);
  if(uNoche>0.75&&d.y>0.10){ vec2 e=d.xz/(1.0+d.y); float tot=(uNoche-0.75)*4.0*smoothstep(0.10,0.34,d.y); float px=max(fwidth(e.x),fwidth(e.y)); // estrellas de tres tamaños, ninguna pegada al horizonte
    for(int i=0;i<2;i++){ float N=i==0?120.0:34.0; vec2 g=e*N+float(i)*17.3; vec2 id=floor(g); float r=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453); float r2=fract(r*91.7); vec2 o=fract(g)-0.5-(vec2(fract(r*71.0),fract(r*137.0))-0.5)*0.7; float R=max(i==0?0.055:0.022,px*N*0.62); float br=i==0?0.02+0.10*r2*r2:0.12+0.75*r2*r2*r2; c+=mix(vec3(0.78,0.86,1.0),vec3(1.0,0.88,0.72),step(0.8,fract(r*37.0)))*step(i==0?0.90:0.92,r)*smoothstep(R,R*0.25,length(o))*br*tot; }
    float b=dot(d,normalize(vec3(0.62,0.35,-0.70))); c+=vec3(0.0030,0.0034,0.0046)*exp(-b*b*22.0)*(0.35+1.3*fb(e*1.3))*tot; } // y un rastro de Vía Láctea
  if(uPost>1.5){ float a=length(d-uSol)*57.3; float px=fwidth(a); float bajo=1.0-smoothstep(0.08,0.45,uSol.y); float R=mix(0.30,0.42,bajo); // el sol: disco de su tamaño, más apagado en el borde, y la corona que el aire le pone alrededor
    float o=min(a/R,1.0); c+=smoothstep(0.12,0.6,uSolCol.r)*(uSolCol*mix(60.0,40.0,bajo)*(1.0-0.45*o*o)*(1.0-smoothstep(R-px,R+px,a))+mix(uSolCol,uSolCol.r*mix(vec3(1.0),vec3(1.0,0.86,0.60),bajo),(0.45+0.45*bajo)*exp(-a*mix(0.5,0.28,bajo)))*mix(1.3,4.0,bajo)/(a*a+mix(0.22,0.9,bajo))); }
${NUBES}  float s=dot(d,uSol); if(uPost<1.5) c+=uSolCol*smoothstep(0.99992,0.99997,s)*30.0*smoothstep(0.12,0.6,uSolCol.r);
  sale=vec4(revela(mix(c,uNiebla,smoothstep(0.03,-0.03,d.y)*0.5)),0.0); }` })
  const g = new T.SphereGeometry(1, 32, 20); const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 5; return o
}
