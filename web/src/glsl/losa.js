// Aceras: baldosa hidráulica, losa lisa, cemento ruleteado, cemento tendido y bordillo. Todo dibujado por cuenta y promediado al tamaño del píxel (sin muaré ni centelleo); de las fotos sólo sale el grano.
// En las aceras de gen/aceras.mjs vC.b (>=208/255) dice qué dibujo y qué tono toca, vC.r el polvo y vC.g la distancia a la pared. Si no, es el suelo de un edificio: losa lisa de 20 cm con su propio color. Los dibujos caben un número entero de veces en 48 m: gen/obrero.mjs corre las uv de 48 en 48.
export const LOSA_GLSL = /* glsl */`
vec2 ls_i(vec2 x,vec2 d){ return (floor(x)+min(fract(x)/d,1.0))*d; }
vec2 ls_r(vec2 x,vec2 d,vec2 f){ x+=d*0.5; return clamp((ls_i(x+f*0.5,d)-ls_i(x-f*0.5,d))/f,0.0,1.0); } // ranuras de ancho d (en vueltas) promediadas en f
float ls_h(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void losa(inout vec3 a,inout vec3 n,inout float ao,inout float rug,inout float esp,inout float cav,float dist){
  int cod=int(vC.b*255.0+0.5)-208; bool calle=cod>=0; int dib=calle?cod%8:2; float tono=calle?float(cod/8):0.0; vec2 p=vUv; vec2 f=max(max(abs(dFdx(p)),abs(dFdy(p))),vec2(0.0004)); float fm=max(f.x,f.y);
  float cerca=1.0-smoothstep(14.0,34.0,dist); vec3 base=a; float polvo=0.0, pared=9.0;
  if(calle){ polvo=vC.r; pared=vC.g*2.55; vec3 c0=dib==0?vec3(0.300,0.286,0.258):dib==1?vec3(0.284,0.262,0.226):dib==2?vec3(0.290,0.275,0.246):dib==3?vec3(0.270,0.257,0.230):dib==4?vec3(0.290,0.272,0.236):vec3(0.335,0.318,0.282); float k=tono-2.5; base=c0*(1.0+k*0.030)*vec3(1.0+0.012*mod(tono,3.0),1.0,1.0-0.022*mod(tono,3.0)); }
  float r1=texture(tRuido,vW.xz/11.3+0.17).r, r2=texture(tRuido,vW.zx/2.9+0.53).r; vec4 g1=texture(tColor,vec3(p/1.2,float(HORMIGON))); float gr=dot(g1.rgb,vec3(0.953)); if(dist<9.0) gr*=mix(1.0,dot(texture(tColor,vec3(p.yx/0.37+0.3,float(HORMIGON))).rgb,vec3(0.953)),1.0-smoothstep(4.0,9.0,dist));
  vec3 T=vec3(0.0),B=vec3(0.0); vec2 so=vec2(0.0); if(cerca>0.0){ vec3 px=dFdx(vW),py=dFdy(vW); vec2 ux=dFdx(p),uy=dFdy(p); vec3 q1=cross(py,n),q2=cross(n,px); T=q1*ux.x+q2*uy.x; B=q1*ux.y+q2*uy.y; float s=inversesqrt(max(dot(T,T),dot(B,B))+1e-20); T*=s; B*=s; so=clamp(vec2(dot(T,uSol),dot(B,uSol))/max(uSol.y,0.12),-1.6,1.6); } // so: hacia dónde y cuánto se tumba la sombra dentro de una ranura
  gr=mix(1.0,gr,0.8); vec2 h=vec2(0.0); float ju=0.0, ta=0.0, som=0.0, t=1.0, liso=0.0; // h: caída de los cantos; ju: junta; ta: ranuras del dibujo
  if(dib==5){ // bordillo: piezas de 0,96 m; v=0 dentro, 0,146 la arista, 0,192 donde empieza el canto
    p.y=mod(p.y+1.0,48.0)-1.0; float x=p.x/0.96, fx=f.x/0.96; float id=mod(floor(x),50.0); float q=ls_h(vec2(id,tono+3.0)); float v1=1.0-smoothstep(0.3,1.5,fx); t=1.0+(q-0.5)*0.30*v1-(q>0.92?0.13*v1:0.0); float w=0.006+0.008*r2;
    ju=ls_r(vec2(x),vec2(w/0.96),vec2(fx)).x; float di=1.0-smoothstep(0.004,0.010+f.y,p.y); ju=max(ju,di*min(1.0,0.012/f.y)); h.x=(ls_r(vec2(x+0.007),vec2(0.014),vec2(fx)).x-ls_r(vec2(x-0.007),vec2(0.014),vec2(fx)).x)*cerca;
    float ar=exp(-pow((p.y-0.170)/0.030,2.0)); t*=1.0+0.16*ar*smoothstep(0.30,0.60,r2); // arista gastada
    float me=smoothstep(0.60,0.68,texture(tRuido,vec2(p.x/0.9,p.y*2.0+q)).r)*ar*cerca; t*=1.0-0.30*me; h.y+=me*0.35; // mellas
    float pie=smoothstep(0.215,0.32,p.y+(r2-0.5)*0.07); t*=1.0-0.38*pie; polvo=max(polvo*0.55,pie*(0.25+vC.r*0.75)); t*=1.0-0.16*smoothstep(0.19,0.21,p.y);
    t*=0.88+0.26*r1; t*=1.0-0.16*smoothstep(0.60,0.72,r2*0.6+r1*0.4); liso=0.4; }
  else { vec2 m=dib==2?(calle?vec2(0.3):vec2(0.2)):dib==3?vec2(1.2):dib==4?vec2(1.6,4.8):vec2(0.2); vec2 x=p/m; vec2 fx=f/m; float ve=1.0-smoothstep(0.35,1.1,max(fx.x,fx.y)); vec2 id=mod(floor(x),48.0/m); vec2 l=fract(x)-0.5; float q=ls_h(id+tono*7.0), q2=ls_h(id.yx+31.0);
    float remi=0.0; if(calle&&dib<3&&dist<60.0){ float z=textureLod(tRuido,(id+0.5)*m/6.0+tono*0.13,0.0).r*0.8+textureLod(tRuido,(id.yx+0.5)*m/16.0+0.31,0.0).r*0.2; remi=step(0.83,z)*ve; } // corro levantado y repuesto con cemento: sigue las juntas
    vec2 jw=vec2(dib<2?0.0032:dib==2?0.0055:0.012)/m; vec2 j=ls_r(x,jw,fx); ju=max(j.x,j.y); 
    float gas=smoothstep(0.42,0.62,r1*0.55+r2*0.45); // por donde se pisa, el dibujo se borra
    if(cerca>0.0){ vec2 e=vec2(0.0035)/m; h=(ls_r(x+jw*0.5+e*0.5,e,fx)-ls_r(x-jw*0.5-e*0.5,e,fx))*(dib<2?0.25:0.8); }
    if(dib<2||dib==3){ float nt=dib==0?3.0:dib==1?2.0:60.0; vec2 y=x*nt+(dib==3?vec2(0.0):vec2(0.0)); vec2 fy=fx*nt; float d=dib==0?0.13:dib==1?0.11:0.34; vec2 o=abs(l)*m; float ma=dib==3?step(max(o.x,o.y),0.53):1.0; vec2 tt=ls_r(y,vec2(d),fy); ta=1.0-(1.0-tt.x)*(1.0-tt.y); if(cerca>0.0){ float e=d*0.5; vec2 z=ls_r(y+d*0.5,vec2(e),fy)-ls_r(y-d*0.5,vec2(e),fy); h+=z*ma*(dib==3?0.42:0.58)*(1.0-0.55*gas)*(1.0-remi); vec2 w=clamp(abs(so)*(dib==3?0.004:0.0045)*nt/m,vec2(0.001),vec2(d)); vec2 sm=ls_r(y-sign(so)*(vec2(d)-w)*0.5,w,fy)*step(0.002,w); som=max(sm.x,sm.y)*cerca*(1.0-0.5*gas)*(1.0-remi); } if(dib==3){ ta=mix(0.45,ta*0.7+0.135,ma); som*=ma; } ta*=(1.0-0.55*gas)*(1.0-remi); }
    float am=dib<2?0.20:dib==2?0.17:0.08; t=1.0+((q-0.5)*am+(q>0.965?0.08:0.0)-(q<0.03?0.10:0.0))*ve; if(calle&&dib<3) t*=1.0+0.34*(texture(tRuido,(p+0.5*m)/2.3+tono*0.29).r-0.47)*ve*0.5+0.30*(textureLod(tRuido,(id+0.5)*m/3.0+tono*0.37,0.0).r-0.47)*ve; // tandas distintas
    ju*=1.0-remi*0.8; h*=1.0-remi*0.9; t=mix(t,1.05+0.08*q,remi); gr=mix(gr,1.0+(gr-1.0)*0.6,remi);
    if(cerca>0.0){ n=normalize(n+vec3(q-0.5,0.0,q2-0.5)*(dib<3?0.035:0.0)*ve*cerca); // ninguna queda del todo a nivel
      if(q2>0.968&&dib<4&&remi<0.5){ float g=q*6.283; float s=abs(dot(l,vec2(cos(g),sin(g)))+(r2-0.47)*0.35+(q-0.5)*0.3)*m.x; ju=max(ju,(1.0-smoothstep(0.0008,0.0016+fm,s))*min(1.0,0.0025/fm)*0.9); } // partida
      if(dib>2){ float g=abs(r1*0.72+r2*0.28-0.47)*2.0; float fg=max(fwidth(g),0.002); ju=max(ju,(1.0-smoothstep(0.0012,0.0012+fg*1.4,g))*min(1.0,0.003/fg)*0.7*smoothstep(0.54,0.62,texture(tRuido,vW.xz/23.0).r)); } } // el cemento se agrieta
    liso=gas*0.5;
    if(calle){ // la vida de la acera: churretes, la raya oscura al pie de la casa y el paso limpio por medio
      float mg=smoothstep(0.62,0.74,r2*0.55+r1*0.45); t*=1.0-0.20*mg; t*=0.90+0.20*r1; t*=1.0+0.07*smoothstep(0.35,0.95,pared)*(1.0-smoothstep(1.3,1.9,pared)); float w=pared+(r2-0.5)*0.10; t*=1.0-0.42*exp(-max(w,0.0)/0.045)-0.16*exp(-max(pared+(r1-0.5)*0.3,0.0)/0.22); polvo=max(polvo,0.42*exp(-max(w,0.0)/0.07)); } }
  a=base*t*gr*(1.0-(0.13+0.08*r2)*ta)*(1.0-0.26*som)*mix(vec3(1.0),vec3(0.50,0.48,0.45)*(0.8+0.5*r2),ju*(dib==5?0.62:dib<2?0.48:0.90));
  if(polvo>0.01){ float z=polvo*polvo*1.15+(r2-0.5)*0.9*min(1.0,polvo*3.0)+(ju+ta*0.6)*0.25*polvo+(gr-1.0)*0.5*polvo; float x=smoothstep(0.18,0.80,z)*0.68; a=mix(a,vec3(0.365,0.305,0.230)*(0.80+0.4*r1)*mix(1.0,gr,0.5),x); h*=1.0-x*0.7; liso*=1.0-x; }
  rug=mix(0.86,0.70,liso); esp=0.07+0.05*liso; cav=1.0-0.45*max(dib==5?ju*0.4:ju,ta*0.55)*cerca;
  if(cerca>0.0){ vec2 mm=(texture(tNormal,vec3(p/0.6,float(HORMIGON))).xy*2.0-1.0)*0.55; n=normalize(n+(T*(mm.x+h.x)+B*(mm.y+h.y))*cerca); }
}`
