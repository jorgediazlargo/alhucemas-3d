// «Tarta de merengue»: dos plantas, balcones de hierro con machón de obra (157), ventanas con antepecho labrado y festón (38), pretil calado con florones.
import * as V from './_vivienda.mjs'
import * as K from './comun/centro.mjs'
export const id = 'merengue'; export const tipo = 'vivienda'; export const ancho = [5, 12]; export const plantas = [2, 3]
const H0 = 3.9; const H1 = 3.45
export function fachada (M, { w, plantas: np = 2, azar, fuerza } = {}) {
  const R = V.dado(azar, fuerza); const muro = V.muroColor(R, 0.22); const blanco = '#fbfaf5'; const carp = R.de(V.CARP, 'carp'); const lam = R.de(K.LAMA, 'lam'); const zoc = R.de(V.ZOC, 'zoc'); const az = R.si(0.35, 'cen') ? R.de(['#7fa3c0', '#8fb0b5'], 'ca') : null
  const traza = R.de(['balcones', 'balcones', 'labrada'], 'traza'); const n = Math.max(2, Math.round((w - 0.4) / 2.2)); const E = Array.from({ length: n }, (_, i) => 0.35 + (w - 0.7) * (i + 0.5) / n); const paso = (w - 0.7) / n; const alto = H0 + H1 * (np - 1); const L = []; const m = (n - 1) / 2; const centro = i => Math.abs(i - m) < 0.6
  // planta baja
  const kp = R.de([0, n - 1, Math.floor(n / 2)], 'kp'); const zy = 1; const v0 = M.nv
  const B = E.map((x, i) => i === kp ? { t: 'p', ...V.hueco(x, 0.14, 1.2, 2.76, traza === 'labrada' && R.si(0.5, 'pa') ? 'medio' : undefined) } : R.si(0.36, 'pp', i) ? { t: 'q', ...V.hueco(x, 0.14, 1.1, 2.76) } : { t: 'v', ...V.hueco(x, zy + 0.05, 1, 1.85) })
  V.pano(M, 0, w, [[-1, zy, 'cal', zoc], ...(az ? [[zy, zy + 0.05, 'cal', az]] : []), [zy + (az ? 0.05 : 0), H0 - 0.14, ...muro]], B, { ys: [H0 - 0.2], xs: [0.34, w - 0.34] })
  B.forEach((h, i) => {
    if (h.t !== 'v') { V.puerta(M, h, { pomo: i === kp, color: h.t === 'p' ? carp : R.de(V.CARP, 'cq', i), montante: h.arco ? 0.6 : 0.42 }); V.umbral(M, h) } else { V.vidriera(M, h, { color: carp }); if (R.si(0.45, 'l', i)) V.lamas(M, h, { color: lam }); else V.persiana(M, h, { color: lam, baja: R.entre(0.1, 0.75, 'b', i) }); V.reja(M, h, { cada: 0.16 }); V.alfeizar(M, h) }
    if (!h.arco && traza !== 'labrada') V.recerco(M, h, { color: blanco, g: 0.13, pie: false })
  })
  M.mat('cal', blanco); V.banda(M, 0, w, V.gola(H0 - 0.2, 0.09, 0.16), { lejos: false })
  for (let p = 1; p < np; p++) {
    const y = H0 + H1 * (p - 1); const bal = E.map((_, i) => traza === 'balcones' ? (n < 3 || i % 2 === (n % 2 ? Math.floor(m) % 2 : 0) || i === n - 1 && n % 2 === 0) : centro(i) && n % 2 === 1)
    const A = E.map((x, i) => bal[i] ? V.hueco(x, y + 0.02, 1.0, 2.5, R.si(0.25, 'arcos') ? 'rebajado' : undefined) : V.hueco(x, y + 0.95, 1.0, 1.57)); V.pano(M, 0, w, [[y - 0.14, y + H1 - (p === np - 1 ? 0.12 : 0.14), ...muro]], A, { ys: [y - 0.04, y + H1 - 0.2], xs: [0.34, w - 0.34] })
    A.forEach((h, i) => {
      const u = R('u', p, i); if (bal[i]) V.vidriera(M, h, { color: carp, trav: [0.45], zoc: 0.7 }); else V.vidriera(M, h, { color: carp }); const alta = bal[i] ? { ...h, y: h.y + 0.7, h: h.h - 0.7 } : h
      if (u < 0.3) V.lamas(M, h, { color: lam }); else if (u < 0.5) V.lamas(M, h, { color: lam, abre: 2 }); else if (u < 0.68) V.persiana(M, alta, { color: lam, baja: R.entre(0.25, 0.85, 'bj', p, i) }); else if (u < 0.8 && !h.arco) V.cordel(M, h, bal[i] ? { vuelo: 0.6, apoya: 1.02 } : { baja: R.entre(0.35, 0.8, 'bj', p, i) })
      if (!h.arco) V.guardapolvo(M, h, { color: blanco, sube: 0.18 })
      if (bal[i]) balcon(M, R, h, y, p, i, traza, blanco); else { V.alfeizar(M, h, { color: blanco }); if (traza === 'labrada') labra(M, h, y + 0.2, blanco); if (R.si(0.3, 'mz', p, i)) V.macetas(M, h.x + h.w / 2, h.y, 0.0, R, `${p}-${i}`, { ancho: 0.8 }) }
    })
    if (p < np - 1) { M.mat('cal', blanco); V.banda(M, 0, w, V.filete(y + H1 - 0.2, 0.06, 0.12), { lejos: false }) }
  }
  if (traza === 'labrada' && !M.lod) { M.mat('cal', blanco); const k = Math.round(w / 0.42); for (let i = 0; i < k; i++) { const a = w * i / k; const s = w / k; M.tri([a, alto - 0.14, 0.02], [a + s / 2, alto - 0.36, 0.02], [a + s, alto - 0.14, 0.02]) } } // festón bajo la cornisa
  if (!M.lod) { M.mat('cal', blanco); for (const x of [0, w - 0.34]) V.rect(M, x, zy + 0.05, x + 0.34, H0 - 0.2, 0.02), V.rect(M, x, H0, x + 0.34, alto - 0.1, 0.02) } // pilastras
  M.mat('cal', blanco); V.banda(M, 0, w, V.gola(alto - 0.12, 0.24, 0.26))
  const rem = R.de(['', '', 'balaustrada', 'cresta', 'celosia'], 'pretil'); if (rem) K.pretil(M, R, w, alto, 0.86, muro, { traza: rem }); else remate(M, R, w, n, paso, alto, muro, blanco)
  if (!M.lod) { if (R.si(0.6, 'baj')) V.bajante(M, w - 0.42, 0.1, alto - 0.15); if (R.si(0.6, 'cab')) V.cable(M, 0.05, w - 0.05, H0 - 0.42, R, 0) }
  if (R.si(0.25, 'far')) L.push(V.farol(M, Math.min(w - 0.5, B[kp].x + B[kp].w + 0.35), 2.75, { fuerza: 0.6 })); V.numero(M, Math.max(0.16, B[kp].x - 0.32), 2.05, R)
  K.patina(M, v0, R, alto - 0.5, alto + 1.4); K.patina(M, v0, R, zy + 0.02, zy + 0.08, 0.07); return { alto, luces: L }
}
function balcon (M, R, h, y, p, i, traza, blanco) {
  const a = h.w + 0.62; const x = h.x - 0.31; const v = 0.58; V.losa(M, x, y, a, v, { perfil: traza === 'balcones' ? 'repisa' : 'moldura', color: blanco }); if (M.lod) return
  if (traza === 'balcones' && R.si(0.6, 'mach')) { const c = x + a / 2; M.mat('cal', blanco).caja(c - 0.13, y, v - 0.24, c + 0.13, y + 1.0, v + 0.005, 'b'); M.caja(c - 0.17, y + 1.0, v - 0.28, c + 0.17, y + 1.07, v + 0.04, ''); V.rect(M, c - 0.075, y + 0.2, c + 0.075, y + 0.86, v + 0.025); V.hierro(M, x, y, a / 2 - 0.09, v, { lados: 'i', cada: 0.14, dibujo: 'lisa' }); V.hierro(M, c + 0.09, y, a / 2 - 0.09, v, { lados: 'd', cada: 0.14 }) } else K.barandal(M, x, y, a, v, { losa: null, dibujo: R.si(0.5, 'dib') })
  if (R.si(0.4, 'mt', p, i)) V.macetas(M, x + 0.4, y, v - 0.2, R, `${p}-${i}`)
}
function labra (M, h, y, blanco) { // panel de rombos bajo la ventana (38)
  if (M.lod) return; M.mat('cal', '#dcd6c8'); V.rect(M, h.x - 0.05, y, h.x + h.w + 0.05, h.y - 0.12, 0.018); M.mat('cal', blanco); const k = 4; const s = (h.w + 0.1) / k; const a = (h.y - 0.12 - y) / 2
  for (let i = 0; i < k; i++) for (let j = 0; j < 2; j++) { const cx = h.x - 0.05 + s * (i + 0.5); const cy = y + a * (j + 0.5); M.cuad([cx, cy - a * 0.44, 0.034], [cx + s * 0.44, cy, 0.034], [cx, cy + a * 0.44, 0.034], [cx - s * 0.44, cy, 0.034]) }
}
const calado = (M, a, b, y0, y1) => { M.mat('cal', K.BLANCO); const n = Math.max(1, Math.round((b - a) / 0.3)); for (let i = 0; i < n; i++) K.balaustre(M, a + (b - a) * (i + 0.5) / n, y0, y1, -0.1) }
function remate (M, R, w, n, paso, y, muro, blanco) {
  const b = y + 0.86; const estilo = R.de(['calado', 'calado', 'crestas'], 'rem'); const ancha = Math.min(3.2, w * 0.42); const c0 = w / 2 - ancha / 2; const c1 = w / 2 + ancha / 2; const q = ancha / 2
  // cresta central mixtilínea
  M.mat(...muro); V.silueta(M, [[c0, y], [c1, y], [c1, b - 0.02], [c1 - q * 0.12, b + 0.02, 1], [c1 - q * 0.2, b + 0.16, 1], [c1 - q * 0.42, b + 0.2, 1], [c1 - q * 0.55, b + 0.38, 1], [w / 2 + q * 0.22, b + 0.5], [w / 2 - q * 0.22, b + 0.5], [c0 + q * 0.55, b + 0.38, 1], [c0 + q * 0.42, b + 0.2, 1], [c0 + q * 0.2, b + 0.16, 1], [c0 + q * 0.12, b + 0.02, 1], [c0, b - 0.02]], 0.2, 0.02)
  if (!M.lod) { M.mat('cal', blanco); M.en(w / 2, y + 0.62, 0.02, 0, () => M.gira('x', Math.PI / 2, () => M.torno([[0.3, 0], [0.26, 0.05], [0.1, 0.06], [0, 0.1]], 8))); V.floron(M, w / 2, b + 0.5, -0.08, 1.15); V.banda(M, c0 + 0.12, c1 - 0.12, V.filete(y + 0.2, 0.03, 0.05), { z: 0.02 }) }
  const M1 = [0, c0 - 0.3]; const M2 = [c1, w - 0.3]; const machon = x => { if (M.lod) return; M.mat('cal', blanco).caja(x, y, -0.24, x + 0.3, b + 0.1, 0.03, 'b'); M.caja(x - 0, b + 0.1, -0.28, x + 0.3, b + 0.17, 0.07, ''); V.floron(M, x + 0.15, b + 0.17, -0.1) }
  machon(M1[0]); machon(M2[1])
  for (const [a, z] of [[0.3, c0], [c1, w - 0.3]]) {
    const l = z - a; if (l < 0.15) continue; if (estilo === 'crestas') { M.mat(...muro); const k = Math.max(1, Math.round(l / 0.62)); const p = [[a, y], [z, y]]; for (let i = k; i > 0; i--) { const s = l / k; const x = a + s * i; p.push([x, b - 0.3, i === k ? 0 : 1], [x - s * 0.25, b - 0.08, 1], [x - s * 0.5, b + 0.02, 1], [x - s * 0.75, b - 0.08, 1]) } p.push([a, b - 0.3]); V.silueta(M, p, 0.18); continue }
    if (M.lod) { M.mat('cal', blanco).caja(a, y, -0.2, z, b, 0, 'bid'); continue }
    M.mat('cal', blanco).caja(a, y, -0.2, z, y + 0.16, 0, 'bid'); M.caja(a, b - 0.13, -0.22, z, b, 0.02, 'id'); if (l > 2.2 && !M.lod) { const c = (a + z) / 2; M.caja(c - 0.13, y + 0.16, -0.21, c + 0.13, b - 0.13, 0.02, 'ab'); V.floron(M, c, b, -0.1, 0.85); calado(M, a, c - 0.13, y + 0.16, b - 0.13); calado(M, c + 0.13, z, y + 0.16, b - 0.13) } else if (!M.lod) calado(M, a, z, y + 0.16, b - 0.13)
  }
}
export const vistas = [{ desde: [0, 1.7, 14], a: [0, 4.1, 0], fov: 60, hora: 11, foto: 38 }, { desde: [6.5, 1.7, 6], a: [-3, 4.2, 0], fov: 60, hora: 15.5, foto: 157 }, { desde: [-9, 12, -10], a: [0, 7, 0], fov: 60, hora: 11 }]
export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 6.2, plantas: 2 }, { w: 8.6, plantas: 2 }, { w: 11.4, plantas: 3 }], fachada)) }
