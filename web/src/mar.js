// El mar de la bahía: color según el fondo, brillo del sol y espuma en la orilla. tFondo: R = profundidad (0 orilla, 1 = 40 m), G = distancia a la costa (0-60 m)
import * as T from 'three'
import { U } from './material.js'
import { LUZ } from './luz.glsl.js'
import { sin } from './sin.js'
import { RESACA } from './glsl/resaca.js'
// Las olas: [longitud, media altura, rumbo] en metros y grados (0 = este, 90 = sur). Entran del noreste. La misma suma mueve los vértices, inclina la luz en cada píxel y mece las barcas.
const OLAS = [[38, 0.13, 148], [23, 0.085, 127], [14, 0.054, 166], [8.5, 0.033, 112], [5.3, 0.02, 151], [3.1, 0.011, 184]].map(([l, a, g]) => { const k = 2 * Math.PI / l; const r = g * Math.PI / 180; return { l, a, x: Math.cos(r) * k, z: Math.sin(r) * k, w: Math.sqrt(9.8 * k) } })
const HAY = f => LUZ.includes(f + '(') // funciones que llegan con la luz nueva: sin ella el mar también se dibuja
const n4 = v => v.toFixed(5)
const giro = g => `vec2(${n4(Math.cos(g))},${n4(Math.sin(g))})`
const cada = f => OLAS.map(f).join('\n')
// Bajo 3 m de agua se van apagando (nunca asoma el fondo) y en el puerto queda sólo un resto. b: tFondo
const CALMA = 'float calma(vec4 b){ return smoothstep(0.15,3.2,b.r*b.r*40.0)*(1.0-0.88*smoothstep(0.05,0.6,b.b)); }'
const FONDO = `uniform sampler2D tFondo; uniform vec4 uCaja;
vec4 fondo(vec2 p){ vec2 t=uCaja.zw-uCaja.xy; vec2 u=(p-uCaja.xy)/t; if(u.x<=0.0||u.x>=1.0||u.y<=0.0||u.y>=1.0) return vec4(1.0,1.0,0.0,1.0); vec2 m=min(u,1.0-u)*t; return mix(vec4(1.0,1.0,0.0,1.0),textureLod(tFondo,u,0.0),smoothstep(0.0,170.0,min(m.x,m.y))); }
${CALMA}`
// Donde el fondo es suave el mar se vuelve paralelo a la orilla: una ola baja cada 8,5 m que se empina, rompe y se deshace. x: por dónde va (0 = la cresta), y: cuánta hay, z: altura, w: pendiente hacia la orilla
const ORILLA = `vec4 orilla(vec2 p,float o,float h){ float an=textureLod(tRuido,p/61.0,1.0).r; float q=(o+uT*0.95)/8.5+an*1.6; float f=fract(q); float tr=textureLod(tRuido,p.yx/47.0+(floor(q)+step(0.6,f))*0.37,1.0).r;
  float en=(1.0-smoothstep(0.10,0.24,h/(o+2.0)))*smoothstep(26.0,11.0,o)*smoothstep(0.4,2.4,o)*smoothstep(0.40,0.60,tr); float a=min(0.20,h*0.36)*en;
  float s=f>0.6?(f-0.78)/0.22:(0.55-f)/0.55; float c=clamp(s,0.0,1.0); return vec4(f,en,a*c*c*(3.0-2.0*c),a*6.0*c*(1.0-c)*(f>0.6?1.0/0.22:-1.0/0.55)/8.5); }`
// d: metros a la cámara. Cada ola se apaga antes de llegar a casillas que no la sabrían dibujar
const SUMA = `vec3 olas(vec2 q,float a,float d){ vec3 p=vec3(0.0); float f;
${cada(o => `f=${n4(o.x)}*q.x+${n4(o.z)}*q.y-${n4(o.w)}*uT; p+=vec3(${n4(-o.x / Math.hypot(o.x, o.z))}*sin(f),cos(f),${n4(-o.z / Math.hypot(o.x, o.z))}*sin(f))*${n4(o.a)}*(1.0-smoothstep(0.5,1.0,d/${n4(Math.min(120, o.l * 6))}));`)}
  return p*a; }`
