// Comprueba las puertas de todas las casas contra su acera: node herramientas/puertas.mjs. Mira la geometría ya levantada (el umbral de cada hueco), no lo que dice el plan.
import { casas, altura } from '../gen/ciudad.mjs'
import { casa, mide, lados, largo, nor, FACHADAS, RESERVA } from '../gen/casas.mjs'
import { piso } from '../gen/altura.mjs'
import { Malla, azar } from '../gen/malla.mjs'
import * as P from '../gen/piezas.mjs'
const { plan, esPuerta, alza, suelos } = mide; const D = []; let hund = 0; let vent = 0; const malas = []; let casa0 = 0; const pel = {}
for (const c of casas) {
  if (!(c.t in RESERVA) || !c.fr.length) continue; const { est, y0 } = plan(c); const M = new Malla(0); casa(M, c, altura, { P, azar, piso }); casa0++
  const l = lados(c.p)[c.fr[0]]; const n = nor(l); const w = largo(l); const u = [(l[0][0] - l[1][0]) / w, (l[0][1] - l[1][1]) / w]; const S = suelos(l, 0, piso)
  const T = new Malla(0); T.vanos = []; T.anota = (H, z = 0) => { for (const h of H) { const a = T.P([h.x, h.y, z]); const b = T.P([h.x + h.w, h.y, z]); T.vanos.push({ ...h, x: Math.min(a[0], b[0]), w: Math.abs(b[0] - a[0]), z: (a[2] + b[2]) / 2 }) } }
  const m = est; const k = Math.max(1, Math.ceil(w / m.ancho[1] - 0.02)); for (let i = 0; i < k; i++) T.en(w * i / k, 0, 0, 0, () => m.fachada(T, { w: w / k, plantas: Math.max(m.plantas[0], Math.min(m.plantas[1], c.pl)), P, azar: azar(c.s + 7 + i * 31), textos: (i && c.mas?.[i - 1]) || c.textos }))
  for (const v of T.vanos) { if (Math.abs(v.z) > 0.4) continue; const s = alza(S, v)
    if (!esPuerta(v)) { if (v.y < 2.2) { vent++; if (y0 + v.y - s < 0.05) hund++ } continue }
    let y = -1e9; for (let i = 0; i < M.nv; i++) { if (M.nor[i * 3 + 1] < 0.7) continue; const X = M.pos[i * 3] - l[1][0]; const Z = M.pos[i * 3 + 2] - l[1][1]; const a = X * u[0] + Z * u[1]; const b = X * n[0] + Z * n[1]; if ((Math.abs(a - v.x) < 0.02 || Math.abs(a - v.x - v.w) < 0.02) && b > -0.02 && b < 0.035 && M.pos[i * 3 + 1] < y0 + v.y + 0.45) y = Math.max(y, M.pos[i * 3 + 1]) }
    if (y < -1e8) continue; const d = y - s; D.push(d); if (d > 0.45 || d < -0.02) malas.push([+d.toFixed(2), m.id, ...[0, 1].map(j => Math.round(l[1][j] + u[j] * v.x))]) } }
D.sort((a, b) => a - b); console.log(casa0, 'casas,', D.length, 'puertas; umbral sobre su acera: mín', D[0].toFixed(2), 'mediana', D[D.length >> 1].toFixed(2), 'p95', D[Math.floor(D.length * 0.95)].toFixed(2), 'máx', D[D.length - 1].toFixed(2)); console.log('a más de 0,45 m:', D.filter(d => d > 0.45).length, '· enterradas:', D.filter(d => d < -0.02).length, '· ventanas bajas enterradas:', hund, 'de', vent); console.log(malas.sort((a, b) => b[0] - a[0]).slice(0, 15).map(q => q.join(' ')).join(' | ')); process.exit(0)
