// Cestos, espuerta y serón de esparto y palma, como los que se vendían a la puerta del mercado (foto 60: mujer con capazo).
import { cesto, trenza, tela, disco } from './_mueble.mjs'
export const id = 'cestos'
export const instancia = true
export const huella = [[-0.8, -0.45], [0.8, -0.45], [0.8, 0.5], [-0.8, 0.5]]
export const vistas = [{ desde: [0.9, 1.5, 2], a: [0, 0.25, 0], fov: 50, hora: 16 }, { desde: [-0.8, 1.4, 1], a: [0, 0.2, 0], fov: 55, hora: 11 }]
export function construye (M) {
  M.en(-0.48, 0, -0.12, 0.3, () => cesto(M, 0.29, 0.36, { n: 18, filas: 7, asas: 0.1 }))
  M.en(-0.05, 0, -0.18, 0.1, () => { for (let i = 0; i < (M.lod ? 1 : 3); i++) M.en(i * 0.012, i * 0.075, 0, i, () => i < 2 && !M.lod ? trenza(M, [[0.17, 0.02], [0.215, 0.12], [0.225, 0.2]], 14, ['#d0b378', '#c4a66b']) : cesto(M, 0.225, M.lod ? 0.35 : 0.2, { n: 14, filas: 4, c: ['#d3b780', '#a85a3a', '#d3b780', '#bf9f63'] })) }) // tres encajados
  M.en(0.5, 0, -0.1, -0.3, () => cesto(M, 0.24, 0.3, { n: 16, filas: 6, asas: 0.17, c: ['#cfae72', '#a3a462', '#b99656', '#cfae72'] }))
  M.en(-0.12, 0, 0.3, 0.8, () => cesto(M, 0.2, 0.13, { n: 14, filas: 3, pie: 0.6, fondo: 0.15 }))
  if (M.lod) return
  M.en(0.32, 0.19, 0.33, 0.7, () => M.gira('x', 1.2, () => M.en(0, -0.12, 0, 0, () => cesto(M, 0.2, 0.27, { n: 14, filas: 5, asas: 0.14 })))) // capazo tumbado
  M.en(-0.55, 0, 0.32, -0.2, () => { // soplillo y estera enrollada
    M.mat('tela', '#c9a968').tubo([[-0.02, 0.065, 0.06], [0.06, 0.065, -0.0], [0.2, 0.065, 0.02]].map(p => [p[0] * 2 - 0.2, p[1], p[2]]), 0.062, 9, {}); M.mat('tela', '#8a6c3c').tubo([[-0.12, 0.066, 0.045], [-0.09, 0.066, 0.036]], 0.067, 9)
  }); void tela; void disco
}
