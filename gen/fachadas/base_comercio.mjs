// Fachada de reserva: tienda con vivienda encima (fotos 47 y 174)
import { banco } from './_base.mjs'
import { casa } from './comun/corriente.mjs'
export const id = 'base_comercio'; export const tipo = 'comercio'; export const ancho = [2, 40]; export const plantas = [1, 3]; export const reserva = true
export const fachada = (M, o) => casa(M, o, { comercio: 1, h0: [3.9, 4.2] })
export const vistas = [{ desde: [2, 1.7, 17], a: [2, 3.6, 0], fov: 75, hora: 16.5 }, { desde: [-17, 1.7, 5], a: [0, 3.2, 0], fov: 60, hora: 11 }]; export const construye = banco(fachada)
