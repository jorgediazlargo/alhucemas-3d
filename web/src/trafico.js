// Cómo se conduce: los coches van por su carril (derecha), frenan con tiempo, ceden en los cruces, guardan distancia, se paran por la gente y rodean lo que estorba.
// Aquí no hay nada del dibujo: sólo cuentas. La red sale sola del trazado (datos/calles.json), así que si se mueve una calle o se aparca otro coche no hay que tocar nada.
// Palabras: nudo (cruce, plaza o final de calle) · vía (trozo de calle entre dos nudos) · pista (un sentido de una vía, ya con su carril, un punto por metro) · giro (la curva que une dos pistas dentro de un nudo).
const hip = Math.hypot; const corto = a => Math.atan2(Math.sin(a), Math.cos(a)); const lim = (v, a, b) => v < a ? a : v > b ? b : v
const PASO = 0.2 // de lado, cada cuánto se prueba un sitio para el carril
const LATERAL = 1.7 // m/s²: lo que aguanta uno en una curva sin agarrarse
const FRENO = 1.7 // frenada tranquila, m/s²
// Carácter de cada modelo: cuánto corre respecto a la calle y cuánto acelera
const BRIO = { camion: [0.72, 0.6], citroen2cv: [0.84, 0.75], vw_t1: [0.82, 0.75], juvaquatre: [0.85, 0.8], berlina_30: [0.8, 0.8], seat600: [0.95, 0.95], renault4: [0.93, 0.95], land_rover: [0.88, 1], escarabajo: [1, 1], taxi: [1.06, 1.2], peugeot404: [1.06, 1.25], citroen_ds: [1.12, 1.3], berlina_americana: [1, 1.2] }

export function estira (P, paso = 1) { // la misma línea con puntos a distancias iguales
  const o = [P[0].slice(0, 2)]; let falta = paso; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1]; const [bx, bz] = P[i]; const l = hip(bx - ax, bz - az); let u = falta; while (u <= l) { o.push([ax + (bx - ax) * u / l, az + (bz - az) * u / l]); u += paso } falta = u - l } const f = P[P.length - 1]; const u = o[o.length - 1]; if (hip(f[0] - u[0], f[1] - u[1]) > paso * 0.35) o.push(f.slice(0, 2)); else if (o.length > 1) o[o.length - 1] = f.slice(0, 2); return o }
const suaviza = (P, r) => P.map((p, i) => { const n = Math.min(r, i, P.length - 1 - i); let x = 0; let z = 0; for (let k = -n; k <= n; k++) { x += P[i + k][0]; z += P[i + k][1] } return [x / (2 * n + 1), z / (2 * n + 1)] })

export class Trafico {
  // calles: las de mapa.json · S: por dónde se pisa y a qué altura · quietos: {coches: [[x, z, giro, medio ancho, medio largo, radio]], gente: [[x, z, radio]], rot: [[x, z, radio de la isleta, radio de la glorieta]]} · az: azar
  constructor (calles, S, quietos, az) { this.S = S; this.az = az; this.t = 0; this.id = 0; this.estorba = new Set(); this.orla = new Set(); this.perdona = new Set(); this.rot = quietos.rot || []; this.apunta(quietos); this.red(calles.filter(c => c.t === 'asf' && c.w >= 7 && c.p.length > 1)) }

  // --- por dónde no cabe un coche ---
  k (x, z) { return Math.floor(x * 2) * 65536 + Math.floor(z * 2) }
  apunta ({ coches = [], gente = [], rot = [] }) { // el mapa de pasos rodea cada coche aparcado con un círculo: para pasar al lado hace falta su caja de verdad
    for (const [x, z, g, a, l, r] of coches) { const s = Math.sin(g); const c = Math.cos(g); const R = r + 0.8; for (let i = -R; i <= R; i += 0.5) for (let j = -R; j <= R; j += 0.5) { if (hip(i, j) > R) continue; const u = i * c - j * s; const v = i * s + j * c; (Math.abs(u) < a + 0.2 && Math.abs(v) < l + 0.3 ? this.estorba : this.perdona).add(this.k(x + i, z + j)) }
      for (let i = -a - 0.5; i <= a + 0.5; i += 0.25) for (let j = -l - 2.5; j <= l + 2.5; j += 0.25) this.orla.add(this.k(x + i * c + j * s, z - i * s + j * c)) } // la orla: ya desde antes conviene ir abierto
    for (const [x, z, r] of rot) for (let i = -r; i <= r; i += 0.4) for (let j = -r; j <= r; j += 0.4) if (hip(i, j) < r - 0.2) this.estorba.add(this.k(x + i, z + j))
    for (const [x, z, r] of gente) for (let i = -r; i <= r; i += 0.25) for (let j = -r; j <= r; j += 0.25) if (hip(i, j) <= r) this.estorba.add(this.k(x + i, z + j)) }
  tapa (x, z) { const k = this.k(x, z); return this.estorba.has(k) || !this.S.pasa(x, z) && !this.perdona.has(k) }

