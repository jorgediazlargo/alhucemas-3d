// Calles de tierra, descampados, solares y arcenes: TIERRA y GRAVA. El monte y la peña están en ../terreno.glsl.js; la playa, en arena.glsl.js.
// En la tierra que pinta gen/suelo.mjs, el azul del vértice no es azul: b/g (0,28-0,58) dice cuánto tiene de campo (1: al borde del monte, con sus matas) o de cuidada (-1: el paseo de la plaza); la de los demás lleva su azul.
// Capas propias: 5 tierra apisonada, 6 gravilla y piedra suelta, 7 tierra con hierba seca.
export const TIERRA = /* glsl */`
const mat2 GA=mat2(0.83,0.56,-0.56,0.83), G6=mat2(0.4540,0.2098,-0.2098,0.4540), G7=mat2(-0.1700,0.4218,-0.4218,-0.1700); // giro de cada capa entre sus metros: así no repiten a la vez
void pisoTierra(vec2 t,float dist){ vec2 pl=plano(); float k=0.0; vec3 n0=gN; vec3 v=vC.rgb; float rg=v.r/max(v.g,0.05); float azm=v.g*(0.66+0.35*(rg-1.0)+0.13*smoothstep(0.46,0.56,v.r));
  if(v.b<0.64*v.g){ k=clamp((0.43-v.b/max(v.g,0.05))/0.14,-1.0,1.0); v.b=mix(v.g*(0.86-0.6*(rg-1.12)-0.3*smoothstep(1.06,0.98,rg)),azm,max(k,0.0)); gA=v*v*(0.755+0.245*v); }
  float llano=max(-k,0.0); k=max(k,0.0); float cerca=1.0-smoothstep(40.0,75.0,dist);
  float n2=texture(tRuido,pl.yx/27.0+0.21).r, n1=n2;
  vec2 ax=dFdx(pl), ay=dFdy(pl); float hu=0.5*log2(abs(ax.x*ay.y-ax.y*ay.x)+1e-9); vec4 lej=textureLod(tPiso,vec3(GA*pl*0.083+0.37,k>0.5?7.0:5.0),hu+7.1); float n3=lej.a; // nivel fijo, sin anisotropía: es la mitad de caro. la misma foto, muy grande: rompe el tejido y de lejos es lo único que queda. Su altura sirve de ruido de 1 a 12 m, y la de cerca, de 0,1 a 2 m
  vec3 q=vec3(1.0), m=vec3(0.0,0.0,1.0); float n4=0.48; if(cerca>0.0){ vec4 c=texture(tPiso,vec3(pl/2.6,5.0)); q=c.rgb*2.857; n4=c.a; }
  float calle=0.0, rod=0.0, ceja=0.0, reg=0.0, H=0.0, muro=0.0; vec3 bo=vec3(6.0);
  if(llano<0.5&&n0.y>0.8&&dist<220.0){ bo=bordes(pl); float s,hw,cf; if(via(pl,s,hw,cf)&&cf>0.0){ float w=(n2-0.47)*1.5+(n3-0.47)*0.35; float a=abs(s); calle=cf*(1.0-smoothstep(hw-0.9,hw+0.5,a+(n3-0.47)*1.6)); float an=smoothstep(2.6,3.2,hw); float d=abs(abs(s+w*0.5)-1.65*an)-0.70; float e=abs(d)-0.42; float r=s+hw*0.52*(n1>0.47?1.0:-1.0)+w;
      float o=max(0.0,1.0-d*d*8.0); rod=calle*o*o*smoothstep(0.28,0.46,n1*0.5+n3*0.5); o=max(0.0,1.0-e*e*18.0); ceja=calle*o*o; o=max(0.0,1.0-r*r*7.0); reg=calle*o*o*smoothstep(0.40,0.50,n1*0.6+n3*0.4)*smoothstep(0.0,0.03,abs(n1-0.47)); /* donde el reguero cambia de lado se pierde: si no, el salto dibuja una raya negra */ H=-0.040*rod+0.020*ceja-0.040*reg; } // roderas, el polvo que apartan y un reguero seco a lo largo de la cuesta
    muro=1.0-smoothstep(0.10,0.95,bo.y+(n4-0.48)*0.9+(n3-0.48)*1.2); }
  int cap=5; float x7=0.0;
  if(dist<26.0&&llano<0.5){ float ce=1.0-smoothstep(14.0,26.0,dist); // piedra suelta y hierba seca: entran por altura
    float al=n4, g=0.10+0.85*smoothstep(0.52,0.72,n3*0.7+n4*0.3)+0.45*(1.0-smoothstep(0.0,1.1,bo.x+(n4-0.5)))+0.25*(1.0-calle)*smoothstep(0.42,0.60,n1)+0.8*reg+0.35*ceja+0.25*muro-0.9*rod; if(vK==GRAVA) g+=0.45;
    float h=muro*smoothstep(0.36,0.52,n2)*1.1+0.55*(1.0-calle)*smoothstep(0.52,0.66,n2*0.6+n3*0.4)+k*1.05-0.5*rod-0.25*reg; g*=ce;
    if(g>0.28&&h<0.62){ vec4 c=texture(tPiso,vec3(G6*pl,6.0)); float x=smoothstep(-0.13,0.13,g-0.62+(c.a-al)*0.34)*ce; q=mix(q,c.rgb*2.857,x); al=mix(al,c.a,x); if(x>0.5) cap=6; }
    if(h>0.27){ vec4 c=texture(tPiso,vec3(G7*pl,7.0)); x7=smoothstep(-0.13,0.13,h-0.60+(c.a-al)*0.34)*ce; q=mix(q,c.rgb*2.857,x7); if(x7>0.5) cap=7; } }
  q=mix(vec3(1.0),q,cerca*(1.0-0.60*llano)*(1.0-0.35*rod));
  gA*=q*mix(vec3(1.0),lej.rgb*2.857,0.38)*(0.80+0.26*n1+0.20*n2);
  { gA*=1.12-0.16*llano; float po=n3*0.55+n2*0.45-0.48; gA*=mix(vec3(1.0),po>0.0?vec3(1.16,1.18,1.21):vec3(0.80,0.77,0.73),min(1.0,abs(po)*4.5)*(1.0-0.6*llano)); // polvo claro y costra parda
    gA*=(1.0+0.20*rod-0.06*ceja-0.16*reg)*mix(vec3(1.0),vec3(0.98,0.95,0.86),x7)*(1.0-0.24*(1.0-smoothstep(0.0,0.55,bo.y+(n4-0.48)*0.8))-0.10*muro); } // al pie del muro, tierra húmeda y sucia
  gRug=1.0;
  if(dist<34.0){ m.xy=textureLod(tPisoN,vec3(cap==5?pl/2.6:cap==6?G6*pl:G7*pl,float(cap)),hu+7.8).rg*2.0-1.0; m.z=1.0-0.5*dot(m.xy,m.xy); m.y=-m.y; if(cap==6) m.xy=m.xy*mat2(0.908,0.420,-0.420,0.908); else if(cap==7) m.xy=m.xy*mat2(-0.374,0.927,-0.927,-0.374); float f=(1.0-smoothstep(18.0,34.0,dist))*1.1*(1.0-0.6*llano); gCav=mix(1.0,m.z*0.5+0.5,0.7*f); gN=normalize(gN+vec3(m.x,0.0,m.y)*f*step(0.45,n0.y)); }
  if(dist<60.0&&H!=0.0){ vec3 px=dFdx(vW),py=dFdy(vW); vec3 r1=cross(py,n0),r2=cross(n0,px); float de=dot(px,r1); gN=normalize(gN-(dFdx(H)*r1+dFdy(H)*r2)/(abs(de)+1e-9)*sign(de)*(1.0-smoothstep(30.0,60.0,dist))); }
  if(k>0.02){ // matas del monte, dibujadas sin geometría; en la tierra se van aclarando
    vec2 w=mat2(0.8,0.6,-0.6,0.8)*vW.xz; vec2 z=vW.xz/187.0; float c=(texture(tRuido,w/43.0).g-textureLod(tRuido,w/43.0,5.0).g)*1.1+(texture(tRuido,z).b-textureLod(tRuido,z,6.0).b)*1.4+(texture(tRuido,w.yx/911.0).r-0.47)*0.9+(texture(tRuido,w/13.0).r-0.48)*0.62*(1.0-smoothstep(250.0,1000.0,dist)); float u=-0.09+vC.r*0.16-vC.g*0.10-0.26*smoothstep(0.44,0.27,vC.r)+0.55*(1.0-k); float e=max(fwidth(c),0.03);
    float x=smoothstep(u-e,u+e,c); float fl=smoothstep(1100.0,3200.0,dist); x=mix(x,0.52+(texture(tRuido,w.yx/911.0).r-0.47)*1.2+(texture(tRuido,w/2300.0).g-0.5)*0.9,fl); x=clamp(x,0.0,1.0)*smoothstep(0.03,0.40,k); gA=mix(gA,mix(mix(vec3(0.112,0.092,0.055),vec3(0.078,0.072,0.040),smoothstep(6.0,40.0,dist)),vec3(0.044,0.046,0.026),smoothstep(25.0,140.0,dist))*(0.7+0.6*q.g*lej.g*2.857),x*0.84); gA*=1.0-0.25*smoothstep(u-0.10,u,c)*(1.0-x)*k; } }
`
