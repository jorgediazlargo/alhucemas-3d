// La playa: ARENA y ARENA_MOJADA. Sitio del hilo del mar y la arena; dibuja como siempre.
export const ARENA = /* glsl */`
void pisoArena(vec2 t,float dist){ vec2 pl=plano(); gAo=mix(gAo,0.72+0.28*gAo,smoothstep(20.0,110.0,dist));
  vec4 c=texture(tColor,vec3(t,float(vK))); vec3 q2=texture(tColor,vec3(mat2(0.83,0.56,-0.56,0.83)*pl*uCapa[vK].x*0.21+0.37,float(vK))).rgb; vec3 q=mix(c.rgb,q2,0.25+0.45*smoothstep(15.0,120.0,dist))*2.857; // segunda escala girada: de lejos no se ve el tejido
  gA*=q*(0.86+0.28*(texture(tRuido,pl/17.0).r*0.6+texture(tRuido,pl.yx/5.3+0.37).r*0.4)); gRug=mix(gRug,gRug*c.a*1.6,0.6); if(dist<60.0) relieve(texture(tNormal,vec3(t,float(vK))).xyz*2.0-1.0,t,dist,1.0); }
`
