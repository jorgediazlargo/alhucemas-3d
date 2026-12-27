// Geranio: hojas redondas festoneadas con el anillo oscuro y los nervios en abanico.
export default (g, azar) => {
  const e = azar.entre; const L = []
  for (let i = 0; i < 26; i++) { const a = i * 2.4 + e(-0.3, 0.3); const d = Math.sqrt((i + 0.5) / 26) * 88; L.push([128 + Math.cos(a) * d, 132 + Math.sin(a) * d, azar()]) }
  L.sort((a, b) => a[2] - b[2]); g.lineCap = 'round'; g.strokeStyle = 'rgb(140,150,104)'; g.lineWidth = 3.4; for (const [x, y] of L) { g.beginPath(); g.moveTo(128, 252); g.quadraticCurveTo(128, 170, x, y); g.stroke() }
  for (const [x, y, k] of L) {
    const r = e(24, 35); const c = 122 + k * 96; const f = (m, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 60; i++) { const t = 0.28 + i / 60 * 5.72; const q = r * m * (1 + 0.06 * Math.cos(t * 9) + 0.03 * Math.cos(t * 27)); i ? g.lineTo(Math.cos(t) * q, Math.sin(t) * q) : g.moveTo(Math.cos(t) * q, Math.sin(t) * q) } g.lineTo(r * 0.12 * m, 0); g.fill() }
    g.save(); g.translate(x, y); g.rotate(azar() * 6.28); g.scale(1, e(0.6, 1)); const v = q => `rgb(${c * 0.84 * q | 0},${Math.min(255, c * q) | 0},${c * 0.62 * q | 0})`
    f(1.05, v(0.72)); f(0.97, v(1)); f(0.68, v(0.76)); f(0.5, v(0.98)); g.strokeStyle = v(1.24); g.lineWidth = 1.2; for (let i = 0; i < 7; i++) { const t = 0.7 + i / 6 * 4.9; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(t) * r * 0.85, Math.sin(t) * r * 0.85); g.stroke() } g.restore()
  }
}
