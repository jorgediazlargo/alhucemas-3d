// Retama: junquillos verdes casi sin hoja que suben en escoba, con alguna flor amarilla.
export default (g, azar) => {
  const e = azar.entre; g.lineCap = 'round'
  for (let i = 0; i < 96; i++) {
    const x0 = 128 + e(-26, 26); const a = e(-1, 1); const h = e(130, 236) * (1 - Math.abs(a) * 0.26); const x1 = 128 + a * 112; const y1 = 254 - h; const c = 88 + i / 96 * 92 + e(-10, 14); const col = `rgb(${c * 0.86 | 0},${c | 0},${c * 0.68 | 0})`; g.strokeStyle = col; g.lineWidth = e(2.4, 3.8); g.beginPath(); g.moveTo(x0, 256); g.quadraticCurveTo(x0 + a * 30, 150, x1, y1); g.stroke()
    for (let j = 0; j < 4; j++) { const t = e(0.45, 0.95); const x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * (x0 + a * 30) + t * t * x1; const y = (1 - t) * (1 - t) * 256 + 2 * t * (1 - t) * 150 + t * t * y1; const q = -Math.PI / 2 + a * 0.6 + e(-0.5, 0.5); const l = e(20, 42); g.lineWidth = 2.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l); g.stroke(); if (azar.si(0.1)) { g.fillStyle = 'rgb(250,226,110)'; g.beginPath(); g.ellipse(x, y, 4, 3, q, 0, 6.28); g.fill() } }
  }
}
