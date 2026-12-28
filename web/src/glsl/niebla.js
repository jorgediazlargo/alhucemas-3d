// La bruma: tapa con la distancia, menos cuanto más alto. Hacia el sol se enciende y en contra se enfría; a ras de mar es más espesa, sobre todo al amanecer.
import { sin } from '../sin.js'
const ANTES = /* glsl */`
vec3 niebla(vec3 c,vec3 w){ vec3 d=w-cameraPosition; float l=length(d); vec3 v=d/max(l,0.001); float f=1.0-exp(-l*uDensidad*exp(-max(w.y,0.0)*0.0022)); vec3 h=mix(uNiebla,cielo(normalize(vec3(v.x,max(v.y,0.02),v.z))),0.45); return mix(c,h,clamp(f,0.0,1.0)); }
`
export const NIEBLA = sin('rayos') ? ANTES : /* glsl */`
float capa(float a,float b,float H){ float k=(b-a)/H; float e=exp(-a/H); return abs(k)<0.01?e:e*(1.0-exp(-k))/k; } // media del aire entre dos alturas, para una bruma que se deshace cada H metros
vec3 niebla(vec3 c,vec3 w){
  vec3 d=w-cameraPosition; float l=length(d); vec3 v=d/max(l,0.001); float a=max(cameraPosition.y,0.0),b=max(w.y,0.0);
  float bajo=1.0-smoothstep(0.20,0.80,uSol.y); float alba=(1.0-smoothstep(0.10,0.60,uSol.y))*smoothstep(-0.1,0.35,uSol.x);
  float m=2400.0*(1.0-exp(-l/2400.0)); // la capa baja separa los planos medios sin tragarse los montes del fondo
  float f=1.0-exp(-uDensidad*(l*0.92*capa(a,b,420.0)+m*((0.25+0.45*bajo+0.95*alba)*capa(a,b,40.0)+0.35*bajo*capa(a,b,220.0))));
  vec3 h=mix(uNiebla,cielo(normalize(vec3(v.x,max(v.y,0.02),v.z))),0.45); float s=dot(v,uSol);
  h*=mix(vec3(1.0),vec3(0.80,0.90,1.04),bajo*smoothstep(0.35,-0.9,s));
  float s2=max(s,0.0); s2*=s2; h+=uCieloS*(bajo*0.42*s2*s2*smoothstep(250.0,1100.0,l)); // hasta ahí la luz del aire la ponen los rayos (rayos.js)
  return mix(c,h,f); }
`
