// Laurel de Indias (Ficus microcarpa / nitida): ramillas con hoja ovalada, tiesa y brillante, con la punta corta.
export default (g, r) => {
  const hoja = (x, y, a, l, w, v, brillo) => { g.save(); g.translate(x, y); g.rotate(a); const f = k => `rgb(${v * 0.84 * k | 0},${v * k | 0},${v * 0.66 * k | 0})`; const media = s => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, s * w * 0.75, l * 0.7, s * w * 0.62, l, 0); g.closePath(); g.fill() }
    g.fillStyle = f(1); media(-1); g.fillStyle = f(brillo); media(1); g.strokeStyle = f(1.16); g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.92, 0); g.stroke(); g.restore() }
  for (let capa = 0; capa < 3; capa++) for (let i = 0; i < [15, 15, 12][capa]; i++) { // de atrás (oscuro) a delante (claro)
    const a0 = i / 13 * 6.283 + r() * 0.7; const d = i % 3 ? r.entre(20, [66, 58, 46][capa]) : r.entre(0, 10); let x = 128 + Math.cos(a0) * d; let y = 128 + Math.sin(a0) * d; let a = a0 + r.entre(-0.7, 0.7); const n = 4 + Math.floor(r() * 3); const v = [112, 165, 212][capa]
    for (let j = 0; j < n; j++) { const x1 = x + Math.cos(a) * 9; const y1 = y + Math.sin(a) * 9; g.strokeStyle = '#8f8a6c'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); x = x1; y = y1; const s = j % 2 ? 1 : -1; if (Math.hypot(x - 128, y - 128) < 100) hoja(x, y, a + s * r.entre(0.5, 1.1), r.entre(25, 34), r.entre(10, 13), v * r.entre(0.86, 1.12), r.entre(0.78, 0.9)); a += r.entre(-0.25, 0.25) }
    if (Math.hypot(x - 128, y - 128) < 98) hoja(x, y, a, r.entre(24, 31), 11, v * 1.12, 0.86) }
}
