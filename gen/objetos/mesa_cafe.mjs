// Velador de mármol con pie de fundición, sillas y vasos de té con hierbabuena. 0: cuatro sillas de anea; 1: sombrilla de lona y tres sillas de tubo (las de la foto 124); 2: tres sillas de tijera y botellas; 3: como la 0, vacía y recogida; 4: como la 0, con dos vasos.
import { variante, silla, vaso, tetera, botella, tela, disco, entre } from './_mueble.mjs'
export const id = 'mesa_cafe'
export const instancia = true
export const variantes = 5
export const huella = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
export const vistas = [{ desde: [1.5, 1.6, 2.5], a: [0, 0.55, 0], fov: 52, hora: 16, foto: 124 }, { desde: [-0.7, 1.4, 1], a: [0, 0.7, 0], fov: 50, hora: 11 }]
export function construye (M, { op, azar }) {
  const w = variante(op, 5); const v = w > 2 ? 0 : w; const n = v ? 3 : 4
  velador(M); for (let i = 0; i < n; i++) M.en(0, 0, 0, (i + 0.12 + azar() * 0.2) / n * Math.PI * 2 + (v ? 0.5 : 0.3), () => M.en(0, 0, -entre(azar, 0.6, 0.72), entre(azar, -0.3, 0.3), () => silla(M, ['enea', 'hierro', 'tijera'][v], { madera: ['#6d4527', '#6d4527', '#54705c'][v] })))
  if (w === 3) return
  if (v === 2) { botella(M, 0.1, 0.755, -0.08, '#4a2512'); botella(M, -0.12, 0.755, 0.05, '#2f5230', 0.22); vaso(M, 0.16, 0.755, 0.08, { liquido: '#c98a35', hoja: false }); vaso(M, -0.02, 0.755, 0.19, { liquido: '#c98a35', hoja: false }) } else { if (!w) tetera(M, 0.02, 0.755, -0.03, 0.7); for (const [x, z] of [[0.19, 0.1], [-0.17, 0.12], [-0.1, -0.2], [0.17, -0.15]].slice(0, w === 4 ? 2 : n)) vaso(M, x, 0.755, z) }
  if (!M.lod && v !== 2) { M.mat('liso', '#ece7da'); disco(M, 0.05, 0.759, 0.2, 0.055, 9) } // platillo
  if (v !== 1) return
  M.en(0.42, 0, -0.42, 0.4, () => { M.mat('hormigon', '#b9b2a4').cilindro(0, 0, 0, 0.21, 0.09, 0.19, 10); M.mat('madera', '#d8cdb4').cilindro(0, 0.05, 0, 0.022, 2.5, 0.02, 6, { tapa: false }); lona(M) })
}
function velador (M) {
  if (M.lod) { M.mat('sillar', '#e9e6df').torno([[0.33, 0.725], [0.33, 0.755], [0, 0.755]], 10); M.mat('metal', '#2a302e').torno([[0.2, 0], [0.03, 0.12], [0.03, 0.73]], 6); return }
  M.mat('cal', '#eceae4').torno([[0.31, 0.726], [0.335, 0.733], [0.338, 0.748], [0.33, 0.755]], 20); disco(M, 0, 0.755, 0, 0.33, 20); M.mat('liso', '#8b8983'); disco(M, 0, 0.727, 0, 0.31, 12, true)
  M.mat('metal', '#262c2a').torno([[0.05, 0.1], [0.055, 0.14], [0.03, 0.2], [0.024, 0.42], [0.04, 0.45], [0.024, 0.49], [0.026, 0.66], [0.13, 0.722]], 8); for (let i = 0; i < 3; i++) M.en(0, 0, 0, i * 2.0944, () => M.tubo([[0, 0.17, 0.03], [0, 0.17, 0.09], [0, 0.1, 0.17], [0, 0.03, 0.24], [0, 0.012, 0.29]], k => 0.02 - k * 0.002, 5))
}
function lona (M) { // sombrilla cuadrada de lona cruda con faldón
  const A = 1; const Y = 2.12; const c = ['#e3d6b4', '#b5482f']
  for (let k = 0; k < 4; k++) M.en(0, 0, 0, k * Math.PI / 2, () => {
    tela(M, (u, v) => { const w = A * (1 - v); return [(u * 2 - 1) * w, Y + 0.4 * v - 0.05 * Math.sin(u * Math.PI) * (1 - v) - 0.05 * Math.sin(v * Math.PI), w] }, M.lod ? 1 : 4, M.lod ? 1 : 3, () => c[0]); tela(M, (u, v) => [(u * 2 - 1) * A, Y - 0.17 + 0.17 * v - 0.05 * Math.sin(u * Math.PI), A + 0.01 * (1 - v)], M.lod ? 1 : 8, 1, i => c[M.lod ? 1 : i % 2])
    if (!M.lod) { M.mat('madera', '#c9bb98').tubo([[0, 2.02, 0], [A * 0.5, 2.28, A * 0.5], [A * 0.98, Y - 0.01, A * 0.98]], 0.009, 4) }
  }); if (!M.lod) M.mat('madera', '#a98f63').torno([[0.03, 2.5], [0.035, 2.54], [0, 2.6]], 6)
}
