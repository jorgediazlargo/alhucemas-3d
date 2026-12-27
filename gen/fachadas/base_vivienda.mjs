// Fachada de reserva: casa del ensanche, uno a tres pisos
import { base, banco } from './_base.mjs'
export const id = 'base_vivienda'; export const tipo = 'vivienda'; export const ancho = [2, 40]; export const plantas = [1, 3]; export const reserva = true
export const fachada = (M, o) => base(M, o, {})
export const vistas = [{ desde: [2, 1.7, 17], a: [2, 3.6, 0], fov: 75, hora: 16.5 }]; export const construye = banco(fachada)
