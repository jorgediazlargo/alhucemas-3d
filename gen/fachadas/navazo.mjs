// Casa Navazo (foto 77): almacén de una planta en esquina, cierres metálicos con montante calado, alero fino, hierros de toldo en V y rótulo pintado en el muro.
import * as C from './comun/comercio.mjs'
import { letras } from '../rotulista/letras.mjs'
export const id = 'navazo'; export const tipo = 'comercio'; export const ancho = [6, 13]; export const plantas = [1, 1]
export const TEXTOS = { nombre: 'CASA NAVAZO' }

export function fachada (M, { w, azar, textos }) {
  const adorno = C.hijo(azar)
  const t = { ...TEXTOS, ...textos }; const cal = C.de(azar, C.CAL); const zoc = C.de(azar, ['#a6a198', '#9d9a92', '#8f959a']); const hier = C.de(azar, ['#6f7674', '#7b7668', '#667079'])
  const n = Math.max(2, Math.round((w - 0.4) / 3.1)); const X = C.ejes(0.2, w - 0.2, n); const a = Math.min(1.62, w / n - 1.05); const alto = 4.2; const fin = 4.85; const mont = C.de(azar, ['#b3b5aa', '#a5aa9c', '#b0a48e'])
  const H = X.map(x => ({ x: x - a / 2, y: 0.1, w: a, h: 2.72 })); const abierto = C.de(azar, [-1, 0, 1, 1]) ; const una = Math.min(n - 1, abierto)
  C.pared(M, w, [[-1, 1.02, 'revoco', zoc, 0.02], [1.02, fin, 'cal', cal]], H, { prof: 0.24, rel: [[3.98, 4.16]] }); C.peto(M, w, alto, fin, cal)
  H.forEach((h, i) => {
    const sube = i === una; if (sube) { C.tienda(M, Math.max(0.2, h.x - 0.7), Math.min(w - 0.2, h.x + h.w + 0.7), 2.95, { genero: C.de(azar, ['latas', 'telas']), azar: adorno, fondo: 1.8, mostrador: [h.x + 0.2, h.x + h.w + 0.4, '#8a6440'] }); C.oscuro(M, h) }
    C.cierre(M, h, { color: hier, tapa: 0.46, tapaColor: mont, baja: sube ? 0.12 : 1, z: -0.13 }); C.escalon(M, h, 0.1, 0.08)
    if (M.lod) return
    M.mat('metal', '#3d413f'); for (let j = 0; j < 3; j++) { const x = h.x + a * (j + 0.5) / 3; const y = 2.59; const r = 0.13; rombo(M, x, y, r * 1.35, r) } // montante de hierro calado
    // guías verticales y tijeras del toldo, en V, a los lados de cada hueco
    M.mat('metal', '#77736a'); for (const x of [h.x - 0.2, h.x + a + 0.2]) if (x > 0.08 && x < w - 0.08) M.caja(x - 0.012, 1.15, 0, x + 0.012, 3.0, 0.035, 't')
  })
  if (!M.lod) for (let i = 0; i < n; i++) { const x = i < n - 1 ? (X[i] + X[i + 1]) / 2 : X[i] + w / n / 2 - 0.42; if (x > w - 0.3) continue; M.mat('metal', '#4b4943').tubo([[x - 0.32, 3.85, 0.03], [x, 2.35, 0.09], [x + 0.32, 3.85, 0.03]], 0.014, 4); M.caja(x - 0.05, 2.32, 0, x + 0.05, 2.38, 0.11, 't') }
  // alero fino con canto oscuro
  M.mat('cal', cal).caja(0, 4.06, 0, w, 4.16, 0.42, 't'); if (!M.lod) { M.caja(0, 3.98, 0, w, 4.06, 0.12, 'ta'); M.mat('metal', '#4d4a45').caja(0, 4.13, 0.42, w, 4.18, 0.45, 't') }
  const L = Math.min(w - 0.7, 6.4 * Math.max(1, Math.min(1.25, w / 9))); letras(M, t.nombre, w / 2, 3.48, L, 0.6, { letra: 'bloque', aire: 0.14, tinta: C.de(azar, ['#5f6160', '#56606b', '#6b5a50']), fondo: cal, ancha: 1.9, gasta: 0.2, azar: adorno })
  // tubería y bote de cables de la esquina
  if (!M.lod) { M.mat('metal', '#3a3835'); M.caja(0.1, 2.6, 0, 0.22, 2.95, 0.12, 't'); M.caja(0.12, 3.3, 0, 0.2, 3.5, 0.16, 't') } C.farolito(M, w / 2 - L * 0.095, 3.86, 0.36)
  return { alto, luces: [[w / 2, 3.7, 0.5, 0.8], ...(una >= 0 ? [[X[una], 2.4, -0.8, 0.9]] : [])] }
}
function rombo (M, x, y, a, b) { const g = 0.022; const p = [[-a, 0], [0, -b], [a, 0], [0, b]]; for (let i = 0; i < 4; i++) { const [q, r] = [p[i], p[(i + 1) % 4]]; const k = 1 - g / b * 1.3; M.cuad([x + q[0], y + q[1], -0.115], [x + r[0], y + r[1], -0.115], [x + r[0] * k, y + r[1] * k, -0.115], [x + q[0] * k, y + q[1] * k, -0.115]) } }
export const vistas = [{ desde: [-6.3, 1.6, 9.6], a: [-1.2, 1.9, 0], fov: 48, hora: 11, foto: 77 }, { desde: [3, 1.6, 5.5], a: [0.5, 1.9, 0], fov: 60, hora: 10 }]
export const { construye, luces } = C.monta(id, fachada, { w: 9.6, plantas: 1 })
