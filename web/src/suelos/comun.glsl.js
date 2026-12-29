// Lo que comparten los suelos. material.js deja aquí el punto que se pinta; cada función lo cambia.
// gA: color (lineal) · gN: normal · gAo: sombra de contacto · gRug: rugosidad · gEsp: brillo · gCav: hueco del relieve (1 = plano)
// tPiso (rgb color relativo ~0,35 de media; a: altura 0-1) y tPisoN (rg normal; b: altura): las capas propias de los suelos, en gen/pisos/. 0-2 acera, 3-4 asfalto, 5-7 tierra.
import { sin } from '../sin.js'
export const COMUN = /* glsl */`
vec3 gA, gN; float gAo, gRug, gEsp, gCav;
vec2 plano(){ return abs(gN.y)>0.45?vW.xz:vec2(vW.x*0.8+vW.z*0.6,vW.y); } // lo natural se mide en el mundo: la uv de cada tesela va corrida y se notaría la costura
void relieve(vec3 m,vec2 t,float dist,float rel){ // m: normal de la foto (-1..1); t: las coordenadas con que se leyó
  gCav=mix(1.0,m.z*0.5+0.5,0.6*rel); vec3 n=gN; vec3 px=dFdx(vW),py=dFdy(vW); vec2 ux=dFdx(t),uy=dFdy(t); vec3 r1=cross(py,n),r2=cross(n,px); vec3 T=r1*ux.x+r2*uy.x,B=r1*ux.y+r2*uy.y; float q=inversesqrt(max(dot(T,T),dot(B,B))+1e-20); float f=(1.0-smoothstep(25.0,60.0,dist))*0.9*rel; gN=normalize(n+(T*m.x+B*m.y)*q*f); }
vec3 pisoN(vec2 t,float capa){ vec2 m=texture(tPisoN,vec3(t,capa)).rg*2.0-1.0; return vec3(m,sqrt(max(0.0,1.0-dot(m,m)))); }
bool via(vec2 pl,out float s,out float hw,out float cf){ // s: metros al eje de la calle, con signo; hw: media calzada; cf: 0-1, se fía (0 en cruces y plazas)
  vec2 u=(pl-uCajaV.xy)*uCajaV.z; if(uCajaV.w<0.5||u.x<0.0||u.y<0.0||u.x>1.0||u.y>1.0) return false; vec4 z=texture(tVia,u); cf=smoothstep(0.55,1.0,z.g*z.a); s=(z.r*255.0-128.0)/16.0; hw=z.b*15.94; return true; }
vec3 bordes(vec2 pl){ // metros (0-6) a: x el límite pavimento/tierra, y la pared más cercana, z el bordillo. Fuera del pueblo, 6
  vec2 u=(pl-uCajaV.xy)*uCajaV.z; if(uCajaV.w<0.5||u.x<0.0||u.y<0.0||u.x>1.0||u.y>1.0) return vec3(6.0); return texture(tBorde,u).rgb*6.0; }
void general(vec2 t,float dist){ // paredes y todo lo que no es suelo
  bool nat=vK==HORMIGON; vec4 c=texture(tColor,vec3(t,float(vK))); vec3 q=c.rgb*2.857; float con=nat?0.5:1.0; vec2 pl=plano();
  if(nat){ vec3 q2=texture(tColor,vec3(mat2(0.83,0.56,-0.56,0.83)*pl*uCapa[vK].x*0.21+0.37,float(vK))).rgb*2.857; q=mix(q,q2,0.25+0.45*smoothstep(15.0,120.0,dist)); }
  float g1=texture(tRuido,nat?pl/17.0:vUv/16.0+vW.xz*0.003).r; float g2=texture(tRuido,nat?pl.yx/5.3+0.37:${sin('polvo') ? 'vUv/4.8+0.37' : 'vec2(vUv.x/0.9+vW.x*0.01,vUv.y/6.1)'}).r; gA*=mix(vec3(1.0),q,con)*(0.86+0.28*(g1*0.6+g2*0.4)); gRug=mix(gRug,gRug*c.a*1.6,0.6);
  ${sin('polvo') ? '' : 'if(!nat){ gA*=1.0-0.26*smoothstep(0.46,0.78,g2)*(1.0-smoothstep(12.0,24.0,dist)); gA*=mix(vec3(0.72,0.655,0.57),vec3(1.0),smoothstep(0.25,0.85,gAo+0.35*(g2-0.47))); }'} // el sol y el polvo se comen la pintura a rayas, y en los rincones se queda lo que no barre nadie
  #ifndef LEJANO
  if(dist<60.0) relieve(texture(tNormal,vec3(t,float(vK))).xyz*2.0-1.0,t,dist,1.0);
  #endif
}
`
