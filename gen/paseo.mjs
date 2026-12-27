// El paseo guiado: une las paradas de datos/paseo.json andando por donde se puede andar y volando por encima de los tejados.
// Los encuadres se calculan: datos/paseo.json dice desde dónde gustaría mirar cada edificio (en metros, en los ejes del propio edificio) y aquí se busca cerca de ahí
// el sitio con la vista más limpia. Así, si un edificio se mueve o se gira, la cámara va detrás.
// La cámara nunca gira a más de 25° por segundo. Lo que no cabe con esa calma se pasa con un fundido.
import fs from 'node:fs'
import v8 from 'node:v8'
import { json } from './fuentes.mjs'
import { camino } from '../web/src/rutas.js'
const lerp = (a, b, t) => a + (b - a) * t; const medio = t => t * t * (3 - 2 * t); const lim = (v, a, b) => Math.max(a, Math.min(b, v)); const corto = a => Math.atan2(Math.sin(a), Math.cos(a)); const GR = Math.PI / 180
const HZ = 5; const TOPE = 21 * GR // un poco menos de 25 para que los redondeos no lo pasen
const VELOZ = 46 // m/s como mucho en los vuelos
const ARRIBA = 18.5 * GR; const ARRIBA_V = 20.5 * GR // cuánto cabe por encima del centro con el rótulo puesto: apaisado y vertical
export function terreno (q) { const { cab, bits, alt, techo } = q; const { x0, z0, w, h, rp, wp, hp, rt, wt, ht } = cab
  const alto = (x, z) => { const u = Math.max(0, Math.min(w - 1.001, x - x0)); const v = Math.max(0, Math.min(h - 1.001, z - z0)); const i = u | 0; const j = v | 0; const f = u - i; const g = v - j; const k = j * w + i; return ((alt[k] * (1 - f) + alt[k + 1] * f) * (1 - g) + (alt[k + w] * (1 - f) + alt[k + w + 1] * f) * g) / 100 }
  const pasa = (x, z) => { const i = Math.floor((x - x0) / rp); const j = Math.floor((z - z0) / rp); if (i < 1 || j < 1 || i >= wp - 1 || j >= hp - 1) return false; const k = j * wp + i; return !(bits[k >> 3] >> (k & 7) & 1) }
  const tejado = (x, z) => { const i = Math.floor((x - x0) / rt); const j = Math.floor((z - z0) / rt); return i < 0 || j < 0 || i >= wt || j >= ht ? alto(x, z) : techo[j * wt + i] / 10 }
  return { cab, alto, pasa, tejado } }

