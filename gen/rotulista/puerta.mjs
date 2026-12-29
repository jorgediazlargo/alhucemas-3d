// Lo que se le va pegando a una tienda alrededor de la puerta: palabras de arriba abajo en los machones, chapas, avisos y la banderola del oficio (fotos 39, 75, 108, 133 y 157)
import { bandera } from '../fachadas/comun/comercio.mjs'
import { letras } from './letras.mjs'
import { vertical, RAMO } from './rotula.mjs'
import { chapa, aviso, CHAPA, CHAPAS, pintaBandera } from './chapas.mjs'
// Macizos libres entre los huecos: [x0, x1]
export function machones (H, x0, x1) { const L = [...H].sort((a, b) => a.x - b.x); const o = []; let x = x0; for (const h of L) { if (h.x - x > 0.24) o.push([x, h.x]); x = Math.max(x, h.x + h.w) } if (x1 - x > 0.24) o.push([x, x1]); return o }
// r: lo que devolvió rotula(). cuanto: 0 sobrio, 1 lleno. alto: hasta dónde llega el macizo
export function adorna (M, { H, x0, x1, ramo, R, azar, r, cal, alto = 3.1, cuanto = 0.7, banderola, puerta }) {
  if (M.lod) return
  const G = RAMO[ramo] || RAMO.ultramarinos; const Q = machones(H, x0, x1); const cab = CHAPAS[ramo] || []; let av = 0; const puestas = new Set()
  Q.forEach(([a, b], i) => {
    const an = b - a; const c = (a + b) / 2; const u = R('macizo', i)
    if (an < 0.27 || u > cuanto) return
    const p = R.de(G.v, 'v', i); if (u < cuanto * 0.36 && p && !puestas.has(p) && an > 0.3) { puestas.add(p); const paso = Math.min(0.2, (alto - 1.3) / p.length); vertical(M, p, c, alto - 0.12, { alto: paso * 0.8, paso, letra: R.de(['negra', 'grotesca', 'maciza', 'estrecha'], 'lv'), tinta: r.manera === 'banda' || r.manera === 'tabla' || r.manera === 'vidrio' ? r.fondo : r.tinta, fondo: cal, azar }); return }
    const n = cab.filter(k => CHAPA[k][0] < an + 0.02); let y = 2.3 + 0.35 * R('y', i)
    if (n.length && u < cuanto * 0.8) { const k = Math.floor(R('ch', i) * n.length); const dos = n.length > 1 && R('dos', i) < 0.45; chapa(M, n[k], c, y); y -= CHAPA[n[k]][1] / 2 + 0.06; if (dos) { const m = n[(k + 1) % n.length]; y -= CHAPA[m][1] / 2; chapa(M, m, c, y); y -= CHAPA[m][1] / 2 + 0.05 } }
    if (av < 1 && G.a.length && an > 0.36 && R('av', i) < 0.6 && y > 1.6) { aviso(M, R.de(G.a, 'a', i), c, Math.min(y - 0.17, 1.75), 0.014, (R('gi', i) - 0.5) * 0.08); av++ }
  })
  // un aviso colgado en la propia puerta, si no cupo en la pared
  if (!av && puerta && G.a.length && R('avp') < 0.6) aviso(M, R.de(G.a, 'a', 'p'), puerta.x + puerta.w * (R('avx') < 0.5 ? 0.24 : 0.76), puerta.y + puerta.h - 0.24, 0.03, (R('gp') - 0.5) * 0.06)
  if (banderola) { const [x, y] = banderola; const F = r.fondo; const clara = lum(F) > 0.5; const [f, t] = clara ? ['#ece2c8', r.tinta] : [F, r.tinta]; bandera(M, x, y, 0.62, 0.62, { texto: 'bo-' + ramo + f + t, fondo: f, sale: 0.16, pinta: pintaBandera(ramo, t, f) }) }
}
const lum = c => { const q = Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255); return (q[0] + q[1] + q[2]) / 3 }
// Nombre en el faldón del toldo (foto 75)
export function faldon (M, texto, x, y, z, w, h, tinta, fondo) { if (!M.lod) letras(M, texto, x, y, w, h, { letra: 'grotesca', tinta, fondo, z, ancha: 1.25, gasta: 0.12 }) }
