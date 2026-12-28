// Protector de árbol joven: cuatro pies de listón más abiertos abajo, travesaños y aspas (foto 94, delante de la Junta Municipal; foto 122, en hilera por la avenida). op: alto, lado, color ('' = madera vista), aspas 0/1, falta (nº de travesaño caído), incl, semilla
import { tinta, mancha, mez, pasa, suelo, num } from './_viejo.mjs'
import { barra } from './_mueble.mjs'
export const id = 'protector_arbol'
export const instancia = true
export const huella = [[-0.32, -0.32], [0.32, -0.32], [0.32, 0.32], [-0.32, 0.32]]
export const vistas = [{ desde: [1.4, 1.6, 2.1], a: [0, 0.5, 0], fov: 42, hora: 16, foto: 94 }, { desde: [-1, 1.5, -1.4], a: [0, 0.5, 0], fov: 45, hora: 11 }]
export function construye (M, { op = {}, azar }) {
  if (M.lod) return; const s = num(op, 'semilla', Math.floor(azar() * 90)); const f = mancha(s); const S = suelo(op); const h = num(op, 'alto', 1.05); const L = num(op, 'lado', 0.58) / 2; const c0 = op.color || '#9a8a72'; const falta = num(op, 'falta', -1); const E = y => L * (1 - 0.24 * y / h); const j = () => (azar() - 0.5) * 0.024
  const esq = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; M.gira('z', num(op, 'incl', 0.015), () => tinta(M, () => { M.mat('madera', c0)
    for (const [a, b] of esq) { const y = S(a * L, b * L) - 0.06; barra(M, [a * L, y, b * L], [a * E(h) + j(), h + j() * 2, b * E(h) + j()], 0.019, 0.015) }
    let n = 0; esq.forEach((A, i) => { const B = esq[(i + 1) % 4]; const u = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; const P = (q, y, o) => { const e = E(y); return [q[0] * (u[0] ? e : e * 1.04) + u[0] * o, y, q[1] * (u[1] ? e : e * 1.04) + u[1] * o] }; const o = 0.022
      for (const y of [0.2, h - 0.1]) { if (n++ === falta) continue; barra(M, P(A, y + j(), o), P(B, y + j(), o), 0.008, 0.02) }
      if (num(op, 'aspas', 1)) { barra(M, P(A, 0.24, o + 0.004), P(B, h - 0.15, o + 0.004), 0.007, 0.016, 't'); barra(M, P(B, 0.24, -o), P(A, h - 0.15, -o), 0.007, 0.016, 't') } else for (const t of [0.34, 0.66]) { const q = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; barra(M, P(q, 0.14 + j(), -0.004), P(q, h + 0.01 + j(), -0.004), 0.008, 0.017, 't') } }) }, (p, n, c) => { const y = p[1] - S(p[0], p[2]); return mez(mez(mez(c, '#a99d88', 0.75 * pasa(0.35, 0.65, f(p[0] * 2, p[1], p[2] * 2, 0.22))), '#6b5d49', 0.55 * pasa(0.45, 0.75, f(p[0] + 3, p[1] * 2, p[2], 0.13))), '#6f624d', 0.6 * pasa(0.2, 0, y)) }))
}