// lo que puede tapar la vista: radio y alto aproximados
const BULTO = [[/^poste/, 0.25, 7.5], [/^farola/, 0.3, 5.5], [/^senal/, 0.3, 2.6], [/^palma/, 1.7, 4.5], [/^(laurel|acacia|eucalipto)/, 2.3, 7], [/^pino/, 2, 6], [/^cipres/, 0.8, 7], [/^(autobus|camion)/, 3, 3], [/^(citroen|peugeot|renault|vw|juva|berlina|land|seat|escarabajo|jeep|taxi|coche)/, 1.9, 1.6], [/^carro/, 1.6, 1.7], [/^(puesto|kiosco|toldo|caseta)/, 1.8, 2.5], [/^(buzon|fuente)/, 0.6, 1.7], [/^(redes|bidones|cajas|mesa)/, 1, 1.5]]
export async function paseo (D) {
  const S = terreno(v8.deserialize(fs.readFileSync('gen/salida/choque.bin'))); const Lj = json('datos/lugares.json', []); const L = { ...json('datos/puntos.json', {}) }; for (const l of Lj) L[l.k || l.id] = L[l.id] = L[l.id] || l
  const crudo = json('datos/objetos.json', []); const objs = Array.isArray(crudo) ? crudo : crudo.objetos || []
  { const n = objs.filter(o => (o.id || o.t || o.o) === 'noray' && o.x < 1000); if (n.length > 5) { // el cantil del muelle sale de los norays: +z hacia el agua, +x hacia fuera del puerto
      n.sort((a, b) => a.x - b.x); const a = n[0]; const b = n[n.length - 1]; const m = n[Math.round(n.length * 0.58)]; L.muelle = { x: m.x, z: m.z, g: Math.atan2(-(b.z - a.z), b.x - a.x) } } else L.muelle = { x: 901, z: -434, g: 0.52 } }
  const pon = (l, x, z) => { const s = Math.sin(l.g || 0); const c = Math.cos(l.g || 0); return [l.x + x * c + z * s, l.z - x * s + z * c] }
  const pto = v => { if (!v) return null; if (typeof v[0] === 'number') return v.length === 3 ? [...v] : [v[0], null, v[1]]; const l = L[v[0]]; if (!l) return null; const [x, y, z] = v.length === 4 ? v.slice(1) : [v[1], null, v[2]]; const [px, pz] = pon(l, x, z); return [px, y === null ? null : S.alto(l.x, l.z) + y, pz] }
  const bultos = []; for (const o of objs) { const id = o.id || o.t || o.o || ''; const b = BULTO.find(b => b[0].test(id)); if (b) { const e = o.e || 1; bultos.push([o.x, o.z, b[1] * e, b[2] * e]) } }
  if (L.farola_rif) bultos.push([L.farola_rif.x, L.farola_rif.z, 2.6, 1.7], [L.farola_rif.x, L.farola_rif.z, 0.5, 6])
  // --- buscar el sitio con la vista limpia ---
  const holgado = (x, z, r = 0.8) => { for (let a = 0; a < 6.28; a += 0.785) if (!S.pasa(x + Math.cos(a) * r, z + Math.sin(a) * r)) return false; return S.pasa(x, z) }
  const tapado = (ox, oy, oz, t) => { const d = Math.hypot(t[0] - ox, t[2] - oz); for (let l = 1.5; l < d - 5; l += 1) { const f = l / d; if (S.tejado(lerp(ox, t[0], f), lerp(oz, t[2], f)) > lerp(oy, t[1], f) + 0.4) return 1 } return 0 }
  const estorbo = (x, z, y, C, A, ancho, D) => { // C: hacia dónde se mira; ancho: medio ángulo que ocupa lo que se enseña
    let c = 0; for (const [bx, bz, r, h] of bultos) { const dx = bx - x; const dz = bz - z; const d = Math.hypot(dx, dz); if (d > D + 2 || d > 70) continue; if (d < r + 0.6) { c += 6; continue } const a = Math.abs(corto(Math.atan2(-dx, -dz) - A)); const w = Math.atan(r / d); if (a - w > 0.75) continue; if (d < r + 5) c += (r + 5 - d) * 0.3; const suelo = S.alto(bx, bz); const sube = Math.atan2(suelo + h - y, d); const enfr = a - w < ancho && d < D - 1; if (enfr) c += (0.25 + w * 2 / Math.max(0.12, ancho * 2) * 2.4) * lim((sube + 0.10) * 5, 0.15, 1); else c += w > 0.1 ? w * 2.2 : 0.02 } return c }
  const vias = json('datos/calles.json', []); const enCalle = (x, z) => { let b = null; for (const c of vias) for (let i = 1; i < c.p.length; i++) { const [ax, az] = c.p[i - 1]; const u = c.p[i][0] - ax; const v = c.p[i][1] - az; const t = lim(((x - ax) * u + (z - az) * v) / (u * u + v * v || 1), 0, 1); const d = Math.hypot(x - ax - u * t, z - az - v * t); if (d > c.w / 2 - 0.3) continue; const calzada = d < (c.c || c.w) / 2; if (!b || calzada) b = calzada ? 2 : 1 } return b } // 1 acera, 2 calzada
  const busca = (q, p0, mira, op) => { // el mejor punto a menos de op.radio de p0
    if (!op.radio) return p0; const ed = L[op.ed || (Array.isArray(op.mira) && op.mira[0])]; const my = mira[1] ?? S.alto(mira[0], mira[2]) + 4; const anchoM = op.ancho ?? 9; let mejor = null; const cima = pto(op.cima)
    const lados = ed && ed.g !== undefined ? [-0.8, 0, 0.8].map(k => { const c = Math.cos(ed.g); const s = Math.sin(ed.g); return [mira[0] + c * anchoM * k, my, mira[2] - s * anchoM * k] }) : [[mira[0], my, mira[2]]]; for (const t of [...lados]) lados.push([t[0], S.alto(t[0], t[2]) + 1.9, t[2]]); if (cima) lados.push(cima)
    for (let i = -op.radio; i <= op.radio; i++) for (let j = -op.radio; j <= op.radio; j++) { const l = Math.hypot(i, j); if (l > op.radio) continue; const x = p0[0] + i; const z = p0[2] + j; if (!holgado(x, z)) continue; const via = op.acera ? enCalle(x, z) : 1; if (!via) continue; const y = S.alto(x, z) + 1.7; const D = Math.hypot(mira[0] - x, mira[2] - z); const A = Math.atan2(x - mira[0], z - mira[2]); let c = l * (op.apego ?? 0.05) + (via === 2 ? 1.2 : 0); for (const t of lados) c += tapado(x, y, z, t) * 1.6; c += estorbo(x, z, y, mira, A, Math.atan(anchoM / D), D); if (cima) c += Math.max(0, Math.atan2(cima[1] - y, Math.hypot(cima[0] - x, cima[2] - z)) - 0.62) * 8; if (!mejor || c < mejor.c) mejor = { c, x, z, l } }
    if (!mejor) { console.warn('  paseo: sin sitio libre en', q); return p0 } if (process.env.VER) console.log('  encuadre', q, 'a', mejor.l.toFixed(1), 'm de lo pedido, estorbo', mejor.c.toFixed(2)); return [mejor.x, p0[1], mejor.z] }
  // hacia dónde mirar desde p para ver m sin cortar la cima
  const mirar = (p, m, cima, sube) => { const g = Math.atan2(p[0] - m[0], p[2] - m[2]); let i = Math.atan2(m[1] - p[1], Math.hypot(m[0] - p[0], m[2] - p[2])); if (cima) i = Math.max(i, Math.atan2(cima[1] - p[1], Math.hypot(cima[0] - p[0], cima[2] - p[2])) - sube); return [g, i] }

  // --- los sitios de «Lugares» ---
  const mir = json('datos/miradores.json', []).flatMap(q => { let p = pto(q.p); const m = pto(q.m); if (!p || !m) return []; m[1] ??= S.alto(m[0], m[2]) + 3; if (!q.y) p = busca(q.id, p, m, { mira: q.m, ...q }); const y = q.y || S.alto(p[0], p[2]) + 1.66; if (!q.y && !S.pasa(p[0], p[2])) console.warn('  mirador sobre un obstáculo:', q.id); const [g, i] = mirar([p[0], y, p[2]], m, pto(q.cima), 21 * GR); const o = { id: q.id, n: q.n, x: +p[0].toFixed(1), z: +p[2].toFixed(1), y: q.y, g: +g.toFixed(3), i: +lim(i, -0.7, 0.34).toFixed(3), h: q.h, d: q.d }; if (q.mV) { const [a, b] = mirar([p[0], y, p[2]], pto(q.mV), pto(q.cima), 25 * GR); o.gv = +a.toFixed(3); o.iv = +lim(b, -0.7, 0.4).toFixed(3) } return [o] })

  // --- las paradas ---
  const paradas = []; for (const p of json('datos/paseo.json', [])) { const q = { ...p, de: pto(p.de), a: pto(p.a), mira: pto(p.mira), mira2: pto(p.mira2 || p.mira) }; if (!q.de || !q.a || !q.mira || !q.mira2) { console.warn('  paseo: parada sin sitio', p.id); continue } for (const k of ['mira', 'mira2']) q[k][1] ??= S.alto(q[k][0], q[k][2]) + 3; q.miraV = pto(p.miraV) || q.mira; q.mira2V = pto(p.mira2V) || q.mira2; q.cima = pto(p.cima); q.cima2 = pto(p.cima2) || (p.mira2 && p.mira2[0] !== p.mira[0] ? null : q.cima)
    if (!q.aire) { q.a = busca(q.id + ' final', q.a, q.mira2, { ed: p.mira2 ? p.mira2[0] : p.mira[0], cima: p.cima2 || p.cima, ancho: p.ancho, acera: p.acera, radio: p.radio ?? 6 }); q.de = busca(q.id + ' inicio', q.de, q.mira, { ed: p.mira[0], cima: p.cima, ancho: p.ancho, acera: p.acera, radio: p.radioDe ?? Math.min(p.radio ?? 6, 6) }) } paradas.push(q) }
  const largo = c => { let s = 0; const a = [0]; for (let i = 1; i < c.length; i++) a.push(s += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); return a }; const en = (c, a, s) => { let i = 1; while (i < c.length - 1 && a[i] < s) i++; const f = lim((s - a[i - 1]) / (a[i] - a[i - 1] || 1), 0, 1); return [lerp(c[i - 1][0], c[i][0], f), lerp(c[i - 1][1], c[i][1], f)] }
  // cada toma: dónde está la cámara (s de 0 a 1) y a dónde mira en cada formato de pantalla
  const tomas = paradas.map(q => { let f; let dur = q.dur; if (q.aire) f = s => { const k = medio(s); return [0, 1, 2].map(j => lerp(q.de[j], q.a[j], k)) }; else { let c = camino(S, [q.de[0], q.de[2]], [q.a[0], q.a[2]]); if (!c) { console.warn('  paseo: no se llega andando en', q.id); c = [[q.a[0], q.a[2]], [q.a[0] + 0.01, q.a[2]]] } let a = largo(c); const tope = dur * 1.25; if (a[a.length - 1] > tope) { const ini = a[a.length - 1] - tope; const e = en(c, a, ini); c = [e, ...c.filter((_, i) => a[i] > ini)]; a = largo(c); console.warn('  paseo: camino recortado en', q.id) } const l = a[a.length - 1]; f = s => { const e = en(c, a, l * medio(s)); return [e[0], S.alto(e[0], e[1]) + 1.75, e[1]] } }
    const giro = (s, p, A, B, up) => { const k = medio(lim((s - 0.22) / 0.62, 0, 1)); const u = mirar(p, A, q.cima, up); const v = mirar(p, B, q.cima2, up); return [u[0] + corto(v[0] - u[0]) * k, lerp(u[1], v[1], k)] }
    return { q, dur, f, m: s => { const p = f(s); return [...p, ...giro(s, p, q.mira, q.mira2, ARRIBA), ...giro(s, p, q.miraV, q.mira2V, ARRIBA_V)] } } })
  const segs = []; let seg = []; const horas = []; const info = []; let n = 0; const cortes = []
  const seguido = (M, m) => { const u = M[M.length - 1]; if (u) for (const c of [3, 5]) m[c] = u[c] + corto(m[c] - u[c]); M.push(m) }
  const prueba = (cuantos, f) => { const o = []; for (let i = 0; i <= cuantos; i++) seguido(o, f(i / cuantos)); return o }
  const peor = M => { let w = 0; for (let i = 1; i < M.length; i++) for (const c of [3, 5]) w = Math.max(w, Math.hypot((M[i][c] - M[i - 1][c]) * Math.cos(M[i][c + 1]), M[i][c + 1] - M[i - 1][c + 1]) * HZ); return w }
  let prev = null; for (const T of tomas) {
    const { q } = T; let vuela = null; if (prev && !q.corte) { // vuelo hasta la parada siguiente: sube, cruza por encima de los tejados y baja
      const A = prev.m(1); const B = T.m(0); const d = Math.hypot(B[0] - A[0], B[2] - A[2]); const gira = Math.max(Math.abs(corto(B[3] - A[3])), Math.abs(corto(B[5] - A[5]))); const TV = Math.max(7, d * 1.5 / 0.86 / VELOZ, gira * 1.5 / 0.9 / TOPE, 5 + d / 34)
      if (TV <= 15.5) { let sube = lim(d * 0.09, 12, 42); const cu = Math.round(TV * HZ)
        for (let k = 0; k < 14 && !vuela; k++, sube *= 1.22) { let mal = 0; const M = prueba(cu, s => { const xz = medio(lim((s - 0.07) / 0.86, 0, 1)); const lomo = Math.min(medio(Math.min(1, s / 0.42)), medio(Math.min(1, (1 - s) / 0.42))); const y = lerp(A[1], B[1], medio(s)) + sube * lomo; const x = lerp(A[0], B[0], xz); const z = lerp(A[2], B[2], xz); if (xz > 0.004 && xz < 0.996 && y < S.tejado(x, z) + 2) mal++; const g = medio(lim((s - 0.05) / 0.9, 0, 1)); const baja = -0.16 * lomo; return [x, y, z, A[3] + corto(B[3] - A[3]) * g, lerp(A[4], B[4], g) + baja, A[5] + corto(B[5] - A[5]) * g, lerp(A[6], B[6], g) + baja] }); if (!mal) vuela = M } } }
    if (prev) { const h0 = prev.q.h; if (vuela) { const t0 = n / HZ; vuela.slice(1).forEach(m => seguido(seg, m)); n += vuela.length - 1; const t1 = n / HZ; horas.push([t0 + (t1 - t0) * 0.1, h0], [t0 + (t1 - t0) * 0.9, q.h]) } else { segs.push(seg); seg = []; cortes.push(n); horas.push([n / HZ, h0], [n / HZ + 0.01, q.h]) } }
    let dur = T.dur; while (peor(prueba(Math.round(dur * HZ), T.m)) > TOPE) dur *= 1.08; const cu = Math.round(dur * HZ); const cort = !prev || !vuela
    if (cort) { seguido(seg, T.m(0)); if (prev) n++ } // tras un fundido, la primera muestra es nueva
    const t0 = n / HZ; for (let i = 1; i <= cu; i++) seguido(seg, T.m(i / cu)); n += cu; info.push({ id: q.id, t: q.t, txt: q.txt, doc: q.doc, h: q.h, t0: +t0.toFixed(1), t1: +(n / HZ).toFixed(1), c: cort ? 1 : undefined }); prev = T
  }
  segs.push(seg)
  for (const M of segs) { // redondear sin mezclar nunca los dos lados de un fundido
    const m = M.length; for (let v = 0; v < 2; v++) for (const c of [3, 4, 5, 6]) { const o = M.map(p => p[c]); for (let i = 0; i < m; i++) { let s = 0; let w = 0; for (let k = -7; k <= 7; k++) { const e = Math.exp(-k * k / 14); s += o[lim(i + k, 0, m - 1)] * e; w += e } M[i][c] = s / w } }
    for (const c of [0, 1, 2]) { const o = M.map(p => p[c]); for (let i = 2; i < m - 2; i++) M[i][c] = (o[i - 2] + 2 * o[i - 1] + 3 * o[i] + 2 * o[i + 1] + o[i + 2]) / 9 } }
  let giro = 0; let veloz = 0; for (const M of segs) { giro = Math.max(giro, peor(M)); for (let i = 1; i < M.length; i++) veloz = Math.max(veloz, Math.hypot(...[0, 1, 2].map(c => M[i][c] - M[i - 1][c])) * HZ) } if (giro > 25 * GR) console.warn('  paseo: ¡gira demasiado!', (giro / GR).toFixed(1))
  const M = segs.flat(); const b = new Float32Array(M.flat()); fs.writeFileSync(D + 'paseo.bin', Buffer.from(b.buffer))
  // para firmar las postales y saber en qué sitio se está
  const sitios = []; const nom = json('datos/nombres.json', {}); for (const l of Lj) { const t = nom[l.k] ?? nom[l.id] ?? (l.n || ''); if (t) sitios.push({ n: t, x: +l.x.toFixed(1), z: +l.z.toFixed(1), id: l.id }) } for (const [n, x, z, r] of nom._otros || []) sitios.push({ n, x, z, r })
  console.log(`  paseo: ${Math.round(M.length / HZ)} s, ${paradas.length} paradas, ${cortes.length} fundidos; giro máximo ${(giro / GR).toFixed(1)}°/s, velocidad máxima ${veloz.toFixed(0)} m/s`)
  return { hz: HZ, n: M.length, k: 7, cortes, dur: +((M.length - 1) / HZ).toFixed(1), b: b.byteLength, miradores: mir, sitios, calles: nom._calles || {}, horas: horas.map(h => h.map(v => +v.toFixed(2))), paradas: info }
}
if (process.argv[1].endsWith('paseo.mjs')) { const D = 'web/pub/m/'; const i = JSON.parse(fs.readFileSync(D + 'indice.json')); i.paseo = await paseo(D); fs.writeFileSync(D + 'indice.json', JSON.stringify(i)); console.log('paseo', i.paseo.dur, 's'); process.exit(0) }
