// Farola de la Plaza del Rif: haz de ocho barras sobre basamento de tres gradas, abierto arriba en ocho brazos de palmera con campana y globo.
// Medida con las personas de la foto 145 (1,68 m) y con la línea de horizonte de la 145 y la 52: unos 6,3 m, no 8,5. Si hiciera falta otra talla, basta ALTO.
export const id = 'farola_rif'
export const ALTO = 6.3
export const huella = Array.from({ length: 16 }, (_, i) => [Math.sin(i / 16 * 6.2832) * 1.85, Math.cos(i / 16 * 6.2832) * 1.85])
export const vistas = [
  { desde: [-5, 5.6, 15], a: [-0.8, 3.1, 0], fov: 32, hora: 16, foto: 145 },
  { desde: [6, 1.65, 9], a: [0, 3.2, 0], fov: 46, hora: 11, foto: 52 },
  { desde: [0, 4.4, 3.6], a: [0, 5.3, 0], fov: 50, hora: 18 }
]
const F = 1.5 // cara de arriba del dado, donde arranca el fuste
const S = ALTO - 0.42 // boca del haz
const N = 8; const RB = 0.88 // brazos y su vuelo
const an = i => (i + 0.5) / N * Math.PI * 2
export const luces = Array.from({ length: N / 2 }, (_, i) => [Math.sin(an(i * 2)) * RB, S - 0.22, Math.cos(an(i * 2)) * RB, 1.5])

export function construye (M) {
  const lej = M.lod; const lados = lej ? 16 : 32
  const PIEDRA = '#bbb3a3'; const HIERRO = '#c9ccc6'
  // isleta y tres gradas
  M.mat('hormigon', '#c2baa9').torno(lej ? [[3.2, -0.3], [3.2, 0.14]] : [[3.2, -1], [3.2, 0.1], [3.14, 0.14], [2.95, 0.14]], lados); M.mat('losa', '#c4bcab')
  const corona = (r0, r1, y) => { const n = lej ? 16 : lados; for (let i = 0; i < n; i++) { const a = i / n * 6.28319; const b = (i + 1) / n * 6.28319; const p = (t, r) => [Math.sin(t) * r, y, Math.cos(t) * r]; M.cuad(p(a, r1), p(b, r1), p(b, r0), p(a, r0), { n: [0, 1, 0] }) } }
  corona(1.6, lej ? 3.2 : 2.95, 0.14)
  const grada = (r, y0, y1, dentro) => { M.mat('hormigon', PIEDRA).torno(lej ? [[r, y0], [r, y1]] : [[r, y0], [r, y1 - 0.07], [r + 0.03, y1 - 0.06], [r + 0.03, y1 - 0.015], [r + 0.01, y1]], lados); M.mat('hormigon', '#cdc6b6'); corona(dentro, r + 0.01, y1) }
  grada(1.8, 0.1, 0.58, 1.32); grada(1.38, 0.55, 1.05, 0.38)
  M.mat('hormigon', PIEDRA).torno([[0.47, 1.03], [0.43, F - 0.03], [0.41, F]], lej ? 12 : 24); corona(0, 0.41, F)
  if (!lej) { M.mat('hormigon', '#8f897c'); for (let i = 0; i < 16; i++) M.en(0, 0, 0, i / 16 * 6.2832, () => M.cuad([-0.012, 0.16, 2.95], [0.012, 0.16, 2.95], [0.012, 0.16, 1.78], [-0.012, 0.16, 1.78])) } // juntas del enlosado
  // fuste: haz de barras que se estrecha hacia arriba, con dos abrazaderas
  const rad = y => 0.192 - 0.07 * (y - F) / (S - F)
  M.mat('metal', HIERRO)
  if (lej) M.cilindro(0, F, 0, 0.16, S, 0.11, 8, { tapa: false })
  else {
    for (let i = 0; i < N; i++) M.en(0, 0, 0, an(i), () => { const g = 0.022; const [a, b] = [rad(F), rad(S)]; const q = [[-g, 1], [g, 1], [g, -1], [-g, -1]]; for (let k = 0; k < 4; k++) { const [x0, s0] = q[k]; const [x1, s1] = q[(k + 1) % 4]; M.cuad([x0, F, a + s0 * g], [x1, F, a + s1 * g], [x1, S, b + s1 * g], [x0, S, b + s0 * g]) } })
    M.mat('metal', '#a9aba3').cilindro(0, F, 0, 0.045, S, 0.035, 6, { tapa: false }) // tubo de los cables
    const aro = (y, a) => { const r = rad(y) + 0.03; M.mat('metal', HIERRO).torno([[r - 0.05, y], [r, y], [r, y + a], [r - 0.05, y + a]], 16) }
    aro(F + 0.02, 0.06); for (const t of [0.30, 0.42]) { const y = F + (S - F) * t; aro(y, 0.045); aro(y + 0.13, 0.045); for (let i = 0; i < N; i++) M.en(0, 0, 0, an(i) + Math.PI / N, () => M.caja(-0.05, y + 0.045, rad(y) - 0.035, 0.05, y + 0.13, rad(y) - 0.005, 'ab')) } aro(S - 0.35, 0.05); aro(S - 0.06, 0.06)
  }
  // brazos, campanas y globos
  for (let i = 0; i < N; i++) {
    M.en(0, 0, 0, an(i), () => {
      const r0 = rad(S); const p = [[0, S - 0.02, r0]]; const n = lej ? 2 : 7
      for (let j = 0; j <= n; j++) { const t = j / n; const f = Math.PI * (1 - t * 0.97); const c = (r0 + 0.13 + RB) / 2; const l = (RB - r0 - 0.13) / 2; p.push([0, S + 0.1 + Math.sin(f) * 0.32 - t * 0.2, c + Math.cos(f) * l]) }
      M.mat('metal', HIERRO).tubo(p, j => lej ? 0.032 : 0.028 - 0.008 * j / (n + 1), 4)
      const y = p[p.length - 1][1]; M.en(0, 0, RB, 0, () => {
        if (lej) { M.mat('liso', '#fbf7ea').caja(-0.12, y - 0.2, -0.12, 0.12, y, 0.12, 'bt'); return }
        M.mat('metal', '#eceae0').torno([[0.02, y + 0.06], [0.035, y + 0.0]].reverse(), 8); M.torno([[0.21, y - 0.12], [0.2, y - 0.095], [0.09, y - 0.045], [0.04, y + 0.005]], 9)
        M.mat('metal', '#d9d6c8'); reves(M, y)
        M.mat('liso', '#fffaf0').esfera(0, y - 0.15, 0, 0.09, 7)
      })
    })
  }
}
function reves (M, y) { const n = 9; for (let i = 0; i < n; i++) { const p = (k, r, h) => [Math.sin(k / n * 6.28319) * r, h, Math.cos(k / n * 6.28319) * r]; M.cuad(p(i + 1, 0.21, y - 0.121), p(i, 0.21, y - 0.121), p(i, 0.06, y - 0.07), p(i + 1, 0.06, y - 0.07), { n: [0, -1, 0] }) } } // cara de abajo de la campana
