// Luz y color comunes a todos los programas. Todo se calcula en lineal y sale con el revelado al final.
export const LUZ = /* glsl */`
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
uniform vec3 uSol, uSolCol, uCieloA, uCieloH, uCieloS, uSuelo, uNiebla; uniform vec2 uFoto; uniform float uNoche, uLuz, uExp, uT, uDensidad; uniform vec3 cameraPosition;
uniform sampler2DShadow tS0, tS1; uniform mat4 mS0, mS1; uniform vec2 uTexS;
vec3 cielo(vec3 d){ // color del cielo en una dirección (lineal)
  float h=max(d.y,0.0); float k=pow(1.0-h,4.5); vec3 c=mix(uCieloA,uCieloH,k);
  float s=max(dot(d,uSol),0.0); c+=uCieloS*(pow(s,6.0)*0.35+pow(s,60.0)*0.5)*(0.35+0.65*k); return c;}
float unaS(sampler2DShadow t,vec3 p,float r){ float s=0.0; s+=texture(t,p+vec3(-0.7,-0.3,0)*r); s+=texture(t,p+vec3(0.3,-0.7,0)*r); s+=texture(t,p+vec3(0.7,0.3,0)*r); s+=texture(t,p+vec3(-0.3,0.7,0)*r); return s*0.25; }
float sombra(vec3 w,vec3 n){
  if(uSolCol.r+uSolCol.g<0.001) return 0.0;
  vec3 q=(mS0*vec4(w+n*0.05,1.0)).xyz; vec2 a=abs(q.xy-0.5); float m=max(a.x,a.y);
  float lejos=1.0; if(m>0.44){ vec3 p=(mS1*vec4(w+n*(0.4+1.8*(1.0-clamp(dot(n,uSol),0.0,1.0))),1.0)).xyz; vec2 b=abs(p.xy-0.5); lejos=max(b.x,b.y)<0.495?unaS(tS1,p,uTexS.y):1.0; lejos=mix(1.0,lejos,smoothstep(0.05,0.15,uSol.y)); }
  if(m>0.49) return lejos; float cerca=unaS(tS0,q,uTexS.x); return mix(cerca,lejos,smoothstep(0.44,0.49,m)); }
vec3 niebla(vec3 c,vec3 w){ vec3 d=w-cameraPosition; float l=length(d); vec3 v=d/max(l,0.001); float f=1.0-exp(-l*uDensidad*exp(-max(w.y,0.0)*0.0022)); vec3 h=mix(uNiebla,cielo(normalize(vec3(v.x,max(v.y,0.02),v.z))),0.45); return mix(c,h,clamp(f,0.0,1.0)); }
vec3 revela(vec3 c){ // curva suave que no ensucia los blancos de cal
  c*=uExp; float x=min(c.r,min(c.g,c.b)); float o=x<0.08?x-6.25*x*x:0.04; c-=o*(1.0-0.65*uNoche); float p=max(c.r,max(c.g,c.b)); const float s=0.72; if(p>s){ float d=1.0-s; float n=1.0-d*d/(p+d-s); c*=n/p; float g=1.0-1.0/(0.12*(p-n)+1.0); c=mix(c,vec3(n),g);} 
  c=mix(c*12.92,1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055,step(0.0031308,c));
  if(uFoto.y>0.0){ vec3 k=pow(max(c,vec3(0.0)),vec3(0.96,1.0,1.05)); k=mix(vec3(dot(k,vec3(0.3,0.59,0.11))),k,1.16); k=k*k*(3.0-2.0*k)*0.35+k*0.65; k=k*vec3(1.0,0.98,0.94)+vec3(0.022,0.014,0.016); c=mix(c,k,uFoto.y); }
  if(uFoto.x>0.0){ float l=dot(c,vec3(0.36,0.52,0.12)); l=mix(l,l*l*(3.0-2.0*l),0.55); vec3 b=mix(vec3(0.075,0.062,0.052),vec3(0.985,0.955,0.895),l); c=mix(c,b,uFoto.x); }
  return c; }
float brillo(vec3 n,vec3 v,vec3 l,float r){ vec3 h=normalize(v+l); float a=r*r; float a2=a*a; float d=max(dot(n,h),0.0); d=d*d*(a2-1.0)+1.0; float nl=max(dot(n,l),0.0); float vh=max(dot(v,h),0.05); return a2/(12.56*d*d*vh*vh*(r+0.5))*nl; }
`
