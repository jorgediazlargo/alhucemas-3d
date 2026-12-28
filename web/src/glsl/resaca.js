// La playa: hasta dónde sube el agua, la espuma y la arena. Lo comparten el mar (mar.js) y el suelo (suelos/arena.glsl.js) para que en la línea del agua los dos digan lo mismo.
// tPlaya (gen/playa.py), capa 0: pendientes del agua y encaje de espuma; 1: pendientes y altura de la arena pisada; 2: red de luz, burbujas y restos secos
export const RESACA = /* glsl */`
uniform sampler2DArray tPlaya;
// La ola que llega sube por la arena y se vuelve. Mismo compás que orilla() de mar.js con distancia 0. x: por dónde va (0 = llega), y: cota a la que llegará, z: cota de la lámina ahora
vec3 resaca(vec2 p){ float q=uT*0.95/8.5+textureLod(tRuido,p/61.0,1.0).r*1.6; float f=fract(q); float t=textureLod(tRuido,p.yx/47.0+floor(q)*0.37,1.0).r; float l=textureLod(tRuido,p/6.3+floor(q)*0.21,0.0).r;
  float A=0.13+0.40*smoothstep(0.32,0.66,t)+(l-0.47)*0.26; float s=f<0.24?1.0-f/0.24:(f-0.24)/0.74; s=f<0.24?1.0-s*s:1.0-pow(min(s,1.0),1.7); return vec3(f,A,A*s); }
// Cuánta espuma lleva la lámina: el labio de delante y un velo que se va rompiendo. d: grueso del agua
float labio(float f,float d){ float v=f>0.9?(f-0.9)*10.0:0.0; float a=max(1.0-smoothstep(0.16,0.60,f),v); return max((0.36+0.60*a)*(1.0-smoothstep(0.0,0.035+0.10*a,d)),mix(0.20,0.66,a)*(1.0-smoothstep(0.18,0.80,d))); }
// Espuma en p: c es la parte de agua que queda tapada; al bajar pasa de manta a hilos y de hilos a motas. Sale lo blanca que es (la gorda casi como la cal, con las burbujas a la vista de cerca) y cuánto tapa. l: metros a la cámara
vec4 espuma(vec2 p,float c,float l){ float a=texture(tPlaya,vec3(p/3.7,0.0)).b,b=texture(tPlaya,vec3(mat2(0.80,0.60,-0.60,0.80)*p/1.27+0.3,0.0)).b; float e=mix(a,b,0.42),k=1.0,u=0.0;
  if(l<32.0){ k=smoothstep(12.0,32.0,l); u=(texture(tPlaya,vec3(p/0.47,2.0)).g-0.5)*(1.0-k); e+=u*0.13; }
  float w=0.05+min(fwidth(e)*0.7,0.30)+0.10*c; float t=1.04-c*1.08; float x=e-t; float g=smoothstep(-0.05,0.62,x); return vec4(vec3(0.62,0.65,0.65)*(0.70+0.34*g+u*0.42*(1.0-0.55*g)),smoothstep(-w,w,x)*smoothstep(0.0,0.10,c)*(0.40+0.56*smoothstep(-0.05,0.26,x))); }
const vec3 SECA=vec3(0.395,0.318,0.220), MOJA=vec3(0.200,0.158,0.105);
`
