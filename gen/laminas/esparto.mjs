// Esparto: surtidor de hojas largas y enrolladas que caen en arco a los lados.
export default (g, azar) => {
  const e = azar.entre; g.lineCap = 'round'
  for (let i = 0; i < 150; i++) {
    const a = e(-1, 1); const x0 = 128 + e(-20, 20); const al = e(110, 215) * (1 - a * a * 0.35); const x1 = 128 + a * e(70, 120); const cae = Math.abs(a) * e(20, 120); const c = 98 + i / 150 * 92 + e(-12, 16); const s = azar.si(0.3) ? [1.02, 0.94, 0.68] : [0.93, 0.98, 0.70]
    g.strokeStyle = `rgb(${s.map(v => Math.min(255, c * v) | 0)})`; g.lineWidth = e(1.9, 3.3); g.beginPath(); g.moveTo(x0, 256); g.quadraticCurveTo(x0 + a * 42, 256 - al * 1.25, x1, Math.min(250, 256 - al + cae)); g.stroke()
  }
  for (let i = 0; i < 9; i++) { const x = 128 + e(-60, 60); const y = e(22, 60); g.strokeStyle = 'rgb(214,196,140)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, 250); g.quadraticCurveTo(128 + (x - 128) * 0.3, 120, x, y + 20); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(x, y + 24); g.lineTo(x + (x - 128) * 0.08, y - 8); g.stroke() }
}
