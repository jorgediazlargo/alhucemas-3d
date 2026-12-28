// La gran plataforma que se ve detrás del hotel de la playa en las fotos 51 y 146: un terraplén rectangular cerrado por muros altos, el de la izquierda
// encalado y el largo, que mira al hotel, de mampostería, con suelo de tierra arriba y pretil de balaustres. Para qué servía no consta (¿frontón, pista de baile, cine de verano?).
// Origen: pie del muro largo, en el centro; +z mira al hotel.
export const id = 'quemado_fronton'
export const huella = [[-22, -26], [22, -26], [22, 0], [-22, 0]]
export const vistas = [{ desde: [-70, 34, 84], a: [0, 3, -10], fov: 32, hora: 11, foto: 146 }, { desde: [-30, 1.7, 14], a: [-8, 4, -4], fov: 60, hora: 11 }]
export function construye (M) {
  const X = 22; const F = -26; const H = 7.2; const g = 0.32; const lod = M.lod; const CAL = '#f6f2e8'
  // muros: [x, z, giro, largo, material]; el terreno sube por detrás, así que allí asoma menos
  const muro = (x, z, giro, w, capa, color) => M.en(x, 0, z, giro, () => {
    M.mat(capa, color); const n = lod ? 1 : Math.round(w / 5); const m = lod ? 1 : 3; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = w * i / n; const b = w * (i + 1) / n; const c = -2.5 + (H + 2.5) * j / m; const d = -2.5 + (H + 2.5) * (j + 1) / m; M.cuad([a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0]) }
    M.mat('cal', '#ece6d8').caja(-0.06, H, -g - 0.06, w + 0.06, H + 0.16, 0.08, 'b')
    // pretil: pasamanos y balaustres blancos
    M.mat('cal', CAL).caja(0, H + 0.86, -g + 0.02, w, H + 0.98, -0.02, ''); const N = lod ? Math.round(w / 3.2) : Math.round(w / 0.42)
    for (let i = 0; i <= N; i++) { const x = 0.12 + (w - 0.24) * i / N; const p = lod || i % 9 === 0 ? 0.13 : 0.05; M.caja(x - p, H + 0.16, -0.24, x + p, H + 0.86, -0.08, 'ab') }
  })
  muro(-X, 0, 0, 2 * X, 'piedra', '#8f8577'); muro(X, 0, Math.PI / 2, -F, 'piedra', '#8f8577'); muro(X, F, Math.PI, 2 * X, 'cal_vieja', '#e9e3d5'); muro(-X, F, -Math.PI / 2, -F, 'cal', CAL)
  if (!lod) M.mat('cal_vieja', '#d8d1c0').caja(-X - 0.03, -2.5, F, -X, 0.5, 0, 'b') // zócalo sucio del muro blanco
  M.mat('tierra', '#b3a68c'); const n = lod ? 1 : 6; for (let i = 0; i < n; i++) { const a = -X + g + (2 * X - 2 * g) * i / n; const b = -X + g + (2 * X - 2 * g) * (i + 1) / n; M.cuad([a, H + 0.02, -g], [b, H + 0.02, -g], [b, H + 0.02, F + g], [a, H + 0.02, F + g]) }
  // valla de postes al fondo a la izquierda y caseta baja (146)
  M.mat('cal', '#efe9dc'); for (let i = 0; i < (lod ? 5 : 11); i++) { const z = F + 1 + i * (lod ? 2.4 : 1.1); M.caja(-X + 0.35, H, z, -X + 0.47, H + 2.6, z + 0.12, 'b') }
  M.mat('cal', CAL).caja(12, H, F + 1, 17, H + 2.7, F + 4.6, 'b'); if (lod) return; M.mat('azotea', '#a5886f').cuad([12.15, H + 2.71, F + 4.45], [16.85, H + 2.71, F + 4.45], [16.85, H + 2.71, F + 1.15], [12.15, H + 2.71, F + 1.15])
  M.mat('madera', '#58727c').cuad([14, H, F + 4.63], [15, H, F + 4.63], [15, H + 2.1, F + 4.63], [14, H + 2.1, F + 4.63])
  // escalera de piedra que sube a la plataforma por el muro largo
  M.mat('piedra', '#9b9182'); const k = 22; for (let i = 0; i < k; i++) M.caja(6 + i * 0.42, -1.5, 0, 6 + (i + 1) * 0.42, H * (i + 1) / k, 1.3, 'bi'.replace('i', 'd'))
}
