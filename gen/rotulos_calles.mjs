// Nombres de las calles para la web: corta cada calle por donde cambia de nombre (datos/rotulos_calles.json). n: el que manda; s: el otro, ya con su «antes» u «hoy»; ar: en árabe; o: el español, para el plano.
import { json } from './fuentes.mjs'
export function rotulos (calles) {
  const O = []
  for (const t of json('datos/rotulos_calles.json', { tramos: [] }).tramos) {
    const L = calles.filter(q => q.n === t.n); if (!L.length) throw new Error('rotulos_calles: no hay calle ' + t.n)
    let P = L.map(q => q.p)
    if (t.de) { let m = null; for (const p of P) { const [i, j] = [t.de, t.a].map(v => { let b = 0; p.forEach((q, k) => { if (Math.hypot(q[0] - v[0], q[1] - v[1]) < Math.hypot(p[b][0] - v[0], p[b][1] - v[1]) - 0.01) b = k }); return b }); const e = Math.max(Math.hypot(p[i][0] - t.de[0], p[i][1] - t.de[1]), Math.hypot(p[j][0] - t.a[0], p[j][1] - t.a[1])); if (!m || e < m.e) m = { e, p: p.slice(Math.min(i, j), Math.max(i, j) + 1) } } if (m.e > 6 || m.p.length < 2) throw new Error(`rotulos_calles: ${t.n} ya no pasa por ${t.de} y ${t.a}`); P = [m.p] }
    const hoy = t.m && !t.p; const n = hoy ? t.m : t.e; const s = hoy ? (t.e && t.e !== t.m ? 'antes, ' + t.e[0].toLowerCase() + t.e.slice(1) : undefined) : t.p ? 'hoy, ' + t.m : undefined
    for (const p of P) O.push({ n, s, ar: hoy || t.n === 'Paseo de Miramar' ? t.ar : undefined, o: hoy ? t.e : undefined, w: L[0].w, p: p.map(v => v.map(k => Math.round(k * 10) / 10)) })
  }
  return O
}
