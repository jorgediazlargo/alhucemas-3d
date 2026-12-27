// Casa de pisos con balcón corrido: la hermana sencilla de la Pensión Tejera, con huecos rectos y peto liso. La Tejera de verdad sale una sola vez.
import * as T from './tejera.mjs'
import * as V from './_vivienda.mjs'
export const id = 'corrida'; export const tipo = 'vivienda'; export const ancho = [6.5, 13.5]; export const plantas = [2, 3]
export const fachada = (M, o) => T.fachada(M, { ...o, llana: true })
export const vistas = [{ desde: [4, 1.7, 14], a: [0, 3.6, 0], fov: 60, hora: 11 }]; export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 9, plantas: 2 }, { w: 12, plantas: 3 }], fachada, { fondo: 8 })) }
