// Buzón de columna de fundición, amarillo de correos, con bocas a la calle y rótulo en español y árabe. Sin escudo. Inventado: no sale en las fotos.
export const id = 'buzon'
export const instancia = true
export const huella = [[-0.24, -0.24], [0.24, -0.24], [0.24, 0.24], [-0.24, 0.24]]
export const vistas = [{ desde: [1.1, 1.6, 2.1], a: [0, 0.75, 0], fov: 46, hora: 16 }, { desde: [-0.5, 1.5, 1.1], a: [0, 1.1, 0], fov: 50, hora: 11 }]
export function construye (M) {
  const A = '#d9a92c'; const N = '#2b2a27'
  if (M.lod) { M.mat('metal', N).torno([[0.23, 0], [0.22, 0.2]], 12); M.mat('metal', A).torno([[0.2, 0.2], [0.2, 1.22], [0.24, 1.27], [0, 1.45]], 12); M.mat('liso', N).caja(-0.12, 1.06, 0.17, 0.12, 1.12, 0.215, 'tb'); return }
  M.mat('metal', N).torno([[0.235, -0.2], [0.235, 0.1], [0.215, 0.14], [0.215, 0.2]], 18)
  M.mat('metal', A).torno([[0.21, 0.2], [0.2, 0.23], [0.2, 0.92], [0.212, 0.935], [0.212, 0.96], [0.2, 0.975], [0.2, 1.22], [0.235, 1.25], [0.245, 1.285]], 18); M.torno([[0.245, 1.285], [0.235, 1.31], [0.17, 1.37], [0.08, 1.41], [0.035, 1.425], [0.045, 1.45], [0.03, 1.48], [0, 1.49]], 18)
  // boca con visera
  const cur = (a0, a1, y0, y1, r, n = 4) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; const b = a0 + (a1 - a0) * (i + 1) / n; const p = (t, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; const m = t => [Math.sin(t), 0, Math.cos(t)]; M.cuad(p(a, y0), p(b, y0), p(b, y1), p(a, y1), { ns: [m(a), m(b), m(b), m(a)] }) } }
  M.mat('liso', '#141312'); cur(-0.62, 0.62, 1.075, 1.115, 0.209); M.mat('metal', '#c4972a')
  for (let i = 0; i < 6; i++) { const a = -0.7 + i * 1.4 / 6; const b = a + 1.4 / 6; const p = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r]; M.cuad(p(a, 0.262, 1.105), p(b, 0.262, 1.105), p(b, 0.2, 1.15), p(a, 0.2, 1.15)); M.cuad(p(b, 0.262, 1.105), p(a, 0.262, 1.105), p(a, 0.2, 1.128), p(b, 0.2, 1.128)); M.cuad(p(a, 0.215, 1.045), p(b, 0.215, 1.045), p(b, 0.215, 1.07), p(a, 0.215, 1.07)); M.cuad(p(a, 0.215, 1.07), p(b, 0.215, 1.07), p(b, 0.2, 1.074), p(a, 0.2, 1.074)) }
  // puerta: junta oscura alrededor de un paño, cerradura, horario
  M.mat('liso', '#6d5417'); cur(-0.66, 0.66, 0.27, 0.285, 0.2045, 5); cur(-0.66, 0.66, 0.865, 0.88, 0.2045, 5); for (const s of [-0.66, 0.64]) cur(s, s + 0.02 + 0.035, 0.285, 0.865, 0.2045, 1)
  M.mat('cromo', '#8d7440').esfera(0.105, 0.6, 0.175, 0.016, 6); for (const y of [0.38, 0.76]) M.en(0, y, 0, -0.69, () => M.mat('metal', A).cilindro(0, 0, 0.205, 0.012, 0.06, 0.012, 5))
  M.mat('liso', '#efeadc').caja(-0.065, 0.63, 0.19, 0.065, 0.8, 0.206, 't'); M.rotulo('RECOGIDA\n10 h · 17 h', 0, 0.715, 0.12, 0.15, 0.212, { letra: 'palo', fondo: '#f1ecde', tinta: '#2b2a27', cuerpo: 0.55 })
  M.mat('metal', N).caja(-0.13, 1.155, 0.16, 0.13, 1.225, 0.205, 't'); M.rotulo('CORREOS  بريد', 0, 1.19, 0.25, 0.06, 0.2105, { letra: 'palo', fondo: A, tinta: '#26241f', cuerpo: 0.9 })
}
