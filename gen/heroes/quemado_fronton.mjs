// El gran recinto encalado que se ve detrás del hotel de la playa en la foto 51: muros altos ciegos con pilastras y patio abierto.
// Las medidas salen de compararlo con el hotel de al lado; para qué servía no consta (¿frontón, cine de verano?).
export const id = 'quemado_fronton'
export const huella = [[-22, -20], [22, -20], [22, 0], [-22, 0]]
export const vistas = [{ desde: [34, 16, 40], a: [0, 3, -8], fov: 44, hora: 11, foto: 51 }]
export function construye (M) {
  const X = 22; const F = -20; const g = 0.3; M.mat('cal', '#f6f2e8')
  const muro = (x, z, giro, w, h) => M.en(x, 0, z, giro, () => {
    M.mat('cal', '#f6f2e8'); M.cuad([0, -1.5, 0], [w, -1.5, 0], [w, h, 0], [0, h, 0]); M.cuad([w - g, 0, -g], [g, 0, -g], [g, h, -g], [w - g, h, -g]); M.cuad([0, h, 0], [w, h, 0], [w, h, -g], [0, h, -g])
    if (M.lod) return; const n = Math.round(w / 4.4); for (let i = 0; i <= n; i++) { const c = 0.25 + (w - 0.5) * i / n; M.caja(c - 0.22, -1.5, 0, c + 0.22, h + 0.02, 0.16, 'tb') } M.mat('cal', '#e9e3d5').caja(-0.05, h, -g - 0.05, w + 0.05, h + 0.12, 0.2, 'b')
  })
  muro(-X, 0, 0, 2 * X, 5.2); muro(X, 0, Math.PI / 2, 20, 6.4); muro(X, F, Math.PI, 2 * X, 7.4); muro(-X, F, -Math.PI / 2, 20, 6.4)
  M.mat('hormigon', '#b9b1a2').cuad([-X + g, 0.03, -g], [X - g, 0.03, -g], [X - g, 0.03, F + g], [-X + g, 0.03, F + g])
  M.mat('madera', '#4f6b62').cuad([13, 0, 0.03], [15.4, 0, 0.03], [15.4, 2.7, 0.03], [13, 2.7, 0.03]); if (!M.lod) M.mat('cal', '#e9e3d5').caja(12.8, 2.7, 0, 15.6, 2.9, 0.1, 't')
}