  // --- la red ---
  red (calles) {
    const C = calles.map(c => { const U = [0]; for (let i = 1; i < c.p.length; i++) U.push(U[i - 1] + hip(c.p[i][0] - c.p[i - 1][0], c.p[i][1] - c.p[i - 1][1])); return { c, p: c.p, U, L: U[U.length - 1], cortes: [] } })
    const N = this.nudos = []; const nudo = (x, z) => { let b = null; let m = 7; for (const n of N) { const d = hip(n.x - x, n.z - z); if (d < m) { m = d; b = n } } if (!b) N.push(b = { x, z, i: N.length, sale: [], llega: [] }); return b }
    const corta = (q, u, x, z) => { q.cortes.push([lim(u, 0, q.L), nudo(x, z)]) }
    for (const q of C) { corta(q, 0, ...q.p[0]); corta(q, q.L, ...q.p[q.p.length - 1]) }
    for (let a = 0; a < C.length; a++) for (let b = 0; b < C.length; b++) { if (a === b) continue; const A = C[a]; const B = C[b]
      for (let i = 1; i < A.p.length; i++) { const [x, z] = A.p[i - 1]; const ux = A.p[i][0] - x; const uz = A.p[i][1] - z; const l = hip(ux, uz) || 1
        if (b > a) for (let j = 1; j < B.p.length; j++) { const [X, Z] = B.p[j - 1]; const vx = B.p[j][0] - X; const vz = B.p[j][1] - Z; const D = ux * vz - uz * vx; if (Math.abs(D) < 1e-6) continue; const s = ((X - x) * vz - (Z - z) * vx) / D; const r = ((X - x) * uz - (Z - z) * ux) / D; if (s < 0 || s > 1 || r < 0 || r > 1) continue; const px = x + ux * s; const pz = z + uz * s; corta(A, A.U[i - 1] + s * l, px, pz); corta(B, B.U[j - 1] + r * hip(vx, vz), px, pz) }
        for (const e of [B.p[0], B.p[B.p.length - 1]]) { const s = ((e[0] - x) * ux + (e[1] - z) * uz) / (l * l); if (s < 0 || s > 1) continue; const px = x + ux * s; const pz = z + uz * s; if (hip(px - e[0], pz - e[1]) < (A.c.c || A.c.w) / 2 + 3) corta(A, A.U[i - 1] + s * l, px, pz) } } } // una calle que muere en otra
    const pt = (q, u) => { let i = 1; while (i < q.U.length - 1 && q.U[i] < u) i++; const f = (u - q.U[i - 1]) / (q.U[i] - q.U[i - 1] || 1); return [q.p[i - 1][0] + (q.p[i][0] - q.p[i - 1][0]) * f, q.p[i - 1][1] + (q.p[i][1] - q.p[i - 1][1]) * f] }
    this.vias = []; for (const q of C) { q.cortes.sort((a, b) => a[0] - b[0]); for (let i = 1; i < q.cortes.length; i++) { const [u, a] = q.cortes[i - 1]; const [v, b] = q.cortes[i]; if (v - u < 6) continue; const P = [pt(q, u), ...q.p.filter((_, k) => q.U[k] > u + 0.5 && q.U[k] < v - 0.5), pt(q, v)]; if (a === b && v - u < 40) continue; const m = pt(q, (u + v) / 2); if (this.vias.some(w => (w.a === a && w.b === b || w.a === b && w.b === a) && w.L.some(p => hip(p[0] - m[0], p[1] - m[1]) < 3))) continue // dos calles dibujadas una encima de otra
      this.vias.push({ c: q.c, a, b, L: estira(P), an: q.c.c || q.c.w, rango: (q.c.c || q.c.w) >= 7 ? 2 : 1 }) } }
    // las glorietas: las calles se cortan en su borde y dentro sólo queda el anillo, que se recorre dejando la isleta a la izquierda
    for (const [x, z, r, R] of this.rot) { const n = { x, z, i: N.length, sale: [], llega: [], plaza: true, rot: [x, z, r, R] }; N.push(n); const V = []; const sola = m => this.vias.filter(v => v.a === m || v.b === m).length === 1
      for (const v of this.vias) { const H = v.L.map(p => hip(p[0] - x, p[1] - z)); let D = H.map(h => h > R + 2); if (H.some(h => h < R) && D.filter(Boolean).length < 10) D = H.map(h => h > R - 3) /* hay un cruce pegado: la boca se mete un poco más */; const u = D.length - 1; const cerca = p => hip(p[0] - x, p[1] - z) < R + 10; if (D.every(Boolean)) { V.push({ ...v, a: sola(v.a) && cerca(v.L[0]) ? n : v.a, b: sola(v.b) && cerca(v.L[u]) ? n : v.b }); continue }
        for (let i = 0; i <= u; i++) if (D[i]) { let j = i; while (j < u && D[j + 1]) j++; if (j - i > 5) V.push({ ...v, L: v.L.slice(i, j + 1), a: i ? n : v.a, b: j < u ? n : v.b }); i = j } } this.vias = V }
    const punta = n => { const l = this.vias.filter(v => v.a === n || v.b === n); return l.length === 1 ? l[0] : null }
    { // una plaza es un claro donde mueren varias calles: sus puntas se hacen un solo nudo
      const F = N.filter(punta); for (const n of F) { const g = [n]; for (const m of g) for (const q of F) if (!g.includes(q) && (hip(q.x - m.x, q.z - m.z) < 16 || hip(q.x - m.x, q.z - m.z) < 38 && this.claro(m, q))) g.push(q); if (n.plaza) continue; if (g.length < 2) { const m = N.find(q => q !== n && hip(q.x - n.x, q.z - n.z) < 16 && !this.vias.some(v => v.a === n && v.b === q || v.a === q && v.b === n)); if (!m) continue; g.push(m) } for (const v of this.vias) { if (g.includes(v.a)) v.a = n; if (g.includes(v.b)) v.b = n } for (const q of g) q.plaza = true; n.x = g.reduce((s, q) => s + q.x, 0) / g.length; n.z = g.reduce((s, q) => s + q.z, 0) / g.length } }
    this.pistas = []; for (const v of this.vias) for (const s of [0, 1]) { const p = { v, de: s ? v.b : v.a, a: s ? v.a : v.b, s, L: s ? [...v.L].reverse() : v.L, i: this.pistas.length }; p.giros = null; this.pistas.push(p); p.de.sale.push(p); p.a.llega.push(p) } for (let i = 0; i < this.pistas.length; i += 2) { this.pistas[i].otra = this.pistas[i + 1]; this.pistas[i + 1].otra = this.pistas[i] }
    for (const p of this.pistas) p.rumbo = [this.dir(p.L, 0, 9), this.dir(p.L, p.L.length - 1, -9)]
    for (const p of this.pistas) { p.r0 = this.recorta(p, p.de, p.rumbo[0], true); p.r1 = this.recorta(p, p.a, p.rumbo[1], false); const m = p.L.length - 1; if (p.r0 + p.r1 > m - 3) { const k = Math.max(0, m - 3) / (p.r0 + p.r1); p.r0 *= k; p.r1 *= k } }
    for (const n of N) { n.brazos = n.sale.length; n.cruce = n.brazos > 2 || n.plaza }
  }
  claro (a, b) { const l = hip(b.x - a.x, b.z - a.z); for (let u = 0; u < l; u += 0.5) if (!this.S.pasa(a.x + (b.x - a.x) * u / l, a.z + (b.z - a.z) * u / l) && u > 1 && u < l - 1) return false; return true }
  dir (L, i, d) { const a = L[i]; const b = L[lim(i + d, 0, L.length - 1)]; const l = hip(b[0] - a[0], b[1] - a[1]) || 1; const s = d > 0 ? 1 : -1; return [(b[0] - a[0]) / l * s, (b[1] - a[1]) / l * s] } // hacia dónde se va, siempre en el sentido de la marcha
  recorta (p, n, [ux, uz], sale) { // a cuántos metros del nudo empieza o acaba el carril: lo que ocupan las otras calles y sitio para girar
    if (n.plaza) return 1; let r = n.sale.length > 1 ? 2.5 : 0; const s = sale ? 1 : -1; for (const q of n.sale) { if (q === p || q === p.otra) continue; const [vx, vz] = q.rumbo[0]; const cr = Math.abs(ux * vz - uz * vx); const co = (ux * vx + uz * vz) * s; if (cr < 0.35 && co < 0) continue; r = Math.max(r, lim((q.v.an / 2 + 2.4) / Math.max(0.5, cr), 3, 11)) } return r }

