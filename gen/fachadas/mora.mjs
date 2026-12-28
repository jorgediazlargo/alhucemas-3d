// Casa rifeña de barrio (detrás de 107, 36 y ladera de 143): muro casi ciego encalado a brocha, una puerta pintada bajo arco, ventanucos altos, rollizos del terrado.
import * as V from './_vivienda.mjs'
import * as K from './_barrio.mjs'
export const id = 'mora'; export const tipo = 'moro'; export const ancho = [4.5, 12]; export const plantas = [1, 2]
const AZUL = ['#a3c8e2', '#a9cde0', '#8fb9da']; const VERDE = ['#a8cfb0', '#97c4ac', '#b0cfb4']; const PARDO = ['#a98c6c', '#9b8168']
export function fachada (M, { w, plantas: np = 1, azar, fuerza } = {}) {
  const R = V.dado(azar, fuerza); const h0 = R.entre(3.15, 3.5, 'h0'); const arco = R.de(['medio', 'herradura', 'herradura', undefined], 'arco'); const lado = R.si(0.5, 'lado'); const dx = Math.min(w * 0.36, 2.4)
  const px = lado ? dx : w - dx; const libre = lado ? [px + 1, w - 0.5] : [0.5, px - 1]; const l = libre[1] - libre[0]; const m = l < 0.9 ? 0 : l > 5 && R.si(0.6, 'dos') ? 2 : 1
  return casa(M, R, { w, np, h0, alto: h0 + (np - 1) * 2.95, px, lado, arco, py: 0.14, pw: R.entre(1.0, 1.2, 'pw'), ejes: Array.from({ length: m }, (_, i) => libre[0] + l * (i + 0.5) / m) })
}
// Dibuja la casa. px: eje de la puerta; ejes: los de las ventanas de abajo; h0: alto de la planta baja; lado: puerta a la izquierda.
export function casa (M, R, { w, np, h0, alto, px, lado, arco, py, pw, ejes, sube = 0.5 }) {
  const color = R.de(R.si(0.45, 'az') ? AZUL : R.si(0.65, 'vd') ? VERDE : PARDO, 'col'); const cal = R.si(0.13, 'lav') ? R.de(['#e9eff0', '#f3ead4', '#e9efe4'], 'lv') : R.de(['#f8f5ec', '#f5f0e4', '#f9f8f4', '#f1f2ef', '#f7f2e6'], 'cal'); const L = []; const al = K.deR(R); const s = R('fase') * 40
  const zt = R('zt'); const zoc = zt < 0.24 ? '#a8c4d8' : zt < 0.5 ? '#a5a29a' : null; const zy = R.entre(0.6, 1.0, 'zy'); const ph = arco ? 2.45 : 2.1; const muro = M.nv
  const h = { t: 'p', ...V.hueco(px, py, pw, ph, arco), prof: 0.3 }; const B = [h]; const g = R.si(0.6, 'gr'); const W = g ? 0.72 : 0.46; const vy = g ? 1.32 : 1.7 // todas las ventanas de la casa, iguales y a la misma altura
  for (const x of ejes) if (x - W / 2 > 0.25 && x + W / 2 < w - 0.25 && Math.abs(x - px) > 0.95) B.push({ t: 'v', ...V.hueco(x, vy, W, g ? 0.95 : 0.55), prof: 0.26 })
  V.pano(M, 0, w, [...(zoc ? [[-1, zy, 'cal', zoc]] : []), [zoc ? zy : -1, h0 - (np > 1 ? 0 : 0.095), 'cal', cal]], B, { prof: 0.26, ys: [np > 1 ? h0 - 0.06 : h0 - 0.32] })
  const Q = K.conCerco(B); K.gasta(M, muro, { hz: zoc ? zy : null, s, k: 0.6, top: np > 1 ? null : h0 - 0.34 }); if (zoc) K.brocha(M, al, 0, w, zy, Q, zoc, { s, mano: 0.045 }); K.salta(M, al, 0, w, zoc ? zy : 0.6, Q, zoc ? 1 + (al() < 0.4) : al() < 0.5 ? 1 : 0, zoc || cal, { k: 0.6, claro: zoc ? '#e4dcc9' : '#cdbd9f' })
  const cer = R.si(0.5, 'cer') ? V.mezcla(color, '#ffffff', 0.15) : '#fffefa'; const marca = R.si(0.45, 'mar'); B.forEach((q, i) => { ventanuco(M, q, R, i, color); if (q.t === 'v' && marca) V.recerco(M, q, { color: cer, g: 0.1, pie: true }) })
  if (!M.lod) { // cerco pintado de la puerta
    M.mat('cal', cer); const g = 0.17; if (!arco) V.recerco(M, h, { color: cer, g: 0.14 }); else { const r = pw / 2; const cy = h.y + ph - r; const t0 = arco === 'herradura' ? -0.42 : 0; const k = 8; const f = (t, q) => [px + Math.cos(t) * q, cy + Math.sin(t) * q, 0.02]; for (let i = 0; i < k; i++) { const a = t0 + (Math.PI - 2 * t0) * i / k; const b = t0 + (Math.PI - 2 * t0) * (i + 1) / k; M.cuad(f(a, r), f(a, r + g), f(b, r + g), f(b, r)) } const e = Math.cos(t0); const y0 = cy + Math.sin(t0) * r; const y9 = cy + Math.sin(t0) * (r + g); for (const d of [1, -1]) { const a = [px + d * r * e, h.y, 0.02]; const b = [px + d * (r + g) * e, h.y, 0.02]; const c = [b[0], y9, 0.02]; const u = [a[0], y0, 0.02]; d > 0 ? M.cuad(a, b, c, u) : M.cuad(b, a, u, c) } }
    M.mat('cal', '#e9e4d8').caja(h.x - 0.2, -0.14, 0, h.x + h.w + 0.2, py, 0.36, 'tb')
  }
  puertaMora(M, h, R, color, arco ? pw * (arco === 'herradura' ? 0.68 : 0.5) : 0)
  if (np > 1) { // pisos altos, algo más blancos, con ventanas a eje
    const c2 = R.de(['#faf8f1', '#f3f4f2', '#f6f0e0'], 'c2'); const k = Math.max(1, Math.round(w / 3.4)); const hp = (alto - h0) / (np - 1); const aa = R.si(0.3, 'aa') ? 'medio' : undefined; const ult = k > 1 && R.si(0.5, 'at')
    for (let p = 1; p < np; p++) { const y = h0 + (p - 1) * hp; const C = []; for (let i = 0; i < k; i++) { const x = w * (i + 0.5) / k; C.push(ult && i === (lado ? k - 1 : 0) ? { t: 'v', ...V.hueco(x, y + 1.55, 0.46, 0.55), prof: 0.26 } : { t: 'g', ...V.hueco(x, y + 0.9, 0.85, 1.2, aa), prof: 0.22 }) }
      const v0 = M.nv; const fin = p === np - 1; V.pano(M, 0, w, [[y, y + hp - (fin ? 0.095 : 0), 'cal', c2]], C, { prof: 0.24, ys: [y + 0.04, ...(fin ? [alto - 0.32] : [])] }); if (fin) K.gasta(M, v0, { s, suelo: -9, top: alto - 0.34 }); C.forEach((q, i) => ventanuco(M, q, R, 'a' + p + i, color)); if (!M.lod) { M.mat('cal', c2); V.banda(M, 0, w, V.filete(y - 0.06, 0.05, 0.1)) } }
  }
  // rollizos y peto hecho a mano, con los cantos redondeados y picos en las esquinas
  if (!M.lod && w < 13 && R.si(0.4, 'rol')) { M.mat('corteza', '#a08c74'); const k = Math.round((w - 0.8) / 0.62); for (let i = 0; i <= k; i++) { const x = 0.4 + (w - 0.8) * i / k + R.entre(-0.05, 0.05, 'rx', i); const y = alto - 0.24 + R.entre(-0.02, 0.02, 'ry', i); const l = R.entre(0.13, 0.24, 'rl', i); M.gira('z', R.entre(-0.4, 0.4, 'rg', i), () => M.caja(-0.045, -0.045, 0, 0.045, 0.045, l, 't'), [x, y, 0]) } }
  M.mat('cal', cal); const pico = R.si(0.4, 'pico') && w > 3; const b = alto + (pico ? sube - 0.08 : sube); const k = Math.max(3, Math.round(w / 1.6)); const p = [[0, alto - 0.1], [w, alto - 0.1]]; const on = i => R.entre(-0.05, 0.05, 'on', i); if (pico) p.push([w, b + 0.42], [w - 0.26, b + 0.42, 1], [w - 0.26, b + 0.2, 1], [w - 0.52, b + 0.2, 1], [w - 0.52, b]); else p.push([w, b + 0.05]); for (let i = k - 1; i > 0; i--) p.push([w * i / k, b + on(i), 1]); if (pico) p.push([0.52, b], [0.52, b + 0.2, 1], [0.26, b + 0.2, 1], [0.26, b + 0.42, 1], [0, b + 0.42]); else p.push([0, b + 0.03]); V.silueta(M, p, 0.27)
  const bultos = []
  if (!M.lod) { const x = lado ? w - 0.5 : 0.5; M.mat('teja', '#b99b88').caja(x - 0.07, alto + 0.0, 0, x + 0.07, alto + 0.07, 0.36, 't'); K.chorro(M, x, alto - 0.1, 0.16, 1.1, np > 1 ? '#f6f3ea' : cal); if (R.si(0.35, 'mz')) V.macetas(M, lado ? h.x + h.w + 0.5 : h.x - 0.5, 0, 0.25, R, 0, { ancho: 1.2 }); const l = lado ? w - h.x - h.w : h.x; if (l > 2.6 && R.si(0.35, 'poy')) bultos.push([lado ? h.x + h.w + 1.5 : h.x - 1.5, 0.22, 0.7, () => K.poyete(M, 1.4)]) } // poyete para sentarse a la puerta; chorretón bajo la gárgola
  if (R.si(0.2, 'far')) L.push(V.farol(M, px + (lado ? 0.95 : -0.95), 2.7, { brazo: 0.35, fuerza: 0.55 })); return { alto, luces: L, bultos }
}
function ventanuco (M, q, R, i, color) {
  if (q.t === 'p') return; if (M.lod) { V.lejano(M, q, 'vidrio'); return }
  if (q.t === 'v') { M.mat('liso', '#2b2f31'); V.rect(M, q.x, q.y, q.x + q.w, q.y + q.h, -0.24); if (R.si(0.5, 'hoja', i)) { V.pinta(M, color); V.rect(M, q.x, q.y, q.x + q.w * 0.5, q.y + q.h, -0.2) } M.mat('metal', V.HIERRO); const n = q.w > 0.5 ? 4 : 3; for (let j = 1; j < n; j++) V.barrote(M, q.x + q.w * j / n, q.y, q.y + q.h, -0.06); V.listel(M, [q.x, q.y + q.h / 2, -0.055], [q.x + q.w, q.y + q.h / 2, -0.055], 0.01); return }
  const u = R('cl', i); if (u < 0.5) { M.mat('vidrio'); V.rect(M, q.x, q.y, q.x + q.w, q.y + q.h, -0.2) } else V.vidriera(M, q, { color, trav: [], z: -0.2 }); if (u < 0.5) { V.pinta(M, color); const s = q.w / 4; for (let a = 0; a <= 4; a++) V.barrote(M, q.x + s * a, q.y, q.y + q.h, -0.05, 0.014); for (let y = 1; y < 5; y++) V.rect(M, q.x, q.y + q.h * y / 5 - 0.012, q.x + q.w, q.y + q.h * y / 5 + 0.012, -0.032) } else if (!q.arco) V.lamas(M, q, { color, abre: u < 0.75 ? 2 : 0 })
}
function puertaMora (M, h, R, color, tim) { // tablas con clavos y postigo; tímpano ciego o de madera
  if (M.lod) { V.lejano(M, h, 'madera', color); return } const z = -0.28; const H = h.h - tim; const osc = V.mezcla(color, '#101820', 0.35)
  if (tim) { V.pinta(M, V.mezcla(color, '#101820', 0.12)); V.rect(M, h.x, h.y + H, h.x + h.w, h.y + h.h, z); V.pinta(M, osc).caja(h.x, h.y + H - 0.05, z, h.x + h.w, h.y + H + 0.05, z + 0.06, 'tid'); for (const t of [-0.8, -0.27, 0.27, 0.8]) M.gira('z', t, () => V.rect(M, -0.014, 0, 0.014, h.w * 0.62, z + 0.015), [h.x + h.w / 2, h.y + H, 0]) }
  V.pinta(M, osc); V.rect(M, h.x, h.y, h.x + h.w, h.y + H, z); V.pinta(M, color); const n = Math.round(h.w / 0.17); for (let i = 0; i < n; i++) V.rect(M, h.x + h.w * i / n + 0.007, h.y + 0.02, h.x + h.w * (i + 1) / n - 0.007, h.y + H - 0.06, z + 0.02)
  V.pinta(M, V.mezcla(color, '#101820', 0.12)); for (const t of [0.12, 0.5, 0.84]) M.caja(h.x + 0.04, h.y + H * t, z, h.x + h.w - 0.04, h.y + H * t + 0.11, z + 0.05, 'tid'); M.mat('metal', '#5b5548'); for (const t of [0.5]) for (let i = 0; i < n; i++) { const x = h.x + h.w * (i + 0.5) / n; const y = h.y + H * t + 0.055; M.cuad([x, y - 0.02, z + 0.062], [x + 0.02, y, z + 0.062], [x, y + 0.02, z + 0.062], [x - 0.02, y, z + 0.062]) }
  V.anillo(M, h.x + h.w * 0.68, h.y + H * 0.66, z + 0.065, 0.055, 0.016, 5)
}
export const vistas = [{ desde: [3, 1.7, 9.5], a: [-0.5, 2.2, 0], fov: 65, hora: 11.5, foto: 107 }, { desde: [-4.8, 1.65, 4.2], a: [-3.4, 1.7, 0], fov: 60, hora: 16, foto: 36 }, { desde: [-9, 9, 10], a: [0, 1.5, 0], fov: 55, hora: 10 }]
export const luces = []
export function construye (M, { P, azar }) { luces.splice(0, 99, ...V.muestra(M, { P, azar }, [{ w: 6.2, plantas: 1 }, { w: 5, plantas: 2 }, { w: 9, plantas: 1 }], fachada, { fondo: 7 })) }
