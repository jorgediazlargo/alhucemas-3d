// El mar de la bahía: color según el fondo, brillo del sol y espuma en la orilla. tFondo: R = profundidad (0 orilla, 1 = 40 m), G = distancia a la costa (0-60 m)
import * as T from 'three'
import { U } from './material.js'
import { LUZ } from './luz.glsl.js'
export function creaMar (fondo, caja) { // caja: [x0,z0,x1,z1] que cubre la textura
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...U, tFondo: { value: fondo }, uCaja: { value: new T.Vector4(...caja) } }, vertexShader: 'precision highp float; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform vec3 cameraPosition; out vec3 vW; void main(){ vec3 p=position; p.xz+=floor(cameraPosition.xz/50.0)*50.0; vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }', fragmentShader: LUZ + /* glsl */`
in vec3 vW; out vec4 sale; uniform sampler2D tRuido,tFondo; uniform vec4 uCaja;
vec2 ond(vec2 p,float t){ float e=0.004; vec2 q=p+vec2(t,t*0.6); float a=texture(tRuido,q).r; return vec2(texture(tRuido,q+vec2(e,0)).r-a,texture(tRuido,q+vec2(0,e)).r-a); }
void main(){ vec3 d=vW-cameraPosition; float l=length(d); vec3 v=-d/l; vec2 p=vW.xz;
  float f=1.0/(1.0+l*0.012); float g=1.0/(1.0+l*0.0016);
  vec2 s=(ond(p/7.0,uT*0.021)-ond(p.yx/9.0+0.3,uT*0.017).yx)*f+(ond(p/31.0,uT*0.011)+ond(p.yx/23.0,-uT*0.009).yx)*1.5*mix(f,g,0.5)+ond(p/190.0,uT*0.0025)*1.6*g;
  vec2 u=(p-uCaja.xy)/(uCaja.zw-uCaja.xy); vec4 b=vec4(1.0,1.0,0.0,1.0); if(u.x>0.0&&u.x<1.0&&u.y>0.0&&u.y<1.0) { b=texture(tFondo,vec2(u.x,u.y)); vec2 m=min(u,1.0-u)*(uCaja.zw-uCaja.xy); b=mix(vec4(1.0,1.0,0.0,1.0),b,smoothstep(0.0,170.0,min(m.x,m.y))); } float h=b.r*b.r*40.0; s*=1.0-0.62*b.b; vec3 n=normalize(vec3(-s.x*2.2,1.0,-s.y*2.2));
  float z=h/max(v.y,0.25); vec3 ab=exp(-mix(vec3(0.46,0.115,0.085),vec3(0.75,0.42,0.50),b.b)*z*0.75); vec3 arena=vec3(0.60,0.50,0.35); float al=texture(tRuido,p/83.0).r*0.6+texture(tRuido,p/21.0).g*0.4; arena=mix(arena,vec3(0.10,0.12,0.08),smoothstep(0.50,0.66,al)*smoothstep(1.2,4.0,h)*(1.0-0.6*smoothstep(7.0,14.0,h))*0.62); arena=mix(arena,vec3(0.15,0.15,0.11),b.b*0.8);
  vec3 luz=uSolCol*max(uSol.y,0.0)*0.8+mix(uCieloA,uCieloH,0.4); vec3 fondo=arena*ab*luz*0.55; vec3 agua=mix(vec3(0.004,0.036,0.062),vec3(0.012,0.028,0.026),b.b)*luz*(1.0-ab.b*0.85)+vec3(0.0,0.016,0.015)*luz*(1.0-ab.g)*ab.b*(1.0-b.b);
  float som=sombra(vW,vec3(0,1,0)); vec3 c=(fondo+agua)*mix(0.55,1.0,som);
  vec3 r=reflect(-v,n); r.y=abs(r.y)+0.02; float fr=0.02+0.98*pow(1.0-max(dot(n,v),0.0),5.0); fr*=mix(1.0,0.72,clamp(l/3000.0,0.0,1.0)); c=mix(c,cielo(normalize(r))*vec3(0.88,0.98,0.98),clamp(fr,0.0,1.0));
  vec3 hv=normalize(v+uSol); float ru=mix(0.07,0.20,clamp(l/1500.0,0.0,1.0)); float a2=ru*ru*ru*ru; float nh=max(dot(n,hv),0.0); float dd=nh*nh*(a2-1.0)+1.0; c+=uSolCol*min(a2/(3.14*dd*dd),60.0)*0.05*som;
  float o=b.g*60.0; float quieta=smoothstep(0.25,0.65,b.b); float lej=1.0-smoothstep(300.0,900.0,l); // espuma: encaje en la orilla y, donde el fondo es suave, dos o tres rompientes bajas que van entrando
  if(o<40.0&&lej>0.0&&quieta<1.0){ float e=texture(tRuido,p/4.3+uT*0.009).r*0.55+texture(tRuido,p.yx/1.5-uT*0.012).r*0.45; float an=texture(tRuido,p/61.0).r; float playa=1.0-smoothstep(0.10,0.24,h/(o+2.0));
    float w=max(0.0,o-0.6-1.1*sin(uT*0.5+an*11.0)); float es=smoothstep(0.0,0.14,e-(0.31+0.125*w))*(0.45+0.5*playa)*smoothstep(3.6,1.2,w);
    float f1=fract((o+uT*0.55)/8.5+an*1.6); float tr=texture(tRuido,p.yx/47.0+floor((o+uT*0.55)/8.5+an*1.6)*0.37).r; float en=playa*smoothstep(24.0,10.0,o)*smoothstep(1.5,4.0,o)*smoothstep(0.42,0.58,tr); float cr=smoothstep(0.0,0.05,f1)*smoothstep(0.34,0.05,f1); c*=1.0-0.16*en*smoothstep(0.86,1.0,f1); es=max(es,en*cr*smoothstep(0.32,0.60,e+0.22*cr)*0.75);
    c=mix(c,luz*0.52,clamp(es*(1.0-quieta)*lej,0.0,0.88)); }
sale=vec4(revela(niebla(c,vW)),1.0); }` })
  const g = new T.BufferGeometry(); const P = []; const I = []; const R = [0, 12, 30, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 16000, 40000]; const n = 48 // anillos: triángulos parejos en pantalla
  for (const r of R) for (let i = 0; i < n; i++) P.push(Math.sin(i / n * 6.283185) * r, 0, Math.cos(i / n * 6.283185) * r)
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i; const b = j * n + (i + 1) % n; I.push(a, a + n, b, b, a + n, b + n) }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; return o
}
