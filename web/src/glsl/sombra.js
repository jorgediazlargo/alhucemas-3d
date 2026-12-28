// Sombra del sol en un punto: 0 tapado, 1 al sol. sombra(w,n) es la buena; sombraFacil(w), una sola muestra, para vértices o para marchar rayos.
import { sin } from '../sin.js'
import { SITIO } from './nubes/forma.js'
// La de antes (?sin=sombras): el mismo borde en todas partes
const ANTES = /* glsl */`
float unaS(sampler2DShadow t,vec3 p,float r){ float s=0.0; s+=texture(t,p+vec3(-0.7,-0.3,0)*r); s+=texture(t,p+vec3(0.3,-0.7,0)*r); s+=texture(t,p+vec3(0.7,0.3,0)*r); s+=texture(t,p+vec3(-0.3,0.7,0)*r); return s*0.25; }
float sombra(vec3 w,vec3 n){
  if(uSolCol.r+uSolCol.g<0.001) return 0.0;
  vec3 q=(mS0*vec4(w+n*0.05,1.0)).xyz; vec2 a=abs(q.xy-0.5); float m=max(a.x,a.y);
  float lejos=1.0; if(m>0.44){ vec3 p=(mS1*vec4(w+n*(0.4+1.8*(1.0-clamp(dot(n,uSol),0.0,1.0))),1.0)).xyz; vec2 b=abs(p.xy-0.5); lejos=max(b.x,b.y)<0.495?unaS(tS1,p,uTexS.y):1.0; lejos=mix(1.0,lejos,smoothstep(0.05,0.15,uSol.y)); }
  if(m>0.49) return lejos; float cerca=unaS(tS0,q,uTexS.x); return mix(cerca,lejos,smoothstep(0.44,0.49,m)); }
float sombraFacil(vec3 w){ if(uSolCol.r+uSolCol.g<0.001) return 0.0; vec3 q=(mS0*vec4(w,1.0)).xyz; vec2 a=abs(q.xy-0.5); if(max(a.x,a.y)<0.49) return texture(tS0,q); q=(mS1*vec4(w,1.0)).xyz; a=abs(q.xy-0.5); return max(a.x,a.y)<0.49?texture(tS1,q):1.0; }
`
// tSB: a la izquierda y a la derecha, para cada mapa, a qué hondura está el canto que tapa (r/g) y si hay alguno cerca (g); arriba, las nubes.
// uSE: uv por metro (x,y), hondura por metro (z) y hondura del centro (w). uSF: centro (x,z) y entre qué distancias se apaga cada mapa.
// uSG: cuánto ha girado el sol desde que se dibujó cada mapa (uv por metro). uSN: penumbra por metro, alto de los mapas en tSB, muestras y ancho de un punto de tSB.
export const SOMBRA = sin('sombras') ? ANTES : /* glsl */`
uniform sampler2D tSB; uniform vec4 uSE0,uSE1,uSF0,uSF1,uSG,uSN;
// Las nubes: una capa a 900 m que el levante lleva hacia poniente. Más por los montes que sobre el pueblo (se mira dónde cae la sombra). Mayor que 0, hay nube
${SITIO}float nube(vec2 x){ vec2 u=fract(sitioN(x)); return texture(tSB,vec2((u.x*254.0+1.0)*uSN.w,mix(uSN.y,1.0,(u.y*254.0+1.0)/256.0))).r-umbralN(x); }
float solN(vec3 w){ float k=smoothstep(0.05,0.18,uSol.y); return k>0.0&&w.y<850.0?1.0-0.52*k*smoothstep(-0.025,0.035,nube(w.xz+uSol.xz/uSol.y*(900.0-w.y))):1.0; }
float cercaS(vec3 p,vec2 pte,float mas){
  vec2 u=clamp(p.xy,0.004,0.996); vec2 b=texture(tSB,vec2(u.x*0.5,u.y*uSN.y)).rg; float N=uSN.z;
  if(b.g<0.003) return texture(tS0,p); // sin cantos cerca todo es sol o todo es sombra: basta una muestra
  float D=max((p.z-uSE0.w)/uSE0.z-b.r/b.g,0.0); { vec2 g=uSG.xy*D; p.xy+=g; p.z+=dot(pte,g); } vec2 R=max((min(D*uSN.x,0.5)+mas)*uSE0.xy,vec2(uTexS.x*0.85));
  // espiral de radio parejo, fija al mapa: ni grano ni temblor. Primero cuatro bien repartidas; si todas dicen lo mismo no se mira más. Sin bucle: con un número de vueltas variable, el iMac tardaba 15 milésimas más por imagen
  #define MIRA(X,Y) texture(tS0,vec3(p.xy+vec2(X,Y)*R,p.z+dot(pte,vec2(X,Y)*R)))
  float s=MIRA(0.783,0.587)+MIRA(-0.931,0.092)+MIRA(0.594,-0.662)+MIRA(0.009,0.842); if(s<0.001||s>3.999||N<5.0) return s*0.25;
  s+=MIRA(0.734,0.057)+MIRA(0.1,-0.604)+MIRA(-0.442,-0.114)+MIRA(-0.068,0.192); if(N<9.0) return s*0.125;
  s+=MIRA(-0.54,-0.577)+MIRA(-0.533,0.418)+MIRA(0.295,0.453)+MIRA(0.312,-0.166); return s/12.0; }
// La de lejos: los puntos del mapa miden dos o tres palmos, así que se compara cada uno en su centro con la hondura que ahí tendría el propio suelo. Sin despegar la sombra de quien la da
float lejosS(vec3 p,vec2 pte){ float tex=uTexS.y; vec2 u=clamp(p.xy,0.004,0.996); vec2 b=texture(tSB,vec2((u.x+1.0)*0.5,u.y*uSN.y)).rg; vec2 c=(floor(p.xy/tex)+0.5)*tex;
  if(b.g<0.003) return texture(tS1,vec3(c,p.z+dot(pte,c-p.xy)));
  vec2 g=uSG.zw*max((p.z-uSE1.w)/uSE1.z-b.r/b.g,0.0); p.xy+=g; p.z+=dot(pte,g); c=(floor(p.xy/tex)+0.5)*tex; vec2 f=(p.xy-c)/tex; p.z+=dot(pte,c-p.xy); vec3 wx=vec3(0.5*(0.5-f.x)*(0.5-f.x),0.75-f.x*f.x,0.5*(0.5+f.x)*(0.5+f.x)),wy=vec3(0.5*(0.5-f.y)*(0.5-f.y),0.75-f.y*f.y,0.5*(0.5+f.y)*(0.5+f.y));
  #define LEJOS(X,Y) texture(tS1,vec3(c+vec2(X,Y)*tex,p.z+dot(pte,vec2(X,Y)*tex)))
  return wy.x*(wx.x*LEJOS(-1,-1)+wx.y*LEJOS(0,-1)+wx.z*LEJOS(1,-1))+wy.y*(wx.x*LEJOS(-1,0)+wx.y*LEJOS(0,0)+wx.z*LEJOS(1,0))+wy.z*(wx.x*LEJOS(-1,1)+wx.y*LEJOS(0,1)+wx.z*LEJOS(1,1)); }
vec2 pendS(vec3 a,vec4 e,float nl){ return -a.xy/min(a.z,-0.07/e.z)*smoothstep(0.0,0.07,nl); } // cómo cambia la hondura del propio suelo al apartarse: así no se da sombra a sí mismo
float sombra(vec3 w,vec3 n){
  if(uSolCol.r+uSolCol.g<0.001) return 0.0;
  float nl=dot(n,uSol);
  #ifndef HOJA
  if(nl<-0.15) return 0.0; // de espaldas al sol
  #endif
  vec3 g0=mat3(mS0)*n/(uSE0.xyz*uSE0.xyz); vec3 q=(mS0*vec4(w+n*(0.012+1.2*uTexS.x*length(g0.xy)),1.0)).xyz; vec2 a=abs(q.xy-0.5); // se levanta del suelo lo justo: un punto del mapa
  float f=max(smoothstep(0.45,0.49,max(a.x,a.y)),smoothstep(uSF0.z,uSF0.w,distance(w.xz,uSF0.xy))); float s=1.0;
  if(f<1.0) s=cercaS(q,pendS(g0,uSE0,nl),f*0.3);
  if(f>0.0){ vec3 g1=mat3(mS1)*n/(uSE1.xyz*uSE1.xyz); vec3 p=(mS1*vec4(w+n*0.06,1.0)).xyz; p.z-=(0.12+0.35*uTexS.y*length(g1.xy)/max(nl,0.1))*uSE1.z; a=abs(p.xy-0.5); float g=max(smoothstep(0.44,0.49,max(a.x,a.y)),smoothstep(uSF1.z,uSF1.w,distance(w.xz,uSF1.xy)));
    float l=g<1.0?mix(lejosS(p,pendS(g1,uSE1,nl)),1.0,g):1.0; s=mix(s,l,f); }
  return s>0.0?s*solN(w):0.0; }
float sombraFacil(vec3 w){ if(uSolCol.r+uSolCol.g<0.001) return 0.0; vec3 q=(mS0*vec4(w,1.0)).xyz; vec2 a=abs(q.xy-0.5); float s=1.0; if(max(a.x,a.y)<0.49) s=texture(tS0,q-vec3(0.0,0.0,0.15*uSE0.z)); else { q=(mS1*vec4(w,1.0)).xyz; a=abs(q.xy-0.5); if(max(a.x,a.y)<0.49) s=texture(tS1,q-vec3(0.0,0.0,0.8*uSE1.z)); } return s*solN(w); }
`
