// Ciprés: penachos apretados de ramillas escamosas que suben juntas; borde en llamas.
export default (g, azar) => {
  const e = azar.entre; g.lineCap = 'round'
  const ramo = (x, y, a, l, k, w) => { // ramilla con brazos a los lados
    const n = 6; for (let i = 0; i <= n; i++) { const t = i / n; const px = x + Math.cos(a) * l * t; const py = y + Math.sin(a) * l * t; for (const s of [-1, 1]) { const q = a + s * e(0.35, 0.75); const m = l * 0.34 * (1.1 - t * 0.75) * e(0.7, 1.2); const c = k * e(0.78, 1.2); g.strokeStyle = `rgb(${c * 0.86 | 0},${Math.min(255, c) | 0},${c * 0.74 | 0})`; g.lineWidth = w * (1.15 - t * 0.5); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(q) * m * 0.6, py + Math.sin(q) * m * 0.6, px + Math.cos(q - s * 0.4) * m, py + Math.sin(q - s * 0.4) * m); g.stroke() } }
  }
  const L = []; for (let i = 0; i < 190; i++) { const t = azar(); const y = 238 - t * 190; const an = 82 * Math.sin(Math.min(1, (1 - t) * 1.25 + 0.12) * 1.5) + 6; L.push([128 + (e(-1, 1) * 0.6 + e(-1, 1) * 0.4) * an, y, i / 190]) }
  for (const [x, y, k] of L) ramo(x, y, -Math.PI / 2 + (x - 128) * 0.0045 + e(-0.22, 0.22), e(34, 58), 100 + k * 98 + e(-10, 16), 4.4)
}
