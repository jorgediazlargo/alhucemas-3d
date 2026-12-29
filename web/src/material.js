// Un único sombreador para todo lo construido (y su hermano para lo repetido y para las hojas).
import * as T from 'three'
import { LUZ } from './luz.glsl.js'
import { GENTE, uRig, uHuesos } from './gente.glsl.js'
import { LISTA, CAPAS } from '../../gen/materiales.mjs'
import { PARTES } from './partes.js'
import { RUEDA } from './ruedas.js'
import { COMUN } from './suelos/comun.glsl.js'; import { ACERA } from './suelos/acera.glsl.js'; import { ASFALTO } from './suelos/asfalto.glsl.js'; import { TIERRA } from './suelos/tierra.glsl.js'; import { ARENA } from './suelos/arena.glsl.js'; import { MURO } from './suelos/muro.glsl.js'
import { PIE } from './suelos/pie.glsl.js'; import { sin } from './sin.js'
import { TERRENO, UT } from './terreno.glsl.js' // terreno
import { LOSA_GLSL } from './glsl/losa.js' // aceras

export const N = LISTA.length
const v4 = LISTA.map(n => { const c = CAPAS[n]; return new T.Vector4(1 / c.m, c.rug, c.esp, c.tipo) })
export const U = { // compartidos por todos los programas
  uSol: { value: new T.Vector3(0.4, 0.8, 0.4).normalize() }, uSolCol: { value: new T.Vector3(3, 2.8, 2.5) }, uCieloA: { value: new T.Vector3() }, uCieloH: { value: new T.Vector3() }, uCieloS: { value: new T.Vector3() }, uSuelo: { value: new T.Vector3() }, uNiebla: { value: new T.Vector3() },
  uNoche: { value: 0 }, uLuz: { value: 0 }, tFoco: { value: null }, uCajaF: { value: new T.Vector4(0, 0, 1, 0) }, tVia: { value: null }, uCajaV: { value: new T.Vector4(0, 0, 0, 0) }, uExp: { value: 1 }, uT: { value: 0 }, uDensidad: { value: 0.00012 }, tS0: { value: null }, tS1: { value: null }, mS0: { value: new T.Matrix4() }, mS1: { value: new T.Matrix4() }, uTexS: { value: new T.Vector2(1 / 2048, 1 / 2048) },
  tColor: { value: null }, tNormal: { value: null }, tRotulo: { value: null }, tRuido: { value: null }, tHoja: { value: null }, tPiso: { value: null }, tPisoN: { value: null }, tBorde: { value: null }, tPlaya: { value: null }, tMuro: { value: null }, tMuroN: { value: null }, tModelo: { value: null }, uCapa: { value: v4 }, uFar: { value: 1 }, uPost: { value: 0 }, uHonda: { value: 0 }, uFoto: { value: new T.Vector2(0, 0) } // x: blanco y negro, y: película en color de los sesenta
}
Object.assign(U, UT) // terreno
const VERT = /* glsl */`
precision highp float; precision highp int;
in vec4 position; in vec4 normal; in vec4 color; in vec2 uv;
#ifdef INST
in mat4 instanceMatrix; in vec4 aTinte;
#endif
#ifdef RUEDA
${RUEDA}
#endif
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform float uT;
out vec3 vW, vN; out vec4 vC; out vec2 vUv; flat out int vK; out float vL;
#ifdef INST
flat out vec3 vTinte;
#endif
#ifdef GENTE
${GENTE}
#endif
void main(){
  vec4 p=vec4(position.xyz,1.0); mat4 m=modelMatrix; vec3 n=normal.xyz;
  #ifdef INST
  #ifdef GENTE
  p.xyz/=1024.0; // gente: 1 mm
  #else
  p.xyz/=256.0;
  #endif
  m=modelMatrix*instanceMatrix; vTinte=aTinte.rgb;
  #ifdef RUEDA
  if(aTinte.w>0.5) rueda(p.xyz,n,aTinte.w); // coches en marcha (ruedas.js)
  #endif
  #ifdef PASO
  #ifdef GENTE // gente: huesos, andares y variedad (gente.glsl.js)
  vec4 cg=color; vec2 ug=uv/64.0; float kg=position.w; persona(p.xyz,n,ug,cg.rgb,vTinte,kg,color,normal.w,position.w>31.5);
  #else // animales: aTinte.w = fase; normal.w = cuánto balancea ese vértice (pierna/brazo, con signo)
  float f=aTinte.w; if(f>0.0){ float a=sin(f)*normal.w*0.75; float y0=normal.w>0.0?0.92:1.38; if(abs(normal.w)>0.3) y0=p.y>0.95?1.4:0.92; float c=cos(a),s=sin(a); vec2 q=vec2(p.z,p.y-y0); p.z=q.x*c-q.y*s; p.y=y0+q.x*s+q.y*c; p.y+=abs(sin(f))*0.03; }
  #endif
  #endif
  #endif
  vec4 w=m*p;
  #ifdef HOJA
  float q=normal.w; w.xz+=vec2(sin(uT*1.1+w.x*0.35+w.z*0.2),cos(uT*0.9+w.z*0.4))*0.05*q; w.y+=sin(uT*2.3+w.x+w.z)*0.015*q;
  #endif
  vW=w.xyz; vN=normalize(mat3(m)*n); vC=color; vK=int(position.w+0.5); vUv=uv/256.0; 
  #ifdef GENTE
  vC=cg; vUv=ug; vK=int(kg+0.5);
  #endif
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
// Cada superficie, su programa: con todo en uno, hasta la cal de una fachada pagaba en la tarjeta gráfica lo que ocupan la peña y el asfalto.
// Las teselas llegan con los triángulos ordenados por parte (obrero.js) y cada parte se dibuja con el suyo.
const FRAG = P => ['monte', 'roca', 'asfalto', 'tierra', 'losa', 'adoquin', 'hormigon', 'arena', 'arena_mojada', 'grava', 'cal', 'cal_vieja', 'revoco'].map(n => `#define ${n.toUpperCase()} ${LISTA.indexOf(n)}\n`).join('') + (P === 'obra' && !(sin('paredes') && sin('pie')) ? '#if !defined(HOJA)&&!defined(GENTE)&&!defined(LLANO)\n#define SITUA\n#endif\n' : '') + LUZ + /* glsl */`
in vec3 vW, vN; in vec4 vC; in vec2 vUv; flat in int vK; in float vL; out vec4 sale;
#ifdef INST
flat in vec3 vTinte;
#endif
#ifdef GENTE
flat in float vPiel;
#endif
uniform sampler2DArray tColor, tNormal, tModelo, tPiso, tPisoN; uniform sampler2D tRotulo, tRuido, tHoja; uniform vec4 uCapa[${N}];
uniform highp sampler2D tFoco; uniform sampler2D tVia, tBorde; uniform vec4 uCajaF, uCajaV;
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
float foco(vec3 w,vec3 n,float envuelve){ // la farola más cercana, por píxel: charcos redondos aunque el suelo tenga triángulos de 5 m
  if(uCajaF.w<0.5) return 0.0; vec2 q=(w.xz-uCajaF.xy)/uCajaF.z; ivec2 c=ivec2(floor(q)); ivec2 t=textureSize(tFoco,0); if(c.x<0||c.y<0||c.x>=t.x||c.y>=t.y) return 0.0; vec4 f=texelFetch(tFoco,c,0); if(f.a<=0.0) return 0.0;
  vec2 m=uCajaF.xy+(vec2(c)+0.5)*uCajaF.z; vec3 d=vec3(m.x+f.x-w.x,f.y-w.y,m.y+f.z-w.z); float D=dot(d,d); float k=1.0-D/196.0; if(k<=0.0) return 0.0; float g=dot(n,d)/sqrt(D+0.01); return f.a*max(mix(g,1.0,envuelve),0.0)/(1.0+D*0.16)*k*k; }
