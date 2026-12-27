// Hierba seca: cañas finas que salen de un pie, algunas dobladas, con espigas.
export default (g, azar) => {
  const e = azar.entre; g.lineCap = 'round'
  for (let i = 0; i < 120; i++) {
    const x0 = 128 + e(-62, 62); const h = e(70, 232) * (i > 90 ? 1 : 0.8); const s = (x0 - 128) * 0.55 + e(-46, 46); const c = 104 + i / 120 * 96 + e(-14, 18); const x1 = Math.max(8, Math.min(248, x0 + s)); const y1 = 254 - h; g.strokeStyle = `rgb(${c | 0},${c * 0.93 | 0},${c * 0.72 | 0})`
    const n = 7; let px = x0; let py = 256; for (let j = 1; j <= n; j++) { const t = j / n; const x = x0 + (x1 - x0) * t * t; const y = 256 + (y1 - 256) * (t * 1.15 - 0.15 * t * t); g.lineWidth = 4.6 * (1 - t * 0.68); g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y }
    if (h > 130 && azar.si(0.55)) { g.fillStyle = `rgb(${c * 1.08 | 0},${c | 0},${c * 0.74 | 0})`; const a = Math.atan2(y1 - 254, (x1 - x0) * 1.8); g.save(); g.translate(px, py); g.rotate(a); g.beginPath(); g.ellipse(-4, 0, 13, 3.6, 0, 0, 6.28); g.fill(); g.restore() }
  }
}
