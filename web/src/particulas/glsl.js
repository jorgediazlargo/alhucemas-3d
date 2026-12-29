// Sombreadores de las partículas. Todo el movimiento sale del tiempo, en el vértice: aquí no hay simulación. La luz también se calcula en el vértice (una vez por tarjeta) y el píxel sólo mezcla dos colores ya revelados.
import { LUZ } from '../luz.glsl.js'
const COMUN = `#define EN_VERTICE
${LUZ}
uniform mat4 viewMatrix,projectionMatrix; uniform sampler2D tRuido;
const vec2 VIENTO=vec2(-0.86,0.51); // brisa de levante
float azar(float a,float b){ return fract(sin(a*12.9898+b*78.233)*43758.5453); }
`
// uTipo: 0 polvo, 1 humo, 2 agua.  Polvo: a = origen y hora en que nace; b = velocidad (x,z), tamaño y cantidad.
// Humo: a = boca y suerte; b = número de bocanada, clase (0 cocina, 1 barco, 2 grúa, 3 horno), tamaño y desde qué actividad echa humo.  Agua: a = pie de la roca y suerte; b = hacia dónde mira, número, tamaño y cuánto se aparta de la orilla
export const NUBE_V = COMUN + `
in vec3 position; in vec4 a,b; uniform int uTipo; uniform vec4 uHumo; uniform vec3 uCorte; uniform highp sampler2D tFoco; uniform vec4 uCajaF; // uCorte: bocanadas por chimenea, reparto del polvo, distancia a la que se deja de ver
out vec2 vQ,vR; out float vH; flat out vec3 vC0,vC1; flat out vec4 vE; flat out vec2 vS; // vE: cantidad, mordida, escala del ruido, grosor del borde
vec3 farola(vec3 w){ if(uLuz<0.01||uCajaF.w<0.5) return vec3(0.0); ivec2 c=ivec2(floor((w.xz-uCajaF.xy)/uCajaF.z)); ivec2 t=textureSize(tFoco,0); if(c.x<0||c.y<0||c.x>=t.x||c.y>=t.y) return vec3(0.0); vec4 f=texelFetch(tFoco,c,0); vec2 m=uCajaF.xy+(vec2(c)+0.5)*uCajaF.z; vec3 d=vec3(m.x+f.x-w.x,f.y-w.y,m.y+f.z-w.z); float D=dot(d,d); float k=max(1.0-D/196.0,0.0); return vec3(1.0,0.70,0.40)*uLuz*f.a*k*k/(1.0+D*0.16); }
void main(){
  gl_Position=vec4(2.0,2.0,2.0,1.0); vQ=position.xy; vR=vec2(0.0); vH=9.0; vC0=vC1=vec3(0.0); vE=vec4(0.0); vS=vec2(0.0);
  vec3 w=a.xyz, vel=vec3(0.0), alb, mas=vec3(0.0); float r, k, largo=0.0, sem, suelo=-99.0, hacia, mor=0.75, esc=0.17, bor=0.75;
  if(uTipo==0){
    float t=uT-a.w; sem=azar(a.x,a.w); float L=2.6+2.6*sem; float f=t/L; if(t<0.0||f>=1.0||b.w<=0.0) return;
    float s2=azar(sem,3.1); float q=1.0-exp(-t*1.9); w.xz+=b.xy*q/1.9+VIENTO*(0.55*t*smoothstep(0.0,1.6,t)); w.y+=(0.38+1.05*s2)*b.z*(1.0-exp(-t*0.75));
    r=b.z*(0.30+1.25*(1.0-exp(-t*0.95))); w.y+=r*0.42; suelo=a.y; k=b.w*smoothstep(0.0,0.07,f)*pow(1.0-f,1.5)*(0.6+0.4*s2)*smoothstep(sem-0.12,sem,uCorte.y*1.12); alb=vec3(0.60,0.49,0.36); hacia=1.5; mor=0.85; mas=vec3(0.05,0.006,0.003)*uLuz*exp(-t*1.8)*b.w; // pilotos rojos del que lo levanta
  } else if(uTipo==1){
    if(b.x>=uCorte.x) return; int c=int(b.y+0.5); float g=smoothstep(b.w,b.w+0.22,uHumo[c]); if(g<=0.0) return;
    float L=c==1?7.5:c==2?14.0:12.5; float F=uT/L+(b.x+0.5*azar(b.x,a.w))/uCorte.x+a.w; float n=floor(F); float f=F-n; float t=f*L; sem=azar(n+b.x*7.0,a.w*31.0); float tb=uT-t; // la forma del penacho va con el aire: depende de cuándo salió cada bocanada
    float H=c==1?1.5:c==2?6.5:4.6; float sube=1.0-exp(-t/3.6); float dob=1.0-exp(-t/1.5); float V=0.75+0.5*b.z; w.y+=H*b.z*sube+0.07*t; w.xz+=VIENTO*V*(t-1.5*dob);
    vec2 m=vec2(sin(tb*0.83+a.w*40.0)+0.6*sin(tb*1.9+a.w*17.0),0.5*sin(tb*1.1+a.w*23.0)); w.xz+=vec2(-VIENTO.y,VIENTO.x)*m.x*0.09*t; w.y+=m.y*0.07*t; vel=vec3(VIENTO.x*V*dob,H*b.z/3.6*exp(-t/3.6)+0.07,VIENTO.y*V*dob); largo=length(vel)*L/uCorte.x*0.95;
    r=b.z*(c==1?0.13+0.21*t:0.20+0.20*t); k=g*smoothstep(0.0,0.03,f)*pow(1.0-f,1.1)*(0.75+0.5*sem)*(c==1?0.34:c==2?0.90:0.95)*(1.0-0.55*uNoche); alb=c==1?vec3(0.205,0.195,0.180):c==2?vec3(0.17,0.165,0.165):vec3(0.52,0.54,0.58); hacia=0.9; mor=0.95+0.45*f; esc=0.30; bor=1.35; r*=1.25; // jirones, no bolas: el borde se deshace desde que sale
  } else {
    float an=textureLod(tRuido,a.xz/61.0,0.0).r; float F=uT*0.1592+an*3.5+0.12*a.w; float n=floor(F); float o=azar(n,floor(a.w*97.0)); float fu=smoothstep(0.08,0.80,o); if(fu<=0.0) return; // a compás con la espuma de la orilla (mar.js), dos olas por vaivén; no todas rompen
    bool bru=b.y>3.5; sem=azar(b.y+n*3.0,a.w*53.0); float s2=azar(sem,b.y); float L=bru?2.8:1.15+0.35*s2; float t=(F-n)*6.28-(bru?0.45:0.0)-0.13*b.y*(bru?0.3:1.0); if(t<0.0||t>L) return; float f=t/L;
    vec2 N=vec2(sin(b.x),cos(b.x)); vec2 T=vec2(N.y,-N.x); suelo=0.0; alb=vec3(0.93,0.95,0.97); hacia=0.8; w.xz+=N*b.w+T*(b.y-1.5+(s2-0.5)*0.8)*0.75*b.z*(bru?0.4:1.0); // cuatro abanicos de agua, uno tras otro a lo largo de la roca, y dos jirones de bruma que se quedan flotando
    if(bru){ r=b.z*(0.55+0.55*t); w.y+=r*0.5+(0.9+0.5*sem)*fu*(1.0-exp(-t*1.6)); w.xz+=VIENTO*0.55*t; k=fu*0.34*smoothstep(0.0,0.12,f)*(1.0-f); mor=0.7; esc=0.2; bor=0.8; }
    else { r=b.z*(0.55+0.45*sem)*(0.6+0.5*fu); w.y+=r*0.80; vel=vec3(0.0,1.0,0.0); largo=r*(1.05+0.45*s2); k=0.9*(1.0-f*f); esc=-1.0-f; }
  }
  vec3 d=w-cameraPosition; float l=length(d); d/=l; k*=smoothstep(2.4,5.5,l/r)*(1.0-smoothstep(uCorte.z*0.75,uCorte.z,l)); if(k<0.006) return; // ni pegadas a la cámara ni donde no se distinguen
  float r1=max(r,l*0.0011); k*=r/r1; r=r1; largo=max(largo,r);
  vec4 p=viewMatrix*vec4(w,1.0); vec3 vv=mat3(viewMatrix)*vel; vec2 e=vv.xy; float el=length(e); float gi=sem*6.2832; vec2 u=vec2(sin(gi),cos(gi)); float es=1.0; if(largo>r*1.02&&el>0.001){ u=e/el; es=mix(1.0,largo/r,el/(length(vel)+0.001)); } // se estira a lo largo de su camino; si no, cada una con su giro
  vec2 x=vec2(u.y,-u.x); vec2 q=(x*position.x+u*position.y*es)*r; p.xy+=q; gl_Position=projectionMatrix*p;
  vH=suelo<-90.0||esc<0.0?9.0:(w.y+q.x*viewMatrix[1][0]+q.y*viewMatrix[1][1]-suelo-0.02)/(r*0.55); vR=vec2(sem*7.0+a.w,sem*3.0)+vec2(0.0,uTipo==2?0.0:uT*0.012);
  float s=sombra(w,vec3(0.0)); if(uTipo==2) s=0.35+0.65*s; float ct=max(dot(d,uSol),0.0); float fa=0.42+hacia*(0.35*ct*ct+0.85*pow(ct,8.0)); // a contraluz se enciende
  vec3 cie=mix(uCieloH,uCieloA,0.45)*1.1; vec3 amb=mix(uSuelo,cie,0.62)+vec3(0.0074,0.0086,0.0122)*uNoche+farola(w)*0.9+mas; vec3 sol=uSolCol*s;
  vC1=revela(niebla(alb*(amb*1.05+sol*fa),w)); vC0=revela(niebla(alb*(amb*0.80+sol*fa*0.45),w)); vE=vec4(min(k,0.95),mor,esc,bor);
  vec3 sv=mat3(viewMatrix)*uSol; vS=vec2(dot(sv.xy,x),dot(sv.xy,u))*0.55;
}`
// Escala del ruido negativa: abanico de agua que sube desde el pie de la tarjeta y cae (−1 al nacer, −2 al acabar)
export const NUBE_F = `precision highp float; uniform sampler2D tRuido; in vec2 vQ,vR; in float vH; flat in vec3 vC0,vC1; flat in vec4 vE; flat in vec2 vS; out vec4 sale;
void main(){ float m=1.0-dot(vQ,vQ); if(m<=0.0) discard; float a,l;
  if(vE.z<0.0){ float f=-1.0-vE.z; vec2 p=vec2(vQ.x,vQ.y+0.95); float ra=length(p); float an=atan(p.x,p.y); float n1=texture(tRuido,vec2(an*0.30+vR.x,ra*0.07-f*0.10+vR.y)).r; float n2=texture(tRuido,vQ*0.62+vR-vec2(0.0,f*0.35)).r;
    float al=1.9*pow(max(sin(3.1416*min(f*0.92+0.08,1.0)),0.0),0.8)*(0.35+1.15*n1)*(1.0-0.30*an*an); a=smoothstep(al,al*0.30,ra)*smoothstep(0.30,0.62,n1*0.45+n2*0.62-0.16*ra+0.12)*smoothstep(0.0,0.25,m)*smoothstep(-0.02,0.10,p.y)*vE.x; l=clamp(0.35+n2*0.9+dot(vQ,vS)*0.6,0.0,1.0); }
  else { float n=texture(tRuido,vQ*vE.z+vR).r*0.64+texture(tRuido,vQ.yx*vE.z*2.7+vR.yx+0.37).r*0.36; a=smoothstep(0.0,vE.w,m*1.30-(1.0-n)*vE.y)*vE.x*smoothstep(0.0,1.0,vH); l=clamp(0.5+dot(vQ,vS)+(n-0.48)*1.1,0.0,1.0); }
  sale=vec4(mix(vC0,vC1,l)*a,a); }`