  // Una línea, corrida de lado lo justo para no tocar nada: de todos los caminos posibles, el que menos se aparta de lo que quiere y menos zigzaguea. `quiere`: metros a la derecha; `fijo`: principio y final no se mueven
  esquiva (E, quiere, tope, centro = -9, fijo = false) {
    const n = E.length; const m = 2 * Math.round(tope / PASO) + 1; const t0 = -(m - 1) / 2 * PASO; const T = E.map((_, i) => this.dir(E, i, i < n - 1 ? 1 : -1)); let G = new Float64Array(m); const de = []; const caro = new Float64Array(m); const anc = Math.round(1 / PASO); const fila = new Uint8Array(m + 2 * anc); const orla = new Uint8Array(m + 2 * anc)
    for (let i = 0; i < n; i++) { const [ux, uz] = T[i]; for (let j = 0; j < fila.length; j++) { const o = t0 + (j - anc) * PASO; const x = E[i][0] - uz * o; const z = E[i][1] + ux * o; fila[j] = this.tapa(x, z) ? 1 : 0; orla[j] = this.orla.has(this.k(x, z)) ? 1 : 0 }
      const orilla = fijo && (i < 2 || i > n - 3); for (let j = 0; j < m; j++) { let b = 0; let r = 0; for (let k = 1; k < 2 * anc; k++) { b += fila[j + k]; r += orla[j + k] } const o = t0 + j * PASO; caro[j] = (o - quiere) ** 2 * 0.5 + (o < centro ? (centro - o) * 1.5 : 0) + (b ? 60 + b * 20 : fila[j] || fila[j + 2 * anc] ? 2 : 0) + r * 1.2 + (orilla && Math.abs(o) > 0.05 ? 1e4 : 0) }
      const H = new Float64Array(m); const D = new Int8Array(m); for (let j = 0; j < m; j++) { let b = Infinity; for (let k = -1; k <= 1; k++) { const q = j + k; if (q < 0 || q >= m) continue; const v = (i ? G[q] : 0) + (k ? 0.75 : 0); if (v < b) { b = v; D[j] = k } } H[j] = b + caro[j] } G = H; de.push(D) }
    const O = new Array(n); let j = 0; for (let k = 1; k < m; k++) if (G[k] < G[j]) j = k; for (let i = n - 1; i >= 0; i--) { O[i] = t0 + j * PASO; j += de[i][j] }
    const Q = []; for (let i = 0; i < n; i++) { let s = 0; let k = 0; const R = fijo ? Math.min(3, i, n - 1 - i) : 5; for (let d = -R; d <= R; d++) if (O[i + d] !== undefined) { const w = R + 1 - Math.abs(d); s += O[i + d] * w; k += w } const o = s / k; Q.push([E[i][0] - T[i][1] * o, E[i][1] + T[i][0] * o, o]) } return Q }

