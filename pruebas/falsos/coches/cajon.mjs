export const id = 'cajon'; export const instancia = true
export function construye (M) { M.mat('pintura', '#ffffff').caja(-0.75, 0.3, -2, 0.75, 0.85, 2); M.mat('vidrio').caja(-0.65, 0.85, -1.2, 0.65, 1.4, 0.8); M.mat('goma'); for (const x of [-0.7, 0.7]) for (const z of [-1.3, 1.3]) M.gira('z', Math.PI / 2, m => m.cilindro(0, -0.08, z, 0.3, 0.08), [x, 0.3, 0]) }