// Motas: una caja de aire que acompaña a la cámara (cada mota está quieta en el mundo; al salir por un lado entra por el otro) y sólo se ve donde da el sol
export const MOTA_V = COMUN + `
in vec3 position; in vec4 a; uniform vec3 uMotas; out vec2 vQ; out vec4 vC; // uMotas: cuánto, alto de la imagen en píxeles por metro a un metro, tamaño mínimo
void main(){ gl_Position=vec4(2.0,2.0,2.0,1.0); vQ=position.xy; vC=vec4(0.0); const vec3 B=vec3(7.6,3.2,7.6); float s=a.w; float t=uT*(0.5+0.5*s);
  vec3 p=a.xyz*B+vec3(VIENTO.x*uT*0.10+0.22*sin(t*0.61+s*50.0)+0.09*sin(t*1.7+s*91.0),0.16*sin(t*0.43+s*70.0)-uT*0.008,VIENTO.y*uT*0.10+0.22*sin(t*0.53+s*33.0)); vec3 e=mod(p-cameraPosition+B*0.5,B)-B*0.5; float l=length(e); vec3 d=e/l; vec3 w=cameraPosition+e;
  float k=smoothstep(0.35,1.0,l)*smoothstep(3.8,2.6,max(abs(e.x),abs(e.z)))*smoothstep(1.6,1.1,abs(e.y))*smoothstep(1.4,0.5,e.y); float ct=max(dot(d,uSol),0.0); k*=uMotas.x*(0.08+0.55*ct*ct*ct+0.85*pow(ct,7.0)); if(k<0.02) return; k*=sombra(w,vec3(0.0))*(0.62+0.38*sin(uT*(0.7+1.6*s)+s*60.0)); if(k<0.02) return;
  float px=(0.0022+0.0030*s*s+0.0045*pow(s,9.0))*uMotas.y/l; float q=max(px,uMotas.z); k*=min(1.0,0.45+0.55*px/q); vec4 v=viewMatrix*vec4(w,1.0); v.xy+=position.xy*q*1.1*max(-v.z,0.0)/uMotas.y; gl_Position=projectionMatrix*v; k=min(k*1.25,0.95); vC=vec4(revela(uSolCol*1.1+uCieloS*0.35)*k,k); }`
export const MOTA_F = 'precision highp float; in vec2 vQ; in vec4 vC; out vec4 sale; void main(){ float m=max(1.0-dot(vQ,vQ),0.0); sale=vC*m*m; }'
