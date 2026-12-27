// Barca de remos de la costa, afilada por proa y popa como las de la foto 136: blanca, regala azul, fondo rojo y una franja del color de cada copia.
// Hecha por código: barca-pintada-neumaticos (el modelo escaneado) trae las sombras de los neumáticos pintadas en la foto y el casco muy anguloso.
import { barca, huellaModelo as h } from './_casco.mjs'
export const id = 'barca_pintada'; export const instancia = true; export const variantes = 3; export const huellaModelo = h
export const copias = [[0, 0, 0, 0, 1, [0.62, 0.12, 0.09, 0]], [3, 0, -0.7, 0.14, 1, [0.12, 0.3, 0.55, 0]], [-3, 0, -1.3, -0.1, 1, [0.8, 0.55, 0.12, 0]]]
export const vistas = [{ desde: [-2.6, 1.7, 4], a: [0.2, 0.2, 0.3], fov: 48, hora: 10.5 }, { desde: [1.7, 1.9, -2.7], a: [0, 0.2, 0], fov: 55, hora: 16.5 }, { desde: [9, 7, 9], a: [0, 0, 0], fov: 35, hora: 12, foto: 136 }]
const V = [{}, { blanco: '#e9e7df', regala: '#e9e7df', dentro: '#8fa58b', fondo: '#33503f', nombre: 'CARMELA', conRed: false }, { blanco: '#3d6f94', regala: '#e6e3d6', dentro: '#b9a27c', fondo: '#6f3328', roda: '#e6e3d6', L: 4.7, manga: 0.8 }]
export function construye (M, { azar, op = {} }) { barca(M, azar, V[+op.variante || 0]) }
