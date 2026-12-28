// Lo que la gente lleva o donde se sienta, hecho con geometría y sujeto a un hueso: la mano, la cabeza, el hombro… Se dibuja donde caería con la postura puesta (la primera del movimiento `clip`) y aquí se lleva al reposo del hueso, para que se mueva con él.
// con(id, base, [{ h: hueso, clip, dibuja (M, lod, p) }], extra). p(h, [x, y, z]) da dónde está un punto del hueso en esa postura. h = SUELO: no se mueve (sillas). Si base es otro tipo, sólo se descarga la carga: el cuerpo lo pone web/src/carga.js.
import fs from 'node:fs'
import { persona, DEPIE } from './_persona.mjs'
import { pon, huella, lee } from '../modelos.mjs'
import { lee as leeHuesos, posturas, gira } from '../../web/src/huesos.js'
export const SUELO = 31; export const [CADERA, ESPALDA, CABEZA, MANO_I, MANO_D] = [0, 3, 5, 9, 13]
let H; const hoja = () => { if (!H) { const b = fs.readFileSync('datos/gente/huesos.bin'); H = leeHuesos(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) } return H }
const PIEZAS = 9 // súbase al cambiar los dibujos de abajo: la caché mira este número
export function con (id, base, cosas, extra = {}) {
  const b = persona(id, extra); const hb = [[], []]; const { rig } = b
  const cuadro = (h, clip, fila = 0) => { const P = posturas(hoja(), rig.esq, clip || rig.quieto[0]); const i = (fila * 22 + h) * 8; return [[...P.slice(i, i + 4)], [...P.slice(i + 4, i + 7)]] }
  return { ...b, ...(base === id ? {} : { base }), corte: base === id ? undefined : lod => { const q = lee(id).niveles[lod]; return [q.p.length / 3, q.i.length] }, huellaModelo: () => huella(id) + cosas.map(c => c.h + (c.clip || '') + c.dibuja).join() + PIEZAS + fs.statSync('datos/gente/huesos.bin').size,
    pesoPaso: (p, que, i, lod) => { const n = lee(id).niveles[lod].w.length; return i < n ? b.pesoPaso(p, que, i, lod) : hb[lod][i - n] / 127 },
    construye: M => { pon(M, id); const l = M.lod ? 1 : 0; const n0 = M.nv; hb[l] = []
      for (const { h, clip, dibuja } of cosas) { const v0 = M.nv; dibuja(M, !!l, (q, v = [0, 0, 0]) => { const [g, d] = cuadro(q, clip); const o = gira(g, hoja().esq[rig.esq].P[q].map((x, i) => x + v[i])); return o.map((x, i) => x + d[i]) }); let g = [0, 0, 0, 1]; let d = [0, 0, 0]; if (h !== SUELO) [g, d] = cuadro(h, clip); const c = [-g[0], -g[1], -g[2], g[3]]
        for (let v = v0; v < M.nv; v++) { const k = v * 3; const p = gira(c, [M.pos[k] - d[0], M.pos[k + 1] - d[1], M.pos[k + 2] - d[2]]); const n = gira(c, [M.nor[k], M.nor[k + 1], M.nor[k + 2]]); for (let j = 0; j < 3; j++) { M.pos[k + j] = p[j]; M.nor[k + j] = n[j] } hb[l][v - n0] = h } } } }
}
const TAB = '#b08d5e'
export function cajaPescado (M, x, y, z, g, lod) { // caja de tablas con sardinas
  M.en(x, y, z, g, () => { M.mat('madera', TAB); if (lod) { M.caja(-0.27, 0, -0.18, 0.27, 0.13, 0.18, ''); return } M.caja(-0.27, 0, -0.18, 0.27, 0.02, 0.18, ''); for (const s of [-1, 1]) { M.caja(-0.27, 0.02, s * 0.17 - 0.01, 0.27, 0.13, s * 0.17 + 0.01, ''); M.caja(s * 0.26 - 0.01, 0.02, -0.17, s * 0.26 + 0.01, 0.13, 0.17, '') } M.mat('cromo', '#8d9aa0').cuad([-0.25, 0.115, 0.16], [0.25, 0.115, 0.16], [0.25, 0.115, -0.16], [-0.25, 0.115, -0.16]); M.mat('metal', '#6f7f88'); for (let i = 0; i < 7; i++) M.caja(-0.24 + i * 0.07, 0.115, -0.14, -0.2 + i * 0.07, 0.135, 0.14, 'b') })
}
export function cesta (M, x, y, z, r, h, lod, color = '#a98a58', dentro = '#6f7f88') { M.en(x, y, z, 0, () => { M.mat('tela', color).torno([[r * 0.72, 0], [r * 0.95, h * 0.6], [r, h], [r * 0.9, h]], lod ? 6 : 12); M.mat('metal', dentro).cilindro(0, h * 0.8, 0, r * 0.9, h * 0.86, r * 0.6, lod ? 6 : 10) }) }
export const rodete = (M, x, y, z, lod) => { if (!lod) M.en(x, 0, z, 0, () => M.mat('tela', '#8d3b34').torno([[0.03, y - 0.03], [0.11, y - 0.02], [0.12, y + 0.02], [0.04, y + 0.03]], 10)) }
export function silla (M, lod, { y = 0.47, z = -0.02, a = 0.2, alto = 0.86, color = '#8a6a45', asiento = '#c2a36a' } = {}) { // silla de enea
  const zb = z - a; const zf = z + a; M.mat('madera', color); if (lod) { M.caja(-a, y - 0.05, zb, a, y, zf, ''); for (const s of [-1, 1]) { M.caja(s * a - 0.02, 0, zf - 0.04, s * a + 0.02, y, zf, 'td'); M.caja(s * a - 0.02, 0, zb, s * a + 0.02, alto, zb + 0.04, 'd') } return }
  for (const s of [-1, 1]) { M.tubo([[s * a, 0, zf], [s * a, y + 0.01, zf]], 0.017, 6); M.tubo([[s * a, 0, zb], [s * a, y, zb], [s * a * 0.97, alto, zb - 0.07]], 0.016, 6); for (const h of [0.14, 0.26]) M.tubo([[s * a, h, zb], [s * a, h, zf]], 0.009, 4) }
  for (const h of [0.2, 0.3]) M.tubo([[-a, h, zf], [a, h, zf]], 0.009, 4); for (const h of [0.6, 0.71, 0.82]) M.tubo([[-a, h, zb - (h - y) * 0.18], [0, h + 0.008, zb - (h - y) * 0.18 - 0.012], [a, h, zb - (h - y) * 0.18]], 0.013, 4); M.mat('tela', asiento).caja(-a, y - 0.03, zb, a, y, zf, 'b')
}
export function taburete (M, lod, y = 0.44, a = 0.17, z = 0) { M.mat('madera', '#8a6a45').caja(-a, y - 0.04, z - a, a, y, z + a, lod ? '' : ''); for (const s of [-1, 1]) for (const t of [-1, 1]) if (lod) M.caja(s * a - 0.02, 0, z + t * a - 0.02, s * a + 0.02, y, z + t * a + 0.02, 'td'); else M.tubo([[s * (a + 0.03), 0, z + t * (a + 0.03)], [s * (a - 0.03), y - 0.03, z + t * (a - 0.03)]], 0.017, 5) }
export function cubo (M, x, y, z, r, lod, mat = 'metal', color = '#9aa3a5') { M.en(x, y, z, 0, () => { const h = r * 1.85; M.mat(mat, color).torno([[r * 0.72, 0], [r, h], [r * 0.92, h], [r * 0.8, h * 0.75], [0, h * 0.75]], lod ? 6 : 14); if (!lod) M.mat('metal', '#6b7274').tubo([[-r, h, 0], [-r * 0.62, h + r * 0.75, 0], [0, h + r * 0.98, 0], [r * 0.62, h + r * 0.75, 0], [r, h, 0]], 0.005, 4) }) }
export function pano (M, f, nu, nv, tinte = '#6b4a35') { // tela o red caída: f(u, v) -> [x, y, z]; los pliegues hondos (f(u, v)[3], de 0 a 1) salen más oscuros
  const e = 0.004; const h = (u, v) => { const p = f(u, v); const a = f(u + e, v); const b = f(u - e, v); const c = f(u, v + e); const d = f(u, v - e); const x = [0, 1, 2].map(i => a[i] - b[i]); const y = [0, 1, 2].map(i => c[i] - d[i]); const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; const l = Math.hypot(...n) || 1; return { p: p.slice(0, 3), n: n.map(v => v / l) } }
  M.mat('tela', tinte); const g = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) g.push(h(i / nu, j / nv)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = [g[j * (nu + 1) + i], g[j * (nu + 1) + i + 1], g[(j + 1) * (nu + 1) + i + 1], g[(j + 1) * (nu + 1) + i]]; M.cuad(...q.map(k => k.p), { ns: q.map(k => k.n), uv: [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [a / nu * 1.5, b / nv * 1.5]) }) }
}
export const camino = (P, t) => { const k = Math.max(0, Math.min(0.9999, t)) * (P.length - 1); const i = k | 0; const f = k - i; const p = j => P[Math.max(0, Math.min(P.length - 1, j))]; return [0, 1, 2].map(c => { const [a, b, d, e] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]]; return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))) }) } // curva suave por unos puntos
