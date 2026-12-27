// Buganvilla: brácteas de papel de tres en tres, casi blancas (el fucsia lo pone el vértice), con nervios y florecilla crema.
export default (g, azar) => {
  const e = azar.entre; const L = []
  for (let i = 0; i < 120; i++) { const a = azar() * 6.28; const d = Math.sqrt(azar()) * (92 + 11 * Math.sin(a * 3) + 8 * Math.sin(a * 5 + 2)); L.push([128 + Math.cos(a) * d, 128 + Math.sin(a) * d, i / 120]) }
  for (const [x, y, k] of L) {
    const l = e(17, 25); const g0 = azar() * 6.28; const c = 112 + k * 105 + e(-16, 18)
    for (let j = 0; j < 3; j++) { const q = c * e(0.84, 1.12); const h = e(0.55, 1); g.save(); g.translate(x, y); g.rotate(g0 + j * 2.094 + e(-0.25, 0.25)); g.scale(1, h); g.fillStyle = `rgb(${Math.min(255, q) | 0},${Math.min(255, q * 0.92) | 0},${Math.min(255, q * 0.97) | 0})`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, -l * 0.72, l * 0.85, -l * 0.45, l * 1.08, 0); g.bezierCurveTo(l * 0.85, l * 0.45, l * 0.25, l * 0.72, 0, 0); g.fill(); g.strokeStyle = `rgba(${q * 0.62 | 0},${q * 0.5 | 0},${q * 0.6 | 0},.75)`; g.lineWidth = 0.9; g.beginPath(); g.moveTo(1, 0); g.lineTo(l * 0.95, 0); for (const s of [-1, 1]) { g.moveTo(l * 0.3, 0); g.lineTo(l * 0.62, s * l * 0.26) } g.stroke(); g.restore() }
    if (azar.si(0.6)) { g.fillStyle = 'rgb(255,250,215)'; g.beginPath(); g.arc(x + e(-2, 2), y + e(-2, 2), 2.5, 0, 6.28); g.fill() }
  }
}
