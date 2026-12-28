// La gente: huesos, andares y variedad, todo en el vértice. Lo que trae cada vértice lo escribe herramientas/gente65.py; lo que trae cada copia, cifra() de aquí abajo.
// Vértice: color.r = parte·8 + miembro + 64·tocado; color.g, color.b y normal.w = cuánto siguen a la 1.ª, 2.ª y 3.ª articulación. Copia: aTinte.w = variante(0-63)·8 + brío(0-7) + fase(0-1).
import * as T from 'three'
import C from './caras.json' with { type: 'json' }
const v3 = l => l.map(c => `vec3(${c.map(v => Math.pow(v, 2.2).toFixed(4)).join(',')})`).join(',')
export const cifra = (variante, brio, vueltas) => (variante & 63) * 8 + Math.max(0, Math.min(7, Math.round(brio * 7))) + Math.max(0, Math.min(0.998, vueltas - Math.floor(vueltas)))
export const talla = variante => 0.965 + 0.07 * (((variante & 63) * 0.61803) % 1) // la misma cuenta que hace el sombreador: la zancada depende de ella
export const variante = (x, z, k = 0) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 3.7) * 43758.5453; return Math.floor((s - Math.floor(s)) * 64) }
// Que dos vecinos del mismo tipo no salgan con la misma cara ni el mismo color. Qué cara toca lo decide la tarjeta gráfica entre tres posibles: se comparan las tres
const posibles = (rig, va) => [0, 1, 2].map(k => rig.caras[(va * 5 + k) % 8 % rig.caras.length])
export function distinta (id, rig, va, vecinos) { if (!vecinos.length) return va; let m = va; let mn = 1e9; for (let k = 0; k < 64 && mn > 0; k++) { const w = (va + k * 27) & 63; const f = posibles(rig, w); const c = prenda(id, w).join(); let n = 0; for (const u of vecinos) { n += posibles(rig, u).reduce((s, q, i) => s + f.filter((r, j) => r === q).length, 0) + (prenda(id, u).join() === c ? 2.5 : 0) } if (n < mn) { mn = n; m = w } } return m }
// De qué color va la prenda de tinte de cada tipo. Verano de 1965: camisa clara casi siempre, traje gris o crudo, lana sin teñir en la chilaba, luto en las mayores. El tono fino lo pone la propia foto de la tela
const CAMISA = ['#f3f1ea', '#f3f1ea', '#efe9da', '#e6e0cc', '#c9d6e2', '#dfe5ea', '#d8cfae', '#b9c4b4', '#a9b9c9', '#8f8f8a', '#7d8a99', '#a88f70']; const FAENA = ['#5d6d7e', '#8a7a63', '#c9c0a8', '#e4dfd0', '#6f7264', '#8b98a4', '#7c4a3c', '#4f5660']
const CHILABA = ['#f0ebdd', '#f0ebdd', '#e2d8c2', '#cfc0a2', '#a08a6e', '#8d8478', '#b9a98c', '#7a6a58']; const VESTIDO = ['#e9dfd0', '#b9cbd8', '#d9a5a0', '#8fa9b8', '#c9b46c', '#a8bfa0', '#4c5f7d', '#b5574a', '#efece2', '#d3b9c4', '#6e7f6a', '#c98f5e']; const LUTO = ['#2c2a2d', '#2c2a2d', '#38353a', '#4b4750', '#5b5a60', '#3d4350']; const BLUSA = ['#f3f1ea', '#f3f1ea', '#eee4d0', '#d5dfe8', '#e6cdc8', '#dcd9a8', '#c4d3c0']
const VISTE = { hombre_traje: ['#6b6a68', '#4a4c52', '#8a8478', '#c9bfa8', '#d8d0bc', '#5c5046', '#3c4252', '#9a917f'], hombre_fez: ['#f1ede1', '#e6dec9', '#d9cdb4', '#8f8a80', '#5f5b58'], chilaba_rayas: CHILABA, chilaba_turbante: CHILABA, chilaba_sentado: CHILABA, vendedor_sentado: CHILABA, mujer_haik: ['#f4f1e8', '#f4f1e8', '#ece5d4', '#ddd2ba', '#c5b596'], rifena_sombrero: ['#f0ebdd', '#e4d9c2', '#a0483c', '#d9cdb0', '#4c4a50', '#c98f7a'], pescador: FAENA, pescador_redes: FAENA, pescador_caja: FAENA, pescador_balancin: FAENA, marinero_red: FAENA, marinero_gorra: FAENA, hombre_paja: FAENA, mujer_vestido: VESTIDO, mujer_puerta: VESTIDO, mujer_sentada: VESTIDO, nina: ['#f3f1ea', '#e3b9b4', '#b7cfdf', '#e6d49a', '#c5d6b8', '#c9584c', '#f0e6d2'], mujer_falda: BLUSA, mujer_cubos: BLUSA, mujer_cesta: ['#f4f1e8', '#ece5d4', '#ddd2ba'], senora_mayor: LUTO, nino: ['#f3f1ea', '#e8dcc0', '#a9c0d2', '#b9544a', '#5c7694', '#c9b06a', '#8fa08a'], banista_hombre: ['#26304a', '#7d2a26', '#1f1f22', '#3e5f6d', '#b89a4a', '#5a6a52'], banista_mujer: ['#26304a', '#a8342e', '#1f1f22', '#3b7a80', '#e2c35c', '#efece4', '#c46f7f'], banista_sentada: ['#a8342e', '#26304a', '#3b7a80', '#e2c35c', '#efece4', '#1f1f22'] }
export const prenda = (id, va) => { const l = VISTE[id] || CAMISA; const h = parseInt(l[Math.floor(((va * 0.7548777) % 1) * l.length)].slice(1), 16); return [(h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255] }
export function uRig (r) { // malla.json -> uRig
  const [hy, hz, ky, kz, ay, az, sy, sz, ey, ez, ny, nz] = r.j; const V = (...a) => new T.Vector4(...a); const cara = Array.from({ length: 8 }, (_, i) => r.caras[i % r.caras.length]); const p = (l, i) => [...l[i % l.length].map(v => Math.pow(v, 2.2)), 0]
  const o = [V(hy, hz, ky, kz), V(ay, az, sy, sz), V(ey, ez, ny, nz), V(r.zancada, ...r.brazos, r.cabeza), V(r.tocados, r.sin, r.panza, r.vara), V(...cara.slice(0, 4)), V(...cara.slice(4))]; for (let i = 0; i < 6; i++) o.push(V(...p(r.ropa2, i))); for (let i = 0; i < 4; i++) o.push(V(...p(r.toca, i))); return o
}
export const GENTE = /* glsl */`
uniform vec4 uRig[17]; flat out float vPiel;
const vec3 PIELES[16]=vec3[16](${v3(C.piel)}); const vec3 PELOS[16]=vec3[16](${v3(C.pelo)});
const float TAU=6.2831853;
float az1(float v,float k){ return fract(sin(v*12.9898+k*78.233)*43758.5453); }
vec2 rz(vec2 q,float a){ float c=cos(a),s=sin(a); return vec2(q.x*c-q.y*s,q.x*s+q.y*c); } // q=(z,y); a>0 lleva hacia delante lo que cuelga
void pierna(float f,float brio,float S,vec2 H,vec2 K,vec2 A,vec2 dH,float pone,out float aM,out float aP,out float aF,out vec2 k1,out vec2 a1){ // f: 0 = el talón toca el suelo. Mientras apoya, el pie va hacia atrás justo a la velocidad a la que avanza el cuerpo
  const float ap=0.61; float a=S*ap*0.5; float z,g,al=0.0;
  if(f<ap){ float u=f/ap; z=mix(a,-a,u); g=0.30*(1.0-smoothstep(0.0,0.16,u))-0.98*pow(smoothstep(0.52,1.0,u),1.6); }
  else { float u=(f-ap)/(1.0-ap); float e=u-0.16*sin(TAU*u); z=mix(-a,a,e); g=mix(-0.98,0.30,smoothstep(0.0,0.78,u)); al=0.050*sin(3.14159*u); }
  z=(z-S*0.055)*brio+pone; g*=brio; al*=brio; vec2 pv=g<0.0?vec2(0.125,-A.y):vec2(-0.055,-A.y); vec2 q=pv-rz(pv,g); a1=A+vec2(z+q.x,q.y+al);
  vec2 h1=H+dH; vec2 d=a1-h1; float L1=length(K-H),L2=length(A-K); float D=length(d); float m=(L1+L2)*0.9985; if(D>m){ d*=m/D; D=m; a1=h1+d; }
  float t=atan(d.x,-d.y)+acos(clamp((L1*L1+D*D-L2*L2)/(2.0*L1*D),-1.0,1.0)); k1=h1+L1*vec2(sin(t),-cos(t)); vec2 w=a1-k1; vec2 r1=K-H,r2=A-K; aM=t-atan(r1.x,-r1.y); aP=atan(w.x,-w.y)-atan(r2.x,-r2.y); aF=g; }
float eje(float y,vec2 H,vec2 K,vec2 A,vec2 h1,vec2 k1,vec2 a1){ // cuánto se ha ido hacia delante la pierna a esa altura
  float u=clamp((H.y-y)/(H.y-K.y),0.0,1.0); if(y>K.y) return mix(h1.x-H.x,k1.x-K.x,u); u=clamp((K.y-y)/(K.y-A.y),0.0,1.0); return mix(k1.x-K.x,a1.x-A.x,u); }
void persona(inout vec3 p,inout vec3 n,inout vec2 uvg,inout vec3 col,inout vec3 tinte,vec4 c,float w3,bool foto){
  float cod=aTinte.w; float var=floor(cod/8.0); float br=floor(mod(cod,8.0)); float f=fract(cod); br/=7.0; vec3 w=vec3(c.g,c.b,w3); int b0=int(c.r*255.0+0.5); int parte=(b0>>3)&7, mie=b0&7, toc=b0>>6; if(!foto){ w=vec3(0.0); parte=0; mie=0; toc=0; }
  vec2 H=uRig[0].yx,K=uRig[0].wz,A=uRig[1].yx,Sh=uRig[1].wz,E=uRig[2].yx,N=uRig[2].wz; float S=uRig[3].x; float vara=uRig[4].w;
  float r1=az1(var,1.0),r2=az1(var,2.0),r3=az1(var,3.0),r4=az1(var,4.0),r5=az1(var,5.0),r6=az1(var,6.0);
  int ic=int(mod(var*5.0+floor(r1*3.0),8.0)); int cara=int((ic<4?uRig[5][ic]:uRig[6][ic-4])+0.5); vPiel=0.0;
  if(foto){ col=vec3(1.0); tinte=parte==1?aTinte.rgb:parte==2?uRig[7+int(r2*5.999)].rgb:parte==3?PIELES[cara]*1.62:parte==5?PELOS[cara]*10.0+0.055:parte==6?uRig[13+int(r3*3.999)].rgb:vec3(1.0); vPiel=parte==3||parte==4?1.0:parte==5?-1.0:0.0;
    if(parte==4){ uvg.x+=float(cara&3)*31.975; uvg.y-=float(cara>>2)*31.975; } }
  if(toc>0){ int e=r4<uRig[4].y?0:1+int(az1(var,9.0)*uRig[4].x*0.999); if(e!=toc){ p=vec3(0.0,N.y,N.x); return; } }
  // cuerpos distintos: ancho, barriga y forma de la cabeza
  float hombre=smoothstep(H.y-0.25,H.y,p.y)*(1.0-smoothstep(N.y-0.10,N.y-0.02,p.y)); float an=(r5-0.5)*0.11; float cab=smoothstep(N.y-0.03,N.y+0.03,p.y)*step(0.5,float(mie==6||!foto)); p.x*=1.0+an*(1.0-cab)*0.8+cab*(r6-0.5)*0.09; p.y+=cab*(p.y-N.y)*(r3-0.5)*0.07; p.z+=(p.z-N.x)*cab*(r2-0.5)*0.05;
  float ba=exp(-pow((p.y-H.y-0.13)/0.13,2.0))*hombre*(mie==3||mie==4?1.0-w.x:1.0); p.z+=smoothstep(-0.02,0.12,p.z-H.x)*ba*(max(r6-0.35,0.0)*1.5*uRig[4].z-0.2*uRig[4].z)*0.085; p.z*=1.0+an*0.5*hombre;
  float q=1.0-br; float t=uT*(0.23+0.12*r1)+var*2.3; float lad=sin(t)+0.35*sin(t*2.7+1.0); lad=clamp(lad*1.5,-1.0,1.0); bool sen=S<0.05; float parado=sen?0.0:q;
  float cL=f*TAU; float dy=-br*(0.030+0.017*cos(2.0*cL)); vec2 dH=vec2(br*0.012,dy-parado*(0.004+0.010*abs(lad))); // la cadera cae y el peso cambia de pierna
  float sx=br*0.020*sin(cL+0.5)*(sen?0.0:1.0)+parado*0.034*lad; vec2 kL,aL,kR,aR; float mL=0.0,pL=0.0,fL=0.0,mR=0.0,pR=0.0,fR=0.0;
  if(!sen){ float d=0.045*(r2-0.5)*parado; pierna(f,br,S,H,K,A,dH-vec2(0.0,0.012*parado*max(-lad,0.0)),d+0.035*parado*max(-lad,0.0),mL,pL,fL,kL,aL); pierna(fract(f+0.5),br,S,H,K,A,dH-vec2(0.0,0.012*parado*max(lad,0.0)),-d+0.035*parado*max(lad,0.0),mR,pR,fR,kR,aR); }
  if(foto&&mie==7){ p.x+=sx*0.62*p.y/H.y; p*=0.965+0.07*fract(var*0.61803); return; } // lo que se apoya en el suelo (la escoba): sigue a la mano sin doblarse
  float y0=p.y; float alt=smoothstep(A.y,H.y,y0); vec2 z=p.zy; vec2 nz=n.zy; vec2 z0=z;
  if(mie==1||mie==2){ bool iz=mie==1; float aM=iz?mL:mR,aP=iz?pL:pR,aF=iz?fL:fR; vec2 k1=iz?kL:kR,a1=iz?aL:aR; vec2 tor=z+dH*w.x; if(!sen){ float a=w.x-w.y,b=w.y-w.z; z=(z+dH)*(1.0-w.x)+(H+dH+rz(z0-H,aM))*a+(k1+rz(z0-K,aP))*b+(a1+rz(z0-A,aF))*w.z; nz=nz*(1.0-w.x)+rz(nz,aM)*a+rz(nz,aP)*b+rz(nz,aF)*w.z; } }
  else if(mie==5&&!sen){ float l=smoothstep(-0.13,0.13,p.x); float a=eje(y0,H,K,A,H+dH,kL,aL),b=eje(y0,H,K,A,H+dH,kR,aR); float de=smoothstep(-0.07,0.07,z.x-H.x); float env=mix(min(a,b),max(a,b),de); float m=(mix(env,mix(b,a,l),0.12+0.30*de)-(1.0-de)*br*0.055*smoothstep(K.y+0.15,A.y+0.15,y0))*w.x; nz.y-=nz.x*m/max(0.15,H.y-y0+0.1)*0.8; z.x+=m+dH.x; z.y+=dH.y*(1.0-w.x*0.6)+abs(m)*0.05; }
  else {
    z+=dH;
    if(mie==3||mie==4){ float iz=mie==3?1.0:-1.0; float fu=mie==3?uRig[3].y:uRig[3].z; float s=cos(cL)*iz; float hom=(-0.34*s+0.02)*br*fu+q*fu*vara*((az1(var,7.0+iz)-0.5)*0.22+0.02*sin(t*1.3+iz)); float gesto=step(0.62,az1(var,11.0+iz))*fu*vara*q; float hab=gesto*(0.95+0.22*sin(uT*1.7+var)*sin(uT*0.61+var*1.7)); float cod2=(0.07+0.20*max(-s,0.0))*br*fu+q*fu*vara*0.20*az1(var,8.0+iz)+hab; hom+=gesto*0.10;
      vec2 s1=Sh+dH; vec2 e1=s1+rz(E-Sh,hom); vec2 v=z0-Sh; float a=w.x-w.y,b=w.y; z=z*(1.0-w.x)+(s1+rz(v,hom))*a+(e1+rz(z0-E,hom+cod2))*b; nz=nz*(1.0-w.x)+rz(nz,hom)*a+rz(nz,hom+cod2)*b; float giro=gesto*b*0.35*iz; p.x-=giro*(length(z0-E))*0.55+w.x*0.0; } }
  p.zy=z; n.zy=nz;
  // tronco: gira contra las piernas; la cabeza mira por su cuenta
  float tr=mie==1||mie==2?0.0:mie==3||mie==4?mix(smoothstep(H.y,Sh.y,y0),1.0,w.x):smoothstep(H.y,Sh.y,y0); float gi=br*(sen?0.0:1.0)*0.085*cos(cL)*tr+parado*0.10*(r4-0.5)*tr; if(foto&&mie==6||!foto) gi*=0.35; float cg=cos(gi),sg=sin(gi); vec2 o=vec2(p.x,p.z-H.x); p.x=o.x*cg+o.y*sg; p.z=H.x-o.x*sg+o.y*cg; n.xz=vec2(n.x*cg+n.z*sg,-n.x*sg+n.z*cg);
  float inc=(br*0.035-parado*0.03*(r2-0.3))*(sen?0.0:1.0)*tr; p.z+=inc*max(0.0,y0-H.y); p.x+=sx*alt*(y0>H.y?mix(1.0,parado>0.5?0.1:0.7,smoothstep(H.y,N.y,y0)):1.0);
  if(mie==6){ float m=sin(uT*(0.31+0.2*r5)+var*1.9)+sin(uT*(0.17+0.1*r6)+var*4.1); m=clamp(m*0.9,-1.0,1.0)*(0.42*q+0.10*br); m=m*uRig[3].w*w.x; float ca=(r1-0.55)*0.16*w.x*uRig[3].w; float cx=sx*(parado>0.5?0.1:0.7); vec2 e=vec2(p.x-cx,p.z-N.x); float c1=cos(m),s1=sin(m); p.x=cx+e.x*c1+e.y*s1; p.z=N.x-e.x*s1+e.y*c1; n.xz=vec2(n.x*c1+n.z*s1,-n.x*s1+n.z*c1); vec2 h=rz(vec2(p.z-N.x,p.y-N.y),-ca); p.z=N.x+h.x; p.y=N.y+h.y; }
  if(foto&&!sen&&(mie==1||mie==2||mie==5)) p.y=max(p.y,0.006);
  p*=0.965+0.07*fract(var*0.61803);
}`
