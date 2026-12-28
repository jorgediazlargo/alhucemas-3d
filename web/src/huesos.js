// Los huesos de la gente. datos/gente/huesos.bin trae movimientos de actores (Microsoft Rocketbox, MIT) como giros de 22 huesos; aquí se les ponen las medidas de cada cuerpo (h hombre, m mujer, o niño, a niña) y salen, para cada postura, el giro y el traslado de cada hueso.
// Una fila por postura; dos puntos por hueso: giro (cuaternión) y traslado. Lo lee gente.glsl.js y, al construir, gen/gente/_carga.mjs para colocar lo que se lleva en la mano.
export const NH = 22
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
export const gira = (q, v) => { const [x, y, z, w] = q; const a = y * v[2] - z * v[1] + w * v[0]; const b = z * v[0] - x * v[2] + w * v[1]; const c = x * v[1] - y * v[0] + w * v[2]; return [v[0] + 2 * (y * c - z * b), v[1] + 2 * (z * a - x * c), v[2] + 2 * (x * b - y * a)] }
export function lee (buf) { const l = new DataView(buf).getUint32(0, true); const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, l))); return { ...cab, d: new Int16Array(buf, 4 + l) } }
function abre (H, clip) { // deshace las diferencias; las cargas ponen sus brazos encima del movimiento de base
  const c = H.clips[clip]; const t = c.base ? abre(H, c.base) : new Int16Array(91 * c.n); const hs = c.h || Array.from({ length: NH }, (_, i) => i); const col = hs.flatMap(h => [0, 1, 2, 3].map(j => h * 4 + j)); if (!c.base) col.push(88, 89, 90)
  col.forEach((k, i) => { let a = 0; for (let f = 0; f < c.n; f++) t[k * c.n + f] = a += H.d[c.o + i * c.n + f] }); return t
}
export function posturas (H, esq, clip) { // Float32Array n x 22 x 8
  const { P, R, padre } = H.esq[esq]; const c = H.clips[clip]; const A = H.esq[c.m === 'm' ? 'h' : 'm'].P; const k = (P[0][1] - P[16][1]) / (A[0][1] - A[16][1]); const o = new Float32Array(c.n * NH * 8); const suma = abre(H, clip); const conj = R.map(q => [-q[0], -q[1], -q[2], q[3]])
  for (let f = 0; f < c.n; f++) { const v = i => suma[i * c.n + f]; const G = []; const X = []; const pel = [v(88) / 4000, v(89) / 4000, v(90) / 4000]
    for (let h = 0; h < NH; h++) { const q = [v(h * 4), v(h * 4 + 1), v(h * 4 + 2), v(h * 4 + 3)]; const m = Math.hypot(...q); G.push(mul(q.map(x => x / m), conj[h])) }
    const y = P[16][1] + (pel[1] - A[16][1]) * k
    X[0] = [pel[0] * k, y, pel[2] * k]; for (let h = 1; h < NH; h++) { const p = padre[h]; const d = gira(G[p], [P[h][0] - P[p][0], P[h][1] - P[p][1], P[h][2] - P[p][2]]); X[h] = [X[p][0] + d[0], X[p][1] + d[1], X[p][2] + d[2]] }
    for (let h = 0; h < NH; h++) { const g = gira(G[h], P[h]); const i = (f * NH + h) * 8; o.set(G[h], i); o[i + 4] = X[h][0] - g[0]; o[i + 5] = X[h][1] - g[1]; o[i + 6] = X[h][2] - g[2] }
  } return o
}
export function lamina (H, pares) { // pares: ['h/m_anda', ...] -> { ancho, alto, datos, fila }
  const l = [...new Set(pares)].sort(); const p = l.map(k => posturas(H, ...k.split('/'))); const fila = {}; let y = 0; l.forEach((k, i) => { const c = H.clips[k.split('/')[1]]; fila[k] = [y, c.n, c.s, c.z]; y += p[i].length / (NH * 8) }); const datos = new Float32Array(NH * 8 * y); let o = 0; for (const a of p) { datos.set(a, o); o += a.length } return { ancho: NH * 2, alto: y, datos, fila }
}
export const zancada = (H, esq, clip) => { const P = H.esq[esq].P; const A = H.esq[H.clips[clip].m === 'm' ? 'h' : 'm'].P; return H.clips[clip].z * (P[0][1] - P[16][1]) / (A[0][1] - A[16][1]) }
