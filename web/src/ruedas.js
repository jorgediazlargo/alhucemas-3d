// Las ruedas de los coches en marcha: giran lo que avanza el coche, las de delante tuercen con el volante, y la carrocería cabecea sin que las ruedas dejen el suelo.
// Qué vértices son rueda se averigua al llegar el modelo (piezas sueltas que tocan el suelo), así que no hay que rehacer ningún modelo.
import * as T from 'three'
// Todo viaja en el cuarto dato del color (aTinte.w): vuelta (6 bits), volante (6), cabeceo (6) y balanceo (5). Cero: coche aparcado, sin nada de esto
const cuenta = (v, tope, n) => Math.max(0, Math.min(n, Math.round((v / tope * 0.5 + 0.5) * n)))
export const marcha = (metros, volante, cabeceo, balanceo, radio = 0.31) => { const v = Math.floor(((metros / (6.2831853 * radio)) % 1 + 1) % 1 * 64) & 63; return v + 64 * (cuenta(volante, 0.63, 62) + 64 * (cuenta(cabeceo, 0.05, 62) + 64 * (cuenta(balanceo, 0.055, 30)))) || 1 }
export const RUEDA = /* glsl */`
in float aRueda; uniform vec4 uEje; // 1 delante, 2 detrás · eje delantero, eje trasero, radio, media vía
void rueda(inout vec3 p,inout vec3 n,float w){
  float v=mod(w,64.0); w=floor(w/64.0); float d=(mod(w,64.0)/31.0-1.0)*0.63; w=floor(w/64.0); float cab=(mod(w,64.0)/31.0-1.0)*0.05; float bal=(floor(w/64.0)/15.0-1.0)*0.055;
  if(aRueda<0.5){ p.y+=p.z*cab+p.x*bal; return; }
  float a=v*0.09817477; vec2 r=vec2(cos(a),sin(a)); vec2 e=vec2(uEje.z,aRueda<1.5?uEje.x:uEje.y); vec2 q=p.yz-e; p.yz=e+vec2(q.x*r.x-q.y*r.y,q.y*r.x+q.x*r.y); n.yz=vec2(n.y*r.x-n.z*r.y,n.z*r.x+n.y*r.y);
  if(aRueda<1.5){ vec2 g=vec2(cos(d),sin(d)); vec2 c=vec2(sign(p.x)*uEje.w,e.y); vec2 u=p.xz-c; p.xz=c+vec2(u.x*g.x+u.y*g.y,u.y*g.x-u.x*g.y); n.xz=vec2(n.x*g.x+n.z*g.y,n.z*g.x-n.x*g.y); }
}`
export function ponRuedas (g, t) { // marca las ruedas de un modelo; devuelve los ejes, o null si van fundidas con la carrocería (los modelos de lejos de algunos)
  const P = g.attributes.position; const I = g.index; const n = P.count; const pa = new Int32Array(n).map((_, i) => i); const busca = i => { while (pa[i] !== i) i = pa[i] = pa[pa[i]]; return i }; const X = new Int32Array(n); const Y = new Int32Array(n); const Z = new Int32Array(n); const mapa = new Map()
  for (let i = 0; i < n; i++) { X[i] = P.getX(i); Y[i] = P.getY(i); Z[i] = P.getZ(i); const k = ((X[i] + 32768) * 65536 + Y[i] + 32768) * 65536 + Z[i] + 32768; const j = mapa.get(k); if (j === undefined) mapa.set(k, i); else pa[busca(i)] = busca(j) } for (let i = 0; i < I.count; i += 3) { const a = busca(I.getX(i)); pa[a] = busca(I.getX(i + 1)); pa[busca(I.getX(i + 1))] = busca(I.getX(i + 2)) }
  const C = new Map(); for (let i = 0; i < n; i++) { const r = busca(i); let c = C.get(r); if (!c) C.set(r, c = { a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9], r: 0 }); const v = [X[i], Y[i], Z[i]]; for (let k = 0; k < 3; k++) { if (v[k] < c.a[k]) c.a[k] = v[k]; if (v[k] > c.b[k]) c.b[k] = v[k] } }
  const m = 256; const L = [...C.values()]; const R = L.filter(c => c.a[1] < 0.08 * m && c.b[1] < 1.02 * m && c.b[1] > 0.4 * m && c.b[2] - c.a[2] < 1.02 * m && c.b[0] - c.a[0] < 0.5 * m && Math.abs(c.a[0] + c.b[0]) > 0.7 * m); if (R.length < 4) return null
  for (const c of R) c.r = c.a[2] + c.b[2] > 0 ? 1 : 2; const h = 0.03 * m; for (const c of L) if (!c.r) for (const r of R) if (c.a.every((v, k) => v > r.a[k] - (k ? h : 3 * h)) && c.b.every((v, k) => v < r.b[k] + (k ? h : 3 * h))) c.r = r.r // tapacubos y tuercas
  const A = new Uint8Array(n); for (let i = 0; i < n; i++) A[i] = C.get(busca(i)).r; g.setAttribute('aRueda', new T.BufferAttribute(A, 1)); const eje = q => { const l = R.filter(c => c.r === q); return l.reduce((s, c) => s + c.a[2] + c.b[2], 0) / l.length / 2 / m }; const f = R[0]; t.radio = (f.b[1] - f.a[1]) / 2 / m
  return new T.Vector4(eje(1), eje(2), (f.a[1] + f.b[1]) / 2 / m, R.filter(c => c.r === 1).reduce((s, c) => s + Math.abs(c.a[0] + c.b[0]) / 2, 0) / R.filter(c => c.r === 1).length / m)
}
