// Luz y color comunes a todos los programas. Todo se calcula en lineal y sale con el revelado al final.
import { SOMBRA } from './glsl/sombra.js'
import { NIEBLA } from './glsl/niebla.js'
import { REBOTE } from './glsl/rebote.js'
import { REVELA } from './glsl/revela.js'
export const LUZ = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform vec3 uSol, uSolCol, uCieloA, uCieloH, uCieloS, uSuelo, uNiebla; uniform vec2 uFoto; uniform float uNoche, uLuz, uExp, uT, uDensidad, uPost, uHonda; uniform vec3 cameraPosition;
uniform sampler2DShadow tS0, tS1; uniform mat4 mS0, mS1; uniform vec2 uTexS;
// El alfa de lo que se dibuja: 1, o con uHonda la distancia al ojo (de 1 en el ojo a 0.16 desde 550 m; 0 es sólo cielo). Los rayos la leen de ahí: sacar la profundidad de 4 muestras cuesta mucho más
float honda(vec3 w){ return 1.0-uHonda*0.84*min(log2(1.0+distance(w,cameraPosition))/9.1,1.0); }
vec3 cielo(vec3 d){ // color del cielo en una dirección (lineal)
  float h=max(d.y,0.0); float k=pow(1.0-h,4.5); vec3 c=mix(uCieloA,uCieloH,k);
  float s=max(dot(d,uSol),0.0); c+=uCieloS*(pow(s,6.0)*0.35+pow(s,60.0)*0.5)*(0.35+0.65*k); return c;}
${SOMBRA}${NIEBLA}${REBOTE}${REVELA}float brillo(vec3 n,vec3 v,vec3 l,float r){ vec3 h=normalize(v+l); float a=r*r; float a2=a*a; float d=max(dot(n,h),0.0); d=d*d*(a2-1.0)+1.0; float nl=max(dot(n,l),0.0); float vh=max(dot(v,h),0.05); return a2/(12.56*d*d*vh*vh*(r+0.5))*nl; }
`
