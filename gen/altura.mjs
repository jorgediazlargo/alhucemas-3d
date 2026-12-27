// Cotas del terreno de 1965 (rejilla de 2 m hecha con scripts/terreno.py). y=0 es el nivel del mar; en el mar devuelve el fondo.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
export const SALIDA = path.join(path.dirname(fileURLToPath(import.meta.url)), 'salida')
let J, A, K, C
const f32 = b => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))
export function cargaAltura () { if (!A) { J = JSON.parse(fs.readFileSync(SALIDA + '/altura.json')); A = f32(fs.readFileSync(SALIDA + '/altura.bin')) } return { ...J, A } }
export function altura (x, z) { // calzada o terreno, bilineal
  if (!A) cargaAltura(); const u = Math.max(0, Math.min(J.nx - 1.001, (x - J.x0) / J.paso)); const v = Math.max(0, Math.min(J.nz - 1.001, (z - J.z0) / J.paso)); const i = u | 0; const j = v | 0; const a = u - i; const b = v - j; const k = j * J.nx + i
  return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + J.nx] * (1 - a) + A[k + J.nx + 1] * a) * b
}
export function pendiente (x, z, d = 2) { return [(altura(x + d, z) - altura(x - d, z)) / (2 * d), (altura(x, z + d) - altura(x, z - d)) / (2 * d)] }
export function normalSuelo (x, z, d = 2) { const [a, b] = pendiente(x, z, d); const l = Math.hypot(a, 1, b); return [-a / l, 1 / l, -b / l] }
export function clase (x, z) { // 'asfalto','tierra','losa','cemento','solar','muelle','obra','campo','arcen','isleta','monte','hueco'; null en el mar
  if (!K) { K = JSON.parse(fs.readFileSync(SALIDA + '/clase.json')); C = fs.readFileSync(SALIDA + '/clase.bin') }
  const i = Math.floor((x - K.x0) / K.paso); const j = Math.floor((z - K.z0) / K.paso); if (i < 0 || j < 0 || i >= K.nx || j >= K.nz) return null; const c = C[j * K.nx + i]; return c === 255 ? null : K.clases[c]
}
export function piso (x, z) { const c = clase(x, z); return altura(x, z) + (c ? Math.max(0, K.alza[K.clases.indexOf(c)]) : 0) } // donde se pisa: con el alto de la acera
