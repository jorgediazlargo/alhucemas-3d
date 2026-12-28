// La peña y el monte: sombreado propio, medido en metros del mundo (sin uv, sin estirar). Lo llama material.js para las capas MONTE y ROCA.
// En MONTE el azul del vértice es la fracción de roca (0-1). tPena: rg = inclinación, b = tono con sus grietas (herramientas/pena.py).
// Lecturas de textura, sin contar las sombras: peña 9 a menos de 16 m, 7 hasta 170 m y 6 más allá; monte 9 de cerca y 6 de lejos; en la franja donde se mezclan, la suma.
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
vec4 pena(vec3 p,vec3 dx,vec3 dy,vec3 n,float e,vec2 o){
  vec3 b=abs(n); ivec3 A=b.x>b.y&&b.x>b.z?ivec3(0,2,1):b.z>b.y?ivec3(2,0,1):ivec3(1,0,2); // eje, u, v
  ivec3 C=A.x==0?(b.z>b.y?ivec3(2,0,1):ivec3(1,0,2)):A.x==2?(b.x>b.y?ivec3(0,2,1):ivec3(1,0,2)):(b.x>b.z?ivec3(0,2,1):ivec3(2,0,1));
  vec3 s=textureGrad(tPena,vec2(p[A.y],p[A.z])*e+o,vec2(dx[A.y],dx[A.z])*e,vec2(dy[A.y],dy[A.z])*e).rgb;
  vec3 t=textureGrad(tPena,vec2(p[C.y],p[C.z])*e+o.yx,vec2(dx[C.y],dx[C.z])*e,vec2(dy[C.y],dy[C.z])*e).rgb;
  vec2 w=clamp((vec2(b[A.x],b[C.x])-0.5)/0.5,0.0,1.0); w*=w; w+=vec2(0.001,0.0); w/=w.x+w.y;
  vec3 g=vec3(0.0); g[A.y]+=(0.5-s.x)*w.x; g[A.z]+=(0.5-s.y)*w.x; g[C.y]+=(0.5-t.x)*w.y; g[C.z]+=(0.5-t.y)*w.y; return vec4(g*2.0,(s.z*w.x+t.z*w.y)*2.0); }
