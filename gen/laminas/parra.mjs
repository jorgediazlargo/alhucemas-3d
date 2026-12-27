// Parra: hojas de cinco lóbulos con dientes y nervios claros, algún zarcillo.
export default (g, azar) => {
  const e = azar.entre; const L = []; g.lineCap = 'round'
  for (let i = 0; i < 27; i++) { const a = i * 2.4 + e(-0.3, 0.3); const d = Math.sqrt((i + 0.5) / 27) * 86; L.push([128 + Math.cos(a) * d, 128 + Math.sin(a) * d, azar()]) }
  g.strokeStyle = 'rgb(150,140,96)'; g.lineWidth = 2.4; for (let i = 0; i < 6; i++) { let x = 128; let y = 128; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { x += e(-46, 46); y += e(-44, 44); g.lineTo(x, y) } g.stroke() }
  L.sort((a, b) => a[2] - b[2]); const lob = [[-2.5, 0.62], [-1.25, 0.88], [0, 1.1], [1.25, 0.88], [2.5, 0.62]]
  for (const [x, y, k] of L) {
    const r = e(31, 42); const c = 112 + k * 98; const am = e(0.8, 1); const v = q => `rgb(${c * am * q | 0},${Math.min(255, c * q) | 0},${c * 0.6 * q | 0})`
    g.save(); g.translate(x, y); g.rotate(e(0.6, 2.5)); g.scale(1, e(0.72, 1)); g.fillStyle = v(1); g.beginPath(); g.moveTo(-r * 0.1, 0)
    for (const [t, l] of lob) for (let q = -4; q <= 4; q++) { const d = Math.abs(q) / 4; const m = r * l * (1 - d * 0.36) * (q % 2 ? 0.93 : 1.03); g.lineTo(Math.cos(t + q * 0.145) * m, Math.sin(t + q * 0.145) * m) }
    g.closePath(); g.fill(); g.strokeStyle = v(1.27); g.lineWidth = 1.5; for (const [t, l] of lob) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t) * r * l * 0.9, Math.sin(t) * r * l * 0.9); for (const s of [-1, 1]) { g.moveTo(Math.cos(t) * r * l * 0.4, Math.sin(t) * r * l * 0.4); g.lineTo(Math.cos(t + s * 0.3) * r * l * 0.72, Math.sin(t + s * 0.3) * r * l * 0.72) } g.stroke() } g.restore()
  }
}
