// Gente que lleva algo: una persona ya horneada más lo que carga, hecho con geometría. No añade fotos nuevas a la web y cambia la silueta, que es lo que se ve de lejos.
// Alturas útiles: coronilla 1,72-1,79 (niño 1,29), hombro 1,42, manos (±0,27, 0,8, 0,05).
import { persona, DEPIE } from './_persona.mjs'
import { pon, huella } from '../modelos.mjs'
import { azar } from '../malla.mjs'
// extra.pose = { L: [hombro, codo], R: [...] } dobla los brazos hacia delante (radianes) para que las manos agarren lo que lleva; extra.rig cambia lo que hace al andar. Lo que va en la cabeza no gira con ella: por eso la cabeza queda quieta.
import { lee } from '../modelos.mjs'
import { brazo } from '../../web/src/carga.js'
export function con (id, base, dibuja, extra = {}) {
  const { pose = {}, rig: cambia = {}, ...resto } = extra; const b = persona(base, resto); const rig = b.rig && { ...b.rig, cabeza: 0, vara: 0, tocados: 0, sin: 1, brazos: ['L', 'R'].map((l, i) => pose[l] ? 0 : Math.min(0.5, b.rig.brazos[i])), ...cambia }
  const dobla = (M, v0) => { if (!rig) return; const q = lee(base).niveles[M.lod ? 1 : 0]; for (let i = 0; i < q.p.length / 3; i++) { const mie = q.r[i * 3] & 7; const l = mie === 3 ? pose.L : mie === 4 ? pose.R : null; if (!l) continue; const k = (v0 + i) * 3; [M.pos[k + 1], M.pos[k + 2], M.nor[k + 1], M.nor[k + 2]] = brazo(M.pos[k + 1], M.pos[k + 2], M.nor[k + 1], M.nor[k + 2], q.r[i * 3 + 1] / 255, q.r[i * 3 + 2] / 255, l, rig.j) } }
  return { ...b, id, rig, ...(base === id ? {} : { base, pose }), corte: base === id ? undefined : lod => { const q = lee(base).niveles[lod]; return [q.p.length / 3, q.i.length] }, vistas: extra.vistas || DEPIE, huellaModelo: () => huella(base) + dibuja + JSON.stringify([PIEZAS, pose]), construye: M => { const v0 = M.nv; pon(M, base); dobla(M, v0); dibuja(M, azar(id), !!M.lod) } }
}
const PIEZAS = 6 // súbase al cambiar lo de abajo: la caché mira este número
const TAB = '#b08d5e'
export function cajaPescado (M, x, y, z, g, lod) { // caja de tablas con sardinas
  M.en(x, y, z, g, () => { M.mat('madera', TAB); if (lod) { M.caja(-0.27, 0, -0.18, 0.27, 0.13, 0.18, ''); return } M.caja(-0.27, 0, -0.18, 0.27, 0.02, 0.18, ''); for (const s of [-1, 1]) { M.caja(-0.27, 0.02, s * 0.17 - 0.01, 0.27, 0.13, s * 0.17 + 0.01, ''); M.caja(s * 0.26 - 0.01, 0.02, -0.17, s * 0.26 + 0.01, 0.13, 0.17, '') } M.mat('cromo', '#8d9aa0').cuad([-0.25, 0.115, 0.16], [0.25, 0.115, 0.16], [0.25, 0.115, -0.16], [-0.25, 0.115, -0.16]); M.mat('metal', '#6f7f88'); for (let i = 0; i < 7; i++) M.caja(-0.24 + i * 0.07, 0.115, -0.14, -0.2 + i * 0.07, 0.135, 0.14, 'b') })
}
export function cesta (M, x, y, z, r, h, lod, color = '#a98a58', dentro = '#6f7f88') { M.en(x, y, z, 0, () => { M.mat('tela', color).torno([[r * 0.72, 0], [r * 0.95, h * 0.6], [r, h], [r * 0.9, h]], lod ? 6 : 12); M.mat('metal', dentro).cilindro(0, h * 0.8, 0, r * 0.9, h * 0.86, r * 0.6, lod ? 6 : 10) }) }
export const rodete = (M, y, lod) => { if (!lod) M.mat('tela', '#8d3b34').torno([[0.03, y - 0.03], [0.11, y - 0.02], [0.12, y + 0.02], [0.04, y + 0.03]], 10) }
