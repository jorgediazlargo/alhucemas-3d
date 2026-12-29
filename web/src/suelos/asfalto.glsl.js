// Calzadas: ASFALTO. Riego asfáltico viejo de los años cuarenta y cincuenta, comido por el sol: árido a la vista, cuarteado, remiendos de pala y tierra que se mete por los bordes (fotos 145, 133 y 157).
// Capa 3: el firme (2,2 m). Capa 4: máscaras (4,2 m): r gotas, g grietas por orden, b rodales, a: qué pedazo del borde salta antes. Las hace gen/pisos/asfalto.py.
import { sin } from '../sin.js'
export const ASFALTO = /* glsl */`
const mat2 VF=mat2(0.4132,0.1932,-0.1932,0.4132), VM=mat2(0.2055,-0.1201,0.1201,0.2055); // giradas, para que ninguna calle vaya con el dibujo
const vec3 POLVO=vec3(0.312,0.250,0.172); // entre C.tierra y C.palida de gen/suelo.mjs, en lineal: lo que hay al lado
void pisoAsfalto(vec2 t,float dist){ vec2 pl=vW.xz; vec2 u=VF*pl, w=VM*pl; float cerca=1.0-smoothstep(12.0,45.0,dist), le=1.0-smoothstep(60.0,150.0,dist);
  vec4 c=texture(tPiso,vec3(u,3.0)), m=texture(tPiso,vec3(w,4.0)); float n=texture(tRuido,pl/57.0).r, n2=texture(tRuido,pl.yx/11.0+0.21).r; vec3 bo=max(vec3(0.0),bordes(pl)-0.55)*1.25; vec2 fw=fwidth(pl); float px=max(fw.x,fw.y); // el mapa no baja de medio metro largo; px: metros que tapa un píxel
  float s,hw,cf, ro=0.0, eje=0.0, jun=0.0, liso=0.0; if(via(pl,s,hw,cf)){ cf*=0.4+0.6*le; float an=smoothstep(2.6,3.2,hw); float d=abs(abs(s)-mix(0.0,1.65,an))+(n2-0.47)*0.35; float a=(d-0.74)/0.30; ro=cf*exp(-a*a); eje=cf*max(0.0,1.0-2.2*d*d); // rodadas y el lomo entre ellas
    float f=px+0.004; jun=an*step(0.6,cf)*le*(1.0-smoothstep(0.005,0.005+1.5*f,abs(s+(n2-0.47)*0.5+(m.b-0.5)*0.12)))*min(1.0,0.014/f)*smoothstep(0.44,0.56,n2)*0.6; } // junta entre las dos manos de riego
  { vec2 r=vec2(425.4-pl.x,pl.y-537.37); liso=0.13*(1.0-smoothstep(28.0,42.0,length(r-vec2(5.0,12.0)))); if(abs(r.x-7.0)<17.0&&abs(r.y-2.0)<5.0){ float d=abs(r.y-0.14*r.x-0.0048*r.x*r.x+(n2-0.47)*0.10); float f=px+0.002; jun=max(jun,(1.0-smoothstep(0.03,0.03+1.5*f,d))*min(1.0,0.06/f)*(1.0-smoothstep(13.0,17.0,abs(r.x-7.0)))); } } // la junta larga de la plaza del Rif (foto 145), que está más entera que las calles
  // remiendos: paletadas de alquitrán y gravilla en los baches
  vec2 k=floor(pl/9.0); vec3 h=fract(k.xyx*vec3(0.1031,0.1030,0.0973)); h+=dot(h,h.yzx+33.33); h=fract((h.xxy+h.yzz)*h.zyx); vec2 q=pl-(k+0.25+0.5*h.xy)*9.0; q=vec2(q.x*0.8+q.y*0.6,(q.y*0.8-q.x*0.6)*(1.0+h.x*0.9)); float R=h.z>0.56?0.25+1.1*h.y*h.y:-9.0; float dp=length(q)-R+(m.b-0.5)*0.55+(n2-0.47)*0.7; float fp=max(px,0.02); float par=le*(1.0-smoothstep(-fp,fp,dp)); float lab=le*(1.0-smoothstep(0.02,0.05+fp,abs(dp)));
  // grietas: donde el firme está cansado (zona) salen primero las largas y luego el cuarteado
  float zona=smoothstep(0.47,0.70,n*0.55+n2*0.45+0.10*eje+0.10*(1.0-smoothstep(0.0,1.6,bo.x))-liso)*(1.0-par); float um=0.24+0.66*zona; float gr=smoothstep(um,um-0.34,m.g);
  // polvo: junto al bordillo, al pie de las casas, por donde entra la tierra y en el lomo; llena primero lo hondo
  float bz=min(bo.z,bo.y+0.1); float pv=0.16+0.80*(1.0-smoothstep(0.0,0.15+1.1*n2,bz))+0.55*(1.0-smoothstep(0.0,0.8+4.0*n2,bo.x))+0.12*eje-0.30*ro+(n-0.47)*0.5+(m.b-0.5)*0.35-0.12*par; float po=clamp((pv-0.75*c.a+0.05)*1.9,0.0,1.0)*0.85;
  // borde comido: saltan pedazos enteros y la tierra ocupa el hueco
  float lim=0.08+m.a*(0.20+1.5*n2*n2+0.4*zona); float fb=max(px*0.8,0.025); float tie=1.0-smoothstep(-fb,fb,bo.x-lim); float can=le*(1.0-tie)*(1.0-smoothstep(0.0,0.07+fb,bo.x-lim));
  vec3 g=c.rgb*2.857; g=mix(vec3(1.0),g,(0.85+0.25*par-0.25*ro)*(1.0-0.55*po)*(0.62+0.38*cerca));
  vec3 a=gA*g*0.86; a*=(1.0+0.22*(m.b-0.5)+0.24*(n-0.47))*(1.0-0.16*ro*(0.55+0.45*le)+0.05*eje); a*=mix(vec3(1.0),vec3(0.72,0.71,0.70),par)*(1.0-0.25*lab);
  float ac=1.0-m.r; ac*=le*smoothstep(0.15,0.8,eje+0.25*(1.0-ro))*(0.6+0.4*smoothstep(0.4,0.6,n)); a*=1.0-0.62*ac;
  a=mix(a,(POLVO+vec3(0.0,0.010,0.022))*(0.88+0.40*c.a),po*0.88); a*=1.0-0.46*max(gr*(1.0-0.6*po),jun*0.9); a*=1.0-0.20*can;
  a=mix(a,POLVO*(0.72+0.24*c.a+0.35*(n2-0.47)+0.25*(m.b-0.5))*mix(vec3(1.0),c.rgb*2.857,0.30),tie);
  ${sin('asfalto') ? '' : 'a=mix(a,vec3(dot(a,vec3(0.3,0.59,0.11)))*vec3(1.02,1.0,0.965),0.62*(1.0-0.7*max(tie,po)))*mix(0.70,0.95,max(tie,po));'} // alquitrán viejo: gris, no arena
  gA=a; gRug=mix(mix(0.92,0.70,ro*(1.0-po)),0.98,max(po,tie)); gRug=mix(gRug,0.45,ac); gEsp=0.05+0.05*ac+0.03*ro; gCav=1.0-cerca*0.22*max(gr,can);
  if(dist<45.0){ vec2 e=vec2(0.0); vec2 z=texture(tPisoN,vec3(w,4.0)).rg*2.0-1.0; z*=(0.35+0.65*zona)*(1.0-0.6*po)*(1.0-tie); z.y=-z.y; e+=(z*VM)*4.2; if(dist<18.0){ vec2 y=texture(tPisoN,vec3(u,3.0)).rg*2.0-1.0; y.y=-y.y; e+=(y*VF)*2.19*(0.9-0.4*ro-0.5*po)*(1.0-smoothstep(6.0,18.0,dist)); } gN=normalize(gN+vec3(e.x,0.0,e.y)*(1.0-smoothstep(20.0,45.0,dist))); } }
`