void terreno(vec3 p,vec4 vc,int k,float dist,vec3 v,inout vec3 n,inout vec3 a,inout float ao,inout float rug,inout float cav){
  vec3 dx=dFdx(p),dy=dFdy(p); bool mon=k==MONTE; float r=mon?vc.b:1.0; vec3 ns=n;
  vec3 ng=cross(dx,dy); float lg=dot(ng,ng); ng=lg>1e-14?ng/sqrt(lg):n; if(dot(ng,v)<0.0) ng=-ng; // la cara de verdad: aristas vivas sin mandar un vértice de más
  n=normalize(mix(n,ng,smoothstep(0.15,0.6,r)*mix(0.92,0.45,smoothstep(60.0,260.0,dist))));
  float e=p.y+p.x*0.16-p.z*0.10; float t=p.x*0.8+p.z*0.6; vec3 q=vec3(p.x,e,p.z); vec3 qx=vec3(dx.x,dx.y+dx.x*0.16-dx.z*0.10,dx.z),qy=vec3(dy.x,dy.y+dy.x*0.16-dy.z*0.10,dy.z); // los estratos buzan igual que en gen/pena.mjs
  vec3 z=texture(tRuido,p.xz/71.0+p.y*0.004).rgb; vec4 m1=vec4(0.0); float nr=texture(tRuido,vec2(t/19.0,e/15.0)+0.11).r;
  float llano=smoothstep(0.62,0.88,n.y+(nr-0.47)*0.25); float x=mon?r*1.12-llano*0.62*(1.0-0.25*r)+(1.0-smoothstep(0.42,0.68,n.y))*(0.35+0.45*(1.0-r))+(nr-0.47)*0.7:1.0+0.0*r;
  vec3 cr=vec3(0.0),cs=vec3(0.0); vec3 gr=vec3(0.0),gs=vec3(0.0); float cr1=1.0; float X=1.0;
  if(x>0.12){ // --- peña
    vec2 o=(z.rg-0.5)*0.35; vec4 m2=pena(q.zyx*vec3(-1,1,1),qx.zyx*vec3(-1,1,1),qy.zyx*vec3(-1,1,1),n.zyx,1.0/21.0,o); m2.xyz=m2.zyx*vec3(1,1,-1); float to=m2.w; gr=m2.xyz*0.9;
    if(dist<170.0){ m1=pena(q,qx,qy,n,1.0/5.75,o*2.0); float f=1.0-smoothstep(90.0,170.0,dist); to=mix(to,m1.w*(0.45+0.55*m2.w),f); gr+=m1.xyz*1.15*f; X=m1.w; }
    else to=mix(to,pena(q,qx,qy,n,1.0/64.0,o).w,0.45);
    if(dist<16.0){ vec4 m0=pena(q,qx,qy,n,1.0/1.27,o.yx*5.0); float f=1.0-smoothstep(7.0,16.0,dist); to*=mix(1.0,0.45+0.55*m0.w,f); gr+=m0.xyz*0.55*f; }
    float st=texture(tRuido,vec2(t/6.5,p.y/70.0)+0.3).r; float ba=texture(tRuido,vec2(t/140.0+0.4,e/13.0)).r;
    cr=mix(vec3(0.300,0.238,0.166),vec3(0.445,0.383,0.292),smoothstep(0.38,0.62,z.r)); cr=mix(cr,vec3(0.262,0.240,0.208),smoothstep(0.50,0.66,ba)*0.65); cr=mix(cr,vec3(0.330,0.205,0.112),smoothstep(0.56,0.74,nr)*0.5);
    cr*=mix(0.50,1.0,smoothstep(0.26,0.50,st))*mix(0.70,1.08,smoothstep(0.30,0.46,ba)); // chorreones del agua y lechos oscuros
    float fi=abs(st+(nr-0.47)*0.10-0.50); float fw=max(fwidth(fi),0.004); cr*=1.0-0.62*(1.0-smoothstep(0.004,0.004+fw*1.6,fi))*min(1.0,0.010/fw)*(1.0-llano)*smoothstep(0.42,0.58,z.b); // fisuras de arriba abajo (foto 187)
    float lv=dot(vc.rg,vec2(0.5)); cr*=mon?mix(1.0,lv/0.47,0.45):lv/0.52; cr1=to; cr*=0.16+0.84*to;
    float mo=smoothstep(0.2,2.3,p.y+(nr-0.5)*1.8); cr*=mix(vec3(0.17,0.165,0.15),vec3(1.0),mo); rug=mix(0.45,0.95,mo); }
  if(mon){ float h=x+(X-1.0)*0.38+(z.g-0.47)*0.3; float an=0.10+min(fwidth(h)*0.7,0.3); X=smoothstep(0.5-an,0.5+an,h); } else X=1.0;
  if(X<0.995){ // --- monte: tierra pedregosa, hierba seca y mata baja
    vec2 w=mat2(0.8,0.6,-0.6,0.8)*p.xz; float lej=smoothstep(25.0,140.0,dist); vec4 c1=texture(tColor,vec3(p.xz/3.1,float(TIERRA))); vec3 c2=texture(tColor,vec3(w/2.3,float(MONTE))).rgb*2.857; vec3 tt=c1.rgb*2.857;
    float g1=texture(tRuido,w/9.0).r; float g2=texture(tRuido,w.yx/37.0+0.2).r; float hi=smoothstep(0.40,0.60,g1*0.55+g2*0.45+(c2.g-1.0)*0.10+(z.b-0.47)*0.25);
    if(dist<90.0){ vec3 c3=texture(tColor,vec3(w/2.7+0.4,float(GRAVA))).rgb*2.857; float pi=smoothstep(0.50,0.66,texture(tRuido,p.zx/5.3+0.6).r+(c3.g-1.0)*0.12)*(1.0-smoothstep(45.0,90.0,dist)); tt=mix(tt,c3*1.12,pi); 
      vec3 nm=mix(texture(tNormal,vec3(p.xz/3.1,float(TIERRA))).xyz,vec3(0.5,0.5,1.0),0.0)*2.0-1.0; gs=vec3(-nm.x,0.0,-nm.y)*(1.0-smoothstep(40.0,90.0,dist))*0.9; }
    vec3 ti=vec3(vc.rg,vc.g*(0.66+0.35*(vc.r/max(vc.g,0.05)-1.0))); ti=pow(ti,vec3(2.2)); float lt=dot(ti,vec3(0.4,0.5,0.1)); vec3 so=mix(vec3(0.245,0.188,0.126),ti/max(lt,0.02)*0.18,0.35)*clamp(0.45+lt*3.4,0.5,1.25);
    cs=mix(so*tt,vec3(0.335,0.262,0.142)*clamp(0.55+lt*2.6,0.6,1.2)*c2,hi*0.85); cs*=0.80+0.42*z.r;
    float ma=texture(tRuido,w/47.0+0.31).r*0.62+g1*0.38*(1.0-0.6*lej)+(c2.g-1.0)*0.05*(1.0-lej); float u=0.545+(vc.r-0.40)*0.35-0.10*lej; float mx=smoothstep(u-0.015,u+0.07+0.05*lej,ma)*(1.0-0.6*X)*(0.55+0.45*lej); // mata rastrera; la de verdad va sembrada
    cs=mix(cs,vec3(0.098,0.092,0.045)*(0.55+0.45*c2.g),mx*0.8); }
  a=mix(cs,cr,X); vec3 g=mix(gs,gr*(1.0-0.75*smoothstep(120.0,420.0,dist)),X); n=normalize(n-(g-dot(g,n)*n)); cav=mix(1.0,clamp(cr1,0.25,1.15),0.5*X); rug=mix(1.0,rug,X);
  ao=mix(ao,ao*sqrt(ao),X*0.8); ao=mix(mix(ao,0.72+0.28*ao,smoothstep(20.0,110.0,dist)),ao,X*0.85); }
`
