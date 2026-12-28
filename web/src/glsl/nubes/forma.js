// La forma de las nubes. Un solo mapa dice dónde hay nube, y de él salen las dos cosas: el volumen que se ve en el cielo y la sombra que cae en el suelo.
// Cada nube es un montón de bolas puestas sobre un suelo invisible (la panza). El mapa guarda, en metros, cuánto se está metido en la bola más honda; con eso basta para saber también la altura del techo, y así una nube chica es baja y una ancha es alta: nunca salen columnas.
export const BASE = 900; export const ALTO = 900; export const LOSA = 10240 // panza y grueso máximo de la capa, y cada cuánto se repite el mapa (metros)
const HONDO = 2000 // metros de hondura por unidad de mapa; el canto está en 0,5
// Se pinta una vez al arrancar. u de 0 a 1, sin costura
export const MAPA = /* glsl */`
uint sN; uint revN(uint v){ v=v*747796405u+2891336453u; v=((v>>((v>>28u)+4u))^v)*277803737u; return (v>>22u)^v; } float aN(){ sN=revN(sN); return float(sN>>8u)/16777216.0; }
void siembraN(vec2 c,float P,uint k){ uvec2 q=uvec2(mod(c+P,P)); sN=revN(q.x+revN(q.y+revN(k))); }
float vN(vec2 u,float P){ vec2 p=u*P; vec2 i=floor(p),f=p-i; f=f*f*f*(f*(f*6.0-15.0)+10.0); vec4 h; for(int k=0;k<4;k++){ siembraN(i+vec2(k&1,k>>1),P,9u); h[k]=aN(); } return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
// Una familia de nubes: una por casilla (o ninguna), de lado s entre a y b metros, hecha de n bolas en fila, más gordas en medio
float familiaN(vec2 u,float P,float a,float b,float hay,int n,float largo,uint k){ vec2 p=u*P,i=floor(p); float L=${LOSA}.0/P; float m=-400.0;
  for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 c=i+vec2(x,y); siembraN(c,P,k); vec2 o=c+vec2(aN(),aN()); float z=aN(); float s=mix(a,b,z*z*z); if(aN()>hay*smoothstep(0.25,0.62,vN(o/P,5.0))) continue;
    float g=aN()*3.1416; vec2 e=vec2(cos(g),sin(g)); vec2 w=(p-o)*L;
    for(int j=0;j<n;j++){ float t=(float(j)+aN())/float(n)*2.0-1.0; float r=s*(1.0-0.62*t*t)*(0.5+0.5*aN()); vec2 d=w-e*t*s*largo-vec2(-e.y,e.x)*(aN()-0.5)*s*1.1; m=max(m,(r*r-dot(d,d))/(2.0*r)); } } return m; }
float mapaNube(vec2 u){ u+=(vec2(vN(u,23.0),vN(u+0.4,23.0))-0.5)*0.014+(vec2(vN(u,61.0),vN(u+0.4,61.0))-0.5)*0.005;
  float m=max(familiaN(u,5.0,230.0,540.0,1.35,9,1.25,1u),max(familiaN(u,10.0,100.0,290.0,1.1,7,1.3,2u),familiaN(u,27.0,40.0,120.0,0.7,4,0.9,3u))); return clamp(0.5+m/${HONDO}.0,0.0,1.0); }
`
// x: metros sobre el plano de la panza. Dónde cae el mapa con el viento y cuánto hay que pasar para que haya nube: menos por los montes que sobre el pueblo.
// La losa va girada y ondulada, y el umbral sube y baja muy despacio: cada repetición sale con otras nubes
export const SITIO = /* glsl */`
vec2 airN(vec2 x){ return x+vec2(uT*5.0,uT*1.2); }
vec2 sitioN(vec2 x){ x=airN(x); x+=800.0*sin(x.yx*vec2(0.00031,0.00027)+vec2(0.6,2.1)); return vec2(x.x*0.8829-x.y*0.4695,x.x*0.4695+x.y*0.8829)/${LOSA}.0; }
float umbralN(vec2 x){ vec2 a=airN(x); vec2 g=x-uSol.xz/max(uSol.y,0.12)*${BASE}.0; return 0.5+0.036*sin(a.x*0.00043+a.y*0.00019+1.3)*sin(a.y*0.00037-a.x*0.00011)+mix(0.026,-0.004,smoothstep(700.0,2100.0,length((g-vec2(420.0,250.0))*vec2(0.9,1.0)))); }
`
// Ruido en 3D que se repite, 64x64x64: r, borbotones grandes; g, borbotones pequeños. p de 0 a 1. Bolas redondas con la arista entre ellas marcada, como la coliflor
export const RUIDO = /* glsl */`
vec3 h3(vec3 p,float P){ p=mod(p,P); p=fract(p*vec3(0.1031,0.1030,0.0973)+0.013*P); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
float bolas(vec3 u,float P){ vec3 p=u*P; vec3 i=floor(p),f=p-i; float m=9.0; for(int z=-1;z<2;z++) for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec3 o=vec3(x,y,z); vec3 r=o+h3(i+o,P)-f; m=min(m,dot(r,r)); } return 1.0-min(m,1.0); }
vec2 ruidoNube(vec3 p){ return vec2(bolas(p,4.0)*0.54+bolas(p+0.37,9.0)*0.46,bolas(p,7.0)*0.62+bolas(p+0.61,15.0)*0.38); }
`
// Densidad (0 a 1) en un punto del mundo, y. Fino: con los borbotones pequeños (para lo que se ve; la luz se conforma con los grandes)
export const FORMA = /* glsl */`
const mat3 GIRO=mat3(0.812,0.216,-0.542,-0.375,0.906,-0.200,0.448,0.365,0.816);
float densidadN(vec3 p,bool fino){
  float z=p.y-${BASE}.0; if(z<0.0||z>${ALTO}.0) return 0.0;
  vec2 x=p.xz+vec2(0.20,0.05)*z; float f=(texture(tNubeM,sitioN(x)).r-umbralN(x))*${HONDO}.0; if(f<-45.0) return 0.0; // arriba el viento corre más: las cimas se adelantan y las panzas no
  float e=f-z*z/((2.5+0.9*sin(x.x*0.0013+x.y*0.0009))*max(f,0.0)+150.0); float s=smoothstep(0.0,220.0,z); vec2 a=mix(vec2(150.0,105.0),vec2(300.0,120.0),s*clamp(f/110.0,0.25,1.0)); if(e<-0.32*(a.x+a.y)) return 0.0; // metros por dentro de la bola; unas nubes tiran a banco y otras a torre
  vec3 q=GIRO*(p+vec3(uT*5.0,0.0,uT*1.2))/1400.0;
  e+=(texture(tNubeR,q).r-mix(0.68,0.78,s))*a.x; if(e<(fino?-0.35*a.y:0.0)) return 0.0;
  if(fino){ float g=texture(tNubeR,q*3.1).g; e+=mix(0.66-g,g-0.72,clamp(s*3.0,0.0,1.0))*a.y; } // abajo, del revés: hilachas en vez de borbotones
  return clamp(min(e/mix(20.0,10.0,s),z/45.0),0.0,1.0)*mix(0.3,1.0,smoothstep(-30.0,50.0,f)); } // cimas nítidas; las chicas y los cantos, jirones que clarean
`
