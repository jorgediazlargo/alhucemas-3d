// Un único sombreador para todo lo construido (y su hermano para lo repetido y para las hojas).
import * as T from 'three'
import { LUZ } from './luz.glsl.js'
import { LISTA, CAPAS } from '../../gen/materiales.mjs'
import { TERRENO, UT } from './terreno.glsl.js' // terreno

export const N = LISTA.length
const v4 = LISTA.map(n => { const c = CAPAS[n]; return new T.Vector4(1 / c.m, c.rug, c.esp, c.tipo) })
export const U = { // compartidos por todos los programas
  uSol: { value: new T.Vector3(0.4, 0.8, 0.4).normalize() }, uSolCol: { value: new T.Vector3(3, 2.8, 2.5) }, uCieloA: { value: new T.Vector3() }, uCieloH: { value: new T.Vector3() }, uCieloS: { value: new T.Vector3() }, uSuelo: { value: new T.Vector3() }, uNiebla: { value: new T.Vector3() },
  uNoche: { value: 0 }, uLuz: { value: 0 }, tFoco: { value: null }, uCajaF: { value: new T.Vector4(0, 0, 1, 0) }, tVia: { value: null }, uCajaV: { value: new T.Vector4(0, 0, 0, 0) }, uExp: { value: 1 }, uT: { value: 0 }, uDensidad: { value: 0.00012 }, tS0: { value: null }, tS1: { value: null }, mS0: { value: new T.Matrix4() }, mS1: { value: new T.Matrix4() }, uTexS: { value: new T.Vector2(1 / 2048, 1 / 2048) },
  tColor: { value: null }, tNormal: { value: null }, tRotulo: { value: null }, tRuido: { value: null }, tHoja: { value: null }, tModelo: { value: null }, uCapa: { value: v4 }, uFar: { value: 1 }, uFoto: { value: new T.Vector2(0, 0) } // x: blanco y negro, y: película en color de los sesenta
}
Object.assign(U, UT) // terreno
const VERT = /* glsl */`
precision highp float; precision highp int;
in vec4 position; in vec4 normal; in vec4 color; in vec2 uv;
#ifdef INST
in mat4 instanceMatrix; in vec4 aTinte;
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float uT;
out vec3 vW, vN; out vec4 vC; out vec2 vUv; flat out int vK; out float vL;
#ifdef INST
flat out vec3 vTinte;
#endif
void main(){
  vec4 p=vec4(position.xyz,1.0); mat4 m=modelMatrix; vec3 n=normal.xyz;
  #ifdef INST
  p.xyz/=256.0; m=modelMatrix*instanceMatrix; vTinte=aTinte.rgb;
  #ifdef PASO // gente: aTinte.w = fase; normal.w = cuánto balancea ese vértice (pierna/brazo, con signo)
  float f=aTinte.w; if(f>0.0){ float a=sin(f)*normal.w*0.75; float y0=normal.w>0.0?0.92:1.38; if(abs(normal.w)>0.3) y0=p.y>0.95?1.4:0.92; float c=cos(a),s=sin(a); vec2 q=vec2(p.z,p.y-y0); p.z=q.x*c-q.y*s; p.y=y0+q.x*s+q.y*c; p.y+=abs(sin(f))*0.03; }
  #endif
  #endif
  vec4 w=m*p;
  #ifdef HOJA
  float q=normal.w; w.xz+=vec2(sin(uT*1.1+w.x*0.35+w.z*0.2),cos(uT*0.9+w.z*0.4))*0.05*q; w.y+=sin(uT*2.3+w.x+w.z)*0.015*q;
  #endif
  vW=w.xyz; vN=normalize(mat3(m)*n); vC=color; vK=int(position.w+0.5); vUv=uv/256.0; 
  #ifdef PASO
  vL=0.12; // el cuarto dato es el paso, no la lámpara
  #else
  vL=max(normal.w,0.0);
  #endif
  gl_Position=projectionMatrix*viewMatrix*w;
  #ifdef SINHILO // los cables (liso, #77736b) no caben en el mapa de sombras: saldrían como un reguero de motas
  if(vK==0&&distance(color.rgb,vec3(0.467,0.451,0.420))<0.006) gl_Position=vec4(2.0,2.0,2.0,1.0);
  #endif
}`
const FRAG = ['monte', 'roca', 'asfalto', 'tierra', 'losa', 'adoquin', 'hormigon', 'arena', 'grava'].map(n => `#define ${n.toUpperCase()} ${LISTA.indexOf(n)}\n`).join('') + LUZ + /* glsl */`
in vec3 vW, vN; in vec4 vC; in vec2 vUv; flat in int vK; in float vL; out vec4 sale;
#ifdef INST
flat in vec3 vTinte;
#endif
uniform sampler2DArray tColor, tNormal, tModelo; uniform sampler2D tRotulo, tRuido, tHoja; uniform vec4 uCapa[${N}];
uniform highp sampler2D tFoco; uniform sampler2D tVia; uniform vec4 uCajaF, uCajaV;
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
float foco(vec3 w,vec3 n,float envuelve){ // la farola más cercana, por píxel: charcos redondos aunque el suelo tenga triángulos de 5 m
  if(uCajaF.w<0.5) return 0.0; vec2 q=(w.xz-uCajaF.xy)/uCajaF.z; ivec2 c=ivec2(floor(q)); ivec2 t=textureSize(tFoco,0); if(c.x<0||c.y<0||c.x>=t.x||c.y>=t.y) return 0.0; vec4 f=texelFetch(tFoco,c,0); if(f.a<=0.0) return 0.0;
  vec2 m=uCajaF.xy+(vec2(c)+0.5)*uCajaF.z; vec3 d=vec3(m.x+f.x-w.x,f.y-w.y,m.y+f.z-w.z); float D=dot(d,d); float k=1.0-D/196.0; if(k<=0.0) return 0.0; float g=dot(n,d)/sqrt(D+0.01); return f.a*max(mix(g,1.0,envuelve),0.0)/(1.0+D*0.16)*k*k; }
${TERRENO}
const vec3 BOMBILLA=vec3(1.0,0.70,0.40);
const mat2 VT=mat2(0.040,-0.092,0.066,0.030); // las vetas de la peña van casi de pie
const vec3 RN=vec3(0.235,0.170,0.125), RS=vec3(0.184,0.171,0.150), RP=vec3(0.352,0.291,0.212), RO=vec3(0.115,0.089,0.063); // rocas: del norte, del sur, pálida y parda
void main(){
  vec3 v=normalize(cameraPosition-vW); vec3 n=normalize(vN); float ao=vC.a; vec3 a=lin(vC.rgb); float rug=0.9, esp=0.05, tipo=0.0; float cav=1.0;
  #ifdef HOJA
    vec4 h=texture(tHoja,vUv/128.0); float al=(h.a-0.42)/max(fwidth(h.a),0.0001)+0.5; if(al<0.02) discard; a*=h.rgb*2.2; if(!gl_FrontFacing) n=mix(n,-n,0.35); rug=0.7; esp=0.03;
  #else
    bool tinte=false; if(vK>=32){ vec4 c=texture(tModelo,vec3(vUv/128.0,float(vK-32))); a*=c.rgb; float q=c.a; tinte=q>0.13&&q<0.6; if(q>0.85){ tipo=1.0; esp=0.9; rug=0.08; } else if(q>0.38){ tipo=3.0; esp=0.7; rug=0.25; } } else {
    vec4 k=uCapa[vK]; rug=k.y; esp=k.z; tipo=k.w; vec2 t=vUv*k.x; float dist=length(cameraPosition-vW);
    if(vK==MONTE||vK==ROCA) terreno(vW,vC,vK,dist,v,n,a,ao,rug,cav); else // terreno
    if(tipo<0.5){ bool nat=vK>=ASFALTO&&vK<=MONTE&&vK!=LOSA&&vK!=ADOQUIN; bool mon=vK==MONTE; float roca=0.0;
      if(mon){ roca=vC.b; vec3 q=vC.rgb; q.b=q.g*(0.66+0.35*(q.r/max(q.g,0.05)-1.0)); a=lin(q); } // en el monte el azul del vértice es la fracción de roca
      if(vK>=ARENA&&vK<=MONTE) ao=mix(ao,0.72+0.28*ao,smoothstep(20.0,110.0,dist)); // en el campo hay un vértice cada 4-24 m: su sombra de contacto se vería de lejos como manchas de hollín
      vec3 n0=n; vec4 c=texture(tColor,vec3(t,float(vK))); vec3 q=c.rgb*2.857; float con=vK==ASFALTO?0.30:vK==TIERRA?0.55:vK==HORMIGON?0.5:1.0; float rel=vK==ASFALTO?0.30:vK==TIERRA?0.55:1.0;
      vec2 pl=abs(n0.y)>0.45?vW.xz:vec2(vW.x*0.8+vW.z*0.6,vW.y); // lo natural se mide en el mundo: la uv de cada tesela va corrida y se notaría la costura
      if(nat){ vec3 q2=texture(tColor,vec3(mat2(0.83,0.56,-0.56,0.83)*pl*k.x*0.21+0.37,float(vK))).rgb*2.857; q=mix(q,q2,0.25+0.45*smoothstep(15.0,120.0,dist)); } // segunda escala girada: de lejos no se ve el tejido
      vec3 gb=mix(vec3(1.0),q,con); float g1=texture(tRuido,nat?pl/17.0:vUv/16.0+vW.xz*0.003).r; float g2=texture(tRuido,nat?pl.yx/5.3+0.37:vUv/4.8+0.37).r; gb*=vK==ASFALTO?0.93+0.14*g1:0.86+0.28*(g1*0.6+g2*0.4);
      float capaN=float(vK);
      if(mon&&roca>0.01){ vec3 w=n0*n0; w*=w; w/=w.x+w.y+w.z; float R=float(ROCA); vec3 rq=texture(tColor,vec3(VT*vW.zy,R)).rgb*w.x+texture(tColor,vec3(vW.xz*0.103,R)).rgb*w.y+texture(tColor,vec3(VT*vW.xy,R)).rgb*w.z; vec2 gr=w.y>0.5?vW.xz:vec2(vW.y*0.8,vW.x*0.8+vW.z*0.6); vec3 r2=texture(tColor,vec3(mat2(0.77,0.64,-0.64,0.77)*gr*0.021+0.2,R)).rgb; rq=mix(rq,r2,0.30+0.40*smoothstep(25.0,160.0,dist))*2.857;
        float rn=texture(tRuido,pl/19.0+0.11).r*0.55+texture(tRuido,pl.yx/6.1).r*0.30+texture(tRuido,pl/1.9).r*0.15*(1.0-smoothstep(20.0,90.0,dist)); float m=roca+((rn-0.46)*1.5+(dot(rq,vec3(0.33))-1.0)*0.30)*min(1.0,5.0*roca*(1.0-roca)); float e=0.05+min(fwidth(m)*0.7,0.25); float x=smoothstep(0.5-e,0.5+e,m);
        float f=texture(tRuido,pl/83.0+0.6).r; vec3 rc=mix(mix(RN,RS,smoothstep(150.0,420.0,vW.z)),f>0.5?RP:RO,min(1.0,abs(f-0.5)*2.2)); rc*=(1.0-0.30*smoothstep(950.0,1100.0,vW.x)*smoothstep(-540.0,-660.0,vW.z))*mix(0.38,1.0,smoothstep(0.3,2.4,vW.y+f)); float gv=texture(tRuido,vec2((vW.x*0.8+vW.z*0.6)/12.0,vW.y/37.0)+0.3).r; float gt=mix(rn,gv*0.7+rn*0.3,(1.0-w.y)*0.8); rc*=mix(0.30,1.10,smoothstep(0.35,0.53,gt)); // grietas y canales en sombra: en las fotos la peña es oscura y muy rota
        a=mix(a*gb,rc*rq,x); gb=vec3(1.0); roca=x; if(x>0.5) capaN=R; }
      a*=gb; rug=mix(rug,rug*c.a*1.6,0.6);
      if(dist<60.0){ vec3 m=texture(tNormal,vec3(t,capaN)).xyz*2.0-1.0; cav=mix(1.0,m.z*0.5+0.5,0.6*rel); vec3 px=dFdx(vW),py=dFdy(vW); vec2 ux=dFdx(t),uy=dFdy(t); vec3 r1=cross(py,n),r2=cross(n,px); vec3 T=r1*ux.x+r2*uy.x,B=r1*ux.y+r2*uy.y; float q=inversesqrt(max(dot(T,T),dot(B,B))+1e-20); float f=(1.0-smoothstep(25.0,60.0,dist))*0.9*rel; n=normalize(n+(T*m.x+B*m.y)*q*f); }
      if(vK==ASFALTO||vK==TIERRA){ // manchas anchas y suaves, y por dónde pasan las ruedas
        float m1=texture(tRuido,pl/71.0).r; float m2=texture(tRuido,pl.yx/27.0+0.21).r; a*=0.80+0.26*m1+0.20*m2; if(vK==ASFALTO){ a=mix(a,vec3(dot(a,vec3(0.33))),0.35)*1.10; a*=1.0-0.13*smoothstep(0.60,0.68,texture(tRuido,pl/39.0+0.7).r); }
        vec2 vu=(pl-uCajaV.xy)*uCajaV.z; if(uCajaV.w>0.5&&vu.x>0.0&&vu.y>0.0&&vu.x<1.0&&vu.y<1.0){ vec4 z=texture(tVia,vu); float cf=smoothstep(0.55,1.0,z.g*z.a)*(1.0-smoothstep(50.0,160.0,dist)*0.6); float s=(z.r*255.0-128.0)/16.0; float hw=z.b*15.94; float an=smoothstep(2.6,3.2,hw); float d=abs(abs(s)-mix(0.0,1.65,an)); float w=(texture(tRuido,pl/9.0).r-0.47)*0.5; float ro=exp(-pow((d-0.72+w*0.4)/0.30,2.0)); float ce=exp(-pow((d+w)/0.34,2.0)); float bo=smoothstep(hw-1.1,hw-0.1,abs(s)+w); a*=1.0+cf*((vK==ASFALTO?0.16:0.20)*ro-(vK==ASFALTO?0.14:0.06)*ce+0.10*bo)*(0.6+0.8*m1); } }
      if((vK==ASFALTO||vK==HORMIGON)&&n0.y>0.9&&dist<140.0){ // piso vivido: parches, grietas, goterones de aceite y calvas (foto 145 la plaza, foto 147 el muelle)
        float le=1.0-smoothstep(70.0,140.0,dist); float asf=vK==ASFALTO?1.0:0.0; vec2 p=mat2(0.863,-0.505,0.505,0.863)*vW.xz; vec4 r1=texture(tRuido,p/23.0+0.13); vec4 r2=texture(tRuido,p.yx/6.7+0.41); float zona=smoothstep(0.46,0.58,texture(tRuido,p/61.0+0.77).r);
        a*=1.0+le*(0.24*smoothstep(0.50,0.64,r1.r)-0.20*smoothstep(0.50,0.38,r1.r))*(0.5+0.5*r2.r*2.0); // calvas claras y rodales oscuros
        a*=1.0-le*(0.34+0.10*(1.0-asf))*smoothstep(0.60,0.70,r2.r*0.62+r1.g*0.38)*(0.6+0.4*zona); // manchas de grasa y de agua
        float g=abs(r1.r*0.7+r2.r*0.3-0.485); float fg=max(fwidth(g),0.0016); a*=1.0-le*0.34*zona*asf*(1.0-smoothstep(0.0022,0.0022+fg*1.5,g))*min(1.0,0.004/fg); // grietas
        vec2 c=floor(p/13.0); vec2 h=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453); vec2 q=abs(p-(c+0.3+0.4*h)*13.0)-vec2(0.7+2.4*h.y,0.5+1.3*h.x)+(r2.rg-0.5)*0.35; float d=max(q.x,q.y); float ed=max(fwidth(d),0.05); float pa=(1.0-smoothstep(-ed,ed,d))*step(0.42,fract(h.x*7.3+h.y*3.1)); float ju=(1.0-smoothstep(0.03,0.03+ed*1.5,abs(d)))*step(0.42,fract(h.x*7.3+h.y*3.1)); a*=1.0+le*asf*(pa*(h.x>0.5?-0.20:0.13)-ju*0.22); } // parches de brea con su junta
      if(mon){ vec2 w=mat2(0.8,0.6,-0.6,0.8)*vW.xz; vec2 z=vW.xz/187.0; float q=(texture(tRuido,w/43.0).g-textureLod(tRuido,w/43.0,5.0).g)*1.1+(texture(tRuido,z).b-textureLod(tRuido,z,6.0).b)*1.4+(texture(tRuido,w.yx/911.0).r-0.47)*0.9+(texture(tRuido,w/13.0).r-0.48)*0.62*(1.0-smoothstep(250.0,1000.0,dist)); float u=-0.09+vC.r*0.16-vC.g*0.10-0.26*smoothstep(0.44,0.27,vC.r); float e=max(fwidth(q),0.03); float x=smoothstep(u-e,u+e,q); float fl=smoothstep(1100.0,3200.0,dist); x=mix(x,0.52+(texture(tRuido,w.yx/911.0).r-0.47)*1.2+(texture(tRuido,w/2300.0).g-0.5)*0.9,fl); x=clamp(x,0.0,1.0)*(1.0-0.85*roca); a=mix(a,mix(vec3(0.078,0.072,0.040),vec3(0.044,0.046,0.026),smoothstep(25.0,140.0,dist))*(0.7+0.6*c.g*2.8),x*0.84); a*=1.0-0.25*smoothstep(u-0.10,u,q)*(1.0-x)*(1.0-roca); } // matas del monte, dibujadas sin geometría
    } else if(tipo>1.5&&tipo<2.5){ vec4 c=texture(tRotulo,vUv/128.0); a=lin(c.rgb)*lin(vC.rgb); }
    tinte=tipo>2.5; }
    #ifdef INST
    if(tinte) a*=vTinte;
    #endif
  #endif
  #ifdef HOJA
  a=mix(vec3(dot(a,vec3(0.30,0.59,0.11))),a,0.72)*0.92;
  #else
  a=mix(vec3(dot(a,vec3(0.30,0.59,0.11))),a,0.86);
  #endif
  a.g-=max(0.0,a.g-max(a.r,a.b))*0.35; // película de entonces: los verdes salen apagados
  float s=sombra(vW,normalize(vN)); float nl=dot(n,uSol); float ab=ao*cav;
  vec3 amb=mix(uSuelo*1.25,mix(uCieloH,uCieloA,0.40)*1.38,n.y*0.5+0.5); amb+=uCieloS*0.10*max(dot(n,normalize(vec3(uSol.x,0.2,uSol.z))),0.0);
  amb+=vec3(0.0074,0.0086,0.0122)*uNoche; vec3 luz=amb*ab*(0.35+0.65*ab)+uSuelo*(1.0-ab)*0.30; // lo tapado no queda negro: rebota la cal de enfrente
  #ifdef HOJA
    float w=max(nl*0.7+0.3,0.0)+max(-dot(v,uSol),0.0)*0.35; luz+=uSolCol*w*s*(0.4+0.6*ao);
  #else
    luz+=uSolCol*max(nl,0.0)*s*mix(1.0,cav,0.4);
  #endif
  if(uLuz>0.0){
  #ifdef HOJA
  a=mix(a,vec3(dot(a,vec3(0.33))),0.35*uNoche); luz+=BOMBILLA*uLuz*foco(vW,n,0.45)*0.9*ao; // en las hojas vL es lo que las mece el viento, no la farola
  #else
  float L=tipo>0.5&&tipo<1.5?0.0:vL*vL;
  #ifdef INST
  L=max(L,foco(vW,n,0.12)*ao);
  #else
  float ve=max(smoothstep(0.02,0.10,vL),smoothstep(70.0,180.0,length(cameraPosition-vW))); L=mix(L,max(L,foco(vW,n,0.0)*(0.4+0.6*ao)),ve);
  #endif
  luz+=BOMBILLA*L*uLuz*1.7;
  #endif
  }
  vec3 c=a*luz;
  float fr=0.04+0.96*pow(1.0-max(dot(n,v),0.0),5.0);
  if(tipo>0.5&&tipo<1.5||tipo>2.5){ // cristal, cromo y carrocería: reflejan el cielo
    vec3 r=reflect(-v,n); vec3 e=r.y>0.0?cielo(r):mix(uCieloH*0.6,uSuelo*0.7,min(-r.y*3.0,1.0)); float f=tipo>2.5?mix(0.05,1.0,fr)*0.75:(esp>0.95?0.75:max(fr,0.10)); c=mix(c,e*(0.35+0.65*ao),f); 
    if(tipo<1.5&&esp<0.95&&vL>0.2&&uLuz>0.0){ float h=fract(vL*61.0+0.13); float b=fract(h*7.31); c+=mix(vec3(1.0,0.46,0.15),vec3(1.0,0.78,0.48),h)*uLuz*(0.10+0.42*b*b)*(0.75+0.5*texture(tRuido,vUv/3.0).r); } } // cada ventana, su bombilla
  else c+=mix(uCieloH,uCieloA,0.5)*fr*esp*ab*0.5;
  c+=uSolCol*brillo(n,v,uSol,max(rug,0.12))*esp*s;
  #ifdef HOJA
  sale=vec4(revela(niebla(c,vW)),clamp(al,0.0,1.0));
  #else
  sale=vec4(revela(niebla(c,vW)),1.0);
  #endif
}`
const crea = (def, extra = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: U, defines: def, toneMapped: false, ...extra })
export const mTodo = crea({})
export const mCopia = crea({ INST: 1 })
export const mGente = crea({ INST: 1, PASO: 1 })
export const mHoja = crea({ INST: 1, HOJA: 1 }, { side: T.DoubleSide, alphaToCoverage: true })
// profundidad para las sombras
const FD = def => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: def.HOJA ? 'precision highp float; in vec2 vUv; uniform sampler2D tHoja; void main(){ if(texture(tHoja,vUv/128.0).a<0.4) discard; }' : 'precision highp float; void main(){}', uniforms: U, defines: def, side: T.DoubleSide, colorWrite: false })
export const mHojaF = crea({ HOJA: 1 }, { side: T.DoubleSide, alphaToCoverage: true })
export const pTodo = FD({ SINHILO: 1 }); export const pCopia = FD({ INST: 1 }); export const pHoja = FD({ INST: 1, HOJA: 1 }); export const pHojaF = FD({ HOJA: 1 })
mTodo.userData.sombra = pTodo; mCopia.userData.sombra = pCopia; mHoja.userData.sombra = pHoja; mHojaF.userData.sombra = pHojaF; mGente.userData.sombra = pCopia
