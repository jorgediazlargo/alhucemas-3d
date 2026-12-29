// El encuentro de las cosas con el suelo. En la calle no hay ni una junta limpia: el rincón está más oscuro, se le amontona la tierra que no barre nadie, la lluvia la salpica contra la pared y el canto no se ve.
// tHuella (huella.js): r metros a lo que pisa más cerca, g cuánto levanta (1 pared o poste, 0,7 un mueble, 0,45 un bordillo), b altura del suelo, a por dónde se amontona más la tierra (0-1).
export const PIE = /* glsl */`
uniform highp sampler2D tHuella; uniform vec4 uHuella; uniform float uHuellaY;
float grano(vec2 u,float q){ return textureLod(tRuido,u,max(log2(q*0.00125*512.0),0.0)).r; } // dentro de un «si» la tarjeta no sabe qué nivel toca: se lo damos. q: metros hasta el punto entre metros por cuadro
vec4 gPisa=vec4(0.0,0.0,0.0,-1.0); // lo leído al pie de una pared, para no leerlo dos veces
float hastaHuella(vec2 p){ return uHuella.w<0.5?0.0:1.0-smoothstep(0.36,0.42,max(abs(p.x-uHuella.x),abs(p.y-uHuella.y))*uHuella.z); }
vec4 huella(vec2 p){ return textureLod(tHuella,(p-uHuella.xy)*uHuella.z+0.5,0.0); }
float pisa(vec3 g){ float f=hastaHuella(vW.xz); if(f<=0.0) return gAlto; gPisa=huella(vW.xz+g.xz*0.09); return mix(gAlto,vW.y-gPisa.b-uHuellaY,f); } // de cerca, el suelo de verdad
void pie(vec3 g,float dist,float polvo,inout vec3 a,inout vec3 n,inout float ao,inout float rug,inout float esp){
  if(dist>24.0||g.y<-0.6) return; bool llano=g.y>0.45; if(!llano&&g.y>0.42) return; // de lejos ni se ve, y es donde más cosas hay
  #ifdef SITUA
  if(gAlto>1.3) return;
  #endif
  float f=hastaHuella(vW.xz)*(1.0-smoothstep(16.0,24.0,dist)); if(f<=0.0) return;
  vec4 q=gPisa.w>=0.0?gPisa:huella(llano?vW.xz:vW.xz+normalize(g.xz+1e-5)*0.09); float h=vW.y-q.b-uHuellaY;
  if(llano?q.r>0.50||abs(h)>0.06:h>0.62||h<-0.3) return; if(llano) f*=smoothstep(0.70,0.92,g.y)*(1.0-smoothstep(0.03,0.06,abs(h))); // en la calle abierta se acaba aquí: una lectura
  vec2 e=llano?vW.xz:abs(g.x)>abs(g.z)?vec2(vW.z,vW.y+0.7):vec2(vW.x,vW.y); float n2=grano(e/0.31,dist/0.31), monton=q.a; // monton: por donde se junta más, ya hecho en el plano
  vec3 tierra=vec3(0.215,0.178,0.130)*(0.40+1.25*n2); float x=0.0;
  if(llano){ float d=q.r; float w=0.022+0.20*monton*monton*q.g; float z=d+(n2-0.47)*(0.085+0.13*monton); x=(1.0-smoothstep(w*0.45,w+0.02,z))*clamp(abs(q.g-0.7)*10.0-0.5,0.0,1.0); // 0,7: un mueble, que no cría tierra
    a*=1.0-0.30*f*q.g*(1.0-smoothstep(0.0,0.34+0.10*monton,d+(n2-0.47)*0.2)); // cerco de roña
    ao*=1.0-f*q.g*(0.52*exp(-d/0.055)+0.34*exp(-d/0.24)); }
  else { h=max(h,0.0); float w=0.012+0.075*monton*monton*polvo; x=1.0-smoothstep(w*0.45,w+0.018,h+(n2-0.47)*(0.055+0.09*monton));
    if(polvo>0.0){ float s=1.0-smoothstep(0.02,0.46,h+(n2-0.47)*0.50-(monton-0.35)*0.10); a=mix(a,a*vec3(0.60,0.52,0.42)+vec3(0.030,0.023,0.014),f*0.52*polvo*s); } // salpicaduras
    ao*=1.0-f*(0.45*exp(-h/0.06)+0.26*exp(-h/0.20)); }
  x*=f*0.90; a=mix(a,tierra,x); rug=mix(rug,0.98,x); esp*=1.0-0.8*x; }
`
