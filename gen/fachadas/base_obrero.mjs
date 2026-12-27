// Fachada de reserva: hilera obrera de una planta
import { base, banco } from './_base.mjs'
export const id = 'base_obrero'; export const tipo = 'obrero'; export const ancho = [2, 40]; export const plantas = [1, 3]; export const reserva = true
export const fachada = (M, o) => base(M, o, { paso: 2.8, h0: [3.2, 3.35], pre: [0.35, 0.5], vh: 1.25, liso: 0.8, pastel: 0.05, hz: [0.85, 0.95], zoc: ['#8f8d88', '#97928a'] })
export const vistas = [{ desde: [2, 1.7, 17], a: [2, 3.6, 0], fov: 75, hora: 16.5 }]; export const construye = banco(fachada)
