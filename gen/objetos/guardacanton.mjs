// Guardacantones en esquinas de calles estrechas, contra las ruedas de los carros: 0 de piedra encalada a medias, 1 de fundición. Costumbre corriente; en las fotos no se distingue ninguno. Se arrima a la esquina por -z. op: alto, incl, semilla
import { tinta, deforma, mancha, mez, pasa, suelo, num } from './_viejo.mjs'
import { variante } from './_mueble.mjs'
export const id = 'guardacanton'
export const instancia = true
export const variantes = 2
export const huella = [[-0.17, -0.17], [0.17, -0.17], [0.17, 0.17], [-0.17, 0.17]]
export const vistas = [{ desde: [0.9, 1.4, 1.4], a: [0, 0.3, 0], fov: 40, hora: 16 }, { desde: [-1, 1.2, 0.9], a: [0, 0.3, 0], fov: 42, hora: 11 }]
export function construye (M, { op = {}, azar }) {
  if (M.lod) return; const v = variante(op, 2); const s = num(op, 'semilla', Math.floor(azar() * 90)); const f = mancha(s); const f2 = mancha(s + 5); const S = suelo(op); const h = num(op, 'alto', v ? 0.52 : 0.6); const b = Math.min(0, S(0.16, 0), S(-0.16, 0), S(0, 0.16), S(0, -0.16)) - 0.06
  M.gira('x', num(op, 'incl', -0.06), () => {
    if (v) { tinta(M, () => M.mat('metal', '#454440').torno([[0.15, b], [0.145, 0.05], [0.105, 0.075], [0.095, h * 0.8], [0.08, h * 0.93], [0.045, h * 0.99], [0, h]], 9), (p, n, c) => mez(mez(mez(c, '#8a8579', 0.55 * pasa(0.4, 0.7, f(p[0], p[1], p[2], 0.12)) * (p[2] > 0 ? 1 : 0.3)), '#74492f', 0.6 * pasa(0.48, 0.7, f2(p[0], p[1], p[2], 0.1)) + 0.4 * pasa(0.12, 0, p[1])), '#8b7e67', 0.35 * pasa(0.08, 0, p[1]))); return }
    const P = '#93846c'; tinta(M, () => deforma(M, () => M.mat('cal', '#e6dfcf').torno([[0.172, b], [0.17, 0.1], [0.163, h * 0.34], [0.15, h * 0.56], [0.13, h * 0.8], [0.085, h * 0.95], [0, h]], 9), p => { const k = 1 + 0.34 * (f(p[0] * 2, p[1] * 1.5, p[2] * 2, 0.2) - 0.45); return [p[0] * k, p[1], p[2] * k] }), (p, n, c) => { const y = p[1] - S(0, 0); const pie = pasa(h * 0.42, 0.04, y); const golpe = pasa(0, 0.12, p[2]) * pasa(0.5, 0.72, f2(p[0] * 2, p[1], p[2] * 2, 0.17)) * pasa(h, h * 0.7, y); return mez(mez(mez(c, '#b7ab93', 0.7 * f(p[0], p[1], p[2], 0.2)), P, Math.min(1, 0.75 * pie * (0.5 + f2(p[0], 1, p[2], 0.15)) + 0.8 * golpe)), '#6f6450', 0.45 * pasa(0.1, -0.01, y)) }) // la cal se ha ido por el pie y donde rozan las ruedas
  })
}
