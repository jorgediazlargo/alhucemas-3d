// Paredes encaladas y revocadas: CAL, CAL_VIEJA y REVOCO. Una pared de verdad no es de un solo blanco: manos de cal, churretes de óxido, barro al pie, desconchones y el bulto del revoco hecho a mano.
// tMuro (gen/pisos/muro.py, un cuadro cada 6 m): r tono de las manos de cal, g churretes, b por dónde se cae antes. tMuroN: rg relieve, b grano.
export const MURO = /* glsl */`
uniform sampler2D tMuro, tMuroN; uniform highp sampler2D tLluvia; uniform vec4 uLluvia; uniform vec2 uLluviaY;
float repisa(vec2 p){ return uLluviaY.x-textureLod(tLluvia,vec2((p.x-uLluvia.x)*uLluvia.z+0.5,0.5-(p.y-uLluvia.y)*uLluvia.z),0.0).r*uLluviaY.y; } // a qué altura está lo primero que moja la lluvia ahí
vec3 mano(vec3 a){ float base=dot(a,vec3(0.3,0.59,0.11)); if(base<=0.45) return a*0.86; float viva=smoothstep(0.05,0.15,max(a.r,max(a.g,a.b))-min(a.r,min(a.g,a.b))); return mix(a,vec3(base),0.55*(1.0-0.8*viva))*mix(vec3(0.84),vec3(0.875,0.83,0.80),viva); } // la cal es blanca; el tono lo pone la luz. La fachada pintada de amarillo sigue amarilla. De noche es lo único que queda de todo esto
#ifndef LLANO
void muro(float dist){ // de cerca, cinco lecturas; lejos, dos: lo que no se distingue no se paga
  vec3 g=gN; vec2 e=abs(g.y)>0.6?vW.xz:vec2(vUv.x,vW.y); vec2 t=vec2(e.x,-e.y)/6.0; // el alto, en metros del mundo: así los churretes caen siempre a plomo
  float casa=textureLod(tRuido,vW.xz/97.0,0.0).r; // unas casas se encalaron el mes pasado y otras hace diez años
  float vieja=clamp(smoothstep(0.30,0.72,casa)*0.65+0.45+(vK==CAL_VIEJA?0.35:0.0),0.0,1.25); 
  #ifdef LEJANO
  const float ce=0.0;
  #else
  float ce=1.0-smoothstep(16.0,30.0,dist);
  #endif
  vec4 m=texture(tMuro,t), l=vec4(0.486,0.08,0.53,1.0), r=vec4(0.5,0.5,0.5,1.0); float cr=ce>0.0?1.0-smoothstep(12.0,20.0,dist):0.0; if(ce>0.0) l=mix(l,textureLod(tMuro,vec2(t.x*0.27+0.31,t.y*0.21),max(log2(dist*0.058),0.0)),ce); if(cr>0.0) r=mix(r,texture(tMuroN,t*1.6),cr); float n=l.b*1.1-0.10;
  bool pie=abs(g.y)<0.5; bool clara=dot(gA,vec3(0.3,0.59,0.11))>0.45;
  vec3 a=mano(gA);
  // manos de cal: por zonas se ve la de debajo
  float ton=(m.r-0.5)*0.9+(l.r-0.5)*0.75; a*=1.0+ton*(0.20+0.15*vieja); a*=mix(vec3(1.0),vec3(1.02,1.0,0.955),clamp(-ton*2.2,0.0,1.0)*vieja);
  a*=1.0+(r.b-0.5)*(clara?0.42:0.85);
  if(pie){ float alto=gAlto; 
    #ifndef LEJANO
    if(dist<17.0&&alto<1.9) alto=mix(pisa(g),alto,smoothstep(10.0,17.0,dist));
    #endif
    // churretes: el agua rebosa de cornisas, repisas y capiteles y baja pegada a la pared, ocre arriba y perdiéndose hacia abajo. Bajo un alero ancho no llega
    float bajo=0.0; if(ce>0.0&&uLluvia.w>0.5){ float d=repisa(vW.xz+g.xz*0.085)-vW.y; 
      if(d>0.0&&d<3.2){ float x=e.x+(m.r-0.5)*0.10; float c1=grano(vec2(x/4.7+casa,casa*7.0),dist/4.7); if((d<0.55||d<0.14+3.0*pow(clamp(c1*1.15+0.02,0.0,1.0),2.6))&&repisa(vW.xz+g.xz*0.42)-vW.y<0.3){ /* casi toda la pared acaba aquí, sin leer más */ float c2=grano(vec2(x/1.37+c1*0.45,casa*3.0+0.2),dist/1.37); float L=0.14+3.0*pow(clamp(c1*1.15+(c2-0.47)*0.55-0.22,0.0,1.0),2.6); float k=clamp(1.0-d/L,0.0,1.0); bajo=(k*sqrt(k)*(0.40+0.95*c2)+0.75*exp(-d/0.13)*(0.15+1.3*c1*c1+0.6*n))*ce; } } }
    float ch=clamp(bajo*(0.55+0.75*vieja)+m.g*0.22*vieja*smoothstep(0.45,0.7,l.b),0.0,1.0); a*=mix(vec3(1.0),mix(vec3(0.70,0.62,0.52),vec3(0.80,0.58,0.36),smoothstep(0.40,0.56,l.r)),ch*0.92);
    // el pie: barro que salpica la lluvia, humedad que sube y cal que se cae
    float q=alto+(n-0.47)*0.9+(m.b-0.5)*0.5; float barro=1.0-smoothstep(0.02,0.55,q); float sube=(1.0-smoothstep(0.4,1.7,q))*vieja;
    float u=m.b-0.955+0.30*sube+0.16*(vieja-0.8)+0.04*bajo-0.30*smoothstep(1.9,2.9,alto); float cae=smoothstep(0.0,0.025,u); float canto=cae*(1.0-smoothstep(0.025,0.07,u)); // más arriba de una persona no salta: cruzaría cornisas y esquinas
    vec3 mor=mix(vec3(0.40,0.345,0.265),vec3(0.50,0.47,0.42),n)*(0.70+0.6*r.b); a=mix(a,mor,cae*0.88); a*=1.0-0.35*canto;
    a=mix(a,a*vec3(0.74,0.66,0.55),sube*0.45); a=mix(a,vec3(0.36,0.29,0.205)*(0.7+0.6*r.b),barro*0.55*(0.35+0.65*vieja)); gRug=0.95; gAo*=1.0-0.10*canto;
  } else if(g.y>0.5){ float z=smoothstep(0.30,0.70,n*0.6+m.b*0.4); a*=mix(vec3(0.80,0.72,0.61),vec3(0.36,0.30,0.235),z*vieja); } // lo que mira al cielo cría costra
  gA=a;
  // relieve: bultos de la mano y grano. Es lo que enseña el sol cuando da de lado; si sólo la roza, menos: si no, la pared sale a manchas
  #ifndef LEJANO
  float da=smoothstep(0.02,0.40,dot(g,uSol)); if(cr*da>0.0){ /* a la pared en sombra no le hace falta: no tiene quién se lo enseñe */ vec2 x=r.rg*2.0-1.0; relieve(vec3(x*0.80*cr*da,sqrt(max(0.0,1.0-dot(x,x)))),t*1.6,min(dist,24.0),1.0); gCav=mix(1.0,gCav,cr*da); }
  #endif
}
#endif
`
