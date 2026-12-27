// Bidones de 200 litros: dos de pie, uno tumbado y calzado, y una lata de aceite. La chapa toma el color de cada copia.
export const id = 'bidones'
export const instancia = true
export const huella = [[-0.95, -0.6], [1.05, -0.6], [1.05, 0.75], [-0.95, 0.75]]
export const copias = [[0, 0, 0, 0, 1, [0.12, 0.25, 0.3, 0]], [2.8, 0, -1, 2.2, 1, [0.55, 0.14, 0.08, 0]], [-2.7, 0, -1, 0.8, 1, [0.3, 0.33, 0.28, 0]]]
export const vistas = [{ desde: [1.6, 1.65, 3.8], a: [0, 0.4, 0], fov: 50, hora: 10 }, { desde: [-1.6, 1.3, 2], a: [0.1, 0.4, 0], fov: 50, hora: 17 }]
function bidon (M, capa = 'pintura', c = '#c9c6bd') {
  const r = 0.29; const n = M.lod ? 10 : 14; M.mat(capa, c)
  if (M.lod) { M.cilindro(0, 0, 0, r, 0.88, r, n); return }
  M.torno([[r + 0.004, 0], [r, 0.03], [r, 0.28], [r + 0.014, 0.295], [r, 0.31], [r, 0.57], [r + 0.014, 0.585], [r, 0.6], [r, 0.85], [r + 0.004, 0.88], [r - 0.012, 0.866]], n)
  const p = Array.from({ length: n }, (_, i) => [Math.sin(i / n * 6.2832) * 0.277, Math.cos(i / n * 6.2832) * 0.277]); M.poligono(p, 0.866); M.poligono(p, 0.012, true)
  M.mat('metal', '#8d8a80').cilindro(0.19, 0.866, 0, 0.035, 0.885, 0.035, 8); M.cilindro(-0.2, 0.866, 0.02, 0.02, 0.88, 0.02, 6)
}
export function construye (M) {
  M.en(-0.55, 0, -0.1, 0.4, () => bidon(M)); M.en(0.1, 0, -0.22, 2, () => bidon(M, 'metal', '#a8775a'))
  M.en(0.55, 0.3, 0.42, 1.2, () => M.gira('x', Math.PI / 2, () => bidon(M), [0, 0, -0.44]))
  if (M.lod) return
  M.en(0.55, 0, 0.42, 1.2, () => { M.mat('madera', '#8a7152'); for (const s of [-1, 1]) M.en(s * 0.23, 0, 0, 0, () => M.perfil(s > 0 ? [[-0.07, 0], [0.08, 0], [0.08, 0.09]] : [[-0.08, 0], [0.07, 0], [-0.08, 0.09]], -0.3, 0.3)) })
  M.en(-0.2, 0, 0.42, 0.5, () => { M.mat('metal', '#b9a24a').caja(-0.12, 0, -0.08, 0.12, 0.34, 0.08, 'b'); M.mat('metal', '#6d6a5e').cilindro(0.07, 0.34, 0, 0.025, 0.37, 0.025, 7); M.tubo([[-0.08, 0.34, 0], [-0.07, 0.385, 0], [0.01, 0.385, 0], [0.02, 0.34, 0]], 0.007, 4) })
}
