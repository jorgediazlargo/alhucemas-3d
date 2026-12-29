// Farmacia Moderna (fotos 56 y 108): chaflán blanco, hueco ancho con friso bilingüe en marco metálico, ventana apaisada con persiana y pretil de celosía.
import * as C from './comun/comercio.mjs'
import { letras } from '../rotulista/letras.mjs'
import { pon } from '../rotulista/chapas.mjs'
export const id = 'farmacia'; export const tipo = 'comercio'; export const ancho = [5, 8.5]; export const plantas = [1, 2]
export const TEXTOS = { nombre: 'FARMACIA MODERNA', arabe: 'صيدلية عصرية', subtitulo: 'FARMACIA' }

export function fachada (M, { w, plantas = 2, azar, textos }) {
  const adorno = C.hijo(azar)
  const t = { ...TEXTOS, ...textos }; const cal = C.de(azar, C.CAL); const zoc = C.de(azar, ['#6f7470', '#7c7a74', '#69727a']); const met = '#a9aba6'
  const cx = w / 2 + (w > 6.4 ? C.entre(azar, -0.4, 0.2) : 0); const a = Math.min(3.7, w - 1.7); const h = { x: cx - a / 2, y: 0.08, w: a, h: 2.72 }; const alto = plantas > 1 ? 7.45 : 4.25; const fin = alto + 0.95
  const v = { x: cx - Math.min(3.3, w - 1.6) / 2, y: 5.05, w: Math.min(3.3, w - 1.6), h: 1.3 }
  // pretil: dos o tres paños de celosía entre machones
  const n = Math.max(2, Math.round(w / 2.7)); const m = 0.26; const p = (w - m * (n + 1)) / n; const cel = Array.from({ length: n }, (_, i) => ({ x: m + (p + m) * i, y: alto + 0.13, w: p, h: 0.7, prof: 0.2 }))
  C.pared(M, w, [[-1, 1.12, 'revoco', zoc, 0.03], [1.12, fin, 'cal', cal]], [h, ...(plantas > 1 ? [v] : []), ...cel], { prof: 0.24, rel: [[3.62, 3.74], [alto - 0.12, alto]] })
  M.mat('cal', cal); if (M.lod) C.peto(M, w, alto, fin, cal); else { M.caja(0, fin - 0.12, -0.2, w, fin, 0, 'fb'); M.caja(0, alto, -0.2, w, alto + 0.13, 0, 'fb'); for (let i = 0; i <= n; i++) { const x = (p + m) * i; M.caja(x, alto + 0.13, -0.2, x + m, fin - 0.12, 0, (i ? 'i' : '') + (i < n ? 'd' : '') + 'fab') } }
  for (const c of cel) C.celosia(M, c.x, c.y, c.w, c.h)
  // local
  C.tienda(M, Math.max(0.25, h.x - 0.4), Math.min(w - 0.25, h.x + h.w + 0.4), 2.95, { genero: 'frascos', azar: adorno, fondo: 1.9, y0: 0.08, color: '#ece7da', suelo: '#c9c0ae', mostrador: [h.x + h.w * 0.22, h.x + h.w * 0.95, '#f1ede2'] }); C.oscuro(M, h)
  const lat = Math.min(0.62, h.w * 0.17); const fr = 0.4; const z = -0.06
  if (!M.lod) {
    M.mat('cromo', met); const li = (x0, y0, x1, y1) => M.caja(x0, y0, z - 0.03, x1, y1, z + 0.03, 't'); const y = h.y; const x = h.x; const g = 0.045; const T = y + h.h
    li(x, y, x + g, T); li(x + h.w - g, y, x + h.w, T); li(x + lat, y, x + lat + g, T - fr); li(x + h.w - lat - g, y, x + h.w - lat, T - fr); li(x, T - g, x + h.w, T); li(x, T - fr - g, x + h.w, T - fr); for (const q of [x + g, x + h.w - lat]) li(q, y + 0.42, q + lat - g, y + 0.46)
    M.mat('madera', '#e9e4d6'); for (const q of [x + g, x + h.w - lat]) M.caja(q, y, z - 0.01, q + lat - g, y + 0.42, z + 0.01, 't')
    for (const q of [x + g, x + h.w - lat]) for (const [b, c, o] of [[0.62, 0.3, '#d9a441'], [1.05, 0.24, '#b8433a'], [1.48, 0.28, '#4d7f92']]) { M.mat('vidrio', '#a8bcbc').caja(q, y + b - 0.03, z - 0.3, q + lat - g, y + b - 0.01, z - 0.06, 'tid'); M.mat('liso', o); M.caja(q + 0.08, y + b, z - 0.22, q + 0.2, y + b + c, z - 0.12, 'tb'); M.mat('liso', '#efe9da').caja(q + 0.27, y + b, z - 0.22, q + 0.36, y + b + c * 0.7, z - 0.12, 'tb') }
    C.placa(M, x + h.w - lat - 0.35, 1.72, 0.34, 0.44, -1.1, 'aviso', (g, W, H) => { g.fillStyle = '#f7f3e6'; g.fillRect(0, 0, W, H); C.escribe(g, 'PERFUMERÍA', 2, H * 0.1, W - 4, H * 0.25, 'fina', '#27483a'); C.escribe(g, 'DROGUERÍA', 2, H * 0.5, W - 4, H * 0.25, 'fina', '#27483a') })
  }
  { const zz = M.lod ? 0.05 : z + 0.034; const y = h.y + h.h - fr / 2 - 0.01; M.mat('liso', '#f1eee4').cuad([h.x + 0.06, y - 0.15, zz], [h.x + h.w - 0.06, y - 0.15, zz], [h.x + h.w - 0.06, y + 0.15, zz], [h.x + 0.06, y + 0.15, zz]); const e = { tinta: '#1f3b30', fondo: '#f1eee4', z: zz + 0.01, azar: adorno, gasta: 0.05 }; letras(M, t.arabe, h.x + h.w * 0.22, y, h.w * 0.34, 0.24, { ...e, letra: 'naskh', ancha: 1.4 }); letras(M, t.nombre, h.x + h.w * 0.69, y, h.w * 0.54, 0.17, { ...e, letra: 'fina', ancha: 1.5 }) } C.escalon(M, h, 0.08, 0.05)
  // marquesina, rótulo alto con la cruz y ventana con persiana
  M.mat('cal', cal).caja(0, 3.62, 0, w, 3.74, 0.42, 't'); C.farolito(M, h.x + h.w + 0.28, 2.35, 0.26)
  if (plantas > 1) {
    C.cierre(M, v, { color: C.de(azar, ['#8c8f86', '#7d8a7c', '#9b9482']), baja: C.de(azar, [1, 1, 0.6]), z: -0.12 }); if (!M.lod) { M.mat('vidrio').cuad([v.x, v.y, -0.18], [v.x + v.w, v.y, -0.18], [v.x + v.w, v.y + v.h, -0.18], [v.x, v.y + v.h, -0.18]); M.mat('sillar', '#d9d2c2').caja(v.x - 0.08, v.y - 0.06, -0.2, v.x + v.w + 0.08, v.y, 0.09, 't') }
    C.placa(M, cx, 4.42, 0.5, 0.5, 0.03, 'farmacia cruz', (g, W, H) => cruz(g, W / 2, H / 2, H * 0.47), { fondo: C.enCal(cal) }); letras(M, t.subtitulo, cx, 3.94, 2.3, 0.3, { letra: 'grotesca', tinta: '#1f5a3e', fondo: cal, z: 0.3, bulto: 0.04, ancha: 1.7, gasta: 0.05, azar: adorno }); if (!M.lod) M.mat('metal', '#5b605c').caja(cx - 1.2, 3.74, 0.29, cx + 1.2, 3.775, 0.35, '')
    C.cornisa(M, 0, w, alto - 0.12, { sale: 0.1, alto: 0.1, color: cal })
  } else { C.placa(M, w - 0.75, 3.2, 0.62, 0.62, 0.022, 'cruz suelta', (g, W, H) => { cruz(g, W / 2, H / 2, H * 0.46) }, { fondo: C.enCal(cal) }); C.cornisa(M, 0, w, alto - 0.12, { sale: 0.12, alto: 0.1, color: cal }) }
  C.bandera(M, w - 0.32, 3.05, 0.72, 0.72, { texto: 'hoechst', disco: true, fondo: '#f4f1e8', pinta: (g, W, H) => { g.strokeStyle = '#1f3f6d'; g.lineWidth = H * 0.05; g.beginPath(); g.arc(W / 2, H / 2, H * 0.45, 0, 7); g.stroke(); pon(g, 'Hoechst', W * 0.14, H * 0.2, W * 0.72, H * 0.3, 'grotesca', '#1f3f6d'); pon(g, 'أدوية', W * 0.26, H * 0.52, W * 0.48, H * 0.26, 'cartel', '#1f3f6d') } }); if (!M.lod) C.bandera(M, w - 0.32, 2.42, 0.6, 0.3, { texto: 'hoechst ar', fondo: '#f4f1e8', sale: 0.18, pinta: (g, W, H) => pon(g, 'هوكست', W * 0.12, H * 0.12, W * 0.76, H * 0.76, 'gruesa', '#1f3f6d') }); C.tuberia(M, 0.14, alto - 0.1)
  return { alto, luces: [[cx, 2.5, -0.9, 1.3], [h.x + h.w + 0.28, 2.2, 0.35, 0.7], ...(plantas > 1 ? [[cx, 4.3, 0.6, 0.5]] : [])] }
}
function cruz (g, x, y, r) { g.fillStyle = '#1f6a45'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#f4f1e8'; g.beginPath(); g.arc(x, y, r * 0.84, 0, 7); g.fill(); g.fillStyle = '#1f6a45'; const a = r * 0.2; const b = r * 0.62; g.fillRect(x - a, y - b, 2 * a, 2 * b); g.fillRect(x - b, y - a, 2 * b, 2 * a) }
export const vistas = [{ desde: [2.2, 1.6, 8.5], a: [0.2, 1.9, 0], fov: 45, hora: 11, foto: 108 }, { desde: [6, 1.7, 14], a: [0, 3.9, 0], fov: 42, hora: 12, foto: 56 }]
export const { construye, luces } = C.monta(id, fachada, { w: 6.2, plantas: 2 })