const VERT = `precision highp float; precision highp int; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; uniform float uT; uniform sampler2D tRuido; out vec3 vW; out vec2 vP;
${FONDO}
${ORILLA}
${SUMA}
void main(){ vec3 p=position; p.xz+=floor(cameraPosition.xz/8.0+0.5)*8.0; vP=p.xz; vec2 e=abs(p.xz-cameraPosition.xz); float d=max(e.x,e.y);
  if(d<124.0){ vec4 b=fondo(p.xz); float a=calma(b);  p+=olas(p.xz,a,d);
    float g=b.g*60.0; if(g>0.4&&g<27.0&&b.b<0.3&&d<75.0) p.y+=orilla(vP,g,b.r*b.r*40.0).z*(1.0-smoothstep(35.0,75.0,d)); }
  vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }`
// Cuánto se mueve el agua en un sitio, para las barcas: s = [altura, pendiente hacia el este, pendiente hacia el sur]. r: medio casco; las olas más cortas que él no lo mueven
let aguas = null
export function calma (x, z) { if (!aguas) return 0; const { d, w, h, c } = aguas; const i = Math.floor((x - c[0]) / (c[2] - c[0]) * w); const j = Math.floor((z - c[1]) / (c[3] - c[1]) * h); if (i < 0 || j < 0 || i >= w || j >= h) return 1; const k = (j * w + i) * 4; const s = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) }; return s(0.15, 3.2, (d[k] / 255) ** 2 * 40) * (1 - 0.88 * s(0.05, 0.6, d[k + 2] / 255)) }
export function ola (s, x, z, t, c, r) { s[0] = s[1] = s[2] = 0; for (let i = 0; i < OLAS.length; i++) { const o = OLAS[i]; const f = o.x * x + o.z * z - o.w * t; const q = Math.PI * r / o.l; const a = o.a * c / (1 + q * q * 1.6); s[0] += a * Math.cos(f); const p = -a * Math.sin(f); s[1] += p * o.x; s[2] += p * o.z } return s }
// Rejilla fija al mundo: medio metro junto a la cámara y el doble en cada marco. Se corre de 8 en 8 m, que es múltiplo de todas las casillas: ningún vértice nada.
function rejilla () {
  const P = []; const I = []; const v = new Map(); const pon = (x, z) => { const k = x * 1e6 + z; let i = v.get(k); if (i === undefined) { i = P.length / 3; v.set(k, i); P.push(x, 0, z) } return i }
  const N = 32; let c = 0.5; for (let q = 0; q < 4; q++, c *= 2) for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) { if (q && i >= -N / 2 && i < N / 2 && j >= -N / 2 && j < N / 2) continue
    const w = (a, b) => { if (q < 3) { if (Math.abs(a) === N && b & 1) b--; if (Math.abs(b) === N && a & 1) a-- } return pon(a * c, b * c) } // en el borde sobran los vértices impares: así casa con el marco de fuera sin rendijas
    const [A, B, C, D] = [w(i, j), w(i + 1, j), w(i, j + 1), w(i + 1, j + 1)]; for (const [a, b, d] of (i + j) & 1 ? [[A, C, B], [B, C, D]] : [[A, C, D], [A, D, B]]) if (a !== b && b !== d && a !== d) I.push(a, b, d) }
  c /= 2; const L = []; for (let i = -N; i < N; i++) L.push([i, -N]); for (let i = -N; i < N; i++) L.push([N, i]); for (let i = N; i > -N; i--) L.push([i, N]); for (let i = N; i > -N; i--) L.push([-N, i])
  let k = 1; for (const s of [2, 4, 8, 16, 32, 64, 128, 256]) { for (let i = 0; i < L.length; i++) { const [a, b] = [L[i], L[(i + 1) % L.length]]; const [A, B, C, D] = [pon(a[0] * c * k, a[1] * c * k), pon(b[0] * c * k, b[1] * c * k), pon(a[0] * c * s, a[1] * c * s), pon(b[0] * c * s, b[1] * c * s)]; I.push(A, B, C, B, D, C) } k = s }
  return [P, I]
}
export function creaMar (fondo, caja) { // caja: [x0,z0,x1,z1] que cubre la textura
  const olas = !sin('mar'); if (olas && fondo.image) { const w = 383; const h = 358; const l = document.createElement('canvas'); l.width = w; l.height = h; const x = l.getContext('2d', { willReadFrequently: true }); x.drawImage(fondo.image, 0, 0, w, h); aguas = { d: x.getImageData(0, 0, w, h).data, w, h, c: caja } }
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, defines: olas ? { OLAS: 1, ...(HAY('desrevela') && { REFLEJO: 1 }) } : {}, uniforms: { ...U, tFondo: { value: fondo }, uCaja: { value: new T.Vector4(...caja) }, tReflejo: { value: null }, uReflejo: { value: 0 }, uMR: { value: new T.Matrix4() }, uTamR: { value: new T.Vector2(1, 1) } }, vertexShader: olas ? VERT : 'precision highp float; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; out vec3 vW; void main(){ vec3 p=position; p.xz+=floor(cameraPosition.xz/50.0)*50.0; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }', fragmentShader: LUZ + /* glsl */`
in vec3 vW; out vec4 sale; uniform sampler2D tRuido,tFondo; uniform vec4 uCaja;
${RESACA}
#ifdef REFLEJO
uniform sampler2D tReflejo; uniform float uReflejo; uniform vec2 uTamR; uniform mat4 uMR;
#endif
#ifdef OLAS
in vec2 vP;
#else
#define vP vW.xz
#endif
${CALMA}
${ORILLA}
const mat2 G1=mat2(0.85,0.53,-0.53,0.85), G2=mat2(0.42,-0.91,0.91,0.42);
vec2 riz(vec2 u){ return (texture(tPlaya,vec3(u,0.0)).rg-0.5)*6.6; } // pendientes de una lámina de rizos, con media cuadrática 1
void main(){ vec3 d=vW-cameraPosition; float l=length(d); vec3 v=-d/l; vec2 p=vW.xz;
  vec2 u=(p-uCaja.xy)/(uCaja.zw-uCaja.xy); vec4 b=vec4(1.0,1.0,0.0,1.0); if(u.x>0.0&&u.x<1.0&&u.y>0.0&&u.y<1.0) { b=texture(tFondo,u); vec2 m=min(u,1.0-u)*(uCaja.zw-uCaja.xy); b=mix(vec4(1.0,1.0,0.0,1.0),b,smoothstep(0.0,170.0,min(m.x,m.y))); }
  float h=b.r*b.r*40.0, o=b.g*60.0; float f=1.0/(1.0+l*0.012), g=1.0/(1.0+l*0.0016), lej=1.0-smoothstep(300.0,900.0,l), quieta=smoothstep(0.25,0.65,b.b), playa=1.0-smoothstep(0.10,0.24,h/(o+2.0));
  { vec2 q=(p-vec2(640.0,236.0))/vec2(88.0,182.0),q2=(p-vec2(894.0,1140.0))/vec2(75.0,200.0); playa*=1.0-smoothstep(0.85,1.25,min(dot(q,q),dot(q2,q2)))*(1.0-smoothstep(20.0,55.0,o)); } // fuera de las calas la costa es de peña, aunque el fondo baje suave
  // Rachas: el viento riza a rodales y deja calles lisas, estiradas en su rumbo
  vec2 wv=mat2(0.86,0.51,-0.51,0.86)*p; float ra=texture(tRuido,wv/vec2(1130.0,390.0)+uT*vec2(0.0004,0.0002)).r*0.55+texture(tRuido,G2*p/vec2(470.0,730.0)+0.3-uT*0.0003).r*0.45; // dos medidas que no casan: desde lo alto no se ve que se repita
  ra=smoothstep(0.36,0.58,ra); float vi=mix(0.34,1.50,ra)*(1.0-0.70*b.b)*(0.70+0.30*smoothstep(0.0,30.0,o));
  vec2 s=riz(p/7.3+uT*vec2(0.021,0.013))*0.040*f+riz(G1*p/19.0-uT*vec2(0.010,0.013))*G1*0.050*mix(f,g,0.5)+riz(G2*p/61.0+uT*vec2(0.007,-0.004))*G2*0.034*g;
  { float c=1.0-smoothstep(12.0,55.0,l); if(c>0.0) s+=riz(G2*p/2.3+uT*vec2(0.05,-0.03))*G2*0.075*c; } // rizos menudos: rompen los brillos de cerca
  s*=vi;
  float perd=0.0, alt=0.0; vec2 pen=vec2(0.0); vec4 ori=vec4(0.0); vec2 G=vec2(0.0);
  if(o>0.25&&o<27.0&&b.b<0.3&&lej>0.0){ ori=orilla(p,o,h); ori.yw*=0.25+0.75*playa; vec2 e=2.0/(uCaja.zw-uCaja.xy); G=vec2(textureLod(tFondo,u+vec2(e.x,0.0),0.0).g,textureLod(tFondo,u+vec2(0.0,e.y),0.0).g)-b.g; G/=max(length(G),0.004); }
#ifdef OLAS
  // Desde lo alto, seis senos puros se cruzan y parecen una tela. A partir de 60 m cada ola va por grupos, con la cresta ondulada, y se va borrando
  float le=smoothstep(60.0,200.0,l), bo=1.0-0.9*smoothstep(120.0,500.0,l); vec2 gr=le>0.0?vec2(textureLod(tRuido,p/263.0+uT*vec2(0.0052,-0.0036),1.0).r,textureLod(tRuido,G1*p/197.0+0.4+uT*vec2(0.0061,-0.0022),1.0).r)-0.47:vec2(0.0);
  float cal=calma(b); vec2 px=dFdx(vP),py=dFdy(vP); float F,q; vec2 K; // pen: pendiente de las olas que caben en el píxel; perd: lo inclinadas que son las que ya no caben, que pasa a ser aspereza
  ${cada((o, i) => `K=vec2(${n4(o.x)},${n4(o.z)}); F=dot(K,vP)-${n4(o.w)}*uT+le*12.0*dot(gr,${giro(i * 2.4)}); q=(1.0-smoothstep(0.8,2.6,abs(dot(K,px))+abs(dot(K,py))))*mix(1.0,smoothstep(-0.02,0.20,dot(gr,${giro(i * 2.4 + 2.171)}))*bo,le); pen-=K*sin(F)*${n4(o.a)}*q; alt+=cos(F)*${n4(o.a)}*q; perd+=${(o.a * o.a * (o.x * o.x + o.z * o.z) / 2).toFixed(7)}*(1.0-q);`)}
  pen*=cal; alt=alt*cal+ori.z; perd=perd*cal*cal+(0.0030*(1.0-f)*(1.0-f)+0.0014*(1.0-g))*(1.0-0.8*b.b)*vi*vi; pen+=G*ori.w*(1.0-smoothstep(120.0,300.0,l));
#endif
  vec3 n=normalize(vec3(-s.x-pen.x,1.0,-s.y-pen.y)); n=normalize(n+v*max(0.0,0.05-dot(n,v))); // la cara de la ola que mira para otro lado no se ve: sin esto sale una mancha del azul de lo alto

  // El fondo, donde lo pone la refracción: arena, praderas de posidonia con el borde vivo, bolos al pie de las peñas y la red de luz
  float som=sombra(vW,vec3(0,1,0)); float se=sqrt(1.0-(1.0-v.y*v.y)*0.565); float z=h*(1.0/se+0.35); vec2 pf=p-v.xz*0.752/se*min(h,9.0)-n.xz*min(h,3.0)*0.45; vec3 ab=exp(-mix(vec3(0.40,0.106,0.078),vec3(0.75,0.42,0.50),b.b)*z);
  vec3 sol=uSolCol*max(uSol.y,0.0), cl=mix(uCieloH,uCieloA,0.40)*1.38, luz=sol*0.8+mix(uCieloA,uCieloH,0.4); vec3 arena=mix(MOJA*0.77,vec3(0.37,0.318,0.225),smoothstep(0.10,0.85,h));
  if(ab.g>0.03){ float al=0.0,fi=0.0,ve=smoothstep(0.03,0.13,ab.g); /* lo hondo se borra poco a poco */ if(h>1.5||playa<0.99) al=texture(tRuido,pf/83.0).r*0.42+texture(tRuido,G1*pf/257.0+0.4).r*0.34+texture(tRuido,pf.yx/19.0).r*0.24;
    if(l<420.0){ vec3 q=texture(tPlaya,vec3(pf/8.3,0.0)).rgb; fi=(q.b-0.5)*(1.0-smoothstep(200.0,420.0,l)); float ro=(1.0-playa)*smoothstep(0.15,0.9,h)*smoothstep(0.40,0.45,al-fi*0.20); arena*=1.0+(q.r-0.5)*0.55*playa; arena=mix(arena,mix(vec3(0.150,0.135,0.095),vec3(0.030,0.034,0.026),smoothstep(-0.42,0.02,fi)),ro*0.92*ve); }
    float x=al+fi*0.055-0.535+0.02*(1.0-playa); float e=0.007+h*0.0018+fwidth(x)*0.7; float po=smoothstep(-e,e,x)*smoothstep(2.2,3.4,h+fi)*(1.0-smoothstep(9.0,17.0,h)*0.7); arena=mix(arena,vec3(0.040,0.058,0.034)*(1.0+fi),po*0.90*ve); }
  arena=mix(arena,vec3(0.10,0.10,0.075),b.b*0.85); vec3 L=(o<6.0?uSolCol*max(dot(normalize(vec3(G.x,3.2/max(1.0-o/6.0,0.05),G.y)),uSol),0.0):sol)*som+cl;
  { float k=(1.0-smoothstep(25.0,110.0,l))*smoothstep(0.03,0.40,h)*exp(-h*0.30)*(1.0-b.b)*smoothstep(0.12,0.55,uSol.y); if(k>0.01){ float r1=texture(tPlaya,vec3(pf/3.9+uT*vec2(0.022,0.016),2.0)).r,r2=texture(tPlaya,vec3(G1*pf/3.1-uT*vec2(0.019,0.024),2.0)).r; L+=sol*som*k*(min(min(r1,r2)*5.0+(r1+r2)*1.1,2.4)-0.85)*0.55; } }
  vec3 agua=mix(vec3(0.004,0.036,0.062),vec3(0.007,0.017,0.0155),b.b)*luz*(1.0-ab.b*0.85)+vec3(0.0,0.0205,0.0215)*luz*(1.0-ab.g)*ab.b*(1.0-b.b); vec3 c=arena*ab*L*0.93+agua*mix(0.55,1.0,som);
#ifdef OLAS
  { float tras=max(alt+0.03,0.0)*pow(max(dot(-v,normalize(vec3(uSol.x,0.0,uSol.z))),0.0),3.0)*pow(clamp(0.5-0.5*dot(n,v)+0.25,0.0,1.0),2.0)*(1.0-smoothstep(0.35,0.75,uSol.y)); c+=uSolCol*vec3(0.05,0.34,0.27)*tras*som*(1.0-b.b); } // a contraluz, el sol atraviesa lo alto de la ola
#endif
  vec3 r=reflect(-v,n); r.y=abs(r.y)+0.02; float fr=0.02+0.98*pow(1.0-max(dot(n,v),0.0),5.0); fr*=mix(1.0,0.72,clamp(l/3000.0,0.0,1.0))*mix(1.0,mix(1.55,0.80,ra),smoothstep(20.0,120.0,l)*(1.0-b.b)); // las calles lisas espejean más; lo rizado se ve más hondo
  if(o<4.0&&quieta<1.0){ float k=smoothstep(0.1,2.6,o+(texture(tRuido,p/5.1).r-0.47)*2.4); fr*=mix(mix(0.40,1.0,k),1.0,quieta); } // junto a la arena la lámina es tan fina que espejea como lo mojado: así no se ve la línea recta en que se cortan las dos mallas
  vec3 re=cielo(normalize(r));
#ifdef REFLEJO
  if(uReflejo>0.0){ // el pueblo del revés: se busca adónde iría a parar el rayo reflejado, y la aspereza lo estira hacia arriba y hacia abajo
    float D=mix(14.0,6.0,b.b)+l*0.45; float es=sqrt(perd+0.0002+(1.0-b.b)*mix(0.003,0.013,smoothstep(5.0,200.0,l))); float ry=r.y-0.02; ry=sqrt(ry*ry+es*es*(1.0-b.b)); vec3 a=vec3(vW.x,-vW.y,vW.z)+vec3(r.x,-ry,r.z)*D; vec4 q0=uMR*vec4(a+vec3(0.0,es*D*1.1,0.0),1.0); vec4 q1=uMR*vec4(a-vec3(0.0,es*D*2.6,0.0),1.0);
    vec2 u0=q0.xy/q0.w*0.5+0.5; vec2 u1=q1.xy/q1.w*0.5+0.5; float lod=clamp(log2(length((u1-u0)*uTamR)*0.25+0.001),0.0,4.0); vec4 R=vec4(0.0); for(int i=0;i<4;i++) R+=textureLod(tReflejo,mix(u0,u1,(float(i)+0.5)*0.25),lod)*0.25;
    vec2 m=min(min(u0,1.0-u0),min(u1,1.0-u1)); R*=uReflejo*mix(0.85-0.40*smoothstep(10.0,300.0,l),1.0,b.b)*smoothstep(0.0,0.03,min(m.x,m.y)); float A=max(max(R.a,0.001),max(R.r,max(R.g,R.b))); re=re*(1.0-R.a)+${HAY('desrevela') ? 'desrevela(R.rgb/A)' : 'R.rgb/A'}*A/uExp; }
#endif
  if(quieta>0.0&&l<60.0){ float a=texture(tRuido,p/13.0+s*0.8+uT*0.002).r; float k=smoothstep(0.50,0.60,a)*quieta*(1.0-smoothstep(22.0,60.0,l)); re=mix(re,re*(0.85+0.36*cos(6.283*(a*5.0+vec3(0.0,0.33,0.67)))),k*0.30); fr=mix(fr,min(fr*1.25+0.012,1.0),k); } // una telilla de gasóleo en la dársena
  c=mix(c,re*vec3(0.90,0.98,0.98),clamp(fr,0.0,1.0));

  vec3 hv=normalize(v+uSol); float nh=max(dot(n,hv),0.0);
#ifdef OLAS
  { float a2=0.00006+perd*2.0; float vh=max(dot(hv,v),0.0); float ref=clamp((0.02+0.98*pow(1.0-vh,5.0))/(4.0*max(vh*vh,0.06)),0.003,0.5); float dd=nh*nh*(a2-1.0)+1.0; float k=a2/(3.14*dd*dd)*ref, lj=smoothstep(12.0,110.0,l), t=clamp(ref*12.0,0.30,mix(4.0,0.30,lj)); float g=dot(n.xz,normalize(v.xz+uSol.xz)); c+=uSolCol*k/(1.0+k/t)*som*mix(1.0,0.15+1.25*smoothstep(-0.05,0.10,g),lj); } // con el sol bajo y de frente, el agua es casi un espejo; de lejos sólo brilla la cara de la ola que mira al sol, para que no sea una lámina blanca
#else
  { float ru=mix(0.07,0.20,clamp(l/1500.0,0.0,1.0)); float a2=ru*ru*ru*ru; float dd=nh*nh*(a2-1.0)+1.0; c+=uSolCol*min(a2/(3.14*dd*dd),60.0)*0.05*som; }
#endif
  // Espuma: la lámina que sube y baja en la arena, la ola que rompe y se deshace en encaje, y un cordón al pie de las peñas
  if(o<27.0&&lej>0.0&&quieta<1.0){ float cu=0.0; vec3 R0=vec3(0.0);
    if(o<9.0){ vec3 R=R0=resaca(p); cu=labio(R.x,h*0.45+max(R.z,0.0))*playa*(1.0-smoothstep(2.0,8.0,o)); float w=0.62-0.20*max(0.0,o-0.5-0.9*sin(uT*0.55+p.x*0.11+p.y*0.13)); cu=max(cu,w*(1.0-playa)); }
    float x=ori.x>0.5?ori.x-1.0:ori.x; float cr=smoothstep(-0.055,0.0,x)*max(exp(-max(x-0.03,0.0)*9.0),0.42*(1.0-smoothstep(0.15,0.58,x))); if(ori.y*cr>0.0) cu=max(cu,ori.y*cr*(0.42+0.95*texture(tRuido,p/7.7-uT*0.01).r)); c*=1.0-0.12*ori.y*smoothstep(-0.20,-0.04,x)*(1.0-smoothstep(-0.04,0.0,x));
    if(cu>0.02){ vec2 pe=p+G*(max(R0.z,0.0)*0.9+smoothstep(0.8,6.0,o)*(0.8*sin(uT*0.70)+o*0.10)); vec4 na=espuma(pe,cu*lej,l); c=mix(c,na.rgb*L,na.a*(1.0-quieta)); } }
sale=vec4(revela(niebla(c,vW)),${HAY('honda') ? 'honda(vW)' : '1.0'}); }` })
  const g = new T.BufferGeometry(); const P = []; const I = []; const R = [0, 12, 30, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 16000, 40000]; const n = 48 // anillos: triángulos parejos en pantalla
  for (const r of R) for (let i = 0; i < n; i++) P.push(Math.sin(i / n * 6.283185) * r, 0, Math.cos(i / n * 6.283185) * r)
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i; const b = j * n + (i + 1) % n; I.push(a, a + n, b, b, a + n, b + n) }
  const [Po, In] = olas ? rejilla() : [P, I]; g.setAttribute('position', new T.Float32BufferAttribute(Po, 3)); g.setIndex(In); const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; return o
}
// Al pie de cada casco, la sombra que se mete debajo y un hilo de espuma: un anillo pegado al agua por barca, todos en una llamada
export function creaCascos (barcas, co) {
  const n = barcas.length; const A = new Float32Array(n * 4); const B = new Float32Array(n * 3); const medidas = new Map()
  for (const t of co.t.values()) for (const v of t.din) { if (!barcas.includes(v)) continue; let m = medidas.get(t); if (!m) { m = [0, 0]; for (const { p } of t.lejos.length ? t.lejos : t.cerca) for (let i = 0; i < p.pos.length; i += 4) if (Math.abs(p.pos[i + 1] / 256 - 0.06) < 0.16) { m[0] = Math.max(m[0], Math.abs(p.pos[i + 2]) / 256); m[1] = Math.max(m[1], Math.abs(p.pos[i]) / 256) } medidas.set(t, m) }
    const i = barcas.indexOf(v); A.set([v.x, v.z, v.g0, v.w], i * 4); B.set([m[0] * v.e, m[1] * v.e, calma(v.x, v.z)], i * 3) }
  const g = new T.InstancedBufferGeometry(); const P = []; const I = []; const k = 24; for (let j = 0; j < 3; j++) for (let i = 0; i < k; i++) P.push(Math.sin(i / k * 6.283185), Math.cos(i / k * 6.283185), j); for (let j = 0; j < 2; j++) for (let i = 0; i < k; i++) { const a = j * k + i; const b = j * k + (i + 1) % k; I.push(a, a + k, b, b, a + k, b + k) }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.setAttribute('a', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('b', new T.InstancedBufferAttribute(B, 3)); g.instanceCount = n
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, vertexShader: `precision highp float; precision highp int; in vec3 position; in vec4 a; in vec3 b; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; uniform float uT; out vec3 vW; out vec2 vK;
${SUMA}
void main(){ float g=a.z+sin(uT*0.13+a.w)*0.05; float j=position.z; vec2 q=vec2(position.x*(b.y*(j<0.5?0.4:0.97)+(j>1.5?0.35+b.y*0.18:0.0)),position.y*(b.x*(j<0.5?0.7:0.99)+(j>1.5?0.35+b.y*0.18:0.0))); vec2 p=a.xy+vec2(q.x*cos(g)+q.y*sin(g),q.y*cos(g)-q.x*sin(g)); vec2 e=abs(p-cameraPosition.xz); vW=vec3(p.x,0.02,p.y)+olas(p,b.z,max(e.x,e.y)); vK=vec2(max(j-1.0,0.0),b.z); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.0); gl_Position.z-=0.0004*gl_Position.w; }`, fragmentShader: LUZ + `in vec3 vW; in vec2 vK; out vec4 sale; uniform sampler2DArray tPlaya;
void main(){ float k=1.0-vK.x; float e=texture(tPlaya,vec3(vW.xz/2.9+uT*0.006,0.0)).b*0.55+texture(tPlaya,vec3(vW.zx/1.1-uT*0.009,0.0)).b*0.45; float es=smoothstep(0.0,0.16,e+k*0.24-0.88+0.10*vK.y)*k*(0.12+0.45*vK.y); float so=k*k*0.55; vec3 luz=uSolCol*max(uSol.y,0.0)*0.8+mix(uCieloA,uCieloH,0.4);
  float al=es+so*(1.0-es); sale=vec4(revela(niebla(luz*0.42*es/max(al,0.001),vW)),al*(1.0-smoothstep(150.0,260.0,length(vW-cameraPosition)))); }` })
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = 4.5; o.userData.sinSombra = 1; return o
}
