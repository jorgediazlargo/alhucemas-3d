// Ramillete de flores de cinco pétalos, casi blancas: el color lo pone el vértice (adelfa, geranio, pita).
export default (g, azar) => {
  const e = azar.entre; const L = []
  for (let i = 0; i < 19; i++) { const a = i * 2.4 + e(-0.35, 0.35); const d = Math.sqrt((i + 0.5) / 19) * (86 + 14 * Math.sin(a * 1.7)); L.push([128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 0.9 - d / 190 + azar() * 0.45]) }
  L.sort((a, b) => a[2] - b[2])
  for (const [x, y, k] of L) {
    const r = e(27, 36); const c = 92 + Math.min(1, k) * 132; g.save(); g.translate(x, y); g.rotate(azar() * 6.28); g.scale(1, e(0.68, 1))
    for (let j = 0; j < 5; j++) { const q = c * e(0.88, 1.08); g.save(); g.rotate(j * 1.2566); g.fillStyle = `rgb(${[1, 0.95, 0.96].map(v => Math.min(255, q * v) | 0)})`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.2, -r * 0.62, r * 0.95, -r * 0.62, r, -r * 0.05); g.bezierCurveTo(r * 0.95, r * 0.42, r * 0.3, r * 0.4, 0, 0); g.fill(); g.strokeStyle = `rgba(${q * 0.6 | 0},${q * 0.45 | 0},${q * 0.5 | 0},.8)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(r * 0.15, 0); g.lineTo(r * 0.7, -r * 0.05); g.stroke(); g.restore() }
    g.fillStyle = 'rgb(255,244,206)'; g.beginPath(); g.arc(0, 0, 3.6, 0, 6.28); g.fill(); g.restore()
  }
}
