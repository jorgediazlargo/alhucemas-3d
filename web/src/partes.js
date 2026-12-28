// Qué programa dibuja cada capa de materiales.mjs, y cómo se ordenan los triángulos de una pieza por partes.
import { LISTA } from '../../gen/materiales.mjs'
export const PARTES = ['obra', 'losa', 'asfalto', 'tierra', 'terreno', 'playa']
const DE = { losa: 1, asfalto: 2, tierra: 3, grava: 3, roca: 4, monte: 4, arena: 5, arena_mojada: 5 }
export const parteDe = Uint8Array.from(LISTA, n => DE[n] || 0) // los modelos con textura propia (32 en adelante) son obra
export function ordena (ind, pos, i0, l) { // ordena por parte ind[i0, i0+l) sin mover nada dentro de cada una; devuelve cuántos índices tiene cada parte
  const n = PARTES.map(() => 0); let mezcla = false; let ant = 0
  for (let i = i0; i < i0 + l; i += 3) { const p = parteDe[pos[ind[i] * 4 + 3]] | 0; n[p] += 3; if (p < ant) mezcla = true; ant = p }
  if (mezcla) { const v = ind.slice(i0, i0 + l); const o = []; let s = i0; for (const x of n) { o.push(s); s += x } for (let i = 0; i < l; i += 3) { const p = parteDe[pos[v[i] * 4 + 3]] | 0; ind[o[p]++] = v[i]; ind[o[p]++] = v[i + 1]; ind[o[p]++] = v[i + 2] } }
  return n
}
