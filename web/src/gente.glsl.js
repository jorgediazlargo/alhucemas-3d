// La gente: 22 huesos movidos por capturas de actores (huesos.js) y variedad, todo en el vértice. Lo que trae cada vértice lo escribe herramientas/modelos/gente.py; lo que trae cada copia, cifra() de aquí abajo.
// Vértice: color.r = hueso 1 + 32·parte; color.g = hueso 2 + 32·(peso 3, bits altos); color.b = peso 2; normal.w = hueso 3 + 32·(peso 3, bits bajos). Copia: aTinte.w = variante(0-63)·8 + brío(0-7) + fase(0-1).
// Partes: 0 foto tal cual; 1 prenda que toma el color de la copia; 2 segunda prenda (ropa2); 3 piel del cuerpo, al tono de la cara; 4 cabeza (piel y pelo, de la lámina de caras); 5 tocado (toca); 6 lo de la cabeza que lleva su propia foto.
import * as T from 'three'
import C from './caras.json' with { type: 'json' }
import { lamina, zancada as paso } from './huesos.js'
const v3 = l => l.map(c => `vec3(${c.map(v => v.toFixed(4)).join(',')})`).join(',') // ya en lineal
export const cifra = (variante, brio, vueltas) => (variante & 63) * 8 + Math.max(0, Math.min(7, Math.round(brio * 7))) + Math.max(0, Math.min(0.998, vueltas - Math.floor(vueltas)))
export const talla = variante => 0.965 + 0.07 * (((variante & 63) * 0.61803) % 1) // la misma cuenta que hace el sombreador: la zancada depende de ella
export const variante = (x, z, k = 0) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 3.7) * 43758.5453; return Math.floor((s - Math.floor(s)) * 64) }
// Que dos vecinos del mismo tipo no salgan con la misma cara ni el mismo color. Qué cara toca lo decide la tarjeta gráfica entre tres posibles: se comparan las tres
const posibles = (rig, va) => [0, 1, 2].map(k => rig.caras[(va * 5 + k) % 8 % rig.caras.length])
export function distinta (id, rig, va, vecinos) { if (!vecinos.length) return va; let m = va; let mn = 1e9; for (let k = 0; k < 64 && mn > 0; k++) { const w = (va + k * 27) & 63; const f = posibles(rig, w); const c = prenda(id, w).join(); let n = 0; for (const u of vecinos) { n += posibles(rig, u).reduce((s, q, i) => s + f.filter((r, j) => r === q).length, 0) + (prenda(id, u).join() === c ? 2.5 : 0) } if (n < mn) { mn = n; m = w } } return m }
// De qué color va la prenda de tinte de cada tipo. Verano de 1965: camisa clara casi siempre, traje gris o crudo, lana sin teñir en la chilaba, luto en las mayores. El tono fino lo pone la propia foto de la tela
const CAMISA = ['#f3f1ea', '#f3f1ea', '#efe9da', '#e6e0cc', '#c9d6e2', '#dfe5ea', '#d8cfae', '#b9c4b4', '#a9b9c9', '#8f8f8a', '#7d8a99', '#a88f70']; const FAENA = ['#5d6d7e', '#8a7a63', '#c9c0a8', '#e4dfd0', '#6f7264', '#8b98a4', '#7c4a3c', '#4f5660']
const CHILABA = ['#f0ebdd', '#f0ebdd', '#e2d8c2', '#cfc0a2', '#a08a6e', '#8d8478', '#b9a98c', '#7a6a58']; const VESTIDO = ['#e9dfd0', '#b9cbd8', '#d9a5a0', '#8fa9b8', '#c9b46c', '#a8bfa0', '#4c5f7d', '#b5574a', '#efece2', '#d3b9c4', '#6e7f6a', '#c98f5e']; const LUTO = ['#3a373c', '#3a373c', '#49454c', '#5d5863', '#6d6a70', '#4c5262']; const BLUSA = ['#f3f1ea', '#f3f1ea', '#eee4d0', '#d5dfe8', '#e6cdc8', '#dcd9a8', '#c4d3c0']
const VISTE = { hombre_traje: ['#6b6a68', '#4a4c52', '#8a8478', '#c9bfa8', '#d8d0bc', '#5c5046', '#3c4252', '#9a917f'], hombre_fez: ['#f1ede1', '#e6dec9', '#d9cdb4', '#8f8a80', '#5f5b58'], chilaba_rayas: CHILABA, chilaba_turbante: CHILABA, chilaba_sentado: CHILABA, vendedor_sentado: CHILABA, mujer_haik: ['#f4f1e8', '#f4f1e8', '#ece5d4', '#ddd2ba', '#c5b596'], rifena_sombrero: ['#f0ebdd', '#e4d9c2', '#a0483c', '#d9cdb0', '#4c4a50', '#c98f7a'], pescador: FAENA, pescador_redes: FAENA, pescador_caja: FAENA, pescador_balancin: FAENA, marinero_red: FAENA, marinero_gorra: FAENA, hombre_paja: FAENA, mujer_vestido: VESTIDO, mujer_puerta: VESTIDO, mujer_sentada: VESTIDO, nina: ['#f3f1ea', '#e3b9b4', '#b7cfdf', '#e6d49a', '#c5d6b8', '#c9584c', '#f0e6d2'], mujer_falda: BLUSA, mujer_cubos: BLUSA, mujer_cesta: ['#f4f1e8', '#ece5d4', '#ddd2ba'], senora_mayor: LUTO, nino: ['#f3f1ea', '#e8dcc0', '#a9c0d2', '#b9544a', '#5c7694', '#c9b06a', '#8fa08a'], banista_hombre: ['#26304a', '#7d2a26', '#1f1f22', '#3e5f6d', '#b89a4a', '#5a6a52'], banista_mujer: ['#26304a', '#a8342e', '#1f1f22', '#3b7a80', '#e2c35c', '#efece4', '#c46f7f'], banista_sentada: ['#a8342e', '#26304a', '#3b7a80', '#e2c35c', '#efece4', '#1f1f22'] }
export const prenda = (id, va) => { const l = VISTE[id] || CAMISA; const h = parseInt(l[Math.floor(((va * 0.7548777) % 1) * l.length)].slice(1), 16); return [(h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255] }
// Los movimientos que usa cada tipo: anda y hasta cuatro para cuando está quieto (rig.quieto). La lámina de huesos es una sola para todos y se calcula al cargar
export const uHuesos = { value: null }; let filas = {}
export function ponHuesos (H, tipos) { const l = []; for (const t of tipos) if (t && t.esq) for (const c of [t.anda, ...t.quieto]) l.push(t.esq + '/' + c); const q = lamina(H, l); filas = q.fila; const t = new T.DataTexture(q.datos, q.ancho, q.alto, T.RGBAFormat, T.FloatType); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; uHuesos.value?.dispose(); uHuesos.value = t; for (const t of tipos) if (t && t.esq) t.zancada = paso(H, t.esq, t.anda); return t }
export function uRig (r) { // malla.json -> uRig
  const V = (...a) => new T.Vector4(...a); const cara = Array.from({ length: 8 }, (_, i) => r.caras[i % r.caras.length]); const p = (l, i) => [...l[i % l.length].map(v => Math.pow(v, 2.2)), 0]; const f = c => V(...filas[r.esq + '/' + c])
  const o = [f(r.anda), ...[0, 1, 2, 3].map(i => f(r.quieto[i % r.quieto.length])), V(...cara.slice(0, 4)), V(...cara.slice(4))]; for (let i = 0; i < 6; i++) o.push(V(...p(r.ropa2, i))); for (let i = 0; i < 4; i++) o.push(V(...p(r.toca, i))); o.push(V(...(r.mueve || [0, 0, 0]), r.sienta ? 1 : 0)); return o
}
export const GENTE = /* glsl */`
uniform vec4 uRig[18]; uniform highp sampler2D tHuesos; flat out float vPiel;
const vec3 PIELES[${C.piel.length}]=vec3[${C.piel.length}](${v3(C.piel)});
float az1(float v,float k){ return fract(sin(v*12.9898+k*78.233)*43758.5453); }
vec3 rq(vec4 q,vec3 v){ return v+2.0*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void hueso(int b,ivec2 y,float t,float w,vec3 p,vec3 n,inout vec3 P,inout vec3 N){ // el hueso b entre dos posturas
  vec4 a=texelFetch(tHuesos,ivec2(b*2,y.x),0),c=texelFetch(tHuesos,ivec2(b*2,y.y),0); vec4 q=normalize(mix(a,c,t)); vec3 d=mix(texelFetch(tHuesos,ivec2(b*2+1,y.x),0).xyz,texelFetch(tHuesos,ivec2(b*2+1,y.y),0).xyz,t); P+=w*(rq(q,p)+d); N+=w*rq(q,n); }
void postura(vec4 c,float f,ivec3 b,vec3 w,vec3 p,vec3 n,float k,inout vec3 P,inout vec3 N){ // c: fila, posturas, segundos, metros; f: por dónde va, de 0 a 1
  float x=f*(c.y-1.0); float i=min(floor(x),c.y-2.0); ivec2 y=ivec2(int(c.x+i+0.5)); y.y+=1; float t=x-i; hueso(b.x,y,t,w.x*k,p,n,P,N); if(w.y>0.0) hueso(b.y,y,t,w.y*k,p,n,P,N); if(w.z>0.0) hueso(b.z,y,t,w.z*k,p,n,P,N); }
void persona(inout vec3 p,inout vec3 n,inout vec2 uvg,inout vec3 col,inout vec3 tinte,inout float capa,vec4 c,float w3,bool foto){
  float cod=aTinte.w; float var=floor(cod/8.0); float br=floor(mod(cod,8.0))/7.0; float f=fract(cod); int r=int(c.r*255.0+0.5),g=int(c.g*255.0+0.5),d=int(w3*127.0+0.5);
  int parte=r>>5; ivec3 b=ivec3(r&31,g&31,d&31); vec3 w; w.y=c.b; w.z=float((g>>5)*4+(d>>5))/31.0*0.34; w.x=1.0-w.y-w.z; if(!foto){ parte=0; b=ivec3(d&31); w=vec3(1.0,0.0,0.0); }
  float r1=az1(var,1.0),r2=az1(var,2.0),r3=az1(var,3.0),r5=az1(var,5.0);
  int ic=int(mod(var*5.0+floor(r1*3.0),8.0)); int cara=int((ic<4?uRig[5][ic]:uRig[6][ic-4])+0.5); vPiel=0.0;
  if(foto){ col=vec3(1.0); tinte=parte==1?aTinte.rgb:parte==2?uRig[7+int(r2*5.999)].rgb:parte==3?PIELES[cara]:parte==5?uRig[13+int(r3*3.999)].rgb:vec3(1.0); vPiel=parte==3||parte==4?1.0:parte==1||parte==2||parte==5?-1.0:0.0;
    if(parte==4){ uvg.x+=float(cara&1)*63.95; uvg.y-=float((cara>>1)&1)*63.95; capa+=float(cara>>2); } }
  if(foto){ float an=(r5-0.5)*0.09; if(b.x!=5&&b.x!=4) p.z*=1.0+an; } // unos más anchos que otros, sin tocar la cabeza
  vec3 P=vec3(0.0),N=vec3(0.0); if(br>0.0&&b.x<22) postura(uRig[0],f,b,w,p,n,br,P,N);
  if(br<1.0&&b.x<22){ int k=int(az1(var,13.0)*3.999); vec4 q=uRig[1+k]; postura(q,fract(uT/q.z*(0.92+0.16*r3)+az1(var,17.0)),b,w,p,n,1.0-br,P,N); }
  if(b.x==31){ P=p; N=n; } p=P+uRig[17].xyz; n=normalize(N); // 31: no se mueve (la silla)
  p*=0.965+0.07*fract(var*0.61803);
}`