${P === 'terreno' ? TERRENO : ''}
const vec3 BOMBILLA=vec3(1.0,0.70,0.40);
`+ COMUN + (P === 'terreno' || P === 'playa' ? '' : PIE) + (P === 'obra' ? ACERA + MURO : P === 'playa' ? ARENA : P === 'asfalto' ? ASFALTO : P === 'tierra' ? TIERRA : P === 'losa' ? LOSA_GLSL : '') + /* glsl */`
void main(){
  vec3 v=normalize(cameraPosition-vW); vec3 n=normalize(vN); float ao=vC.a; vec3 a=lin(vC.rgb); float rug=0.9, esp=0.05, tipo=0.0; float cav=1.0;
  #ifdef SITUA
  situa(vW,n);
  #endif
  #ifdef HOJA
    vec4 h=texture(tHoja,vUv/128.0); float al=(h.a-0.42)/max(fwidth(h.a),0.0001)+0.5; if(al<0.02) discard; a*=h.rgb*2.2; if(!gl_FrontFacing) n=mix(n,-n,0.35); rug=0.7; esp=0.03;
  #else
    bool tinte=false; ${P !== 'obra' ? '{' : `if(vK>=32){ vec4 c=texture(tModelo,vec3(vUv/128.0,float(vK-32))); a*=c.rgb; float q=c.a; tinte=q>0.13&&q<0.6; if(q>0.85){ tipo=1.0; esp=0.9; rug=0.08; } else if(q>0.38){ tipo=3.0; esp=0.7; rug=0.25; } } else {`}
    vec4 k=uCapa[vK]; rug=k.y; esp=k.z; ${P === 'obra' ? 'tipo=k.w;' : ''} vec2 t=vUv*k.x; float dist=length(cameraPosition-vW);
    ${P === 'terreno' ? 'terreno(vW,vC,vK,dist,v,n,a,ao,rug,cav);' : P === 'losa' ? 'losa(a,n,ao,rug,esp,cav,dist);' : `
    if(tipo<0.5){ gA=a; gN=n; gAo=ao; gRug=rug; gEsp=esp; gCav=1.0; // suelos: cada uno, en su archivo de web/src/suelos/
      ${P === 'asfalto' ? 'pisoAsfalto(t,dist);' : P === 'tierra' ? 'pisoTierra(t,dist);' : P === 'playa' ? 'pisoArena(t,dist);' : `if(vK==ADOQUIN||vK==HORMIGON&&n.y>0.45) pisoAcera(t,dist); ${sin('paredes') ? 'else general(t,dist);' : `
      #ifdef LLANO
      else { if(vK==CAL||vK==CAL_VIEJA||vK==REVOCO) gA=mano(gA); general(t,dist); }
      #else
      else if(vK==CAL||vK==CAL_VIEJA||vK==REVOCO) muro(dist); else general(t,dist);
      #endif
`}`}
      a=gA; n=gN; ao=gAo; rug=gRug; esp=gEsp; cav=gCav;
    }${P === 'obra' ? ' else if(tipo>1.5&&tipo<2.5){ vec4 c=texture(tRotulo,vUv/128.0); a=lin(c.rgb)*lin(vC.rgb); }' : ''}`}
    tinte=tipo>2.5; }
    #ifdef GENTE
    tinte=tinte||abs(vPiel)>0.5; bool pelo=false; if(vPiel>0.5&&vK>=32){ float q=texture(tModelo,vec3(vUv/128.0,float(vK-32))).a; pelo=q>0.225; } // en la gente el código dice: 0,15 piel, 0,3 pelo
    #endif
    #ifdef INST
    if(tinte) a*=vTinte;
    #endif
    #if !defined(GENTE)&&!defined(LEJANO)&&!defined(LLANO)
    ${P === 'terreno' || P === 'playa' || sin('pie') ? '' : `pie(normalize(vN),length(cameraPosition-vW),tipo>0.5&&tipo<1.5?0.0:${P === 'losa' ? '0.45' : '1.0'},a,n,ao,rug,esp);`}
    #endif
  #endif
  #ifdef HOJA
  a=mix(vec3(dot(a,vec3(0.30,0.59,0.11))),a,${sin('tonos') ? '0.72' : '0.86'})*0.92;
  #else
  ${sin('tonos') ? 'a=mix(vec3(dot(a,vec3(0.30,0.59,0.11))),a,0.86);' : '{ float l=dot(a,vec3(0.30,0.59,0.11)); float q=max(a.r,max(a.g,a.b))-min(a.r,min(a.g,a.b)); a=mix(vec3(l),a,1.0-0.30*smoothstep(0.10,0.45,q)); }'} // ningún tinte de la calle es tan vivo como el del bote: el sol se lo come
  #endif
  #ifdef GENTE
  if(vPiel>0.5) a=mix(vec3(dot(a,vec3(0.30,0.59,0.11))),a,0.88);
  #endif
  ${sin('tonos') ? 'a.g-=max(0.0,a.g-max(a.r,a.b))*0.35;' : ''}
  #ifdef GENTE
  { float q=dot(n,v); if(q<0.08) n=normalize(n+v*(0.08-q)); } // las normales suavizadas a veces miran hacia atrás en el contorno
  #endif
  float s=sombra(vW,normalize(vN)); float nl=dot(n,uSol); float ab=ao*cav;
  vec3 amb=mix(uSuelo*1.25,mix(uCieloH,uCieloA,0.40)*1.38,n.y*0.5+0.5); amb+=uCieloS*0.10*max(dot(n,normalize(vec3(uSol.x,0.2,uSol.z))),0.0);
  amb+=vec3(0.0074,0.0086,0.0122)*uNoche; vec3 luz=rebote(vW,normalize(vN),n,ab,amb*ab*(0.35+0.65*ab)+uSuelo*(1.0-ab)*0.30); // lo tapado no queda negro: rebota la cal de enfrente
  #ifdef HOJA
    float w=max(nl*0.7+0.3,0.0)+max(-dot(v,uSol),0.0)*0.35; luz+=uSolCol*w*s*(0.4+0.6*ao);
  #else
    luz+=uSolCol*max(nl,0.0)*s*mix(1.0,cav,0.4);
  #endif
  #ifdef GENTE // gente: la luz se cuela un poco por la piel y la tela no se apaga de golpe
  luz+=uSolCol*s*(vPiel>0.5&&!pelo?vec3(0.17,0.09,0.07):vec3(0.07))*smoothstep(-0.45,0.05,nl)*(1.0-smoothstep(0.05,0.55,nl))*(0.4+0.6*ao); if(pelo){ rug=0.5; esp=0.035; } else if(vPiel>0.5){ rug=0.52; esp=0.075; } else if(vPiel<-0.5){ rug=0.8; esp=0.015; }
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
${sin('cristales') || P !== 'obra' ? 'vec3 r=reflect(-v,n); vec3 e=r.y>0.0?cielo(r):mix(uCieloH*0.6,uSuelo*0.7,min(-r.y*3.0,1.0));' : `
    #if defined(LEJANO)||defined(LLANO)
    const float vid=0.0;
    #else
    float vid=tipo<1.5&&esp<0.95&&abs(n.y)<0.4?1.0-smoothstep(20.0,31.0,length(cameraPosition-vW)):0.0;
    #endif
    vec3 nr=n; float q=0.47; if(vid>0.0){ q=texture(tRuido,vUv/1.7).r; nr=normalize(n+vec3(-n.z,0.6,n.x)*(q-0.47)*0.16); } // vidrio de entonces: hace aguas
    vec3 r=reflect(-v,nr); vec3 e=r.y>0.0?cielo(r):mix(uCieloH*0.6,uSuelo*0.7,min(-r.y*3.0,1.0));
    if(vid>0.0){ float x=dot(r.xz,vec2(1.7,1.1))*4.0; float te=fract(sin(floor(x)*12.99)*437.58); float casa=1.0-smoothstep(0.24,0.30,r.y+(te-0.5)*0.22); e=mix(e,(uCieloH*0.30+uSolCol*0.035)*(0.65+0.6*te),casa*0.9*vid); c+=(uCieloH*0.05+uSolCol*0.012*s)*q*ao*vid; } // en una calle, la ventana refleja las casas de enfrente, cada una con su azotea, y siempre tiene polvo`}
    float f=tipo>2.5?mix(0.05,1.0,fr)*0.75:(esp>0.95?0.75:max(fr,0.10)); c=mix(c,e*(0.35+0.65*ao),f); 
    if(tipo<1.5&&esp<0.95&&vL>0.2&&uLuz>0.0){ float h=fract(vL*61.0+0.13); float b=fract(h*7.31); c+=mix(vec3(1.0,0.46,0.15),vec3(1.0,0.78,0.48),h)*uLuz*(0.10+0.42*b*b)*(0.75+0.5*texture(tRuido,vUv/3.0).r); } } // cada ventana, su bombilla
  else c+=mix(uCieloH,uCieloA,0.5)*fr*esp*ab*0.5;
  ${P === 'playa' ? 'if(gLam.x>0.0){ vec3 r=reflect(-v,n); r.y=abs(r.y)+0.02; c=mix(c,cielo(normalize(r)),gLam.x*(0.02+0.98*pow(1.0-max(dot(n,v),0.0),5.0))); } // arena con agua encima: espejo del cielo' : ''}
  c+=uSolCol*brillo(n,v,uSol,max(rug,0.12))*esp*s;
  #ifdef HOJA
  sale=vec4(revela(niebla(c,vW)),clamp(al,0.0,1.0));
  #else
  sale=vec4(revela(niebla(c,vW)),honda(vW));
  #endif
}`
const crea = (def, extra = {}, parte = 'obra') => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG(parte), uniforms: U, defines: def, toneMapped: false, ...extra })
export const mTodo = PARTES.map(p => crea({}, {}, p)) // una tesela se dibuja con la lista entera
export const mCopias = PARTES.map(p => crea({ INST: 1 }, {}, p)); export const mCopia = mCopias[0]
// Lo que está a más de 32 m se dibuja con otro programa que no sabe de churretes, tierra al pie ni vidrios: con uno solo la tarjeta reserva sitio para todo aunque no lo use
const ligera = l => [crea({ ...l[0].defines, LEJANO: 1 }), ...l.slice(1)]; const mTodoL = ligera(mTodo); const mCopiasL = ligera(mCopias); const mCopiaL = mCopiasL[0]; const FINO = 32; const cambia = []
// De noche no se ve ni un churrete ni el barro del pie, y es donde más aprieta la tarjeta (farolas, ventanas, estrellas): con el pueblo a oscuras se dibuja todo con programas que no saben de eso. Los mismos valen a cualquier hora para lo que se refleja en el mar
const llanas = l => l.map((m, i) => crea({ ...m.defines, LLANO: 1 }, {}, PARTES[i])); const mTodoN = [...mTodo]; const mCopiasN = [...mCopias]; const LISTAS = [[mTodoN, llanas(mTodo)], [mCopiasN, llanas(mCopias)]] /* se crean aquí aunque se preparen después: three dibuja por orden de creación, y las paredes tienen que ir antes que las hojas, la gente y el mar para taparlos */; let alguna = false; let hayN = false; const SIN_N = sin('llanas')
export const deNoche = () => hayN && U.uNoche.value > 0.93
export async function preparaLlanas (r, cam, turno = async () => {}) { // se preparan aparte y de una en una, cada una cuando lo dice `turno`: las doce a la vez paran la imagen un segundo. Mientras tanto se dibuja con las de siempre
  if (SIN_N) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)); const espera = r.extensions.has('KHR_parallel_shader_compile')
  for (let i = 0; i < PARTES.length; i++) { // primero las paredes, que son las que cuestan: con ellas ya se puede dibujar la noche
    for (const [lista, nuevas] of LISTAS) { await turno(); const e = new T.Scene(); e.add(lista === mCopiasN ? new T.InstancedMesh(g, nuevas[i], 1) : new T.Mesh(g, nuevas[i])); if (espera) await r.compileAsync(e, cam); lista[i] = nuevas[i]; alguna = true }
    hayN = true
  }
}
export function allana (e) { if (!alguna) return; for (const o of e.children) { if (!o.visible) continue; const m = o.material; const n = m === mTodo ? mTodoN : m === mCopias ? mCopiasN : m === mCopia ? mCopiasN[0] : null; if (n) { cambia.push(o, m); o.material = n } } } // después, repon()
export function aligera (e, cam) { // justo antes de dibujar la escena; repon() la deja como estaba
  if (deNoche()) return allana(e)
  if (sin('lejos')) return; const p = cam.position
  for (const o of e.children) { if (!o.visible) continue; const m = o.material; const n = m === mTodo ? mTodoL : o.userData.lod ? m === mCopias ? mCopiasL : m === mCopia ? mCopiaL : null : null; if (!n) continue
    if (n === mTodoL) { const b = o.geometry.boundingBox; const s = o.scale.x; const q = o.position; const d = (v, a) => Math.max(b.min[a] * s + q[a] - v, 0, v - b.max[a] * s - q[a]); if (Math.hypot(d(p.x, 'x'), d(p.y, 'y'), d(p.z, 'z')) < FINO) continue }
    cambia.push(o, m); o.material = n }
}
export function repon () { for (let i = 0; i < cambia.length; i += 2) cambia[i].material = cambia[i + 1]; cambia.length = 0 }
export const mGente = crea({ INST: 1, PASO: 1 })
// en las hojas el alfa recorta el borde, así que no puede llevar además la distancia: se guarda una fija para todas (blendAlpha, ver final.js)
const HOJAS = { side: T.DoubleSide, alphaToCoverage: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.ZeroFactor, blendSrcAlpha: T.ConstantAlphaFactor, blendDstAlpha: T.ZeroFactor, blendAlpha: 1 }
export const mHoja = crea({ INST: 1, HOJA: 1 }, HOJAS)
// profundidad para las sombras
const FD = def => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: def.HOJA ? 'precision highp float; in vec2 vUv; uniform sampler2D tHoja; void main(){ if(texture(tHoja,vUv/128.0).a<0.4) discard; }' : 'precision highp float; void main(){}', uniforms: U, defines: def, side: T.DoubleSide, colorWrite: false })
export const mHojaF = crea({ HOJA: 1 }, HOJAS)
export const pTodo = FD({ SINHILO: 1 }); export const pCopia = FD({ INST: 1 }); export const pHoja = FD({ INST: 1, HOJA: 1 }); export const pHojaF = FD({ HOJA: 1 })
mTodo.userData = { sombra: pTodo }; for (const m of mCopias) m.userData.sombra = pCopia; mCopias.userData = { sombra: pCopia }; mHoja.userData.sombra = pHoja; mHojaF.userData.sombra = pHojaF; mGente.userData.sombra = pCopia
// gente: el mismo programa para todos; cada tipo trae sus huesos, sus caras y sus telas. La sombra repite la postura para que nadie se la haga a sí mismo
export const genteDe = rig => { const uniforms = { ...U, tHuesos: uHuesos, uRig: { value: uRig(rig) } }; const defines = { INST: 1, PASO: 1, GENTE: 1 }; const m = crea(defines, { uniforms }); m.userData.sombra = FD(defines); m.userData.sombra.uniforms = uniforms; return m }
export const cocheDe = eje => { const m = crea({ INST: 1, RUEDA: 1 }, { uniforms: { ...U, uEje: { value: eje } } }); m.userData.sombra = pCopia; return m } // coches: ruedas que giran y carrocería que cabecea
