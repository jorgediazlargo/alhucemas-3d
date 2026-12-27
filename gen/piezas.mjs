// Piezas comunes de las casas de Alhucemas. Todas dibujan en el plano z=0 de la fachada (hacia +z sale a la calle)
// y respetan M.lod: de lejos sólo dejan un paño de color donde iría el hueco.
import { rgb } from './malla.mjs'
export const mezcla = (a, b, t) => rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t)

// Ventana: hueco h={x,y,w,h,arco}. tipo: 'vidriera' (carpintería y cristal), 'postigo' (contraventanas), 'persiana' (enrollable de madera)
export function ventana (M, h, { tipo = 'vidriera', color = '#e9e4d6', postigo = '#4f6f58', abre = 0, reja = false, prof = 0.16, alfeizar = true, hojas = 2, bajada = 0.4, recerco } = {}) {
  const { x, y, w, h: a } = h
  if (M.lod) { M.mat(tipo === 'postigo' && !abre ? 'persiana' : 'vidrio', tipo === 'postigo' && !abre ? postigo : undefined).cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + a, 0.03], [x, y + a, 0.03]); return }
  M.en(x, y, 0, 0, () => {
    const z = -prof; const m = 0.055
    M.mat('vidrio').cuad([0, 0, z - 0.02], [w, 0, z - 0.02], [w, a, z - 0.02], [0, a, z - 0.02])
    M.mat('madera', color); const li = (x0, y0, x1, y1, g = 0.035) => M.caja(x0, y0, z - 0.01, x1, y1, z + g, 't')
    li(0, 0, m, a); li(w - m, 0, w, a); li(m, 0, w - m, m); li(m, a - m, w - m, a)
    for (let i = 1; i < hojas; i++) li(w * i / hojas - 0.045, m, w * i / hojas + 0.045, a - m, 0.045)
    if (a > 1.1) for (let i = 0; i < hojas; i++) li(w * i / hojas + m, a * 0.68, w * (i + 1) / hojas - m, a * 0.68 + 0.03)
    if (tipo === 'persiana') { M.mat('persiana', postigo); const t = a * bajada; M.caja(0.02, a - t, z + 0.05, w - 0.02, a, z + 0.075, 't') }
    if (tipo === 'postigo') { M.mat('persiana', postigo); const q = w / 2; if (abre) { M.caja(-q, 0, 0.005, 0, a, 0.045, 't'); M.caja(w, 0, 0.005, w + q, a, 0.045, 't') } else { M.caja(0.01, 0.01, -0.07, q - 0.005, a, -0.03, 't'); M.caja(q + 0.005, 0.01, -0.07, w - 0.01, a, -0.03, 't') } }
    if (alfeizar) { M.mat('sillar', '#d9d2c2').caja(-0.06, -0.05, -prof, w + 0.06, 0, 0.06, 't') }
    if (recerco) { M.mat('cal', recerco); const r = 0.12; for (const [x0, y0, x1, y1] of [[-r, 0, 0, a + r], [w, 0, w + r, a + r], [0, a, w, a + r]]) M.caja(x0, y0, 0, x1, y1, 0.03, 't') }
    if (reja) rejaPlana(M, -0.02, 0, w + 0.04, a, 0.03)
  })
}
export function rejaPlana (M, x, y, w, h, z = 0.03, { color = '#23282a', cada = 0.13, r = 0.007 } = {}) { // reja de forja sencilla
  if (M.lod) return; M.mat('metal', color); const n = Math.max(2, Math.round(w / cada))
  for (let i = 0; i <= n; i++) M.caja(x + w * i / n - r, y, z, x + w * i / n + r, y + h, z + 2 * r, 'ab')
  for (const t of [0.04, 0.5, 0.96]) M.caja(x - 0.03, y + h * t - r * 1.6, z - 0.004, x + w + 0.03, y + h * t + r * 1.6, z + 0.018, '')
}
export function puerta (M, h, { color = '#5a4030', prof = 0.2, montante = 0, hojas = 2, cristal = false, paneles = 3, escalon = true, reja = false } = {}) {
  const { x, y, w, h: a } = h
  if (M.lod) { M.mat(cristal ? 'vidrio' : 'madera', cristal ? undefined : color).cuad([x, y, 0.03], [x + w, y, 0.03], [x + w, y + a, 0.03], [x, y + a, 0.03]); return }
  M.en(x, y, 0, 0, () => {
    const z = -prof; const H = a - montante
    if (montante) { M.mat('vidrio').cuad([0, H, z], [w, H, z], [w, a, z], [0, a, z]); M.mat('madera', color).caja(0, H - 0.04, z - 0.02, w, H + 0.04, z + 0.05, 't'); if (reja) rejaPlana(M, 0.03, H + 0.04, w - 0.06, montante - 0.05, z + 0.03) }
    for (let i = 0; i < hojas; i++) {
      const x0 = w * i / hojas + 0.008; const x1 = w * (i + 1) / hojas - 0.008; const b = 0.1
      if (cristal) { M.mat('vidrio').cuad([x0, 0.3, z], [x1, 0.3, z], [x1, H, z], [x0, H, z]); M.mat('madera', color); M.caja(x0, 0, z - 0.02, x1, 0.32, z + 0.03, 't'); M.caja(x0, 0.32, z - 0.02, x0 + b, H, z + 0.03, 't'); M.caja(x1 - b, 0.32, z - 0.02, x1, H, z + 0.03, 't'); M.caja(x0 + b, H - b, z - 0.02, x1 - b, H, z + 0.03, 't') } else {
        M.mat('madera', color).cuad([x0, 0, z], [x1, 0, z], [x1, H, z], [x0, H, z])
        for (let j = 0; j < paneles; j++) { const y0 = 0.12 + (H - 0.16) * j / paneles; const y1 = 0.12 + (H - 0.16) * (j + 1) / paneles - 0.1; M.caja(x0 + b, y0, z, x1 - b, y1, z + 0.025, 't') }
      }
      M.mat('cromo', '#8d7440').esfera(i ? x0 + 0.07 : x1 - 0.07, 1.02, z + 0.05, 0.025, 6)
    }
    if (escalon) M.mat('sillar', '#c4baa6').caja(-0.05, -0.02, -prof, w + 0.05, 0.03, 0.1, 't')
  })
}
export function balcon (M, x, y, w, vuelo = 0.75, { losa = '#e8e2d4', color = '#23282a', alto = 0.98, forma = 'barrotes', cada = 0.12 } = {}) { // (x,y) = extremo izquierdo de la losa, cara de arriba
  M.mat('cal', losa).caja(x, y - 0.14, 0, x + w, y, vuelo, 't')
  if (M.lod) { if (forma === 'antepecho') M.caja(x, y, 0, x + w, y + alto, vuelo, 'tba'); return }
  if (forma === 'antepecho') { M.caja(x, y, vuelo - 0.12, x + w, y + alto, vuelo); M.caja(x, y, 0, x + 0.12, y + alto, vuelo - 0.12, 'tf'); M.caja(x + w - 0.12, y, 0, x + w, y + alto, vuelo - 0.12, 'tf'); return }
  M.mat('metal', color); const r = 0.007; const lado = (n, f) => { for (let i = 0; i <= n; i++) { const [a, b] = f(i / n); M.caja(a - r, y + 0.06, b - r, a + r, y + alto, b + r, 'ab') } }
  const z = vuelo - 0.04; lado(Math.round(w / cada), t => [x + 0.04 + (w - 0.08) * t, z]); lado(Math.round(vuelo / cada), t => [x + 0.04, z * t]); lado(Math.round(vuelo / cada), t => [x + w - 0.04, z * t])
  for (const h of [0.06, alto]) { M.caja(x + 0.02, y + h - 0.015, z - 0.018, x + w - 0.02, y + h + 0.015, z + 0.018); M.caja(x + 0.022, y + h - 0.015, 0, x + 0.058, y + h + 0.015, z, 'ft'); M.caja(x + w - 0.058, y + h - 0.015, 0, x + w - 0.022, y + h + 0.015, z, 'ft') }
}
export function toldo (M, x, y, w, vuelo = 1.5, { caida = 0.55, color = '#c9b98f', raya, faldon = 0.22 } = {}) { // (x,y) = extremo izquierdo de arriba. raya: segundo color a listas
  const n = raya ? Math.max(2, Math.round(w / 0.28)) : 1
  for (let i = 0; i < n; i++) { const a = x + w * i / n; const b = x + w * (i + 1) / n; M.mat('tela', raya && i % 2 ? raya : color); const p = [[a, y - caida, vuelo], [b, y - caida, vuelo], [b, y, 0.02], [a, y, 0.02]]; M.cuad(...p); M.cuad(p[1], p[0], p[3], p[2]); const q = [[a, y - caida - faldon, vuelo], [b, y - caida - faldon, vuelo], p[1], p[0]]; M.cuad(...q); M.cuad(q[1], q[0], q[3], q[2]) }
  if (!M.lod) { M.mat('metal', '#6d6a62'); for (const a of [x + 0.03, x + w - 0.03]) M.tubo([[a, y - 1.1, 0.02], [a, y - caida, vuelo - 0.02]], 0.014, 5) }
}
export function pretil (M, pts, y, alto = 0.7, { grueso = 0.22, color = '#efeae0', albardilla = true } = {}) { // antepecho de azotea sobre una planta [[x,z]...]
  let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i]; const b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1] } const p = s > 0 ? pts : [...pts].reverse(); const n = p.length
  const d = i => { const a = p[(i + n) % n]; const b = p[(i + 1) % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }
  const q = p.map((v, i) => { const a = d(i - 1); const b = d(i); const m = [a[0] + b[0], a[1] + b[1]]; const k = 2 * grueso / Math.max(0.35, m[0] * m[0] + m[1] * m[1]); return [v[0] + m[0] * k, v[1] + m[1] * k] })
  M.mat('cal', color)
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; const [a, b, c, e] = [p[i], p[j], q[j], q[i]]; const t = y + alto; M.cuad([b[0], y, b[1]], [a[0], y, a[1]], [a[0], t, a[1]], [b[0], t, b[1]]); M.cuad([e[0], y, e[1]], [c[0], y, c[1]], [c[0], t, c[1]], [e[0], t, e[1]]); M.cuad([b[0], t, b[1]], [a[0], t, a[1]], [e[0], t, e[1]], [c[0], t, c[1]]) }
  void albardilla
}
export const cornisa = (M, camino, y, { sale = 0.18, alto = 0.22, color = '#efeae0', cerrado = false } = {}) => M.mat('cal', color).moldura(M.lod ? [[0, y], [sale, y + alto * 0.6], [sale, y + alto], [0, y + alto]] : [[0, y], [sale * 0.35, y + alto * 0.15], [sale * 0.45, y + alto * 0.4], [sale, y + alto * 0.65], [sale, y + alto], [0, y + alto + 0.02]], camino, { cerrado })
export function barandilla (M, pts, alto = 0.95, { color = '#23282a', cada = 0.14, poste = 1.8 } = {}) { // barandilla de hierro por una lista de puntos [x,y,z] (y = suelo)
  M.mat('metal', color)
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i]; const b = pts[i + 1]; const l = Math.hypot(b[0] - a[0], b[2] - a[2]); const g = Math.atan2(b[0] - a[0], b[2] - a[2]); const P = (t, h) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t]; for (const h of [alto, 0.12]) M.tubo([P(0, h), P(1, h)], 0.02, 5); if (M.lod) continue; const n = Math.round(l / cada); for (let j = 0; j <= n; j++) { const p = P(j / n, 0); const gr = j % Math.round(poste / cada) === 0 ? 0.018 : 0.007; M.en(...p, g, () => M.caja(-gr, gr > 0.01 ? 0 : 0.12, -gr, gr, alto, gr, 'ab')) } }
}
