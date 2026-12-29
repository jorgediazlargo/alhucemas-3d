// La forma de las nubes. Un solo mapa dice dónde hay nube, y de él salen las dos cosas: el volumen que se ve en el cielo y la sombra que cae en el suelo.
// Cada nube es un montón de bolas puestas sobre un suelo invisible (la panza). El mapa guarda, en metros, cuánto se está metido en la bola más honda; con eso basta para saber también la altura del techo, y así una nube chica es baja y una ancha es alta: nunca salen columnas.
import { sin } from '../../sin.js'
export const BASE = 900; export const ALTO = 900; export const LOSA = 10240 // panza y grueso máximo de la capa, y cada cuánto se repite el mapa (metros)
const HONDO = 2000 // metros de hondura por unidad de mapa; el canto está en 0,5
// Se pinta una vez al arrancar. u de 0 a 1, sin costura
export const MAPA = /* glsl */`
uint sN; uint revN(uint v){ v=v*747796405u+2891336453u; v=((v>>((v>>28u)+4u))^v)*277803737u; return (v>>22u)^v; } float aN(){ sN=revN(sN); return float(sN>>8u)/16777216.0; }
void siembraN(vec2 c,float P,uint k){ uvec2 q=uvec2(mod(c+P,P)); sN=revN(q.x+revN(q.y+revN(k))); }
float vN(vec2 u,float P){ vec2 p=u*P; vec2 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.0-15.0)+10.0); vec4 h; for(int k=0;k<4;k++){ siembraN(i+vec2(k&1,k>>1),P,9u); h[k]=aN(); } return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
// Dónde se juntan las nubes: corros grandes y, entre ellos, claros grandes
float corroN(vec2 u){ return smoothstep(0.35,0.55,vN(u,3.0)*0.62+vN(u,8.0)*0.38); }
// Una familia de nubes: una por casilla (o ninguna), de lado s entre a y b metros, hecha de n bolas en fila, más gordas en medio y tendidas más o menos con el viento. suelta: cuántas salen fuera de los corros; chata: cuánto levanta
float familiaN(vec2 u,float P,float a,float b,float hay,float suelta,int n,float largo,float chata,uint k){ vec2 p=u*P,i=floor(p); float L=${LOSA}.0/P; float m=-400.0;
  for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 c=i+vec2(x,y); siembraN(c,P,k); vec2 o=c+vec2(aN(),aN()); float z=aN(),K=corroN(o/P); float s=mix(a,b,z*z*(0.35+0.65*K)); if(aN()>mix(suelta,hay,K)) continue;
    float g=0.5+(aN()-0.5)*1.9; vec2 e=vec2(cos(g),sin(g)); vec2 w=(p-o)*L;
    for(int j=0;j<n;j++){ float t=(float(j)+aN())/float(n)*2.0-1.0; float r=s*(1.0-0.62*t*t)*(0.4+0.6*aN()); vec2 d=w-e*t*s*largo-vec2(-e.y,e.x)*(aN()-0.5)*s*1.2; m=max(m,(r*r-dot(d,d))/(2.0*r)); } } return m>0.0?m*chata:m; }
float mapaNube(vec2 u){ u+=(vec2(vN(u,23.0),vN(u+0.4,23.0))-0.5)*0.016+(vec2(vN(u,61.0),vN(u+0.4,61.0))-0.5)*0.007;
  float m=max(familiaN(u,4.0,280.0,680.0,1.0,0.0,14,1.6,1.0,1u),max(familiaN(u,9.0,120.0,360.0,1.0,0.17,8,1.5,0.85,2u),familiaN(u,24.0,35.0,130.0,0.45,0.04,5,1.3,0.6,3u))); return clamp(0.5+m/${HONDO}.0,0.0,1.0); }
`
// x: metros sobre el plano de la panza. Dónde cae el mapa con el viento y cuánto hay que pasar para que haya nube: menos por los montes que sobre el pueblo.
// La losa va girada y ondulada, y el umbral sube y baja muy despacio: cada repetición sale con otras nubes
export const SITIO = /* glsl */`
vec2 airN(vec2 x){ return x+vec2(uT*5.0,uT*1.2); }
vec2 sitioN(vec2 x){ x=airN(x); x+=800.0*sin(x.yx*vec2(0.00031,0.00027)+vec2(0.6,2.1)); return vec2(x.x*0.8829-x.y*0.4695,x.x*0.4695+x.y*0.8829)/${LOSA}.0; }
float umbralN(vec2 x){ vec2 a=airN(x); vec2 g=x-uSol.xz/max(uSol.y,0.12)*${BASE}.0; return ${sin('luz') ? '0.5' : '0.519'}+0.030*sin(a.x*0.00043+a.y*0.00019+1.3)*sin(a.y*0.00037-a.x*0.00011)+mix(0.026,-0.004,smoothstep(700.0,2100.0,length((g-vec2(420.0,250.0))*vec2(0.9,1.0)))); }
`
// Ruido en 3D que se repite, 96x96x96: r, borbotones grandes; g, borbotones pequeños. p de 0 a 1. Bolas redondas con la arista entre ellas marcada, como la coliflor
export const RUIDO = /* glsl */`
vec3 h3(vec3 p,float P){ p=mod(p,P); p=fract(p*vec3(0.1031,0.1030,0.0973)+0.013*P); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float bolas(vec3 u,float P){ vec3 p=u*P; vec3 i=floor(p),f=p-i; float m=9.0; for(int z=-1;z<2;z++) for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec3 o=vec3(x,y,z); vec3 r=o+h3(i+o,P)-f; m=min(m,dot(r,r)); } return 1.0-min(m,1.0); }
vec2 ruidoNube(vec3 p){ return vec2(bolas(p,4.0)*0.54+bolas(p+0.37,9.0)*0.46,bolas(p,8.0)*0.58+bolas(p+0.61,19.0)*0.42); }
`
// Densidad (0 a 1) en un punto del mundo, y. Fino: con los borbotones pequeños, que sólo muerden: donde lo basto da 0, lo fino también.
// Deja dicho, para la luz: hN, a qué altura de su nube está (0 la panza, 1 la cima); gN, si está en un bulto (1) o en una grieta (0); kN, lo gorda que es la nube ahí; eN, metros por dentro de lo basto
export const FORMA = /* glsl */`
const mat3 GIRO=mat3(0.812,0.216,-0.542,-0.375,0.906,-0.200,0.448,0.365,0.816); const vec2 VUELCO=vec2(0.20,0.05); // arriba el viento corre más: las cimas se adelantan y las panzas no
float hN,gN,kN,eN;
float densidadN(vec3 p,bool fino){ eN=-1.0;
  float z=p.y-${BASE}.0; if(z<0.0||z>${ALTO}.0) return 0.0;
  vec2 x=p.xz+VUELCO*z; vec2 w=sitioN(x); float U=umbralN(x),f=(texture(tNubeM,w).r-U)*${HONDO}.0; if(f<-45.0) return 0.0;
  float F=max(f,0.0),techo=F*(1.9*F+360.0+110.0*sin(x.x*0.0013+x.y*0.0009))+2500.0; float s=smoothstep(0.0,170.0,z); // unas nubes tiran a banco y otras a torre
  float a=mix(110.0,60.0+min(F,130.0)*1.9,s),b=mix(85.0,50.0+min(F,90.0)*0.75,s); float e=f+32.0-z*z*(F+32.0)/techo; if(e<-0.3*a) return 0.0;
  vec3 q=GIRO*(p+vec3(uT*5.0,0.0,uT*1.2))/1400.0; float r=texture(tNubeR,q).r; e+=(r-0.70)*a; eN=e; if(e<=0.0) return 0.0;
  kN=smoothstep(0.0,75.0,F); float pie=60.0*exp(-F*0.022),suelo=(z-pie)/60.0; if(suelo<=0.0) return 0.0; hN=clamp((z-pie)/(sqrt(techo)-pie*0.6),0.0,1.0); // la panza, plana en medio y remangada hacia los cantos
  if(fino){ float g=texture(tNubeR,q*3.1).g,viento=clamp((f-(texture(tNubeM,w+vec2(-0.0052,-0.0048)).r-U)*${HONDO}.0)/70.0,0.0,1.0); // a sotavento, 70 m más allá, la nube se acaba: ahí se deshace
    s*=(1.0-0.75*viento)*min(0.45+F/50.0,1.0); gN=clamp((r-0.45)*0.9+(g-0.40)*1.1,0.0,1.0); e-=mix(g-0.25,0.95-g,min(s*2.5,1.0))*b*(1.0+0.5*viento); suelo-=(1.0-g)*1.1; } // abajo, del revés: hilachas en vez de borbotones
  return clamp(min(e/mix(40.0,9.0,s),suelo),0.0,1.0)*mix(0.35,1.0,smoothstep(-30.0,50.0,f)); } // cimas nítidas; las chicas y los cantos, jirones que clarean
`
