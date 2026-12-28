// El revelado: de luz lineal a lo que enseña la pantalla. Se hace en cada programa para que los bordes salgan limpios; el paso final sólo añade.
export const REVELA = /* glsl */`
vec3 antigua(vec3 c){ // foto en blanco y negro (uFoto.x) o película en color de los sesenta (uFoto.y)
  if(uFoto.y>0.0){ vec3 k=pow(max(c,vec3(0.0)),vec3(0.96,1.0,1.05)); k=mix(vec3(dot(k,vec3(0.3,0.59,0.11))),k,1.16); k=k*k*(3.0-2.0*k)*0.35+k*0.65; k=k*vec3(1.0,0.98,0.94)+vec3(0.022,0.014,0.016); c=mix(c,k,uFoto.y); }
  if(uFoto.x>0.0){ float l=dot(c,vec3(0.36,0.52,0.12)); l=mix(l,l*l*(3.0-2.0*l),0.55); vec3 b=mix(vec3(0.075,0.062,0.052),vec3(0.985,0.955,0.895),l); c=mix(c,b,uFoto.x); }
  return c; }
vec3 revela(vec3 c){ // curva suave que no ensucia los blancos de cal
  c*=uExp; float x=min(c.r,min(c.g,c.b)); float o=x<0.08?x-6.25*x*x:0.04; c-=o*(1.0-0.65*uNoche); float p=max(c.r,max(c.g,c.b)); const float s=0.72; if(p>s){ float d=1.0-s; float n=1.0-d*d/(p+d-s); c*=n/p; float g=1.0-1.0/(0.12*(p-n)+1.0); c=mix(c,vec3(n),g);} 
  c=mix(c*12.92,1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055,step(0.0031308,c));
  #ifndef EN_VERTICE
  if(uPost>1.5) c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))-0.5)/255.0; // trama fija de medio tono: la lámina es de 8 bits y el cielo saldría a franjas
  #endif
  return uPost>0.5?c:antigua(c); }
// Vuelta atrás aproximada: de lo que enseña la pantalla a luz lineal (ya multiplicada por uExp).
vec3 desrevela(vec3 c){ c=mix(c/12.92,pow((c+0.055)/1.055,vec3(2.4)),step(0.04045,c)); float n=max(c.r,max(c.g,c.b)); const float s=0.72; if(n>s){ float d=1.0-s; float p=d*d/max(1.0-n,0.004)-d+s; c*=p/n; } return c; }
// De luz lineal (ya con uExp) a pantalla, sin tocar los negros: es la inversa de desrevela()
vec3 asoma(vec3 c){ float p=max(c.r,max(c.g,c.b)); const float s=0.72; if(p>s){ float d=1.0-s; c*=(1.0-d*d/(p+d-s))/p; } return mix(c*12.92,1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-0.055,step(0.0031308,c)); }
// Suma luz a algo ya revelado
vec3 revelaMas(vec3 c,vec3 mas){ return asoma(desrevela(c)+mas); }
`
