// La luz de las nubes. Al marchar no se guarda el color sino de dónde viene la luz (sol y cielo): así el color sigue a la hora al instante, aunque el volumen se rehaga despacio.
// Mientras se marcha: x, cuánto sol llega a p y sale hacia el ojo; y, cuánto cielo. La luz rebota muchas veces dentro: se suma como varias luces, cada una menos fuerte, más honda y más repartida que la anterior.
export const MARCHA = /* glsl */`
vec3 rumboN(){ return normalize(uSol-vec3(0.0,0.10*(1.0-smoothstep(0.035,0.17,uSol.y)),0.0)); } // con el sol en el horizonte, a esta altura la luz llega ya de lado y un poco por debajo
float haz(vec3 p){ vec3 r=rumboN(); float s=0.0; float a=18.0; for(int i=0;i<5;i++){ s+=densidadN(p+r*a*0.6,i<3)*a; p+=r*a; a*=2.2; } return s; } // metros de nube hasta el sol: pasos cortos al principio (el relieve) y largos después (la sombra de una torre en otra)
vec2 luceN(vec3 p,vec3 v,float hondo){
  float h=hN,gorda=max(kN,0.8*smoothstep(0.35,0.8,v.y)),bulto=smoothstep(0.12,0.72,gN); float t=haz(p)*0.026; float m=dot(v,uSol);
  float f=0.64/pow(1.36-1.2*m,1.5); // casi toda la luz sigue hacia delante
  float dia=smoothstep(0.12,0.45,uSol.y),panza=1.0-(1.0-smoothstep(0.12,0.80,h))*gorda*mix(0.25,0.86,dia); // la panza, gris, y se va aclarando hacia arriba: en las gordas y en las que se miran desde justo debajo
  float sol=((0.58+0.13*f)*exp(-t)+(0.22+0.04*f)*exp(-t*0.33))*mix(0.42,1.0,bulto)*panza+0.10*exp(-t*0.07);
  return vec2(sol,(0.12+0.88*smoothstep(0.08,0.95,h))*mix(0.55,1.0,bulto)*(0.70+0.30*exp(-hondo*0.012))); }
`
// Al enseñarla: dato = (sol, cielo, lejos, tapa). lejos: 0 encima, 1 a 30 km. Devuelve luz lineal
export const COLOR = /* glsl */`
// El sol que da a mil metros: el de la calle y, cuando abajo ya se ha puesto, el que aún llega arriba, de naranja a rosa hasta que lo tapa la Tierra
vec3 solN(){ float n=uNoche; return uSolCol+uCieloS*mix(vec3(0.40,0.36,0.25),vec3(1.15,1.12,2.2),smoothstep(0.38,0.72,n))*smoothstep(0.08,0.44,n)*(1.0-smoothstep(0.64,0.93,n)); }
vec3 colorNube(vec4 q,vec3 d){
  float m=max(dot(d,uSol),0.0); vec3 S=solN(); vec2 x=cameraPosition.xz+d.xz*q.z*30000.0;
  float m2=m*m; float m8=m2*m2; m8*=m8; float canto=1.0-q.a; canto*=1.0+canto; // a contraluz, lo fino se enciende: borde plateado
  float bajo=1.0-smoothstep(0.10,0.45,uSol.y); S*=mix(vec3(1.0),mix(vec3(0.95,0.74,0.80),vec3(1.0,1.08,0.88),min(q.x,1.0))*(1.0+0.35*m*m),bajo); // con el sol bajo, lo más hondo se queda en rojo
  S=mix(mix(vec3(dot(S,vec3(0.3,0.5,0.2))),S,0.6)*0.80,S,bajo); vec3 c=S*(q.x*0.74+canto*m8*(0.25+0.7*m8*m8*m8));
  vec3 arriba=(uCieloA*0.62+uCieloH*0.36)*mix(vec3(1.0),vec3(0.90,0.78,0.96),bajo)*(1.0-0.45*smoothstep(0.75,1.0,uNoche)); // la sombra: azul de día, malva con el sol bajo
  vec3 suelo=mix(uSuelo*vec3(0.37,0.35,0.32),uCieloA*vec3(0.10,0.32,0.30),smoothstep(-600.0,1800.0,x.x-700.0))+uCieloH*0.20+uCieloA*0.14; // la panza: rebote pardo de la tierra o azul de la mar
  c+=mix(suelo,arriba,q.y);
  c+=vec3(0.0026,0.0017,0.0010)*uLuz*(1.0-q.y)*exp(-dot(x-vec2(350.0,450.0),x-vec2(350.0,450.0))/9e6); // de noche, las farolas del pueblo por debajo
  return mix(c,cielo(d),1.0-exp(-q.z*3.2)); }
`
