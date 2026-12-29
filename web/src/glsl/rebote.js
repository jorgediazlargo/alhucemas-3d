// Luz que llega de rebote a un punto, y cuánto cielo se ve desde él. La calcula gen/rebote.mjs y la mezcla según la hora web/src/rebote.js.
import { sin } from '../sin.js'
export const REBOTE = /* glsl */`
precision highp sampler3D;
uniform sampler3D tReb; uniform highp sampler2D tRebAlt; uniform vec4 uReb, uRebC; uniform vec4 uRebX[3], uRebZ[3]; // uReb: cuánto se nota, escala del color, 1/ancho, 1/fondo de la rejilla
float gAlto=6.0; vec2 gReb=vec2(0.0); // altura sobre el suelo y sitio en la rejilla. Lo construido los necesita pronto (SITUA, en material.js); los demás los leen al echar la luz, sin guardarlos por el camino
void situa(vec3 w,vec3 g){ if(uReb.x<=0.0) return; vec3 p=w+g*0.9; gReb=vec2(dot(clamp(p.x-uRebX[0],vec4(0.0),uRebX[1]),uRebX[2]),dot(clamp(p.z-uRebZ[0],vec4(0.0),uRebZ[1]),uRebZ[2])); // la muestra se aparta del muro para no asomarse al otro lado
  gReb=(gReb+0.5)*uReb.zw; gAlto=p.y-texture(tRebAlt,gReb).r; }
// w: sitio; g: normal de la cara; n: normal con su relieve. ab: sombra de contacto. antes: la luz ambiente sin rebote, que es la que queda fuera de la rejilla
vec3 rebote(vec3 w,vec3 g,vec3 n,float ab,vec3 antes){
  if(uReb.x<=0.0) return antes;
  #ifndef SITUA
  situa(w,g);
  #endif
  vec2 u=gReb; float h=gAlto; h+=max(g.y,0.0)*4.0*smoothstep(2.4,4.0,h); // las azoteas miran a la capa de arriba, no a la calle que tienen al lado
  float s=h<3.0?max(h-0.5,0.0)*0.4:min(1.0+(h-3.0)*0.25,2.0); vec4 a=texture(tReb,vec3(u,(s+0.5)/6.0)); vec4 b=texture(tReb,vec3(u,(s+3.5)/6.0));
  float v0=a.a*0.625; float V=mix(clamp(v0+b.a*0.625*n.y,0.0,1.0),0.5+0.5*n.y,0.22); vec3 l=a.rgb*a.rgb*uReb.y*max(1.0+dot(b.rgb*2.8-1.4,n)*0.72,0.06); float q=dot(l,vec3(0.30,0.59,0.11)); l=mix(vec3(q),l,${sin('luz') ? '0.75)' : '0.60)*vec3(0.94,1.0,1.10)'}/(1.0+1.3*q/(dot(uSolCol,vec3(0.33))+0.4)); // junto a una pared al sol, que la sombra siga siendo sombra
  vec3 c=0.92*mix(uCieloH,uCieloA,0.40+0.32*(1.0-smoothstep(0.12,0.48,v0)))*1.38; // en lo hondo de una calle sólo se ve el cielo de arriba, que es más azul
  c=(c*V+uCieloS*0.10*max(dot(n,normalize(vec3(uSol.x,0.2,uSol.z))),0.0)*min(v0*2.0,1.0)+vec3(0.0074,0.0086,0.0122)*uNoche)*mix(1.0,ab*(0.5+0.5*ab),0.85)+l*(0.35+0.65*ab);
  vec2 m=smoothstep(vec2(0.0),vec2(60.0),min(w.xz-uRebC.xy,uRebC.zw-w.xz)); return mix(antes,c,uReb.x*m.x*m.y); }
`
