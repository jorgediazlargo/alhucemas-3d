// La peña y el monte: sombreado propio, medido en metros del mundo (sin uv, sin estirar). Lo llama material.js para las capas MONTE y ROCA.
// La cara plana de cada triángulo sólo manda donde al final se ve roca (X): en la tierra dibujaba los triángulos.
// En MONTE el azul del vértice es la fracción de roca (0-1). tPena: rg = inclinación, b = tono con sus grietas (herramientas/pena.py).
// Lecturas de textura, sin contar las sombras: 2 comunes; la peña suma 8 a menos de 16 m y 6 más allá; el monte suma 8 hasta 90 m y 5 más allá. En la franja donde se mezclan, todo: 18 de cerca y 13 de lejos.
// Los topes a las derivadas no sobran: en el canto de una silueta salen infinitas y dejaban un reguero de puntos negros.
import * as T from 'three'
const gris = () => { const t = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); t.needsUpdate = true; return t }
export const UT = { tPena: { value: gris() } }
export async function cargaPena (r, trae, movil) { // llega la última: hasta entonces la peña es lisa
  const im = await createImageBitmap(new Blob([await trae('pena.webp')]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); const h = im.height; const L = movil ? 512 : h; const c = document.createElement('canvas'); c.width = c.height = L; const x = c.getContext('2d', { willReadFrequently: true }); const d = new Uint8Array(L * L * 4).fill(255)
  for (let k = 0; k < 3; k++) { x.setTransform(1, 0, 0, -1, 0, L); x.drawImage(im, k * h, 0, h, h, 0, 0, L, L); const p = x.getImageData(0, 0, L, L).data; for (let i = 0; i < p.length; i += 4) d[i + k] = p[i] }
  im.close(); const t = new T.DataTexture(d, L, L); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = movil ? 2 : 4; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null }; r.initTexture(t); const v = UT.tPena.value; UT.tPena.value = t; v.dispose()
}
export const TERRENO = /* glsl */`
uniform sampler2D tPena;
// dos planos de los tres posibles, los que miran más de frente. Devuelve el tono en w y la pendiente del relieve, ya en el mundo, en xyz
vec4 pena(vec3 p,float hu,vec3 n,float e,vec2 o){
  vec3 b=abs(n); ivec3 A=b.x>b.y&&b.x>b.z?ivec3(0,2,1):b.z>b.y?ivec3(2,0,1):ivec3(1,0,2); // eje, u, v
  ivec3 C=A.x==0?(b.z>b.y?ivec3(2,0,1):ivec3(1,0,2)):A.x==2?(b.x>b.y?ivec3(0,2,1):ivec3(1,0,2)):(b.x>b.z?ivec3(0,2,1):ivec3(2,0,1));
  vec2 w=clamp((vec2(b[A.x],b[C.x])-0.5)/0.5,0.0,1.0); w*=w; w+=vec2(0.001,0.0); w/=w.x+w.y;
  float l=hu+log2(e*float(textureSize(tPena,0).x)); vec3 s=textureLod(tPena,vec2(p[A.y],p[A.z])*e+o,l).rgb,t=vec3(0.5);
  if(w.y>0.004) t=textureLod(tPena,vec2(p[C.y],p[C.z])*e+o.yx,l).rgb; else w=vec2(1.0,0.0); // casi siempre manda uno solo: el otro ni se lee
  vec3 g=vec3(0.0); g[A.y]+=(0.5-s.x)*w.x; g[A.z]+=(0.5-s.y)*w.x; g[C.y]+=(0.5-t.x)*w.y; g[C.z]+=(0.5-t.y)*w.y; return vec4(g*2.0,(s.z*w.x+t.z*w.y)*2.0); }
vec3 az(vec2 c){ vec3 q=fract(vec3(c.xyx)*vec3(0.1031,0.1030,0.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
vec2 mata(vec2 p,vec2 s,vec2 u,float k,float L,float den,float roto){ // una mata por casilla, vista como la bola que es (u: hacia donde se mira, k: cuánto se alarga): x, la mata; y, su sombra en el suelo
  vec2 c=floor(p/L); vec3 h=az(c); if(h.z>den) return vec2(0.0); vec2 q=p/L-c-0.32-0.36*h.xy; float R=0.13+0.22*fract(h.z*37.7+h.x*3.1); float e=clamp((fwidth(p.x)+fwidth(p.y))/L,0.03,8.0)*0.30; vec2 l=vec2(-u.y,u.x); float d=length(vec2((dot(q,u)-R*0.7*(k-1.0))/k,dot(q,l)))+roto; float d2=length(q-s*R*0.9)+roto; float m=min(1.0,R*2.0/e);
  return vec2(1.0-smoothstep(R-e,R+e,d),1.0-smoothstep(R-e,R+e,d2))*m; }
vec4 guijo(vec2 p,vec2 s,float L,float den){ // un canto por casilla, anguloso: x, el canto; y, su sombra; zw, hacia dónde cae su cara
  vec2 c=floor(p/L); vec3 h=az(c+L*91.7); if(h.z>den) return vec4(0.0); vec2 q=p/L-c-0.28-0.44*h.xy; float R=0.07+0.17*h.x*fract(h.z*51.3); float a=h.y*6.283; vec2 k=vec2(cos(a),sin(a)); mat2 G=mat2(k.x,-k.y,k.y,k.x); vec2 o=G*q; o.y*=1.0+0.8*h.x; vec2 b=abs(o); float d=max(max(b.x,b.y),dot(b,vec2(0.78,0.62))); vec2 o2=G*(q-s*R*0.55); o2.y*=1.0+0.8*h.x; float d2=length(o2); float e=clamp((fwidth(p.x)+fwidth(p.y))/L,0.004,2.0)*0.6; float m=min(1.0,R*1.6/e);
  return vec4(1.0-smoothstep(R-e,R+e,d),1.0-smoothstep(R*0.75-e,R*1.25+e,d2),(b.x>b.y?vec2(sign(o.x),0.0):vec2(0.0,sign(o.y)))*G*smoothstep(R*0.25,R*0.8,d))*m; }
void terreno(vec3 p,vec4 vc,int k,float dist,vec3 v,inout vec3 n,inout vec3 a,inout float ao,inout float rug,inout float cav){
  float td=0.2+dist*0.3; vec3 dx=clamp(dFdx(p),-td,td),dy=clamp(dFdy(p),-td,td); bool mon=k==MONTE; float r=mon?vc.b:1.0; vec3 ns=n;
  vec3 ng=cross(dx,dy); float lg=dot(ng,ng); float hu=0.25*log2(lg+1e-16)-0.4, hp=0.5*log2(abs(dx.x*dy.z-dx.z*dy.x)+1e-8)-0.4; // log2 de los metros que tapa un píxel: en la superficie y en planta. Con él se elige el nivel de cada foto a mano; dejárselo a la tarjeta, con su filtro para lo rasante, costaba hasta 7 ms por imagen en el iMac
  ng=lg>1e-14?ng/sqrt(lg):n; if(dot(ng,v)<0.0) ng=-ng; // la cara de verdad: aristas vivas sin mandar un vértice de más
  n=normalize(mix(n,ng,smoothstep(0.15,0.6,r)*mix(0.92,0.45,smoothstep(60.0,260.0,dist))));
  float e=p.y+p.x*0.16-p.z*0.10; float t=p.x*0.8+p.z*0.6; vec3 q=vec3(p.x,e,p.z); // los estratos buzan igual que en gen/pena.mjs
  vec3 z=texture(tRuido,p.xz/71.0+p.y*0.004).rgb; vec4 m1=vec4(0.0); float nr=texture(tRuido,vec2(t/19.0,(e+p.z*0.75-p.x*0.55)/15.0)+0.11).r; // en lo llano manda la planta; en la pared, la altura
  float ent=mon?smoothstep(0.74,0.90,r):1.0; float ny=min(mix(ns.y,n.y,ent),n.y+0.08); // donde hay mezcla manda la normal suave: con la de cada cara la tierra y la roca se cortaban por los triángulos; una cara a plomo, roca siempre
  float llano=smoothstep(mix(0.50,0.62,ent),mix(0.76,0.88,ent),ny+(nr-0.47)*0.25); float nz=mix(nr,z.r,smoothstep(260.0,700.0,dist)); float af=smoothstep(0.52,0.66,nr+(z.r-0.47)*0.35); // de muy lejos mandan las masas grandes; en lo tendido la roca sólo asoma a trozos
  float x=mon?mix(r*1.12,r*(0.10+0.62*af),llano)+(1.0-smoothstep(0.42,0.68,ny))*(0.35+0.45*(1.0-r))+(nz-0.47)*0.7*(1.0-0.75*llano)+(af-0.6)*0.7*smoothstep(0.60,0.74,ny)*(1.0-smoothstep(0.90,1.0,r)):1.0;
  vec3 cr=vec3(0.0),cs=vec3(0.0); vec3 gr=vec3(0.0),gs=vec3(0.0); float cr1=1.0; float X=1.0;
  if(x>(dist<170.0?0.12:0.20)){ // --- peña
    vec2 o=(z.rg-0.5)*0.35; vec4 m2=pena(q.zyx*vec3(-1,1,1),hu,n.zyx,1.0/21.0,o); m2.xyz=m2.zyx*vec3(1,1,-1); float to=m2.w; gr=m2.xyz*0.9;
    if(dist<170.0){ m1=pena(q,hu,n,1.0/5.75,o*2.0); float f=1.0-smoothstep(90.0,170.0,dist); to=mix(to,m1.w*(0.58+0.42*m2.w),f); gr+=m1.xyz*1.15*f; X=m1.w; }
    else to=mix(to,pena(q,hu,n,1.0/64.0,o).w,0.45);
    if(dist<16.0){ vec4 m0=pena(q,hu,n,1.0/1.27,o.yx*5.0); float f=1.0-smoothstep(7.0,16.0,dist); to*=mix(1.0,0.45+0.55*m0.w,f); gr+=m0.xyz*0.55*f; }
    float st=texture(tRuido,vec2(t/6.5,p.y/70.0)+0.3).r; float ba=texture(tRuido,vec2(t/140.0+0.4,e/13.0)).r;
    cr=mix(vec3(0.300,0.238,0.166),vec3(0.445,0.383,0.292),smoothstep(0.38,0.62,z.r)); cr=mix(cr,vec3(0.262,0.240,0.208),smoothstep(0.50,0.66,ba)*0.65); cr=mix(cr,vec3(0.330,0.205,0.112),smoothstep(0.56,0.74,nr)*0.5);
    float lj=smoothstep(110.0,420.0,dist); cr*=mix(mix(0.50,0.86,lj),1.0,smoothstep(0.26,0.50,st))*mix(mix(0.70,0.9,lj),1.06,smoothstep(0.30,0.46,ba)); // chorreones del agua y lechos oscuros
    float fi=abs(st+(nr-0.47)*0.10-0.50); float fw=clamp(fwidth(fi),0.004,1.0); cr*=1.0-0.62*(1.0-smoothstep(0.004,0.004+fw*1.6,fi))*min(1.0,0.010/fw)*(1.0-llano)*smoothstep(0.42,0.58,z.b); // fisuras de arriba abajo (foto 187)
    cr=mix(cr,vec3(dot(cr,vec3(0.33)))*vec3(0.46,0.425,0.365),llano*0.9*(1.0-smoothstep(150.0,400.0,dist))); // lo tendido, gris de intemperie
    float lv=dot(vc.rg,vec2(0.5)); cr*=mon?mix(1.0,lv/0.47,0.45):lv/0.52; cr1=to; float gz_=smoothstep(0.40,0.60,z.g*0.6+nr*0.4); cr*=mix(0.36,0.10,gz_)+mix(0.60,0.88,gz_)*min(to,1.12); cr*=vec3(0.80,0.785,0.76); // unas grietas hondas y otras apenas marcadas; ocre gris, nunca más clara que la cal
    float mo=smoothstep(0.1,1.7,p.y+(nr-0.5)*1.3); cr*=mix(vec3(0.17,0.165,0.15),vec3(1.0),mo); rug=mix(0.45,0.95,mo); }
  if(mon){ float h=x+(X-1.0)*mix(0.38,0.95,llano*(1.0-smoothstep(0.90,1.0,r)))+(z.g-0.47)*0.3; float an=0.10+min(fwidth(h)*0.7,0.3); X=smoothstep(0.5-an,0.5+an,h); } else X=1.0;
  if(X<0.995){ // --- monte: tierra pedregosa parda, hierba seca grisácea y mata baja (fotos 50, 51, 115 y 146: la ladera es mucho más oscura que la arena)
    vec2 w=mat2(0.8,0.6,-0.6,0.8)*p.xz; float lej=smoothstep(25.0,140.0,dist); vec4 c1=textureLod(tColor,vec3(p.xz/3.1,float(TIERRA)),hp+7.4); vec3 c2=textureLod(tColor,vec3(w/2.3,float(MONTE)),hp+7.8).rgb*2.857; vec3 tt=mix(vec3(dot(c1.rgb,vec3(0.3,0.6,0.1))),c1.rgb,0.35)*2.857; tt*=tt;
    float g1=texture(tRuido,w/9.0).r; float g2=texture(tRuido,w.yx/37.0+0.2).r; float hi=smoothstep(0.42,0.58,g1*0.55+g2*0.45+(c2.g-1.0)*0.16+(z.b-0.47)*0.25); hi=mix(hi,0.45,lej*0.6); vec2 so2=-uSol.xz/max(uSol.y,0.35); float pg=0.0; vec4 k1=vec4(0.0);
    if(dist<90.0){ vec3 c3=textureLod(tColor,vec3(w/2.7+0.4,float(GRAVA)),hp+7.6).ggg*2.857; pg=smoothstep(0.44,0.62,texture(tRuido,p.zx/5.3+0.6).r+(c3.g-1.0)*0.14+r*0.10); float pi=pg*(1.0-smoothstep(45.0,90.0,dist)); tt=mix(tt,c3*c3*1.08,pi); hi*=1.0-0.6*pi;
      vec3 nm=textureLod(tNormal,vec3(p.xz/3.1,float(TIERRA)),hp+6.4).xyz*2.0-1.0; gs=vec3(-nm.x,0.0,-nm.y)*(1.0-smoothstep(40.0,90.0,dist))*0.9;
      if(dist<55.0){ float dn=0.25+0.70*pg; k1=guijo(w,mat2(0.8,0.6,-0.6,0.8)*so2,0.93,dn*0.35)*(1.0-smoothstep(38.0,55.0,dist)); if(dist<26.0){ vec4 k2=guijo(p.xz,so2,0.29,dn)*(1.0-smoothstep(17.0,26.0,dist)); k1=k2.x>k1.x?vec4(k2.x,max(k1.y,k2.y),k2.zw):vec4(k1.x,max(k1.y,k2.y),k1.zw); } } }
    vec3 ti=vec3(vc.rg,vc.g*(0.66+0.35*(vc.r/max(vc.g,0.05)-1.0))); ti=pow(max(ti,vec3(0.0)),vec3(2.2)); float lt=dot(ti,vec3(0.4,0.5,0.1)); vec3 so=mix(vec3(0.140,0.114,0.086),ti/max(lt,0.02)*0.115,0.35)*clamp(0.44+lt*3.6,0.50,1.45);
    cs=mix(so*tt,vec3(0.168,0.147,0.101)*clamp(0.55+lt*2.6,0.6,1.25)*c2,hi*0.80); cs*=mix(0.70+0.60*z.r,0.80+0.40*z.r,lej);
    if(k1.y>0.0||k1.x>0.0){ cs*=1.0-0.55*k1.y; cs=mix(cs,mix(vec3(0.150,0.130,0.104),vec3(0.262,0.232,0.186),g1)*(0.55+0.45*c2.g),k1.x); vec2 kn=k1.zw; gs=mix(gs,vec3(-kn.x,0.0,-kn.y)*0.9,k1.x); }
    if(dist>10.0&&dist<75.0){ float kg=clamp(0.8/max(dot(v,ns),0.05),1.0,2.6); vec2 ug=-normalize(v.xz+1e-5); vec2 t1=mata(p.xz+3.0,so2,ug,kg,0.55,0.20+0.5*hi,(c2.g-1.0)*0.34+(g1-0.47)*0.2)*smoothstep(10.0,20.0,dist)*(1.0-smoothstep(22.0,45.0,dist)),t2=mata(w+1.7,mat2(0.8,0.6,-0.6,0.8)*so2,mat2(0.8,0.6,-0.6,0.8)*ug,kg,1.15,0.15+0.5*hi,(c2.g-1.0)*0.30+(g1-0.47)*0.2)*smoothstep(16.0,30.0,dist)*(1.0-smoothstep(45.0,75.0,dist)); float tg=max(t1.x,t2.x)*(1.0-k1.x)*(1.0-0.75*smoothstep(0.22,0.5,dot(v,ns))); cs*=1.0-0.30*max(t1.y,t2.y)*(1.0-tg); cs=mix(cs,mix(vec3(0.105,0.094,0.060),vec3(0.215,0.186,0.124),clamp((c2.g-0.55)*0.9+0.25*g1,0.0,1.0)),tg*0.72); } // matas de hierba seca dibujadas: de cerca cantan, ahí van las de verdad
    float ma=texture(tRuido,w/61.0+0.31).r*0.5+g2*0.3+g1*0.2; float den=smoothstep(0.26,0.52,ma+(0.45-vc.r)*0.7); float ro=(c2.g-1.0)*0.16+(g1-0.47)*0.26; float fl=1.0-smoothstep(900.0,2400.0,dist); // la vegetación de verdad va sembrada; esto es la que no cabe en la cuenta
    vec2 m=vec2(den*0.30); if(fl>0.0&&dist>35.0){ vec2 u=-normalize(v.xz+1e-5); float kv=clamp(0.9/max(dot(v,ns),0.05),1.0,2.4); const mat2 G=mat2(0.8,0.6,-0.6,0.8); vec2 A=vec2(0.0); if(dist<420.0) A=mata(p.xz,so2,u,kv,2.9,den*0.92,ro); vec2 B=mata(w+7.0,G*so2,G*u,kv,5.3,den*0.80,ro); if(dist>180.0){ vec2 C=mata(w.yx+3.0,(G*so2).yx,(G*u).yx,kv,11.0,den*0.75,ro*1.5+(g2-0.47)*0.2); A=mix(A,C,smoothstep(180.0,420.0,dist)); } m=mix(m,max(A,B)+m*0.4,fl)*smoothstep(35.0,95.0,dist); } else if(dist<=35.0) m=vec2(0.0);
    cs*=1.0-0.50*m.y*(1.0-m.x); cs=mix(cs,mix(vec3(0.022,0.024,0.013),vec3(0.054,0.052,0.030),z.b)*(0.40+0.60*c2.g),min(m.x,1.0)*0.90*(1.0-0.5*X)); cs*=mix(1.0,0.80,den*0.6); }
  a=mix(cs,cr,X); vec3 g=mix(gs,gr*(1.0-0.75*smoothstep(120.0,420.0,dist)),X); n=normalize(mix(ns,n,smoothstep(0.25,0.85,X))); n=normalize(n-(g-dot(g,n)*n)); float som=1.0-smoothstep(-0.05,0.25,dot(ns,uSol)); cav=mix(1.0,clamp(mix(cr1*1.05,cr1*cr1*1.12,som),0.10,1.25),(0.72+0.23*som)*X); // en la umbría no hay sol que marque el relieve: lo marcan las grietas rug=mix(1.0,rug,X);
  ao=mix(ao,sqrt(max(ao,0.0)),X*0.6); ao=mix(mix(ao,0.72+0.28*ao,smoothstep(20.0,110.0,dist)),ao,X*0.85); }
`