  // --- el carril de cada pista: por su derecha, y apartándose lo justo de lo que haya aparcado o plantado ---
  carril (p) {
    if (p.X) return p; const a0 = Math.round(p.r0); const a1 = p.L.length - 1 - Math.round(p.r1); const E = suaviza(p.L, 3).slice(a0, Math.max(a0 + 3, a1 + 1)); const n = E.length; const c = p.v.an; const Q = this.esquiva(E, lim(c / 4, 0.9, 2.3), c / 2 - 0.95, 0.8)
    this.traza(p, Q); let mal = 0; for (let i = 0; i < p.n; i++) { const [ux, uz] = p.T[i]; if ([-0.75, 0, 0.75].some(o => this.tapa(p.X[i] - uz * o, p.Z[i] + ux * o))) mal++ } p.mal = mal; p.cerrada = mal > 4 + p.n * 0.04
    // dónde se mete en el lado contrario: ahí no caben dos
    p.E = new Uint8Array(p.n); for (let i = 0; i < p.n; i++) { const q = Q[Math.min(n - 1, Math.round(i * (n - 1) / Math.max(1, p.n - 1)))]; if (q[2] < 0.85) p.E[i] = 1 }
    const [x, z, w] = [p.v.c.n || '', p.v.an, p.v.rango]; p.tope = /^(Carretera|Bajada)/.test(x) ? 10.5 : /Muelle|Residencia/.test(x) ? 6 : w > 1 ? 9.4 : 6.6 + (z - 5) * 0.5; this.veloz(p); for (let i = 0; i < p.n; i++) if (p.E[i]) p.V[i] = Math.min(p.V[i], 3.6); return p } // por lo justo se pasa despacio
  traza (p, Q) { const R = estira(Q); p.n = R.length; p.X = Float64Array.from(R, q => q[0]); p.Z = Float64Array.from(R, q => q[1]); p.T = R.map((_, i) => { const a = R[Math.max(0, i - 1)]; const b = R[Math.min(R.length - 1, i + 1)]; const l = hip(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }); p.l = 0; p.U = new Float64Array(p.n); for (let i = 1; i < p.n; i++) p.U[i] = p.l += hip(p.X[i] - p.X[i - 1], p.Z[i] - p.Z[i - 1]) }
  veloz (p) { p.V = new Float64Array(p.n); const g = p.T.map(t => Math.atan2(t[0], t[1])); for (let i = 0; i < p.n; i++) { const a = Math.max(0, i - 2); const b = Math.min(p.n - 1, i + 2); const k = Math.abs(corto(g[b] - g[a])) / Math.max(1, p.U[b] - p.U[a]); p.V[i] = Math.min(p.tope, Math.max(1.9, Math.sqrt(LATERAL / Math.max(k, 1e-4)))) } }

  // --- los giros ---
  giro (p, q) {
    this.carril(p); this.carril(q); const a = [p.X[p.n - 1], p.Z[p.n - 1]]; const b = [q.X[0], q.Z[0]]; const [ux, uz] = this.fin(p); const [vx, vz] = this.ini(q); const d = hip(b[0] - a[0], b[1] - a[1]); const g = corto(Math.atan2(vx, vz) - Math.atan2(ux, uz)) // + a la izquierda
    const o = { p, q, nudo: p.a, g, i: ++this.id }; let L; if (p.a.rot) { L = this.anillo(p.a.rot, a, b, [ux, uz], [vx, vz]); o.rot = true } else if (q === p.otra) { // media vuelta donde se acaba la calle: una pera
      const r = 4.6; const W = []; const [cx, cz] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (let k = 0; k <= 24; k++) { const t = k / 24; const u = Math.sin(t * Math.PI) ** 0.8 * r * 1.9; const w = Math.cos(t * Math.PI) * (d / 2 + (r - d / 2) * Math.sin(t * Math.PI)); const lx = -uz; const lz = ux; W.push([cx + ux * u + lx * w, cz + uz * u + lz * w]) } L = suaviza(estira(W, 0.5), 3) } else {
      const f = Math.abs(g) < 0.15 ? 1 / 3 : Math.min(0.62, 4 / 3 * Math.tan(Math.abs(g) / 4) / (2 * Math.sin(Math.abs(g) / 2))); const h = d * f; const c = [[...a], [a[0] + ux * h, a[1] + uz * h], [b[0] - vx * h, b[1] - vz * h], b]; L = []; const n = Math.max(6, Math.ceil(d * 1.6)); for (let i = 0; i <= n; i++) { const t = i / n; const s = 1 - t; const k = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t]; L.push([0, 1].map(e => c[0][e] * k[0] + c[1][e] * k[1] + c[2][e] * k[2] + c[3][e] * k[3])) } }
    this.traza(o, L); { let b = 0; for (let i = 0; i < o.n && !b; i++) { const [x, z] = o.T[i]; if ([-0.9, 0, 0.9].some(u => this.tapa(o.X[i] - z * u, o.Z[i] + x * u))) b = 1 } if (b && (o.rot || q !== p.otra)) { const W = this.esquiva(estira(L), 0, 2.4, -9, true); this.traza(o, W) } } // si en medio del cruce hay algo aparcado, se rodea
    o.tope = o.rot ? 6.8 : Math.abs(g) < 0.5 ? Math.min(p.tope, q.tope) : 5.5; this.veloz(o); let mal = 0; for (let i = 0; i < o.n; i++) { const [x, z] = o.T[i]; if ([-0.7, 0, 0.7].some(u => this.tapa(o.X[i] - z * u, o.Z[i] + x * u))) mal++ } o.mal = mal; return o }
  anillo ([x, z, r, R], a, b, u, v) { // de una boca a otra de la glorieta, en sentido contrario a las agujas del reloj
    const ro = r + Math.min((R - r) * 0.42, 4.2); const an = q => Math.atan2(z - q[1], q[0] - x); const A = an(a); let D = (an(b) - A) % (2 * Math.PI); if (D < 0.12) D += 2 * Math.PI; const e = lim((R + 2 - ro) * 1.15 / ro, 0.35, 0.85); const en = t => [x + Math.cos(t) * ro, z - Math.sin(t) * ro]; const ta = t => [-Math.sin(t), -Math.cos(t)]
    const L = []; const curva = (p, m, q, n) => { const h = hip(q[0] - p[0], q[1] - p[1]) * 0.4; const c = [p, [p[0] + m[0] * h, p[1] + m[1] * h], [q[0] - n[0] * h, q[1] - n[1] * h], q]; const k = Math.max(5, Math.ceil(h * 4)); for (let i = L.length ? 1 : 0; i <= k; i++) { const t = i / k; const s = 1 - t; L.push([0, 1].map(j => c[0][j] * s * s * s + 3 * c[1][j] * s * s * t + 3 * c[2][j] * s * t * t + c[3][j] * t * t * t)) } }
    if (D < 2 * e + 0.1) { const m = A + D / 2; const k = Math.max(ro, hip((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z) * 0.92); const p = [x + Math.cos(m) * k, z - Math.sin(m) * k]; curva(a, u, p, ta(m)); curva(p, ta(m), b, v); return L } // la primera a la derecha
    curva(a, u, en(A + e), ta(A + e)); const n = Math.ceil((D - 2 * e) * ro); for (let i = 1; i <= n; i++) L.push(en(A + e + (D - 2 * e) * i / n)); curva(L[L.length - 1], ta(A + D - e), b, v); return L }
  fin (p) { return p.n > 3 ? this.dir2(p, p.n - 4, p.n - 1) : p.T[p.n - 1] } ini (p) { return p.n > 3 ? this.dir2(p, 0, 3) : p.T[0] }
  dir2 (p, i, j) { const x = p.X[j] - p.X[i]; const z = p.Z[j] - p.Z[i]; const l = hip(x, z) || 1; return [x / l, z / l] }
  giros (p) { // por dónde se puede seguir
    if (p.giros) return p.giros; const l = this.sinVuelta(p).filter(o => this.vive(o.q)); if (!l.length) { const o = this.giro(p, p.otra); if (!p.otra.cerrada && o.mal < 3) l.push(o) } return (p.giros = l) } // vacío: la calle se acaba y no hay sitio para dar la vuelta
  sinVuelta (p) { return (p.gs ||= p.a.sale.filter(q => q !== p.otra).map(q => this.giro(p, q)).filter(o => !o.q.cerrada && o.mal < 2 && Math.abs(o.g) < 2.6)) }
  vive (p) { if (p.vv === undefined) { p.vv = true; this.carril(p); p.vv = !p.cerrada && (p.l > 250 || this.media(p) || this.sinVuelta(p).some(o => this.vive(o.q))) } return p.vv } // ¿se puede salir de ahí? (las carreteras largas se van del pueblo)
  media (p) { return (p.mv ??= !p.otra.cerrada && this.giro(p, p.otra).mal < 3) } // ¿hay sitio para dar media vuelta al final?
  cruzan (a, b) { // ¿se estorban dos giros del mismo nudo? -> [metros en a, metros en b] donde se tocan por primera vez, y hasta dónde
    if (a.p === b.p) return null; const m = (a.cr ||= new Map()); if (m.has(b.i)) return m.get(b.i); let r = null; if (a.rot) { for (let i = 0; i < a.n && !r; i++) { let k = -1; let d = 2.05; for (let j = 0; j < b.n; j++) { const e = hip(a.X[i] - b.X[j], a.Z[i] - b.Z[j]); if (e < d) { d = e; k = j } } if (k >= 0) r = a.U[i] > 16 ? null : [a.U[i], b.U[k], a.U[i] + 5, b.U[k] + 5]; if (k >= 0) break } m.set(b.i, r); return r } // en la glorieta sólo cuenta el sitio por donde se entra: luego se va uno detrás de otro
    for (let i = 0; i < a.n; i++) for (let j = 0; j < b.n; j++) if (hip(a.X[i] - b.X[j], a.Z[i] - b.Z[j]) < 2.05) { if (!r) r = [a.U[i], b.U[j], a.U[i], b.U[j]]; else { r[1] = Math.min(r[1], b.U[j]); r[2] = Math.max(r[2], a.U[i]); r[3] = Math.max(r[3], b.U[j]) } } m.set(b.i, r); return r }

  // --- un coche: ruta = tramos seguidos (pista, giro, pista...); s = metros del eje delantero en el primero ---
  sigue (w, p) { // elige por dónde tirar: sobre todo recto y por calles principales, y sin alejarse mucho de quien mira
    const G = this.giros(p); if (!G.length) return null; let s = 0; const P = G.map(o => { const q = o.q; const m = q.L[q.L.length >> 1]; const d = this.yo ? hip(m[0] - this.yo.x, m[1] - this.yo.z) : 0; const v = (Math.abs(o.g) < 0.5 ? 2.6 : 1) * (q.v.rango > 1 ? 1.7 : 1) * lim(Math.exp((70 - d) / 70), 0.12, 1) * (w.visto && w.visto.includes(q.v) ? 0.3 : 1) * (q.mal ? 0.5 : 1) * (q.l > 250 && !this.giros(q).length ? 0.15 : 1); s += v; return v }); s *= this.az(); for (let i = 0; i < G.length; i++) if ((s -= P[i]) < 0) return G[i]; return G[G.length - 1] }
  alarga (w) { let l = -w.s; for (const o of w.ruta) l += o.l; while (l < 70) { const u = w.ruta[w.ruta.length - 1]; const o = this.sigue(w, u); if (!o) { w.acaba = true; break } w.ruta.push(o, o.q); (w.visto ||= []).push(o.q.v); if (w.visto.length > 6) w.visto.shift(); l += o.l + o.q.l } }
  en (w, s, o = {}) { // punto a s metros por delante del eje delantero (o por detrás, si aún se guarda)
    let u = w.s + s; let i = 0; const R = w.ruta; if (u < 0) { const T = w.atras; if (T) { let k = T.length - 1; let f = -s; for (; k > 0; k--) { const d = hip(T[k][0] - T[k - 1][0], T[k][1] - T[k - 1][1]); if (f <= d) { o.x = T[k][0] + (T[k - 1][0] - T[k][0]) * f / d; o.z = T[k][1] + (T[k - 1][1] - T[k][1]) * f / d; return o } f -= d } o.x = T[0][0]; o.z = T[0][1]; return o } u = 0 }
    while (i < R.length - 1 && u > R[i].l) u -= R[i++].l; const p = R[i]; let k = Math.min(p.n - 2, Math.floor(u / (p.l / (p.n - 1)))); while (k > 0 && p.U[k] > u) k--; while (k < p.n - 2 && p.U[k + 1] < u) k++; const f = lim((u - p.U[k]) / (p.U[k + 1] - p.U[k] || 1), 0, 1); o.x = p.X[k] + (p.X[k + 1] - p.X[k]) * f; o.z = p.Z[k] + (p.Z[k + 1] - p.Z[k]) * f; o.v = p.V[k] + (p.V[k + 1] - p.V[k]) * f; o.tx = p.T[k][0]; o.tz = p.T[k][1]; o.i = i; o.e = p.E ? p.E[k] : 0; o.u = u; return o }

  pon (w, p, s, medidas) { // un coche en la pista p, en el metro s, ya circulando
    this.carril(p); const [a, l, , zd, zt] = medidas; const b = BRIO[w.tipo] || [1, 1]; Object.assign(w, { ruta: [p], s, a, l, zd, zt, ba: zd - zt, mor: l - zd, col: l + zt, visto: [p.v], acaba: false, cal: p.v.c, lat: 0, latQ: 0, dl: 0, dq: 0, ac: 0, quieto: 0, espera: 0, paso: null, brio: b[0] * (0.9 + 0.22 * this.az()), nervio: b[1], cota: 0, atras: null, da: 0, gi: 0, turno: ++this.id, t0: 0 }); const q = this.en(w, 0); const r = this.en(w, -Math.min(s, w.ba)); w.fx = q.x; w.fz = q.z; let dx = q.x - r.x; let dz = q.z - r.z; if (hip(dx, dz) < 0.5) { dx = q.tx; dz = q.tz } w.g = Math.atan2(dx, dz); w.v = Math.min(q.v * w.brio, 7, Math.sqrt(2 * Math.max(0.5, p.l - s - w.mor - 3))); this.cuerpo(w); this.alarga(w) }
  cuerpo (w) { w.x = w.fx - Math.sin(w.g) * w.zd; w.z = w.fz - Math.cos(w.g) * w.zd }
  busca (yo, rmin, rmax, ve, coches) { // un sitio donde aparecer: lejos o escondido, con hueco alrededor y viniendo hacia aquí si puede ser
    let mj = null; for (let i = 0; i < 40; i++) { const p = this.pistas[Math.floor(this.az() * this.pistas.length)]; const k = Math.floor(this.az() * p.L.length); const c = p.L[k]; const d = hip(c[0] - yo.x, c[1] - yo.z); if (d < rmin || d > rmax) continue; this.carril(p); if (p.cerrada || p.l < 14 || !this.vive(p)) continue; const s = lim(k - p.r0, 5, p.l - 6); const j = Math.min(p.n - 1, Math.round(s)); const x = p.X[j]; const z = p.Z[j]; if (p.E[j] || coches.some(o => !o.no && hip(o.x - x, o.z - z) < 20)) continue; const e = hip(x - yo.x, z - yo.z) + ((yo.x - x) * p.T[j][0] + (yo.z - z) * p.T[j][1] > 0 ? 0 : 45) + this.az() * 40 - (p.v.rango > 1 ? 25 : 0); if (mj && e > mj.e) continue; if (ve && ve(x, z)) continue; mj = { p, s, e } } return mj }

  // --- cruces ---
  rumboA (w) { let d = -w.s; for (const o of w.ruta) { if (o.nudo && o.nudo.cruce && d + o.l > -w.ba - w.col) return [o, d]; d += o.l } return null } // el primer cruce que no ha dejado del todo atrás, y a cuántos metros está
  antes (o, g, w, h) { // ¿pasa primero o (por el giro h) que quien va por g?
    const [r, q] = [h.p.v.rango, g.p.v.rango]; if (r !== q) return r > q; const de = this.fin(g.p); const su = this.fin(h.p); const cr = de[0] * su[1] - de[1] * su[0]; if (Math.abs(cr) < 0.45) return g.g > 0.5 !== h.g > 0.5 ? g.g > 0.5 : o.turno < w.turno // viene de frente: quien gira a la izquierda espera; si no caben los dos, pasa el que ya rondaba por aquí
    return cr < 0 } // el que sale por la derecha
  permiso (w, g, d, coches) { // ¿puede entrar ya en el giro g, que empieza a d metros?
    const v = Math.max(w.v, 2.2); let fuera = 0; for (const o of coches) { if (o === w || o.no || !o.ruta) continue; const R = o.cruza; if (!R || R[0].nudo !== g.nudo) continue; const [h, e] = R; const c = this.cruzan(g, h); if (!c) continue
      const cola = -e - o.ba - o.col; if (g.rot && c[1] + e > 6 + o.v * 3) continue; if (e <= 0 || o.paso === h) { if (cola < c[3] + 0.6) return false; continue } // ya está dentro, o ya no se va a parar
      if (e > 45) continue; const to = (e + c[1]) / Math.max(o.v, 1.5); const tw = (d + c[2] + w.ba + w.col + 1) / Math.max(v, 2.8) + 0.4; const tw0 = (d + c[0]) / v; const suyo = !g.rot && this.antes(o, g, w, h); const deja = o.espera > 1.2 && w.espera > o.espera; if (suyo && !deja && to < tw + 1.4) fuera = 1; else if (!suyo && e < 3 && o.v > 2 && Math.abs(to - tw0) < 1.5 && !o.espera) fuera = 1 }
    if (!fuera && g.q.E.subarray(0, 14).some(Boolean)) for (const o of coches) if (o !== w && !o.no && o.ruta && (o.ruta[0] === g.q.otra && o.ruta[0].l - o.s < 45 || o.ruta[2] === g.q.otra)) fuera = 1 // nada más salir no caben dos y viene alguien: se espera fuera del cruce
    if (fuera && w.espera > 7) { let yo = true; for (const o of coches) if (o !== w && !o.no && o.cruza && o.cruza[0].nudo === g.nudo && (o.cruza[1] <= 0 || o.v > 1.5 && o.cruza[1] < 25 || o.espera > w.espera)) yo = false; if (yo) return true } // todos esperando a todos: tira el que más lleva
    if (fuera) return false; for (const o of coches) if (o !== w && !o.no && o.v < 1 && o.ruta && o.ruta.includes(g.q) && o.ruta[0] === g.q && o.s - o.ba - o.col < w.ba + w.col + w.mor + 1) return false // no se mete si al otro lado no cabe
    return true }

  // --- cada fotograma. coches: lista de coches · gente: [{x, z, vx, vz, r, yo}] ---
  mueve (dt, coches, gente, yo) {
    this.t += dt; this.yo = yo; if (dt <= 0) return; const B = []; for (const w of coches) if (!w.no && w.ruta) { this.alarga(w); w.cruza = this.rumboA(w); B.push(w) }
    for (const w of B) { const [ac] = this.decide(w, B, gente, dt); w.da = ac }
    for (const w of B) this.avanza(w, dt) }

  decide (w, B, gente, dt) {
    const v = w.v; const A = 1.55 * w.nervio; const q = (this.q1 ||= {}); const lejos = 12 + v * 2 + v * v / (2 * FRENO); let a = A; const sen = Math.sin(w.g); const cos = Math.cos(w.g)
    // la calle: lo que se puede correr aquí y lo que viene
    let s = 0; let nec = 99; const X = (w.PX ||= new Float64Array(80)); const Z = (w.PZ ||= new Float64Array(80)); let n = 0; for (; s <= lejos && n < 80; s++, n++) { this.en(w, s, q); X[n] = q.x - q.tz * w.lat; Z[n] = q.z + q.tx * w.lat; const vm = q.v * (0.6 + 0.4 * w.brio) * (q.v > 6 ? w.brio / (0.6 + 0.4 * w.brio) : 1); if (s < 2) nec = Math.min(nec, vm); else nec = Math.min(nec, Math.sqrt(vm * vm + 2 * FRENO * 0.8 * (s - 1))) }
    let topeV = nec
    // frenar para pararse a `d` metros, o seguir a algo que va a `vo`
    const sigue = (d, vo, hueco) => { const dv = v - vo; const ss = hueco + Math.max(0, v * 1.15 + v * dv / (2 * Math.sqrt(A * FRENO))); const l = Math.max(0.15, d); a = Math.min(a, A * (1 - (v / Math.max(0.5, topeV)) ** 4 - (ss / l) ** 2)); if (d < hueco * 0.5 && v > 0) a = Math.min(a, -3) }
    // los demás coches: dónde pisa cada uno mi camino
    let cola = null; for (const o of B) { if (o === w) continue; const dx = o.x - w.x; const dz = o.z - w.z; if (dx * dx + dz * dz > (lejos + 6) ** 2) continue; const os = Math.sin(o.g); const oc = Math.cos(o.g); let d = 1e9; for (const k of [o.l - 0.7, 0, 0.7 - o.l]) { const x = o.x + os * k; const z = o.z + oc * k; for (let i = 0; i < n; i++) if (i < d && hip(X[i] - x, Z[i] - z) < w.a + o.a * 0.9 + 0.2) { d = i; break } } if (d > 1e8) continue
      const c = os * sen + oc * cos; if (c < -0.5 && this.cede(w, o, d)) continue; d -= w.mor + 0.75; if (d < -w.mor + 0.2 && c > 0.2 && (dx * sen + dz * cos) < 0) continue; if (!cola || d < cola.d) cola = { d, v: Math.max(0, o.v * c), o } }
    // la gente y quien mira
    let ped = null; for (const o of gente) { const dx = o.x - w.x; const dz = o.z - w.z; if (dx * dx + dz * dz > (lejos + 4) ** 2 || dx * sen + dz * cos < -0.5) continue; const m = w.a + o.r + (o.yo ? 0.45 : 0.28); let lado = 99; let d = 1e9; for (let i = 0; i < n; i++) { const t = Math.min(1.6, i / Math.max(v, 1.5)); const e = Math.min(hip(X[i] - o.x, Z[i] - o.z), hip(X[i] - o.x - o.vx * t, Z[i] - o.z - o.vz * t)); if (e < lado) lado = e; if (e < m) { d = i; break } } if (lado < m + 0.9 && !o.yo) topeV = Math.min(topeV, 4.2) // se pasa despacio al lado de alguien
      if (d > 1e8) continue; d -= w.mor + o.r; if (!ped || d < ped.d) ped = { d, o } }
    // el cruce que viene
    const C = w.cruza; let alto = null; if (C && C[1] > -0.5 && w.paso !== C[0]) { const [g, d0] = C; const d = d0 - w.mor - 0.3; if (d < v * v / 2 / 1.5 + 9) { if (this.permiso(w, g, d0, B)) { if (d < Math.max(1, v * v / 2 / 2.4)) { w.paso = g; w.espera = 0 } } else if (d < v * v / 2 / 4.5 - 0.5) w.paso = g; else alto = d } if (g.p.v.rango < Math.max(...g.nudo.llega.map(p => p.v.rango)) && d0 < 30) topeV = Math.min(topeV, Math.sqrt(3.2 ** 2 + 2 * FRENO * 0.7 * Math.max(0, d0))) } // al llegar a una calle principal se levanta el pie aunque no venga nadie
    // sitios donde no caben dos
    const es = this.estrecho(w, B); if (es !== null && (alto === null || es < alto)) alto = es
    a = A * (1 - (v / Math.max(0.5, topeV)) ** 4); if (v > topeV) a = Math.max(-FRENO * 1.5, Math.min(a, (topeV - v) * 1.6)); if (cola) sigue(cola.d, cola.v, 1.7); if (ped) sigue(ped.d, 0, ped.o.yo ? 2.6 : 1.8); if (alto !== null) sigue(alto + 0.8, 0, 0.8); if (w.acaba) { let r = -w.s; for (const o of w.ruta) r += o.l; sigue(r - w.mor, 0, 1.5) }
    if (alto !== null && v < 0.4) w.espera += dt; else if (v > 1.5) w.espera = 0
    this.rodea(w, cola, ped, alto, B, gente, dt, X, Z, n); w.freno = a < -0.7 || v < 0.3; return [lim(a, -7.5, A)] }

  cede () { return false }
  estrecho (w, B) { // si el carril se mete en el contrario y viene alguien, se espera antes de entrar
    const q = (this.q2 ||= {}); let ini = -1; let fin = -1; const lejos = Math.min(40, 8 + w.v * w.v / 2); for (let s = 0; s < lejos + 40; s += 1) { this.en(w, s, q); if (q.i > 0) break; if (q.e) { if (ini < 0) { if (s > lejos) break; ini = s; this.q3 = { x: q.x, z: q.z } } fin = s; this.q4 = { x: q.x, z: q.z } } else if (ini >= 0 && s > fin + 9) break } if (ini <= 0) return null
    const p = w.ruta[0]; if (!p.otra) return null; const { q3, q4 } = this; for (const o of B) { if (o === w || !o.ruta || o.ruta[0] !== p.otra && !(o.ruta[2] === p.otra && o.ruta[0].l - o.s < 20)) continue; const c = Math.cos(o.g - w.g); if (c > -0.3) continue; const f = [Math.sin(w.g), Math.cos(w.g)]; const u0 = (o.x - q3.x) * f[0] + (o.z - q3.z) * f[1]; const u1 = (o.x - q4.x) * f[0] + (o.z - q4.z) * f[1]; if (u0 < -o.l - 1 || u1 > o.l + 4 && o.v < 0.3 && w.espera > 4 + (w.turno > o.turno ? 2 : 0)) continue // ya ha pasado, o está parado sin decidirse
      const suyo = (() => { const k = o.ruta[0]; const a = Math.max(0, Math.floor(o.s)); for (let i = a; i < Math.min(k.n, a + u0 + 4); i++) if (k.E && k.E[i]) return true; return false })() // ¿también él se sale de su carril ahí?
      if (u1 < o.l + 1 || (suyo ? w.turno > o.turno && u1 < 45 : u1 / Math.max(o.v, 2) < (ini + fin) / 2 / Math.max(w.v, 2) + 2.5)) return ini - w.mor - 1 } return null }

  rodea (w, cola, ped, alto, B, gente, dt, X, Z, n) { // algo plantado en medio: se espera un poco y, si hay sitio, se pasa por un lado, despacio
    const ob = ped && (!cola || ped.d < cola.d) ? { x: ped.o.x, z: ped.o.z, r: ped.o.r + 0.4, d: ped.d } : cola && cola.v < 0.1 && !cola.o.espera && cola.o.quieto > 5 && !cola.o.rodea ? { x: cola.o.x, z: cola.o.z, r: cola.o.a + 0.3, d: cola.d, l: cola.o.l } : null; if (w.v < 0.25 && ob && ob.d < 5) w.quieto += dt; else if (w.v > 0.8 || alto === null && !ob) w.quieto = w.v < 0.1 ? w.quieto + dt : 0; else w.quieto += dt
    if (w.rodea) { w.rodea.m -= w.v * dt; if (w.rodea.m <= 0) { w.rodea = null; w.latQ = 0 } return } if (w.quieto < 3.5 || !ob || ob.d > 5) return; w.quieto = 1.5
    const larg = ob.d + w.mor + (ob.l || 0) * 2 + 3; let tx; let tz; const q = {}; this.en(w, Math.max(0, ob.d + w.mor), q); tx = q.tx; tz = q.tz; const lo = -(ob.x - q.x) * tz + (ob.z - q.z) * tx // de qué lado está: + a la derecha
    for (const sg of lo > 0 ? [-1, 1] : [1, -1]) { const lat = lo + sg * (w.a + ob.r + 0.15); if (Math.abs(lat) > 3.2) continue; let ok = true; for (let s = 1; s < larg + 3 && ok; s++) { this.en(w, s, q); const f = lim(s / Math.max(2.5, ob.d + w.mor - 0.5), 0, 1) * lat; for (const u of [-w.a - 0.15, 0, w.a + 0.15]) if (this.tapa(q.x - q.tz * (f + u), q.z + q.tx * (f + u))) ok = false; const x = q.x - q.tz * f; const z = q.z + q.tx * f; for (const o of gente) if (hip(o.x - x, o.z - z) < w.a + o.r + 0.1) ok = false; for (const o of B) if (o !== w && hip(o.x - x, o.z - z) < (cola && o === cola.o ? w.a + o.a : 3)) ok = false } if (!ok) continue; if (B.some(o => o !== w && o.v > 0.5 && hip(o.x - w.x, o.z - w.z) < 32 && Math.cos(o.g - w.g) < -0.3)) continue; w.latQ = lat; w.rodea = { m: larg + 1 }; return } }

  avanza (w, dt) {
    const j = w.da < w.ac ? (w.da < -3 ? 30 : 7) : 2.6; w.ac += lim(w.da - w.ac, -j * dt, j * dt); if (w.rodea) w.ac = Math.min(w.ac, (1.6 - w.v) * 2); w.v = Math.max(0, w.v + w.ac * dt); if (w.v < 0.06 && w.da <= 0.02) w.v = 0; if (!w.v && w.ac < 0) w.ac = 0 // el pie va al pedal poco a poco: ni arranca ni frena de golpe
    const d = w.v * dt; if (!d) { w.gi *= 1 - Math.min(1, dt * 0.4); return }
    { const e = w.latQ - w.lat; const q = lim(e * 0.5, -0.42, 0.42); w.dl += lim(q - w.dl, -0.5 * d, 0.5 * d); w.lat += w.dl * d } // apartarse del carril, con el volante, no de lado
    w.s += d; while (w.ruta.length > 1 && w.s > w.ruta[0].l) { w.s -= w.ruta[0].l; const u = w.ruta.shift(); if (w.paso === u) w.paso = null } if (w.ruta[0].v) w.cal = w.ruta[0].v.c; else w.cal = w.ruta[0].q.v.c; if (w.s > w.ruta[0].l) w.s = w.ruta[0].l
    const q = this.en(w, 0, (this.q5 ||= {})); const nx = q.x - q.tz * w.lat; const nz = q.z + q.tx * w.lat; const rx = w.fx - Math.sin(w.g) * w.ba; const rz = w.fz - Math.cos(w.g) * w.ba // el eje delantero va por la línea y el trasero lo sigue, como en un coche de verdad: la cola recorta por dentro
    const g = Math.atan2(nx - rx, nz - rz); const di = lim(corto(Math.atan2(nx - w.fx, nz - w.fz) - g), -0.62, 0.62); if (hip(nx - w.fx, nz - w.fz) > d * 0.2) w.gi += (di - w.gi) * Math.min(1, dt * 9); w.wz = corto(g - w.g) / dt; w.g = g; w.fx = nx; w.fz = nz; this.cuerpo(w); w.rod = ((w.rod || 0) + d) % 1000
    // intermitente: hacia dónde va a girar
    let i = 0; let l = -w.s; for (const o of w.ruta) { if (l > 26) break; if (o.rot) { i = l + o.l < 17 ? -1 : 0; break } if (o.nudo && Math.abs(o.g) > 0.6 && o.nudo.cruce) { i = Math.sign(o.g); break } l += o.l } w.inter = i }
}
