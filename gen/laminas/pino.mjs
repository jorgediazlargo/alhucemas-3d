// Pino carrasco: brotes en brocha de acícula fina que salen de una ramilla. Base abajo, punta arriba; masa cerrada por dentro y deshilachada por fuera.
export default (g, azar) => {
  const e = azar.entre; g.lineCap = 'round'; const br = []
  for (let i = 0; i < 104; i++) { const a = azar() * 6.28; const d = Math.pow(azar(), 0.72) * (93 + 14 * Math.sin(a * 3 + 1) + 9 * Math.sin(a * 7)); const x = 128 + Math.cos(a) * d; const y = 126 + Math.sin(a) * d; br.push({ x, y, a: Math.atan2(y - 190, x - 128) + e(-0.6, 0.6), k: i / 104 }) }
  g.strokeStyle = 'rgb(112,92,72)'; for (const b of br) if (azar.si(0.4)) { g.lineWidth = e(1.6, 3); g.beginPath(); g.moveTo(128, 214); g.quadraticCurveTo(128 + (b.x - 128) * 0.3, 160, b.x, b.y); g.stroke() }
  for (const b of br) {
    const l = e(24, 38); const cx = Math.cos(b.a); const cy = Math.sin(b.a); const luz = 74 + b.k * 140 + e(-14, 18)
    for (let j = 0; j < 34; j++) { const t = azar(); const s = azar.si(0.5) ? 1 : -1; const q = b.a + s * e(0.1, 0.8) * (1.1 - t * 0.6); const n = e(17, 27); const k = luz * e(0.72, 1.22); const x = b.x + cx * l * (t - 0.5); const y = b.y + cy * l * (t - 0.5); g.strokeStyle = `rgb(${k * 0.90 | 0},${Math.min(255, k) | 0},${k * 0.70 | 0})`; g.lineWidth = e(1.3, 2.1); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(q) * n * 0.6, y + Math.sin(q) * n * 0.6, x + Math.cos(q - s * 0.15) * n, y + Math.sin(q - s * 0.15) * n); g.stroke() }
  }
}
