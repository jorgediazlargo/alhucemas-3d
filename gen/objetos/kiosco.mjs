// Kiosco ochavado de prensa, tabacos y refrescos: zócalo de tablero verde, mostrador, revistas colgadas, estantes con botellas y paquetes, friso rotulado y tejado de cinc con remate. Inventado con el gusto de los 50; no sale en las fotos.
import { tela, doble, disco, barra, botella, bola, entre, de } from './_mueble.mjs'
export const id = 'kiosco'
export const instancia = true
const R = 1.3; const TAU = Math.PI * 2; const LADO = 2 * R * Math.tan(Math.PI / 8) // R: del centro a cada cara
export const huella = Array.from({ length: 8 }, (_, i) => [Math.sin((i + 0.5) * TAU / 8) * R / Math.cos(Math.PI / 8), Math.cos((i + 0.5) * TAU / 8) * R / Math.cos(Math.PI / 8)])
export const luces = [[0, 2.12, 0.35, 0.9], [0, 2.1, 1.75, 0.7]]
export const vistas = [{ desde: [2.2, 1.65, 4.6], a: [0, 1.5, 0], fov: 50, hora: 16 }, { desde: [-0.3, 1.6, 2.9], a: [0, 1.45, 0], fov: 55, hora: 11 }, { desde: [-4, 5, -4], a: [0, 1.4, 0], fov: 45, hora: 17 }]
const REV = [['#b23a2c', '#f0e6cc', 'ACTUALIDAD'], ['#2c5d93', '#f4efdf', 'EL SOL'], ['#e0b13c', '#26241f', 'HOLA MAR'], ['#4a7d55', '#f2ead6', 'CAMPO'], ['#f0ead8', '#9c2a22', 'DEPORTE'], ['#7c3f63', '#f2ead6', 'MODAS'], ['#e8e2d0', '#23211e', 'DIARIO'], ['#cf7a35', '#fff6df', 'TEBEO']]
export function construye (M, { azar }) {
  const V = '#3f6b54'; const V2 = '#345a47'; const CR = '#efe6cd'; const w = LADO / 2; const H = 2.3
  const cara = (i, f) => M.en(0, 0, 0, i * TAU / 8, () => M.en(0, 0, R, 0, f)); const lej = M.lod
  if (lej) {
    M.mat('madera', V).torno([[R * 1.08, 0], [R * 1.08, 1.05]], 16, { desde: TAU / 16 })
    for (let i = 0; i < 8; i++) cara(i, () => { const a = i === 0; M.mat(a || i === 1 || i === 7 ? 'liso' : 'madera', a ? '#4a3d2c' : i === 1 || i === 7 ? '#a58a5e' : V).cuad([-w, 1.05, 0], [w, 1.05, 0], [w, H, 0], [-w, H, 0]) })
  } else {
    M.mat('hormigon', '#b9b2a4').torno([[R * 1.13, -0.3], [R * 1.13, 0.1], [R * 1.08, 0.1]].map(p => p), 8, { desde: TAU / 16 })
    for (let i = 0; i < 8; i++) cara(i, () => {
      M.mat('madera', V).cuad([-w, 0.08, 0], [w, 0.08, 0], [w, 1.05, 0], [-w, 1.05, 0]); M.mat('madera', V2); for (const s of [-1, 1]) M.caja(s * 0.25 - 0.2, 0.2, 0, s * 0.25 + 0.2, 0.92, 0.022, 't')
      M.mat('madera', CR); M.en(-w, 0, 0, -TAU / 16, () => M.caja(-0.045, 0.08, -0.045, 0.045, H, 0.035, 'ab')) // pilares de las esquinas
      if (i === 4) { M.mat('madera', V2).cuad([-w, 1.05, 0], [w, 1.05, 0], [w, H, 0], [-w, H, 0]); M.mat('madera', V).caja(-0.36, 0.1, 0.022, 0.36, 2.05, 0.05, 't'); M.mat('cromo', '#8d7440').esfera(0.28, 1.05, 0.07, 0.022, 6); return } // puerta trasera
      if (i === 3 || i === 5) { M.mat('persiana', V).cuad([-w, 1.05, 0], [w, 1.05, 0], [w, H, 0], [-w, H, 0]); return }
      if (i === 2 || i === 6) { M.mat('vidrio').cuad([-w, 1.08, -0.02], [w, 1.08, -0.02], [w, H - 0.25, -0.02], [-w, H - 0.25, -0.02]); M.mat('madera', CR); M.caja(-w + 0.04, 1.05, -0.03, w - 0.04, 1.1, 0.02, 't'); M.caja(-0.02, 1.1, -0.03, 0.02, H - 0.25, 0.015, 'tab'); M.mat('madera', V2).cuad([-w, H - 0.25, 0], [w, H - 0.25, 0], [w, H, 0], [-w, H, 0]) }
      if (i === 1 || i === 7) { // tablero de revistas
        M.mat('madera', '#9a7a4c').cuad([-w, 1.05, 0], [w, 1.05, 0], [w, H, 0], [-w, H, 0]); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const q = REV[(a * 3 + b * 2 + i) % 8]; const x = -0.3 + a * 0.3; const y = 1.27 + b * 0.36; M.mat('liso', q[0]); M.gira('x', -0.09, () => { M.caja(-0.12, -0.16, 0, 0.12, 0.16, 0.012, 'tb'); M.rotulo(q[2], 0, 0.108, 0.22, 0.075, 0.018, { letra: b % 2 ? 'palo' : 'romana', fondo: q[0], tinta: q[1], cuerpo: 0.8 }); M.mat('liso', q[1]).cuad([-0.09, -0.13, 0.017], [0.09, -0.13, 0.017], [0.09, 0.05, 0.017], [-0.09, 0.05, 0.017]); M.mat('liso', de(azar, ['#c98d63', '#6d8fa8', '#87986a', '#a8504a'])); const o = (azar() - 0.5) * 0.05; for (const [p0, p1, y0, y1] of [[0.064, 0.056, -0.13, -0.06], [0.056, 0.02, -0.06, -0.032]]) M.cuad([o - p0, y0, 0.022], [o + p0, y0, 0.022], [o + p1, y1, 0.022], [o - p1, y1, 0.022]); M.mat('liso', '#cf9a74').esfera(o, 0, 0.018, 0.03, 8, [0.85, 1.15, 0.3]) }, [x, y, 0.02]) }
      }
      if (i) return
      // ventanilla: mostrador, tarros, periódicos y dentro los estantes
      M.mat('madera', '#8a6238').caja(-w + 0.02, 1.02, -0.3, w - 0.02, 1.07, 0.24); for (const s of [-0.36, 0.36]) barra(M, [s, 0.8, 0.02], [s, 1.02, 0.2], 0.014, 0.014, 't')
      for (let k = 0; k < 3; k++) { M.mat('liso', ['#ebe5d4', '#ddd6c4', '#e6dfcc'][k]).caja(-0.45 + k * 0.012, 1.07 + k * 0.022, -0.08, -0.17 + k * 0.012, 1.09 + k * 0.022, 0.2, 'b') } M.gira('x', -Math.PI / 2, () => M.rotulo('DIARIO', 0, 0.09, 0.25, 0.085, 0, { letra: 'romana', fondo: '#e6dfcc', tinta: '#23211e' }), [-0.286, 1.14, 0.1])
      for (const [x, c] of [[0.1, '#c94f3a'], [0.24, '#e0b13c'], [0.38, '#7ea35a']]) { M.en(x, 1.07, 0.08, 0, () => { M.mat('liso', c).torno([[0.045, 0.004], [0.05, 0.1]], 8); M.mat('vidrio', '#5f7075').torno([[0.05, 0.1], [0.05, 0.13], [0.035, 0.15]], 8); M.mat('cromo', '#b9bbb5').torno([[0.042, 0.15], [0.042, 0.17], [0, 0.175]], 8) }) } // caramelos
    })
    // interior
    M.mat('liso', '#7d6a4a'); for (let i = 3; i <= 5; i++) M.en(0, 0, 0, i * TAU / 8, () => M.cuad([w, 1, R - 0.3], [-w, 1, R - 0.3], [-w, H, R - 0.3], [w, H, R - 0.3])); M.mat('liso', '#5b4a35'); disco(M, 0, 1, 0, R * 0.98, 8)
    for (let k = 0; k < 3; k++) { const y = 1.24 + k * 0.32; M.mat('madera', '#a88452').caja(-0.52, y - 0.02, -0.98, 0.52, y, -0.76, 'tid'); for (let j = 0; j < 9; j++) { const x = -0.44 + j * 0.11; if ((k + (j > 4 ? 1 : 0)) % 2) botella(M, x, y, -0.86, de(azar, ['#6b2f14', '#2f5230', '#c77a2a', '#7c1f1a']), 0.23, 0.032); else { const h = entre(azar, 0.09, 0.2); M.mat('liso', de(azar, ['#b23a2c', '#e8dcc0', '#2c5d93', '#e0b13c', '#4a7d55'])).caja(x - 0.045, y, -0.92, x + 0.045, y + h, -0.8, 'bt') } } }
  }
  // cornisa, friso y tejado
  M.mat('madera', CR).torno(lej ? [[R * 1.12, H], [R * 1.18, H + 0.34]] : [[R * 1.05, H - 0.02], [R * 1.16, H], [R * 1.16, H + 0.32], [R * 1.26, H + 0.36], [R * 1.26, H + 0.4]], lej ? 16 : 8, { desde: TAU / 16 })
  if (!lej) { M.mat('madera', '#d8cba8'); M.poligono(Array.from({ length: 8 }, (_, i) => [Math.sin((i + 0.5) * TAU / 8) * R * 1.16, Math.cos((i + 0.5) * TAU / 8) * R * 1.16]), H, true) }
  const L = ['REFRESCOS', 'TABACOS', null, null, null, null, null, 'PRENSA']; const rf = R * 1.16 * Math.cos(Math.PI / 8) + 0.012; if (!lej) L.forEach((t, i) => t && M.en(0, 0, 0, i * TAU / 8, () => M.rotulo(t, 0, H + 0.16, 0.98, 0.25, rf, { letra: 'deco', fondo: '#345a47', tinta: '#f3e8c8', marco: '#d8b25a', cuerpo: 0.62 }))); else { M.mat('liso', '#345a47'); M.cuad([-0.5, H + 0.05, 1.5], [0.5, H + 0.05, 1.5], [0.5, H + 0.28, 1.5], [-0.5, H + 0.28, 1.5]); M.mat('tela', '#d08672'); doble(M, [-0.58, H - 0.3, R + 0.72], [0.58, H - 0.3, R + 0.72], [0.58, H - 0.03, R + 0.04], [-0.58, H - 0.03, R + 0.04]) }
  M.mat('metal', '#8d9a98').torno(lej ? [[R * 1.24, H + 0.34], [0.5, H + 0.75], [0, H + 1.05]] : [[R * 1.27, H + 0.4], [R * 0.85, H + 0.55], [R * 0.45, H + 0.76], [0.14, H + 1.02]], lej ? 16 : 8, { desde: TAU / 16 })
  if (lej) return; M.mat('metal', '#77837f'); for (let i = 0; i < 8; i++) M.en(0, 0, 0, (i + 0.5) * TAU / 8, () => M.tubo([[0, H + 0.405, R * 1.265], [0, H + 0.56, R * 0.85], [0, H + 0.77, R * 0.45], [0, H + 1.03, 0.14]], 0.014, 3)); M.mat('metal', V2).torno([[0.15, H + 1], [0.16, H + 1.06], [0.06, H + 1.12], [0.09, H + 1.2], [0.03, H + 1.29], [0, H + 1.46]], 8)
  // toldillo de la ventanilla
  M.en(0, 0, R * 1.02, 0, () => { tela(M, (u, v) => [(u * 2 - 1) * (w + 0.05), H - 0.22 + 0.19 * v, 0.68 * (1 - v) + 0.04], 8, 2, i => i % 2 ? CR : '#b5482f'); tela(M, (u, v) => [(u * 2 - 1) * (w + 0.05), H - 0.34 + 0.12 * v, 0.725], 8, 1, i => i % 2 ? '#b5482f' : CR); M.mat('metal', '#6d6a62'); for (const s of [-1, 1]) M.tubo([[s * w, 1.75, 0.02], [s * w, H - 0.23, 0.71]], 0.009, 4) })
  void bola
}
