// Farola de calle: fuste de fundición pintado de gris claro, brazo curvo hacia la calzada y plato esmaltado con globo. Fotos 100 (plato), 124 (fuste fino de pie acampanado) y 139 (globos encendidos de noche).
import { opal, disco } from './_mueble.mjs'
export const id = 'farola_brazo'
export const instancia = true
const Y = 4.62; const Z = 1.15 // boca del plato
export const huella = [[-0.16, -0.16], [0.16, -0.16], [0.16, 0.16], [-0.16, 0.16]]
export const luces = [[0, Y - 0.36, Z, 1.25]]
export const vistas = [{ desde: [5, 1.65, 5.6], a: [0, 2.5, 0.4], fov: 50, hora: 16, foto: 100 }, { desde: [1.6, 3.6, 2.9], a: [0, 4.6, 0.7], fov: 40, hora: 11 }, { desde: [1.1, 1.3, 1.5], a: [0, 0.6, 0], fov: 50, hora: 17 }]
export function construye (M) {
  const G = '#a9b0a8'
  if (M.lod) { M.mat('metal', G).caja(-0.05, -0.3, -0.05, 0.05, 4.9, 0.05, 'ab'); M.tubo([[0, 4.75, 0], [0, 5.1, 0.55], [0, Y + 0.2, Z]], 0.035, 4); M.mat('liso', '#eceadf').torno([[0.27, Y], [0.05, Y + 0.17]].map(p => p), 10); opalLejos(M); return }
  M.mat('hormigon', '#b9b2a4').caja(-0.17, -0.3, -0.17, 0.17, 0.03, 0.17, 'b')
  M.mat('metal', G).torno([[0.135, 0.03], [0.135, 0.09], [0.105, 0.13], [0.09, 0.2], [0.088, 0.62], [0.105, 0.66], [0.105, 0.7], [0.06, 0.78], [0.052, 1.7]], 8)
  M.torno([[0.052, 1.7], [0.046, 3], [0.04, 4.3]], 7); M.torno([[0.04, 4.3], [0.06, 4.33], [0.06, 4.39], [0.036, 4.42], [0.034, 4.86], [0.05, 4.89], [0, 5.02]], 7)
  for (let i = 0; i < 4; i++) { const t = Math.PI / 4 + i * Math.PI / 2; M.cilindro(Math.sin(t) * 0.15, 0.03, Math.cos(t) * 0.15, 0.016, 0.055, 0.014, 4) }
  M.mat('metal', '#8f968e').caja(-0.045, 0.28, 0.07, 0.045, 0.54, 0.096, 't') // registro
  M.mat('metal', G); const arco = Array.from({ length: 9 }, (_, i) => { const t = i / 8; const a = Math.PI * (1 - t); return [0, 4.72 + Math.sin(a) * 0.36 + t * 0.06, Z / 2 + 0.02 + Math.cos(a) * (Z / 2 - 0.02)] }); arco.push([0, Y + 0.17, Z]); M.tubo(arco, 0.021, 5)
  M.tubo([[0, 4.36, 0.05], [0, 4.4, 0.2], [0, 4.56, 0.34], [0, 4.78, 0.36], [0, 4.86, 0.27], [0, 4.79, 0.19], [0, 4.71, 0.23], [0, 4.74, 0.28]], 0.012, 4) // voluta
  // plato: blanco por debajo, y globo
  M.en(0, 0, Z, 0, () => {
    M.mat('metal', '#d3d6cf').torno([[0.29, Y - 0.004], [0.292, Y + 0.012], [0.16, Y + 0.06], [0.07, Y + 0.095], [0.05, Y + 0.17], [0.022, Y + 0.24]], 12)
    M.mat('liso', '#f4f2e8'); const n = 12; const p = (k, r, h) => [Math.sin(k / n * 6.28319) * r, h, Math.cos(k / n * 6.28319) * r]; for (let i = 0; i < n; i++) M.cuad(p(i + 1, 0.29, Y - 0.004), p(i, 0.29, Y - 0.004), p(i, 0.06, Y + 0.06), p(i + 1, 0.06, Y + 0.06), { n: [0, -1, 0] })
    opal(M, 0, Y - 0.05, 0, 0.125, 9, [0, -1, 0], 1.1)
  })
}
function opalLejos (M) { M.mat('liso', '#fffaf0'); M.en(0, 0, Z, 0, () => { M.torno([[0.02, Y - 0.17], [0.13, Y - 0.05], [0.12, Y + 0.01]], 8); disco(M, 0, Y + 0.002, 0, 0.27, 10, true) }) }
