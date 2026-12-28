// La playa: ARENA y ARENA_MOJADA. Tiene programa propio (partes.js). Textura: tPlaya, gen/playa.py
import { RESACA } from '../glsl/resaca.js'
// w: sitio, g: normal del suelo. a: color, n: normal con relieve. lam: x cuánto espejo de agua hay, y cuánta espuma
export const ARENA = RESACA + /* glsl */`
vec2 gLam=vec2(0.0); // x: cuánto espejo de agua hay encima, y: cuánta espuma
void arena(vec3 w,vec3 g,vec3 tono,float dist,inout vec3 a,inout vec3 n,inout float cav,inout float rug,inout float esp,inout vec2 lam){
  vec2 p=w.xz; float y=w.y; float g1=texture(tRuido,p/67.0).r,g2=texture(tRuido,p.yx/17.0+0.3).r;
  a=mix(SECA,tono,smoothstep(1.6,4.5,y))*(0.76+0.44*g1); a=mix(a,vec3(dot(a,vec3(0.36)))*vec3(1.05,1.0,0.92),0.30*smoothstep(0.42,0.62,g2)); // rodales más grises
  float pis=smoothstep(0.62,0.98,y+(g2-0.47)*0.25)*(0.45+0.55*smoothstep(0.34,0.56,g1*0.5+g2*0.5)); float hum=1.0-smoothstep(0.50,0.84,y+(g2-0.47)*0.34+(g1-0.47)*0.18);
  float z=1.0-smoothstep(60.0,150.0,dist); n=g;
  if(z*pis>0.01){ vec3 h=texture(tPlaya,vec3(p/2.8,1.0)).rgb-0.5; vec2 s=h.rg*2.0; float al=h.b*0.6; float r=pis*z,k=smoothstep(3.5,9.0,dist); if(k>0.0){ h=texture(tPlaya,vec3(mat2(0.77,-0.64,0.64,0.77)*p/6.1+0.41,1.0)).rgb-0.5; s+=h.rg*mat2(0.77,-0.64,0.64,0.77)*1.3*k; al+=h.b*0.4*k; } // la segunda, girada, para que de lejos no se vea que se repite
    n=normalize(g-vec3(s.x,0.0,s.y)*r*1.5); cav=1.0-0.55*r*max(-al,0.0); a*=1.0+al*0.30*r; }
  if(dist<24.0){ float k=1.0-smoothstep(9.0,24.0,dist); float gr=texture(tColor,vec3(p*1.7,float(ARENA))).g*2.857; a*=1.0+(gr-1.0)*2.4*k; esp+=smoothstep(1.10,1.22,gr)*k*0.8*(1.0-hum); } // grano
  if(y>0.50&&y<1.35){ float r=texture(tPlaya,vec3(p/1.9,2.0)).b; float linea=1.0-smoothstep(0.03,0.11,abs(y-0.84-(g2-0.47)*0.40+(g1-0.47)*0.2)); float ra=smoothstep(-0.1,0.7,sin(g1*19.0+g2*13.0)); // lo que dejó la marea: alga seca, conchas y chinas
    a=mix(a,vec3(0.120,0.090,0.060),smoothstep(0.02,0.34,0.5-r)*linea*(0.25+0.60*ra)); a=mix(a,vec3(0.56,0.52,0.45),smoothstep(0.08,0.30,r-0.5)*(0.25+0.75*linea)*smoothstep(0.50,0.66,y)); }
  a=mix(a,a*vec3(0.45,0.425,0.375),hum); rug=mix(rug,0.45,hum); esp=mix(esp,0.12,hum);
  if(y<0.68){ vec3 R=resaca(p); float f=R.x,d=R.z-y; float e=0.006+min(fwidth(y),0.05); float ag=smoothstep(-e,e,d);
    float fl=0.24+0.74*pow(clamp(1.0-y/max(R.y,0.02),0.0,1.0),0.59); float bri=smoothstep(-0.02,0.05,R.y-y)*step(0.24,f)*(1.0-smoothstep(fl,1.0,f)); bri=max(max(bri,ag),0.62*(1.0-smoothstep(0.06,0.42,y))); // recién escurrida brilla y se va apagando de arriba abajo
    vec2 pf=p+g.xz/max(length(g.xz),0.05)*R.z*0.9; float c=labio(f,d)*ag; float x=(y-R.y)/0.022; c=max(c,0.50*exp(-x*x)*smoothstep(0.24,0.34,f)*(1.0-smoothstep(0.45,1.0,f))); // al volverse deja un hilo de burbujas donde llegó
    vec4 E=c>0.01?espuma(pf,c,dist):vec4(0.0); a*=1.0-0.30*(1.0-ag)*(1.0-smoothstep(0.0,0.035,-d))*step(f,0.40); a*=mix(vec3(1.0),vec3(0.80,0.82,0.80),bri); vec2 o=ag>0.0?(texture(tPlaya,vec3(pf/2.1+uT*0.03,0.0)).rg-0.5)*0.16*ag:vec2(0.0); n=normalize(mix(n,g-vec3(o.x,0.0,o.y),bri)); cav=mix(cav,1.0,bri);
    a=mix(a,E.rgb,E.a); lam=vec2(bri*(1.0-E.a),E.a); rug=mix(rug,0.20,bri); esp=mix(esp,0.10,lam.x)*(1.0-0.9*E.a); }
}
void pisoArena(vec2 t,float dist){ if(gN.y>0.35){ gRug=1.0; gEsp=0.03; arena(vW,gN,gA,dist,gA,gN,gCav,gRug,gEsp,gLam); return; } general(t,dist); } // lo mojado lo decide el agua, no la capa. En un talud empinado, como una pared
`
