// Casas bajas encaladas de 1930. Cuatro remates: calado (6), frontón ondulado con tejadillos (4), peto escalonado (3) y balaustrada con guardapolvos (76, 47).
import * as V from './_vivienda.mjs'
import * as K from './comun/centro.mjs'
export const id = 'baja_1930'; export const tipo = 'vivienda'; export const ancho = [5, 16]; export const plantas = [1, 1]
export function fachada (M, { w, azar, fuerza } = {}) {
  const R = V.dado(azar, fuerza); const traza = R.de(['calado', 'ondulado', 'escalonado', 'balaustrada'], 'traza'); const muro = V.muroColor(R, 0.08); const blanco = '#fbfaf5'; const carp = R.de(V.CARP, 'carp'); const lam = R.de(K.LAMA, 'lam'); const L = []
  const zoc = R.de([null, '#a9a9a4', '#9aa6b0', '#b3a996'], 'zoc') || (traza === 'balaustrada' ? '#a3a09a' : null); const az = R.si(0.3, 'cen') ? '#86a8c6' : null; const alto = traza === 'balaustrada' ? 4.35 : traza === 'ondulado' ? 3.75 : 3.6; const zy = traza === 'balaustrada' ? 0.92 : 1.05; const v0 = M.nv
  const n = Math.max(2, Math.round(w / (traza === 'balaustrada' ? 1.95 : 2.1))); const kp = R.de([0, n - 1, Math.floor(n / 2)], 'kp'); const E = V.ejes(w, w / n)
  const B = E.map((x, i) => { const pu = i === kp || (n > 5 && i === (kp + 3) % n); if (traza === 'balaustrada') return pu || R.si(0.35, 'p', i) ? { t: 'p', ...V.hueco(x, 0.12, 1.05, 2.78) } : { t: 'v', ...V.hueco(x, zy + 0.05, 0.98, 1.93) }; if (pu || R.si(0.13, 'p', i)) return { t: 'p', ...V.hueco(x, 0.12, 1.0, 2.6, traza === 'calado' && R.si(0.6, 'arc') ? 'medio' : undefined) }; return traza === 'escalonado' ? { t: 'v', ...V.hueco(x, zy + 0.03, n < 4 && R.si(0.4, 'anc') ? 1.4 : 1, 1.64) } : { t: 'v', ...V.hueco(x, zy + 0.05, traza === 'ondulado' && R.si(0.3, 'est', i) ? 0.75 : 1, 1.62) } })
  V.pano(M, 0, w, [[-1, zy, 'cal', zoc || V.mezcla(muro[1], '#b9b2a4', 0.2)], ...(az ? [[zy, zy + 0.05, 'cal', az]] : []), [zy + (az ? 0.05 : 0), alto - 0.1, ...muro]], B, { ys: traza === 'calado' ? [alto - 0.16] : traza === 'ondulado' ? [alto - 0.34, alto - 0.14] : traza === 'escalonado' ? [alto - 0.2] : [alto - 0.42, alto - 0.34, alto - 0.12] })
  B.forEach((h, i) => {
    if (h.t === 'p') { V.puerta(M, h, { pomo: i === kp, color: i === kp ? carp : R.de(V.CARP, 'cq', i), hojas: h.arco ? 1 : 2, montante: h.h > 2.5 ? 0.45 : 0, tablas: traza === 'calado' }); V.umbral(M, h) } else {
      V.vidriera(M, h, { color: R.si(0.5, 'cv') ? '#eeeade' : carp, hojas: 2, trav: h.h > 1.5 ? [0.7] : [0.5] }); const u = R('u', i); if (traza === 'escalonado') V.lamas(M, h, { color: lam, hojas: h.w > 1.3 ? 4 : 2, abre: u < 0.25 && h.w < 1.3 ? 2 : 0 }); else { if (u < 0.45) V.persiana(M, h, { color: lam, baja: R.entre(0.2, 0.9, 'b', i) }); else if (u < 0.65) V.lamas(M, h, { color: lam }); V.reja(M, h, { cada: traza === 'balaustrada' ? 0.16 : 0.15, dibujo: traza === 'balaustrada' ? 'lisa' : R.de(n > 4 ? ['lisa', 'rombos'] : ['anillos', 'anillos', 'rombos', 'lisa'], 'dib') }); if (R.si(0.2, 'mz', i)) V.macetas(M, h.x + h.w / 2, h.y, -0.02, R, i, { ancho: 0.7 }) }
      V.alfeizar(M, h, { color: blanco })
    }
    if (traza === 'escalonado' && h.t === 'v') V.recerco(M, h, { color: blanco, g: 0.13 })
    if (traza === 'balaustrada' && !M.lod) { V.recerco(M, h, { color: blanco, g: 0.12 }); V.guardapolvo(M, h, { color: blanco, sube: 0.24, sale: 0.13 }) }
  })
  const y = alto; M.mat('cal', blanco)
  if (traza === 'calado') {
    V.banda(M, 0, w, V.filete(y - 0.16, 0.06, 0.1)); const b = y + 0.86; const k = Math.max(2, Math.round(w / 1.9)); const s = (w - 0.24) / k
    if (M.lod) { M.mat('cal', '#ebe7dc'); V.peto(M, 0, w, y - 0.1, b) } else { M.mat(...muro).caja(0, y - 0.1, -0.2, w, y + 0.22, 0, 'b'); M.caja(0, b - 0.24, -0.19, w, b, -0.01, ''); for (let i = 0; i <= k; i++) { const x = s * i; M.caja(x, y + 0.02, -0.22, x + 0.24, b + 0.1, 0.02, 'b'); if (i < k) V.balaustres(M, x + 0.24, x + s, y + 0.22, b - 0.24, { cada: 0.37, g: 0.17, z: -0.03 }) } }
  } else if (traza === 'ondulado') { // frontón en el centro y cornisas de teja a los lados
    const f = Math.min(4.2, w * 0.46); const c = w * (n % 2 || w < 7 ? 0.5 : R.de([0.36, 0.64], 'fc')); const a = c - f / 2; const d = c + f / 2; const q = f / 2; M.mat(...muro)
    V.silueta(M, [[a, y - 0.1], [d, y - 0.1], [d, y + 0.42], [d - 0.28, y + 0.42, 1], [d - 0.28, y + 0.72], [d - 0.5, y + 0.72, 1], [c + q * 0.5, y + 0.9, 1], [c + q * 0.28, y + 1.16, 1], [c + q * 0.1, y + 1.26], [c - q * 0.1, y + 1.26], [c - q * 0.28, y + 1.16, 1], [c - q * 0.5, y + 0.9, 1], [a + 0.5, y + 0.72, 1], [a + 0.28, y + 0.72], [a + 0.28, y + 0.42, 1], [a, y + 0.42]], 0.24, 0.02)
    for (const [p, r] of [[0, a], [d, w]]) if (r - p > 0.05) { M.mat(...muro); V.peto(M, p, r, y - 0.1, y + 0.3, 0.2, 'b' + (p ? 'i' : 'd')); tejadillo(M, p, r, y - 0.02, blanco) }
    if (!M.lod) { tejadillo(M, a - 0.04, a + 0.32, y + 0.42, blanco, 0.02); tejadillo(M, d - 0.32, d + 0.04, y + 0.42, blanco, 0.02); M.mat('cal', blanco); for (const s of [-0.1, 0.1]) M.mat('liso', '#4c4a46').cuad([c + s - 0.045, y + 0.42, 0.034], [c + s + 0.045, y + 0.42, 0.034], [c + s + 0.045, y + 0.86, 0.034], [c + s - 0.045, y + 0.86, 0.034]); M.mat('cal', blanco); V.banda(M, a, d, V.filete(y - 0.34, 0.03, 0.06)) }
  } else if (traza === 'escalonado') {
    if (!M.lod) V.banda(M, 0, w, V.filete(y - 0.2, 0.04, 0.07)); const k = Math.max(1, Math.round(w / 5.5)); const p = [[0, y - 0.1], [w, y - 0.1]]; const b = y + 0.42; for (let i = k; i >= 0; i--) { const x = w * i / k; const g = i === 0 || i === k ? 0.75 : 0.5; const e = i === k ? w : x + g; const f = i === 0 ? 0 : x - g; if (i < k) p.push([e + 0.32, b, 1], [e + 0.32, b + 0.16, 1]); p.push([e, i < k ? b + 0.16 : b + 0.34, i < k ? 1 : 0]); if (i < k) p.push([e, b + 0.34, 1]); p.push([f, b + 0.34, i ? 1 : 0]); if (i) p.push([f, b + 0.16, 1], [f - 0.32, b + 0.16, 1], [f - 0.32, b, 1]) }
    M.mat(...muro); V.silueta(M, p, 0.2)
  } else {
    V.banda(M, 0, w, V.gola(y - 0.12, 0.24, 0.26)); if (!M.lod) V.banda(M, 0, w, V.filete(y - 0.42, 0.04, 0.07)); const b = y + 0.95; const k = Math.max(1, Math.round(w / 2.4)); const s = (w - 0.32) / k
    if (M.lod) V.peto(M, 0, w, y, b); else { M.caja(0, y, -0.22, w, y + 0.2, 0, 'b'); M.caja(0, b - 0.13, -0.24, w, b, 0.03, ''); for (let i = 0; i <= k; i++) { const x = s * i; M.caja(x, y + 0.12, -0.26, x + 0.32, b + 0.06, 0.05, 'b'); if (i === 0 || i === k) V.bola(M, x + 0.16, b + 0.06, -0.1, 0.13); if (i < k) for (let j = 0, q = Math.max(1, Math.round((s - 0.32) / 0.29)); j < q; j++) K.balaustre(M, x + 0.32 + (s - 0.32) * (j + 0.5) / q, y + 0.2, b - 0.13, -0.1, 0.075) } }
  }
  if (!M.lod) { if (R.si(0.6, 'cab')) V.cable(M, 0.02, w - 0.02, alto - 0.5, R, 0); if (R.si(0.4, 'baj')) V.bajante(M, R.si(0.5, 'bl') ? 0.14 : w - 0.14, 0.1, alto - 0.2) }
  const p = B[kp]; if (R.si(0.25, 'far')) L.push(V.farol(M, p.x + p.w + 0.32, 2.62, { fuerza: 0.6 })); V.numero(M, p.x - 0.28, 1.95, R); K.patina(M, v0, R, alto - 0.02, alto + 1.4); K.patina(M, v0, R, zy + 0.02, zy + 0.09, 0.07); return { alto, luces: L }
}
function tejadillo (M, x0, x1, y, blanco, z = 0) { // cornisita de ladrillo con una hilada de teja encima
  if (M.lod) { M.mat('teja', '#b99b88').caja(x0, y, 0, x1, y + 0.2, 0.26, 'tidb'); return }
  M.mat('cal', blanco); V.banda(M, x0, x1, [[0, y - 0.12], [0.06, y - 0.12], [0.06, y - 0.05], [0.13, y - 0.05], [0.13, y + 0.03], [0, y + 0.03]], { z }); const T = [[x0 - 0, y + 0.04, 0.27 + z], [x1, y + 0.04, 0.27 + z], [x1, y + 0.24, -0.02 + z], [x0, y + 0.24, -0.02 + z]]
  M.mat('teja', '#b99b88').cuad(...T); M.cuad([x1, y + 0.03, 0.27 + z], [x0, y + 0.03, 0.27 + z], [x0, y + 0.03, z], [x1, y + 0.03, z]); const n = Math.min(26, Math.max(2, Math.round((x1 - x0) / 0.2))); const s = (x1 - x0) / n
  for (let i = 0; i < n; i++) { const c = x0 + s * (i + 0.5); const r = s * 0.36; M.tri([c - r, y + 0.035, 0.285 + z], [c + r, y + 0.035, 0.285 + z], [c, y + 0.035 + r * 1.3, 0.285 + z]); M.tri([c + r, y + 0.035, 0.285 + z], [c, y + 0.26, z - 0.01], [c, y + 0.035 + r * 1.3, 0.285 + z]); M.tri([c, y + 0.26, z - 0.01], [c - r, y + 0.035, 0.285 + z], [c, y + 0.035 + r * 1.3, 0.285 + z]) }
}
export const vistas = [{ desde: [-13, 1.8, 9], a: [-3, 2.2, 0], fov: 55, hora: 11.5, foto: 6 }, { desde: [13, 1.8, 8], a: [4, 2.2, 0], fov: 55, hora: 16, foto: 4 }, { desde: [-3, 1.7, 5.5], a: [2, 2.3, 0], fov: 65, hora: 11, foto: 76 }, { desde: [6, 9, -10], a: [0, 3, 0], fov: 65, hora: 11 }]
export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 9, fuerza: { traza: 0.1 } }, { w: 7, fuerza: { traza: 0.9 } }, { w: 6.4, fuerza: { traza: 0.6 } }, { w: 9.5, fuerza: { traza: 0.3, dib: 0.1 } }], fachada)) }
