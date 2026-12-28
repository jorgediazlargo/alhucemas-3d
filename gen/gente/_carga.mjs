// Gente que lleva algo: una persona ya horneada más lo que carga, hecho con geometría. No añade fotos nuevas a la web y cambia la silueta, que es lo que se ve de lejos.
// Alturas útiles: coronilla 1,72-1,79 (niño 1,29), hombro 1,42, manos (±0,27, 0,8, 0,05).
import { persona, DEPIE } from './_persona.mjs'
import { pon, huella } from '../modelos.mjs'
import { azar } from '../malla.mjs'
export function con (id, base, dibuja, extra = {}) {
  const b = persona(base, extra); return { ...b, id, vistas: extra.vistas || DEPIE, huellaModelo: () => huella(base) + dibuja + JSON.stringify(PIEZAS), construye: M => { pon(M, base); dibuja(M, azar(id), !!M.lod) } }
}
const PIEZAS = 3 // súbase al cambiar lo de abajo: la caché mira este número
const TAB = '#b08d5e'
export function cajaPescado (M, x, y, z, g, lod) { // caja de tablas con sardinas
  M.en(x, y, z, g, () => { M.mat('madera', TAB); if (lod) { M.caja(-0.27, 0, -0.18, 0.27, 0.13, 0.18, ''); return } M.caja(-0.27, 0, -0.18, 0.27, 0.02, 0.18, ''); for (const s of [-1, 1]) { M.caja(-0.27, 0.02, s * 0.17 - 0.01, 0.27, 0.13, s * 0.17 + 0.01, ''); M.caja(s * 0.26 - 0.01, 0.02, -0.17, s * 0.26 + 0.01, 0.13, 0.17, '') } M.mat('cromo', '#8d9aa0').cuad([-0.25, 0.115, 0.16], [0.25, 0.115, 0.16], [0.25, 0.115, -0.16], [-0.25, 0.115, -0.16]); M.mat('metal', '#6f7f88'); for (let i = 0; i < 7; i++) M.caja(-0.24 + i * 0.07, 0.115, -0.14, -0.2 + i * 0.07, 0.135, 0.14, 'b') })
}
export function cesta (M, x, y, z, r, h, lod, color = '#a98a58', dentro = '#6f7f88') { M.en(x, y, z, 0, () => { M.mat('tela', color).torno([[r * 0.72, 0], [r * 0.95, h * 0.6], [r, h], [r * 0.9, h]], lod ? 6 : 12); M.mat('metal', dentro).cilindro(0, h * 0.8, 0, r * 0.9, h * 0.86, r * 0.6, lod ? 6 : 10) }) }
export const rodete = (M, y, lod) => { if (!lod) M.mat('tela', '#8d3b34').torno([[0.03, y - 0.03], [0.11, y - 0.02], [0.12, y + 0.02], [0.04, y + 0.03]], 10) }
