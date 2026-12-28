// Bancos: 0 de obra con respaldo y frente de azulejo, 1 de fundición y listones de madera pintada (patas en S con arco entre los pies, como los de la foto 23), 2 de obra encalado y liso con tres pies (foto 155, junto al templete; foto 48). Se sienta uno mirando a +z.
// Asiento: canto de arriba a 0,46 m y de z -0,18 a 0,247 (hay gente sentada puesta por coordenadas: no moverlo).
// op: color (pintura), gasto 0-1 (desgaste), roto (qué listón está partido, 0-6), semilla
import { variante, azulejos } from './_mueble.mjs'
import { tinta, corta, bloque, colada, clavo, mellas, mancha, mez, pasa, luz, suelo, num } from './_viejo.mjs'
export const id = 'banco'
export const instancia = true
export const variantes = 3
export const huella = [[-0.95, -0.35], [0.95, -0.35], [0.95, 0.35], [-0.95, 0.35]]
export const vistas = [{ desde: [1.5, 1.55, 2.6], a: [0, 0.4, 0], fov: 48, hora: 16, foto: 23 }, { desde: [-1.6, 1.3, -2], a: [0, 0.4, 0], fov: 50, hora: 11 }, { desde: [0.9, 1.2, 1.1], a: [0.35, 0.4, 0], fov: 50, hora: 17.5 }]
const MADERA = '#a89c88'; const OXIDO = '#6b4631'
function listones (M, op, azar) {
  const s = num(op, 'semilla', 3); const g = num(op, 'gasto', 0.55); const col = op.color || '#6f8a68'; const roto = num(op, 'roto', -1); const S = suelo(op); const H = '#3a4240'
  const L = [[0.43, 0.2], [0.445, 0.09], [0.44, -0.02], [0.43, -0.13]]; const R = [[0.54, -0.2], [0.67, -0.235], [0.8, -0.275]]
  if (M.lod) { // el mismo tono medio que de cerca
    M.mat('madera', mez(col, MADERA, g * 0.35)); M.caja(-0.9, 0.42, -0.18, 0.9, 0.455, 0.25, 'id'); M.gira('x', -0.27, () => M.caja(-0.9, 0.1, -0.012, 0.9, 0.4, 0.012, 'idb'), [0, 0.42, -0.19]); M.mat('metal', H); for (const x of [-0.7, 0.7]) M.caja(x - 0.02, Math.min(S(x, 0), 0), -0.2, x + 0.02, 0.42, 0.2, 'abft'); return
  }
  const f = mancha(s); const f2 = mancha(s + 4); const sent = x => Math.max(0, 1 - Math.abs(Math.abs(x) - 0.42) / 0.34) // donde se sienta la gente
  const pin = (p, i, k = 1) => luz(mez(mez(col, '#c3c4ae', 0.08 + 0.34 * f2(p[0] * 0.5 + i, i * 2, p[2], 0.3)), MADERA, 0.55 * g * sent(p[0]) * pasa(0.35, 0.7, f(p[0] * 0.8, i, p[2], 0.2))), k); const mad = i => p => mez(MADERA, '#73695b', f(p[0] * 0.4, i * 3 + p[1], p[2] * 3, 0.05) * 1.1)
  // la pintura falta en los cantos y donde se roza: bocados largos, a lo largo de la veta
  const roces = (x0, x1, n, h) => mellas(azar, x0, x1, n, [0.05, 0.34], [0.003, h]).map(q => { const k = 0.35 + 0.9 * sent((q.a + q.b) / 2); return { ...q, u: 0.003 + q.u * k * (0.4 + g), v: 0.003 + q.v * 0.22 } })
  L.forEach(([y, z], i) => { const dz = (azar() - 0.5) * 0.007; const x0 = -0.92 + azar() * 0.012; const x1 = 0.92 - azar() * 0.012; const w = 0.0465 - azar() * 0.002; const X1 = roto === i ? 0.34 : x1
    M.en(0, y, z + dz, (azar() - 0.5) * 0.004, () => M.gira('x', (i === 0 ? 0.05 : 0) + (azar() - 0.5) * 0.03, () => { M.mat('madera'); bloque(M, x0, -0.015, -w, X1, 0.015, w, { k: 0.007, n: 2, kb: 0, sin: 'b', liso: 1, m: { af: roces(x0, X1, i === 0 ? 4 : 1, i === 0 ? 0.06 : 0.04), at: roces(x0, X1, 1, 0.02) }, col: p => pin(p, i, 0.84 + 0.16 * pasa(-0.015, 0.012, p[1])), pel: ['madera', mad(i)] })
      if (roto === i) { M.mat('madera', MADERA); const p = [[0.34, -w], [0.47, -w * 0.4], [0.39, 0], [0.55, w * 0.55], [0.34, w]]; for (let j = 0; j < 4; j++) M.cuad([p[j][0], -0.013, p[j][1]], [p[j + 1][0], -0.013, p[j + 1][1]], [p[j + 1][0], 0.012, p[j + 1][1]], [p[j][0], 0.012, p[j][1]]); M.poligono(p, 0.0125) } })) }) // astillado
  R.forEach(([y, z], i) => { const x0 = -0.92 + azar() * 0.012; const x1 = 0.92 - azar() * 0.012; M.gira('x', -0.27 + (azar() - 0.5) * 0.03, () => { M.mat('madera'); bloque(M, x0, -0.048, -0.013, x1, 0.048, 0.013, { k: 0.007, n: 2, kb: 0, liso: 1, m: { af: roces(x0, x1, i === 2 ? 3 : 1, 0.018).map(q => ({ ...q, u: 0.003, v: q.u })) }, col: p => pin(p, i + 7, 0.95), pel: ['madera', mad(i + 5)] }) }, [0, y, z]) })
  // tres pies de fundición: S con nervio en el canto que se ve, arco entre los dos pies y uñas atornilladas al suelo
  const w = 0.015; const t = 0.017; const NER = [[-w, -t * 0.45], [0, -t], [w, -t * 0.45], [w * 0.8, t], [-w * 0.8, t]]; const PLE = [[-w, -t], [w, -t], [w, t], [-w, t]]
  tinta(M, () => { M.mat('metal', H); for (const x of [-0.72, 0, 0.72]) { const d = S(x, 0.29); const a = S(x, -0.33); const e = x ? 1 : 0; const m = (a + d) / 2
    colada(M, [[x, d + 0.008, 0.318], [x, d + 0.035, 0.272], [x, 0.13 + d * 0.6, 0.206], [x, 0.29 + d * 0.2, 0.18], [x, 0.41, 0.222], [x, 0.4, -0.14], [x, 0.47, -0.205], [x, 0.868, -0.322]], e ? NER : PLE, { esc: i => i === 0 ? [1.9, 0.5] : i === 1 ? [1.3, 1] : i < 3 ? [1, 0.95] : i < 5 ? [1, 0.8] : [1, 0.55] })
    colada(M, [[x, a + 0.008, -0.352], [x, a + 0.035, -0.305], [x, 0.17 + a * 0.6, -0.195], [x, 0.405, -0.13]], PLE, { esc: i => i === 0 ? [1.9, 0.5] : i === 1 ? [1.3, 0.9] : [0.9, 0.7] })
    if (e) { colada(M, [[x, d + 0.03, 0.262], [x, 0.12 + m, 0.09], [x, 0.12 + m, -0.13], [x, a + 0.03, -0.292]], PLE, { esc: i => i % 3 ? [0.8, 0.55] : [1, 0.9] })
      colada(M, [[x, 0.415, 0.225], [x, 0.555, 0.268], [x, 0.635, 0.2], [x, 0.63, -0.03], [x, 0.6, -0.24]], PLE, { esc: i => i < 2 ? [0.8, 0.6] : [1.15, 0.45] }) }
  } }, (p, n, c) => { const y = p[1] - S(p[0], p[2]); return mez(mez(mez(c, '#77796f', 0.4 * f(p[0] * 3, p[1], p[2], 0.1)), OXIDO, 0.55 * pasa(0.1, 0, y) + 0.4 * pasa(0.5, 0.75, f2(p[0], p[1], p[2], 0.1))), '#8b7f68', 0.4 * pasa(0.05, 0, y)) })
  M.mat('metal', '#5b4e44'); for (const x of [-0.72, 0.72]) { for (const [y, z] of L) clavo(M, x, y + 0.0145, z, 0.011, 0.006, 4); for (const [y, z] of R) clavo(M, x, y - 0.004, z + 0.0125, 0.011, 0.006, 4, 'z') }
}
function obra (M, op, azar) {
  const s = num(op, 'semilla', 5); const g = num(op, 'gasto', 0.5); const S = suelo(op); const cal = '#f1ebdd'; const f = mancha(s); const f2 = mancha(s + 9)
  const pies = [-0.75, 0, 0.75].map(x => ({ x, y: Math.min(S(x, -0.17), S(x, 0.17), 0) - 0.12 }))
  if (M.lod) { M.mat('cal', '#e6decd'); for (const q of [pies[0], pies[2]]) M.caja(q.x - 0.12, q.y, -0.17, q.x + 0.12, 0.38, 0.17, 'ba'); M.mat('hormigon', '#d9d1c1').caja(-0.95, 0.38, -0.23, 0.95, 0.46, 0.23, ''); return }
  const sucio = (p, c) => { const y = p[1] - S(p[0], p[2]); const n = f(p[0], p[1], p[2], 0.14); return mez(mez(mez(c, '#b9ae97', 0.5 * pasa(0.2, 0, y + (n - 0.5) * 0.1)), '#77805a', 0.5 * pasa(0.13, 0.01, y) * pasa(0.45, 0.65, f2(p[0], p[1], p[2], 0.2))), '#cfc4ad', 0.4 * pasa(0.5, 0.7, n)) }
  // pies de fábrica encalada, algo más anchos abajo, con las esquinas romas y la cal saltada
  for (const q of pies) { const w = 0.105 + azar() * 0.012; const Y = [q.y, 0.1, 0.24, 0.384]; const k = 0.022; const pl = e => { const a = w + e; const b = 0.165 + e; return [[-a, b - k], [-a + k, b], [a - k, b], [a, b - k], [a, -b + k], [a - k, -b], [-a + k, -b], [-a, -b + k]] }; const N = [[-1, 0, 0.3], [-0.3, 0, 1], [0.3, 0, 1], [1, 0, 0.3], [1, 0, -0.3], [0.3, 0, -1], [-0.3, 0, -1], [-1, 0, -0.3]].map(n => n.map(v => v / 1.044))
    M.en(q.x, 0, 0, (azar() - 0.5) * 0.05, () => corta(M, () => tinta(M, () => { M.mat('cal', cal); for (let i = 0; i < 3; i++) { const A = pl(0.018 - i * 0.006); const B = pl(0.012 - i * 0.006); for (let j = 0; j < 8; j++) { const n = (j + 1) % 8; M.cuad([A[j][0], Y[i], A[j][1]], [A[n][0], Y[i], A[n][1]], [B[n][0], Y[i + 1], B[n][1]], [B[j][0], Y[i + 1], B[j][1]], { ns: [N[j], N[n], N[n], N[j]] }) } } }, (p, n, c) => sucio([p[0] + q.x, p[1], p[2]], c)), (p) => f(p[0] + q.x, p[1] * 1.2, p[2], 0.1) - 0.97 + g * 0.34 + 0.16 * pasa(0.2, 0.02, p[1] - S(q.x, p[2])), 'hormigon', p => sucio([p[0] + q.x, p[1], p[2]], '#a89a83'), { fino: 0.17, tope: 1 })) }
  // losa volada: canto redondeado, desportillado y con la cal comida donde se sientan
  const L = { af: mellas(azar, -0.93, 0.93, 3 + Math.round(g * 5), [0.03, 0.17], [0.008, 0.032]), at: mellas(azar, -0.93, 0.93, 2, [0.03, 0.12], [0.006, 0.022]), bf: mellas(azar, -0.93, 0.93, 3, [0.03, 0.1], [0.006, 0.02]) }
  const losa = () => bloque(M, -0.95, 0.38, -0.23, 0.95, 0.46, 0.23, { k: 0.01, n: 5, m: L, col: p => mez(mez('#e9e1d0', '#a59a84', 1.1 * pasa(0.35, 0.75, f(p[0], p[1], p[2], 0.35)) * 0.6), '#a99d87', p[1] < 0.39 ? 0.5 : 0), pel: ['hormigon', p => mez('#a3957f', '#7d725f', f(p[0], 0, p[2], 0.05))] })
  const calva = p => { const e = pasa(0.95, 0.4, Math.abs(p[0])); return f2(p[0] * 0.7, 0, p[2], 0.11) * 0.75 + f(p[0], 1, p[2], 0.3) * 0.45 - 0.9 + g * 0.42 * e + 0.12 * pasa(0.08, 0.22, p[2]) * e }
  M.mat('cal'); corta(M, losa, calva, 'hormigon', p => mez('#cdc3ae', '#b3a78f', f(p[0], 0, p[2], 0.08) * 1.2), { fino: 0.17, tope: 3, solo: (a, b, c) => a.m[1] > 0.9 && b.m[1] > 0.9 && c.m[1] > 0.9 })
}
export function construye (M, { op = {}, azar }) {
  const v = variante(op, 3); if (v === 1) return listones(M, op, azar); if (v === 2) return obra(M, op, azar); const cal = '#f3eee2'; const AZ = '#2f5f9e'; const BL = '#f0ede2'; const AM = '#dfb045'
  M.mat('cal', cal)
  if (M.lod) { // mismos colores que de cerca: blanco, remate y brazos azules y dos hileras de rombos
    M.caja(-0.9, 0, -0.3, 0.9, 0.86, -0.17, 'batf'); M.caja(-0.9, 0, -0.17, 0.9, 0.42, 0.24, 'batf'); M.mat('azulejo', '#b5532f').caja(-0.94, 0.42, -0.3, 0.94, 0.455, 0.275, 'bt'); M.mat('azulejo', '#e6e3da').cuad([-0.9, 0.455, -0.17], [0.9, 0.455, -0.17], [0.9, 0.86, -0.17], [-0.9, 0.86, -0.17]); M.cuad([-0.9, 0.02, 0.246], [0.9, 0.02, 0.246], [0.9, 0.42, 0.246], [-0.9, 0.42, 0.246]); M.mat('cal', cal); M.cuad([0.9, 0, -0.3], [-0.9, 0, -0.3], [-0.9, 0.86, -0.3], [0.9, 0.86, -0.3]); M.mat('azulejo', AZ).caja(-0.92, 0.855, -0.32, 0.92, 0.895, -0.15, 'b')
    for (const s of [-1, 1]) { const x = s * 0.9; M.mat('cal', cal).caja(x - 0.08, 0, -0.3, x + 0.08, 0.62, 0.02, 'bat'); M.mat('azulejo', AZ).caja(x - 0.09, 0.62, -0.34, x + 0.09, 0.65, 0.035, 'bt') }
    const R = (x, y, z, w, h, c) => M.mat('liso', c).cuad([x, y - h, z], [x + w, y, z], [x, y + h, z], [x - w, y, z]); for (let i = 0; i < 4; i++) { R(-0.6 + i * 0.4, 0.655, -0.16, 0.13, 0.11, i % 2 ? AZ : AM); R(-0.6 + i * 0.4, 0.23, 0.25, 0.13, 0.1, i % 2 ? AM : AZ) } return
  }
  M.caja(-0.9, -0.2, -0.3, 0.9, 0.05, 0.24, 'bft'); M.caja(-0.9, 0.05, -0.3, 0.9, 0.41, 0.24, 'abft'); M.cuad([0.9, -0.2, -0.3], [-0.9, -0.2, -0.3], [-0.9, 0.9, -0.3], [0.9, 0.9, -0.3]); M.cuad([-0.9, -0.2, 0.24], [0.9, -0.2, 0.24], [0.9, 0.05, 0.24], [-0.9, 0.05, 0.24])
  azulejos(M, -0.9, 0.05, 1.8, 0.36, 10, 2, 0.24, BL, [AZ, AM]) // frente
  M.mat('azulejo', '#b5532f').caja(-0.94, 0.41, -0.3, 0.94, 0.455, 0.275, 't') // asiento de baldosa roja con canto
  M.mat('cal', cal).caja(-0.9, 0.455, -0.3, 0.9, 0.86, -0.17, 'fabt'); azulejos(M, -0.8, 0.455, 1.6, 0.4, 8, 2, -0.17, [BL, '#dfe7ee'], [AZ, AM]); M.mat('azulejo', AZ); for (const s of [-0.9, 0.8]) M.cuad([s, 0.455, -0.17], [s + 0.1, 0.455, -0.17], [s + 0.1, 0.855, -0.17], [s, 0.855, -0.17]); M.caja(-0.92, 0.855, -0.32, 0.92, 0.895, -0.15, '')
  M.mat('cal', cal); for (const s of [-1, 1]) { const x = s * 0.9; M.caja(x - 0.08, -0.2, -0.33, x + 0.08, 0.62, 0.02, 'b'); M.mat('azulejo', AZ).caja(x - 0.09, 0.62, -0.34, x + 0.09, 0.65, 0.035, ''); M.mat('cal', cal) } // brazos
}
