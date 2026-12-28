// Buzón de columna de fundición. No sale en las fotos: es el tipo español de columna que dejó el Protectorado, repintado por los Correos marroquíes, que en 1965 ya llevan el servicio (de ahí el amarillo y la chapa en árabe y francés).
// op: gasto 0-1, incl (vuelco, rad), color, semilla
import { tinta, corta, mancha, mez, pasa, luz, suelo, num, clavo } from './_viejo.mjs'
export const id = 'buzon'
export const instancia = true
export const huella = [[-0.24, -0.24], [0.24, -0.24], [0.24, 0.24], [-0.24, 0.24]]
export const vistas = [{ desde: [1.1, 1.6, 2.1], a: [0, 0.75, 0], fov: 46, hora: 16 }, { desde: [-0.5, 1.5, 1.1], a: [0, 1.0, 0], fov: 50, hora: 11 }, { desde: [-1.4, 1.5, -1.6], a: [0, 0.75, 0], fov: 46, hora: 11 }]
const TAU = Math.PI * 2
export function construye (M, { op = {}, azar }) {
  const A = op.color || '#c99b34'; const N = '#33322e'; const S = suelo(op); const g = num(op, 'gasto', 0.5); const s = num(op, 'semilla', Math.floor(azar() * 90)); const f = mancha(s); const f2 = mancha(s + 6); const R = 0.205
  M.gira('z', num(op, 'incl', 0.012), () => {
    if (M.lod) { M.mat('metal', N).torno([[0.24, -0.15], [0.22, 0.2]], 12); M.mat('metal', luz(A, 0.95)).torno([[0.205, 0.2], [0.205, 1.24], [0.25, 1.29], [0, 1.46]], 12); M.mat('liso', '#1c1b19').caja(-0.12, 1.07, 0.17, 0.12, 1.12, 0.215, 'tb'); return }
    const P = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r]; const Q = (a0, a1, r0, y0, r1, y1, ny) => { const n = a => ny !== undefined ? [Math.sin(a) * Math.sqrt(1 - ny * ny), ny, Math.cos(a) * Math.sqrt(1 - ny * ny)] : [Math.sin(a), 0, Math.cos(a)]; M.cuad(P(a0, r0, y0), P(a1, r0, y0), P(a1, r1, y1), P(a0, r1, y1), { ns: [n(a0), n(a1), n(a1), n(a0)], uv: [[a0 * R, y0], [a1 * R, y0], [a1 * R, y1], [a0 * R, y1]] }) }
    const arco = (a, b, n, k) => { for (let i = 0; i < n; i++) k(a + (b - a) * i / n, a + (b - a) * (i + 1) / n) }
    const AP = 0.68; const Y0 = 0.29; const Y1 = 0.87; const BO = 0.52; const B0 = 1.07; const B1 = 1.115 // puerta y boca
    const viejo = (p, n, c) => { const y = p[1] - S(p[0], p[2]); const sol = 0.5 + 0.5 * Math.max(0, n[1]); let q = mez(c, '#d9bd76', 0.12 + 0.35 * f2(p[0], p[1] * 0.6, p[2], 0.35) * sol); q = mez(q, '#7d6636', 0.4 * pasa(0.45, 0.75, f(p[0] * 3, p[1] * 0.4, p[2] * 3, 0.16))); return mez(q, '#6d5a40', 0.55 * pasa(0.42, 0.15, y) + 0.12) }
    // lo que está pintado de amarillo
    const pintado = () => tinta(M, () => {
      M.mat('metal', A); M.torno([[0.22, 0.2], [R + 0.004, 0.235], [R, 0.25], [R, 0.9], [R + 0.014, 0.915], [R + 0.014, 0.94], [R, 0.955], [R, 1.225]], 9, { arco: TAU - 2 * AP, desde: AP })
      arco(-AP, AP, 3, (a, b) => { Q(a, b, 0.22, 0.2, R + 0.004, 0.235, 0.4); Q(a, b, R + 0.004, 0.235, R, Y0 - 0.011); Q(a, b, R, Y1 + 0.011, R, 0.9); Q(a, b, R, 0.9, R + 0.014, 0.915, -0.6); Q(a, b, R + 0.014, 0.915, R + 0.014, 0.94); Q(a, b, R + 0.014, 0.94, R, 0.955, 0.6); Q(a, b, R, 0.955, R, B0 - 0.03); Q(a, b, R, B1 + 0.035, R, 1.225) })
      for (const q of [-1, 1]) { const [a, b] = q < 0 ? [-AP, -BO] : [BO, AP]; Q(a, b, R, B0 - 0.03, R, B1 + 0.035) }
      // labio y visera de la boca, de fundición
      arco(-BO - 0.06, BO + 0.06, 5, (a, b) => { Q(a, b, 0.262, B1 + 0.006, R, B1 + 0.042, 0.75); Q(a, b, 0.262, B1 - 0.002, 0.262, B1 + 0.006); Q(b, a, 0.262, B1 - 0.002, R - 0.03, B1 + 0.012, -0.9); Q(a, b, R, B0 - 0.034, 0.228, B0 - 0.018, -0.5); Q(a, b, 0.228, B0 - 0.018, 0.222, B0, 0.6); Q(a, b, 0.222, B0, R - 0.05, B0 - 0.012, 0.95) })
      // hoja de la puerta, algo saliente, con su canto y un tablero rehundido
      const r = R + 0.005; arco(-AP + 0.045, AP - 0.045, 4, (a, b) => { Q(a, b, R - 0.012, Y0, r, Y0 + 0.004, -0.6); Q(a, b, r, Y0 + 0.004, r, Y0 + 0.05); Q(a, b, r, Y0 + 0.05, r - 0.007, Y0 + 0.06, 0.6); Q(a, b, r - 0.007, Y0 + 0.06, r - 0.007, Y1 - 0.06); Q(a, b, r - 0.007, Y1 - 0.06, r, Y1 - 0.05, -0.6); Q(a, b, r, Y1 - 0.05, r, Y1 - 0.004); Q(a, b, r, Y1 - 0.004, R - 0.012, Y1, 0.6) })
      for (const y of [Y0 + 0.09, Y1 - 0.13]) M.en(0, y, 0, -AP + 0.02, () => { M.cilindro(0, 0, R + 0.004, 0.012, 0.075, 0.012, 6); M.caja(0.008, 0.015, R - 0.005, 0.085, 0.06, R + 0.009, 'tb') }) // bisagras con su pala
      M.torno([[R, 1.225], [0.236, 1.25], [0.25, 1.262], [0.25, 1.285], [0.185, 1.35], [0.1, 1.395], [0.032, 1.418], [0.042, 1.45], [0.03, 1.475], [0, 1.482]], 12)
    }, viejo)
    const salta = p => { const y = p[1] - S(p[0], p[2]); const a = Math.abs(Math.atan2(p[0], p[2])); const boca = pasa(0.1, 0.02, Math.abs(p[1] - (B0 - 0.02))) * pasa(0.75, 0.4, a); return f(p[0], p[1] * 0.8, p[2], 0.075) - 0.9 + g * 0.3 + 0.2 * pasa(0.45, 0.2, y) + 0.26 * boca + 0.13 * pasa(0.02, 0.005, Math.abs(p[1] - 1.274)) }
    corta(M, pintado, salta, 'metal', p => mez(mez('#4b3a2e', '#7a4d31', f2(p[0], p[1], p[2], 0.05)), '#77715f', 0.4 * pasa(0.5, 0.7, f(p[0], p[1], p[2], 0.03))), { fino: 0.11, tope: 1 })
    // junta de la puerta: un hueco de verdad, más hondo que la hoja
    M.mat('liso', '#171411'); arco(-AP, AP, 4, (a, b) => { Q(a, b, R - 0.014, Y0 - 0.013, R - 0.014, Y0 + 0.006); Q(a, b, R - 0.014, Y1 - 0.006, R - 0.014, Y1 + 0.013) }); for (const q of [-AP - 0.12, AP - 0.12]) Q(q, q + 0.24, R - 0.0155, Y0 - 0.01, R - 0.014, Y1 + 0.01)
    arco(-BO - 0.3, BO + 0.3, 4, (a, b) => Q(a, b, R - 0.05, B0 - 0.07, R - 0.03, B1 + 0.07)) // fondo de la boca
    // basa negra, sucia, con su reborde de mortero en la acera
    tinta(M, () => { M.mat('metal', N).torno([[0.25, 0.03], [0.243, 0.1], [0.226, 0.135], [0.226, 0.185], [0.216, 0.2]], 12); M.mat('hormigon', '#a59b88'); const m = 11; for (let i = 0; i < m; i++) { const a = i / m * TAU; const b = (i + 1) / m * TAU; const r = t => 0.29 + 0.035 * f(Math.sin(t) * 2, 0, Math.cos(t) * 2, 0.7); const h = t => S(Math.sin(t) * 0.3, Math.cos(t) * 0.3); const y0 = t => h(t) - 0.03; const y1 = t => Math.max(h(t) + 0.018, -0.02); M.cuad(P(a, r(a), y0(a)), P(b, r(b), y0(b)), P(b, 0.262, y1(b)), P(a, 0.262, y1(a)), { ns: [P(a, 0.6, 0.8), P(b, 0.6, 0.8), P(b, 0.3, 0.95), P(a, 0.3, 0.95)] }); M.cuad(P(a, 0.262, y1(a)), P(b, 0.262, y1(b)), P(b, 0.246, 0.05), P(a, 0.246, 0.05)) } }, (p, n, c) => mez(c, '#8d7f66', (Math.hypot(p[0], p[2]) > 0.252 ? 0.25 : 0.2 + 0.5 * pasa(0.13, 0.03, p[1])) * (0.6 + 0.7 * f(p[0], p[1], p[2], 0.09))))
    // cerradura, horario y chapa
    M.mat('metal', '#8d7a4c'); M.en(0, 0.6, 0, AP - 0.17, () => { clavo(M, 0, 0, R + 0.004, 0.018, 0.008, 7, 'z'); M.mat('liso', '#16130f').caja(-0.003, -0.009, R + 0.009, 0.003, 0.004, R + 0.0125, 'tb') })
    M.mat('metal', '#9a917c').caja(-0.066, 0.62, 0.17, 0.066, 0.79, R + 0.004, 't'); M.rotulo('LEVÉES\n10 h · 17 h\nالجمع', 0, 0.705, 0.122, 0.16, R + 0.0085, { letra: 'maquina', fondo: '#d9d1ba', tinta: '#3a372f', cuerpo: 0.62 })
    M.mat('metal', '#23304a').caja(-0.095, 0.972, 0.17, 0.095, 1.03, R + 0.005, 't'); M.rotulo('بريد  POSTES', 0, 1.001, 0.18, 0.048, R + 0.0095, { letra: 'palo', fondo: '#263553', tinta: '#e6dcc0', cuerpo: 0.85 })
  })
}
