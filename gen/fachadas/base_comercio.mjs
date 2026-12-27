// Fachada de reserva: tienda con vivienda encima
import { base, banco } from './_base.mjs'
export const id = 'base_comercio'; export const tipo = 'comercio'; export const ancho = [2, 40]; export const plantas = [1, 3]; export const reserva = true
export const fachada = (M, o) => base(M, o, { comercio: 1, h0: [3.9, 4.2], balcon: 0.7 })
export const vistas = [{ desde: [2, 1.7, 17], a: [2, 3.6, 0], fov: 75, hora: 16.5 }]; export const construye = banco(fachada)
