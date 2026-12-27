// horneado con herramientas/modelos/barcas.py a partir de bote-remos-blanco.glb. Origen en la flotación (y=0 es el agua), proa a +z. De lejos, la barca por código con sus colores.
import { pon, huella } from '../modelos.mjs'
import { barca, huellaModelo as h } from './_casco.mjs'
export const id = 'bote_blanco'; export const instancia = true; export const huellaModelo = () => huella('bote_blanco') + h()
export const copias = [[0, 0, 0, 0, 1, [0.62, 0.13, 0.1, 0]], [3.2, 0, -0.6, 0.12, 1, [0.13, 0.27, 0.5, 0]]]
export const vistas = [{ desde: [-2.6, 1.7, 3], a: [0.3, 0.2, 0], fov: 50, hora: 10.5 }, { desde: [-1.6, 1.9, -2.6], a: [0, 0.2, 0.1], fov: 52, hora: 16.5 }]
export function construye (M, { azar }) { if (M.lod) barca(M, azar, { L: 3.8, manga: 0.62, blanco: '#b9b6ae', regala: '#5a3b28', dentro: '#4d3423', fondo: '#a5a29a', bancada: '#4d3423', conRed: false }); else pon(M, 'bote_blanco') }
