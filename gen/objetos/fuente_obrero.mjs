// Fuente del Barrio Obrero (foto 144): pilón de obra en estrella de ocho puntas, abocinado, con losa blanca volada; en medio, pilar que se estrecha y acaba en punta, con un cuerpo de esquinas redondeadas abajo y un caño en cada cara.
// El escudo de la foto lleva unas iniciales que no se leen bien: aquí queda sólo su silueta en relieve.
export const id = 'fuente_obrero'
export const instancia = true
export const huella = [[-1.05, -1.05], [1.05, -1.05], [1.05, 1.05], [-1.05, 1.05]]
export const vistas = [{ desde: [1.75, 1.6, 2.3], a: [0, 1.02, 0], fov: 46, hora: 16.5, foto: 144 }, { desde: [2.2, 1.7, -1.4], a: [0, 0.7, 0], fov: 50, hora: 11 }, { desde: [-0.9, 1.75, 1.1], a: [0, 0.75, 0], fov: 60, hora: 11 }]
const CAL = '#f4f0e6'; const TAU = Math.PI * 2
// planta: cuatro caras anchas, paralelas a las del pilar, y en cada esquina un ángulo metido hacia dentro. r = distancia de cada cara al centro
const planta = r => { const p = []; for (let i = 0; i < 4; i++) { const a = -i * TAU / 4; const f = (d, l) => [Math.sin(a) * d + Math.cos(a) * l, Math.cos(a) * d - Math.sin(a) * l]; p.push(f(r, r * 0.6), f(r, -r * 0.6), f(r * 0.69, -r * 0.69)) } return p } // de +x a -x visto de frente
export function construye (M) {
  const lej = M.lod; const anillo = (r0, y0, r1, y1, dentro) => { const a = planta(r0); const b = planta(r1); const n = a.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; const q = [[a[j][0], y0, a[j][1]], [a[i][0], y0, a[i][1]], [b[i][0], y1, b[i][1]], [b[j][0], y1, b[j][1]]]; const l = Math.hypot(a[i][0] - a[j][0], a[i][1] - a[j][1]); const h = Math.hypot(y1 - y0, r1 - r0); const uv = [[0, y0], [l, y0], [l, y0 + h], [0, y0 + h]]; if (dentro) M.cuad(q[1], q[0], q[3], q[2], { uv: [uv[1], uv[0], uv[3], uv[2]] }); else M.cuad(...q, { uv }) } }
  // basa, vaso abocinado y losa del borde
  M.mat('cal_vieja', '#e9e3d5'); if (lej) { anillo(0.8, -0.3, 0.96, 0.7); M.mat('cal', CAL); anillo(1.02, 0.7, 1.02, 0.77); anillo(1.02, 0.77, 0.8, 0.77) } else {
    anillo(0.84, -0.3, 0.84, 0.13); anillo(0.84, 0.13, 0.79, 0.16); anillo(0.79, 0.16, 0.81, 0.26); M.mat('cal_vieja', CAL); anillo(0.81, 0.26, 0.96, 0.66); M.mat('cal_vieja', '#b9b1a0'); anillo(0.96, 0.66, 0.93, 0.67); anillo(0.93, 0.67, 1.03, 0.69)
    M.mat('cal', '#faf7ef'); anillo(1.03, 0.69, 1.035, 0.745); anillo(1.035, 0.745, 1.01, 0.765); anillo(1.01, 0.765, 0.80, 0.77) }
  if (!lej) { const e = planta(0.80); const L = []; for (let i = 0; i < 12; i++) { const a = e[i]; const b = e[(i + 1) % 12]; const n = i % 3 === 0 ? 4 : 2; for (let k = 0; k < n; k++) L.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) } const R = 0.685; const c = L.map(p => { const l = Math.hypot(...p); return [p[0] / l * Math.min(R, l - 0.02), p[1] / l * Math.min(R, l - 0.02)] }); M.mat('cal', '#faf7ef'); for (let i = 0; i < L.length; i++) { const j = (i + 1) % L.length; M.cuad([L[j][0], 0.77, L[j][1]], [L[i][0], 0.77, L[i][1]], [c[i][0], 0.768, c[i][1]], [c[j][0], 0.768, c[j][1]], { n: [0, 1, 0] }); M.mat('cal_vieja', '#cfd0c4').cuad([c[j][0], 0.768, c[j][1]], [c[i][0], 0.768, c[i][1]], [c[i][0], 0.4, c[i][1]], [c[j][0], 0.4, c[j][1]]); M.mat('cal', '#faf7ef') } } // de la estrella a la boca redonda
  M.mat('vidrio', '#44666a'); M.poligono(lej ? planta(0.86) : Array.from({ length: lej ? 8 : 24 }, (_, i) => { const n = lej ? 8 : 24; return [Math.sin(i / n * TAU) * (lej ? 0.8 : 0.672), Math.cos(i / n * TAU) * (lej ? 0.8 : 0.672)] }), lej ? 0.765 : 0.63)
  // pilar: tronco de pirámide de 1,45 m sobre el agua, con punta
  const Y0 = 0.4; const Y1 = 1.96; const Y2 = 2.22; const w = y => 0.305 - (y - 0.7) * 0.092; const cara = (f) => { for (let i = 0; i < 4; i++) M.en(0, 0, 0, i * TAU / 4, () => f(i)) }
  if (lej) { M.mat('cal', CAL); cara(() => { M.cuad([-w(0.7), 0.7, w(0.7)], [w(0.7), 0.7, w(0.7)], [w(Y1), Y1, w(Y1)], [-w(Y1), Y1, w(Y1)]); M.tri([-w(Y1), Y1, w(Y1)], [w(Y1), Y1, w(Y1)], [0, Y2, 0]) }); return }
  const g = 0.032; const yh = 1.34; const ya = 1.47 // el cuerpo de abajo sobresale y acaba en arco rebajado en cada cara
  cara(i => {
    M.mat('cal', CAL); const p = (x, y, s = 0) => [x, y, w(y) + s]; const q = [[-w(1.3), 1.3], [w(1.3), 1.3], [w(Y1), Y1], [-w(Y1), Y1]]; M.cuad(...q.map(a => p(...a))); M.tri(p(-w(Y1), Y1), p(w(Y1), Y1), [0, Y2, 0])
    const W = y => w(y) + g; const n = 9; const T = Array.from({ length: n + 1 }, (_, k) => k / n * 2 - 1); const arco = t => yh + (ya - yh) * Math.sqrt(Math.max(0, 1 - t * t * 0.98)); M.mat('cal', '#f1ece0')
    for (let k = 0; k < n; k++) { const [a, b] = [T[k], T[k + 1]]; const f = (t, y) => [t * W(y), y, W(y)]; M.cuad(f(a, Y0), f(b, Y0), f(b, 0.9), f(a, 0.9)); M.cuad(f(a, 0.9), f(b, 0.9), f(b, arco(b)), f(a, arco(a))); const h = (t, y) => [t * w(y), y + 0.02, w(y) - 0.002]; M.cuad(f(a, arco(a)), f(b, arco(b)), h(b, arco(b)), h(a, arco(a))) }
    // caño de bronce con su roseta
    M.mat('metal', '#5b4a30'); M.gira('x', Math.PI / 2 - 0.1, () => M.torno([[0.05, 0], [0.047, 0.014], [0.03, 0.02]], 10), [0, 1.12, W(1.12)]); M.tubo([[0, 1.12, W(1.12)], [0, 1.122, W(1.12) + 0.06], [0, 1.105, W(1.12) + 0.095], [0, 1.075, W(1.12) + 0.105]], 0.019, 7); M.esfera(0, 1.15, W(1.12) + 0.05, 0.017, 6); if (i % 2 === 0) M.mat('vidrio', '#a9c4c4').tubo([[0, 1.08, W(1.12) + 0.105], [0, 0.63, W(1.12) + 0.125]], 0.006, 4)
    M.mat('cal_vieja', '#c4c0ae').cuad([-0.03, 0.72, W(0.72) + 0.004], [0.03, 0.72, W(0.72) + 0.004], [0.018, 1.06, W(1.06) + 0.004], [-0.018, 1.06, W(1.06) + 0.004]) // chorreón
  })
  // escudo en relieve en la cara de delante
  M.gira('x', -Math.atan(0.092), () => { const s = [[-0.1, 0.12], [-0.1, 0], [-0.07, -0.065], [0, -0.12], [0.07, -0.065], [0.1, 0], [0.1, 0.12]]; const e = k => s.map(([x, y]) => [x * k, y * k]); M.mat('liso', '#4a4946').perfil(e(1), -0.03, 0.012); M.mat('cal', CAL).perfil(e(0.8), -0.03, 0.018); M.mat('liso', '#4a4946'); M.caja(-0.009, -0.07, 0, 0.009, 0.08, 0.023, 't'); M.caja(-0.06, 0.005, 0, 0.06, 0.021, 0.023, 't'); M.caja(-0.07, 0.155, 0, 0.07, 0.17, 0.01, 't') }, [0, 1.72, w(1.72)])
  // charco y piedras al pie
  M.mat('losa', '#aaa294'); const c = planta(1.05); const b = planta(0.8); for (let i = 0; i < 12; i++) { const j = (i + 1) % 12; M.cuad([c[j][0], 0.02, c[j][1]], [c[i][0], 0.02, c[i][1]], [b[i][0], 0.035, b[i][1]], [b[j][0], 0.035, b[j][1]]) }
}
