// horneado con herramientas/modelos/barcas.py a partir de barca-verde-remos.glb. Origen en la flotación (y=0 es el agua), proa a +z. De lejos, la barca por código con sus colores.
import { pon, huella } from '../modelos.mjs'
import { barca, huellaModelo as h } from './_casco.mjs'
export const id = 'barca_verde'; export const instancia = true; export const huellaModelo = () => huella('barca_verde') + h()
export const copias = [[0, 0, 0, 0, 1, [0.62, 0.13, 0.1, 0]], [3.2, 0, -0.6, 0.12, 1, [0.13, 0.27, 0.5, 0]]]
export const vistas = [{ desde: [-2.6, 1.7, 3], a: [0.3, 0.2, 0], fov: 50, hora: 10.5 }, { desde: [-1.6, 1.9, -2.6], a: [0, 0.2, 0.1], fov: 52, hora: 16.5 }]
export function construye (M, { azar }) { if (M.lod) barca(M, azar, { L: 4.2, manga: 0.76, blanco: '#1f4a43', regala: '#2b5a50', dentro: '#23463f', fondo: '#1b3f39', bancada: '#a89d92', conRed: false }); else pon(M, 'barca_verde') }
