// La gente que lleva algo comparte malla con su tipo de base: se descarga sólo lo que carga y aquí se junta.
export function suma (b, x) { // b: la persona; x: lo que lleva (los dos ya descomprimidos)
  const une = (k, s) => { const o = new b[k].constructor(b.n * s + x.n * s); o.set(b[k].subarray(0, b.n * s)); o.set(x[k].subarray(0, x.n * s), b.n * s); return o }; const ind = new b.ind.constructor(b.i + x.i); ind.set(b.ind.subarray(0, b.i)); for (let i = 0; i < x.i; i++) ind[b.i + i] = x.ind[i] + b.n
  return { ...x, pos: une('pos', 4), nor: une('nor', 4), col: une('col', 4), uv: une('uv', 2), ind, n: b.n + x.n, i: b.i + x.i }
}
