// Tipo «Pensión Tejera» (foto 98): dos plantas encaladas, puertas-balcón de medio punto con balcón corrido de hierro, cornisa doble y peto recortado.
import * as V from './_vivienda.mjs'
export const id = 'tejera'; export const tipo = 'vivienda'; export const ancho = [8, 13.5]; export const plantas = [2, 3]
const H0 = 3.95; const H1 = 3.35
export function fachada (M, { w, plantas: np = 2, azar, textos, fuerza, llana = false } = {}) { // llana: la misma casa sin arcos ni remate ondulado (gen/fachadas/corrida.mjs)
  const R = V.dado(azar, fuerza); const [mk, mc] = V.muroColor(R, 0.2); const muro = [mk, mc]; const carp = R.de(['#8a6d56', '#967558', '#7f9484', '#7a6656'], 'carp'); const zoc = R.de(V.ZOC, 'zoc'); const az = R.si(0.3, 'cen') ? '#6d93b4' : null
  const N = Math.max(3, Math.round(w / 2.8)); const E = Array.from({ length: N }, (_, i) => 1.15 + (w - 2.3) * i / (N - 1)); const alto = H0 + H1 * (np - 1); const L = []
  // planta baja: portal en arco cerca del centro, tiendas cerradas y puertas
  const kp = Math.floor(N / 2) - (N % 2 ? 0 : R.si(0.5, 'lado') ? 1 : 0); const B = ejesBajos(w, N).map((x, i) => {
    if (i === kp) return { t: 'portal', ...V.hueco(x, 0.1, 1.2, 2.75, llana ? undefined : 'medio') }
    const t = R.de(['tienda', 'cierre', 'ventana', 'puerta', 'ventana'], 'pb', i); return { t, ...(t === 'tienda' ? V.hueco(x, 0.62, 1.55, 1.65) : t === 'cierre' ? V.hueco(x, 0.02, 1.4, 2.25) : t === 'ventana' ? V.hueco(x, 0.92, 0.95, 1.75) : V.hueco(x, 0.1, 1.15, 2.57)) }
  })
  const zy = 0.86; V.pano(M, 0, w, [[-1, zy, 'cal_vieja', zoc], ...(az ? [[zy, zy + 0.07, 'cal', az]] : []), [az ? zy + 0.07 : zy, H0 - 0.17, ...muro]], B, { ys: [3.4, 3.46] })
  B.forEach((h, i) => {
    if (h.t === 'portal') { V.puerta(M, h, { color: carp, montante: 0.6 }); V.umbral(M, h) } else if (h.t === 'puerta') { V.puerta(M, h, { color: R.de([carp, '#7795a0', '#8d6b4c'], 'cp', i), montante: 0.45 }); V.umbral(M, h) } else if (h.t === 'cierre') V.persiana(M, h, { color: '#a5a69f', baja: 1, z: -0.1 }); else if (h.t === 'tienda') { V.vidriera(M, h, { color: carp, trav: [] }); if (R.si(0.5, 'tp', i)) V.persiana(M, h, { color: '#a5a69f', baja: 0.35 }); V.alfeizar(M, h) } else { V.vidriera(M, h, { color: carp }); V.persiana(M, h, { color: R.de(V.LAMA, 'lp'), baja: R.entre(0.15, 0.7, 'bp', i) }); V.reja(M, h, { cada: 0.16 }); V.alfeizar(M, h) }
  })
  M.mat(...muro); V.banda(M, 0, w, V.filete(3.4, 0.03, 0.06), { lejos: false })
  for (let p = 1; p < np; p++) { // plantas de arriba: arcos con un solo balcón de lado a lado
    const y = H0 + H1 * (p - 1); const A = E.map(x => V.hueco(x, y, 0.95, llana ? 2.3 : 2.45, llana ? undefined : 'medio')); V.pano(M, 0, w, [[y - 0.17, y + H1 - (p === np - 1 ? 0.12 : 0.17), ...muro]], A, { ys: [y] })
    const zurdo = R.si(0.5, 'bz', p); const x0 = E[0] - 0.75; const x1 = w - 0.3; const b0 = zurdo ? x0 : 0.3; const b1 = zurdo ? x1 : w - x0; V.losa(M, b0, y, b1 - b0, 0.62, { perfil: 'moldura' }); V.hierro(M, b0, y, b1 - b0, 0.62, { alto: 0.98, cada: 0.22, bola: true })
    if (!M.lod) { M.mat('metal', V.HIERRO); const nq = Math.max(2, Math.round((b1 - b0) / 2.7)); for (let i = 1; i < nq; i++) V.listel(M, [b0 + (b1 - b0) * i / nq, y, 0.57], [b0 + (b1 - b0) * i / nq, y + 1.06, 0.57], 0.019); const c = (b0 + b1) / 2 + 0.25; for (const [a, h0, h1] of [[c, 0.3, 0.68], [c + 0.42, 0.3, 0.68]]) V.listel(M, [a, y + h0, 0.585], [a, y + h1, 0.585], 0.015); for (const h of [0.3, 0.5, 0.68]) V.listel(M, [c - 0.2, y + h, 0.585], [c + 0.62, y + h, 0.585], 0.015) }
    A.forEach((h, i) => { const u = R('ab', p, i); V.vidriera(M, h, { color: carp, trav: [0.42], zoc: 0.75 }); if (u < 0.35) V.persiana(M, { ...h, y: h.y + 0.75, h: h.h - 0.75 }, { color: R.de(V.LAMA, 'lp'), baja: R.entre(0.3, 0.9, 'bj', p, i) }); if (R.si(0.3, 'mt', p, i)) V.macetas(M, Math.min(w - 0.75, h.x + h.w + 0.3), y, 0.42, R, `${p}-${i}`) })
  }
  // cornisa doble y peto
  M.mat('cal', '#f8f5ec'); V.banda(M, 0, w, V.gola(alto - 0.12, 0.17, 0.2)); V.banda(M, 0, w, V.filete(alto - 0.36, 0.05, 0.08), { lejos: false })
  M.mat(...muro); const b = alto + 0.62; llana ? V.peto(M, 0, w, alto, b, 0.2, 'b') : V.silueta(M, peto(R, w, E, alto, b), 0.2)
  const mach = zx => { if (M.lod) return; M.mat('cal', '#f8f5ec').caja(zx, alto + 0.08, -0.24, zx + 0.36, b + 0.36, 0.04, 'b'); V.bola(M, zx + 0.18, b + 0.36) }; if (!llana) mach(0); if (!llana && (w > 10 || R.si(0.4, 'dos'))) mach(w - 0.36)
  if (!M.lod && R.si(0.7, 'cable')) V.cable(M, 0, w, 3.62, R, 0)
  L.push(V.farol(M, 0.42, H0 + 1.95, { fuerza: 0.8 })); const T = [textos].flat().map(t => t?.nombre || t).filter(t => typeof t === 'string')
  if (T.length) { const h = B[kp]; if (!M.lod) { M.mat('metal', '#4a4640').caja(h.x - 0.32, 2.62, 0.02, h.x - 0.27, 3.12, 0.6, 't'); for (const s of [0, 1]) M.en(h.x - 0.295 + (s ? 0.045 : -0.045), 2.87, 0.31, s ? Math.PI / 2 : -Math.PI / 2, () => M.rotulo(T[0].replace(' ', '\n'), 0, 0, 0.54, 0.46, 0, { letra: 'palo', fondo: '#f1ecdc', tinta: '#7b2f2a' })) } } else V.numero(M, B[kp].x + B[kp].w + 0.3, 2.1, R)
  return { alto, luces: L }
}
const ejesBajos = (w, n) => Array.from({ length: n }, (_, i) => 1.15 + (w - 2.3) * (i + (n > 3 && i % 2 ? 0.06 : 0)) / (n - 1))
function peto (R, w, E, y0, b) { // remate ondulado: lomos bajos entre ejes y uno alto en medio
  const p = [[0, y0], [w, y0], [w, b]]; const m = w / 2; const n = Math.max(2, Math.round((w - 3.4) / 2 / 1.25)); const paso = (w - 3.4) / 2 / n
  const almena = c => { const a = 0.24; p.push([c + a + 0.14, b, 1], [c + a, b + 0.17, 1], [c, b + 0.25, 1], [c - a, b + 0.17, 1], [c - a - 0.14, b, 1]) }
  for (let i = 0; i < n; i++) almena(w - 0.55 - paso * (i + 0.5) + 0.0)
  p.push([m + 1.05, b, 1]); for (const [x, y, l] of [[0.95, 0.14, 1], [0.7, 0.2], [0.45, 0.42, 1], [0.2, 0.52], [-0.2, 0.52], [-0.45, 0.42, 1], [-0.7, 0.2], [-0.95, 0.14, 1], [-1.05, 0, 1]]) p.push([m + x, b + y, l])
  for (let i = 0; i < n; i++) almena(0.55 + paso * (n - i - 0.5)); p.push([0, b]); return p
}
export const vistas = [{ desde: [0.4, 1.7, 15], a: [0, 3.9, 0], fov: 52, hora: 12, foto: 98 }, { desde: [9, 1.7, 9], a: [1, 4, 0], fov: 60, hora: 16 }, { desde: [-10, 13, -12], a: [0, 6, 0], fov: 60, hora: 11 }]
export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 8.4, plantas: 2 }, { w: 11.2, plantas: 2, textos: ['PENSIÓN TEJERA'] }, { w: 13, plantas: 3 }], fachada)) }
