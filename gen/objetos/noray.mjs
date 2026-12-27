// Noray de fundición sobre dado de hormigón, con dos vueltas de estacha que baja al agua (+z) y el cabo sobrante adujado en el suelo. Fotos 147 (norays del cantil del muelle) y 88.
export const id = 'noray'
export const instancia = true
export const huella = [[-0.35, -0.35], [0.35, -0.35], [0.35, 0.35], [-0.35, 0.35]]
export const copias = [[0, 0, 0, 0, 1], [3.2, 0, 0, 0.3, 1]]
export const vistas = [{ desde: [1.3, 1.6, 2.7], a: [0.3, 0.2, 0], fov: 52, hora: 10 }, { desde: [-1.4, 0.9, 1], a: [0, 0.25, 0], fov: 55, hora: 17 }]
export function construye (M) {
  M.mat('hormigon', '#bdb6a8').caja(-0.33, -0.2, -0.33, 0.33, 0.04, 0.33, 'b')
  M.mat('metal', '#4b4844'); const p = [[0.24, 0.04], [0.24, 0.075], [0.15, 0.11], [0.125, 0.2], [0.13, 0.32], [0.17, 0.4], [0.215, 0.43], [0.22, 0.47], [0.17, 0.52], [0.08, 0.545], [0, 0.55]]
  if (M.lod) { M.torno([[0.2, 0.04], [0.13, 0.2], [0.21, 0.44], [0, 0.55]], 10); return }
  M.torno(p, 14); for (let i = 0; i < 4; i++) { const t = Math.PI / 4 + i * Math.PI / 2; M.cilindro(Math.sin(t) * 0.2, 0.075, Math.cos(t) * 0.2, 0.02, 0.095, 0.017, 4) }
  M.mat('tela', '#b9a070') // estacha: dos vueltas al cuello, baja al canto y cuelga
  const v = Array.from({ length: 21 }, (_, i) => { const t = 0.5 + i / 20 * Math.PI * 4; const r = 0.155 + (i > 17 ? (i - 17) * 0.004 : 0); return [Math.sin(t) * r, 0.17 + i * 0.0058, Math.cos(t) * r] })
  M.tubo([[0.42, 0.02, 0.62], [0.3, 0.03, 0.4], [0.17, 0.12, 0.22], ...v, [0.12, 0.27, 0.24], [0.06, 0.16, 0.6], [0.03, 0.05, 0.95], [0.02, 0, 1.05], [0.01, -0.5, 1.12]], 0.021, 5)
  M.tubo(Array.from({ length: 34 }, (_, i) => { const t = 3.7 + i * 0.7; const r = 0.27 - 0.0058 * i; return [0.62 + Math.sin(t) * r, 0.022 + (i > 21 ? 0.036 : 0), 0.55 + Math.cos(t) * r] }), 0.021, 4)
}
