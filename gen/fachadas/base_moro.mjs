// Fachada de reserva: casa cúbica encalada, pocos huecos
import { base, banco } from './_base.mjs'
export const id = 'base_moro'; export const tipo = 'moro'; export const ancho = [2, 40]; export const plantas = [1, 3]; export const reserva = true
const LAVADO = [['cal_vieja', '#dbe7ee'], ['cal_vieja', '#f0dccd'], ['cal', '#f1e4c4'], ['cal_vieja', '#dfe9d9'], ['cal_vieja', '#f1ead9']] // cal con un poco de color: azulete, almagra, ocre, verde
export const fachada = (M, o) => base(M, o, { paso: 3.4, vw: 0.8, vh: 1.1, h0: [3.2, 3.6], pre: [0.5, 0.8], arco: 0.35, arcos: ['herradura', 'medio'], liso: 0.75, balcon: 0.1, cenefa: 0.3, pastel: 0.4, past: LAVADO, cubo: 1, zoc: ['#97938b', '#a19b90', '#8f8d88', '#97938b', null, null, '#a9b6c0'] })
export const vistas = [{ desde: [2, 1.7, 17], a: [2, 3.6, 0], fov: 75, hora: 16.5 }]; export const construye = banco(fachada)
