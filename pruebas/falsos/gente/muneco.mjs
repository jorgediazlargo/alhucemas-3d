// Muñeco de palo para probar el movimiento
export const id = 'muneco'; export const instancia = true
export const pesoPaso = ([x, y]) => y < 0.9 ? Math.sign(x) * (0.92 - y) / 0.92 : Math.abs(x) > 0.2 && y < 1.4 ? -Math.sign(x) * (1.4 - y) / 0.5 * 0.35 : 0
export function construye (M) { M.mat('pintura', '#ffffff').caja(-0.18, 0.88, -0.1, 0.18, 1.42, 0.1); M.mat('tela', '#5a5148'); for (const s of [-1, 1]) M.caja(s * 0.1 - 0.07, 0, -0.08, s * 0.1 + 0.07, 0.9, 0.08); for (const s of [-1, 1]) M.caja(s * 0.24 - 0.04, 0.8, -0.05, s * 0.24 + 0.04, 1.38, 0.05); M.mat('liso', '#a9765a').esfera(0, 1.58, 0, 0.12, 8) }
