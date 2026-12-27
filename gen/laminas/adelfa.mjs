// Adelfa: varas que suben de un pie con hojas de lanza en verticilos, nervio claro.
export default (g, azar) => {
  const e = azar.entre; g.lineCap = 'round'; const H = []
  for (let v = 0; v < 13; v++) { const x1 = 26 + v / 12 * 204 + e(-10, 10); const y1 = 40 + Math.abs(v - 6) * 9 + e(0, 50); const x0 = 128 + (x1 - 128) * 0.35; g.strokeStyle = 'rgb(128,128,96)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x0, 254); g.quadraticCurveTo(x0 + (x1 - x0) * 0.3, 150, x1, y1); g.stroke()
    for (let j = 0; j < 9; j++) { const t = 0.12 + j / 8 * 0.88; const x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * (x0 + (x1 - x0) * 0.3) + t * t * x1; const y = (1 - t) * (1 - t) * 254 + 2 * t * (1 - t) * 150 + t * t * y1; const a = -Math.PI / 2 + (x1 - x0) * 0.004; for (const s of [-1, 1, 0]) H.push([x, y, a + s * e(0.45, 0.95) + e(-0.15, 0.15), e(44, 64), azar()]) } }
  H.sort((a, b) => a[4] - b[4])
  for (const [x, y, a, l, k] of H) { const c = 92 + k * 92; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgb(${c * 0.84 | 0},${c | 0},${c * 0.72 | 0})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -7.6, l, 0); g.quadraticCurveTo(l * 0.45, 7.6, 0, 0); g.fill(); g.strokeStyle = `rgb(${c * 1.18 | 0},${Math.min(255, c * 1.25) | 0},${c * 0.95 | 0})`; g.lineWidth = 1.1; g.beginPath(); g.moveTo(3, 0); g.lineTo(l * 0.9, 0); g.stroke(); g.restore() }
}
