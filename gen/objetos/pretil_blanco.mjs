// Pretil encalado del borde de la carretera del morro: tramo de 6 m con albardilla (en la foto 153 es la raya blanca que rodea la cumbre).
export const id = 'pretil_blanco'
export const instancia = true
export const huella = [[-3, -0.2], [3, -0.2], [3, 0.2], [-3, 0.2]]
export const vistas = [{ desde: [3, 1.8, 4.5], a: [0, 0.4, 0], fov: 50, hora: 11, foto: 153 }]
export function construye (M) {
  if (M.lod) { M.mat('cal', '#f3eee2').caja(-3.02, -1.2, -0.17, 3.02, 0.92, 0.17, 'b'); return }
  M.mat('cal', '#f3eee2').caja(-3.02, -1.2, -0.15, 3.02, 0.82, 0.15, 'bt'); M.caja(-3.02, 0.82, -0.19, 3.02, 0.92, 0.19, '')
}
