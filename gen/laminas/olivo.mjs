// Olivo: varas con hojas estrechas enfrentadas; unas enseñan el haz verde y otras el envés plateado.
export default (g, r) => {
  const hoja = (x, y, a, l, w, v, plata) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = plata ? `rgb(${v * 0.98 | 0},${v | 0},${v * 0.92 | 0})` : `rgb(${v * 0.86 | 0},${v | 0},${v * 0.74 | 0})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.5, -w, l, 0); g.quadraticCurveTo(l * 0.5, w, 0, 0); g.fill(); g.restore() }
  for (let capa = 0; capa < 3; capa++) for (let i = 0; i < 8; i++) { // varas que salen de un tallo y suben abriéndose
    let x = 128 + r.entre(-10, 10); let y = 226 - i * 17 - r() * 8; let a = -Math.PI / 2 + ((i + capa) % 2 ? 1 : -1) * r.entre(0.35, 1.25); const v = [108, 158, 205][capa]
    for (let j = 0; j < 10; j++) { const x1 = x + Math.cos(a) * 10; const y1 = y + Math.sin(a) * 10; if (Math.hypot(x1 - 128, y1 - 128) > 100 && y1 < 200) break; g.strokeStyle = '#a39a84'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); x = x1; y = y1; for (const s of [-1, 1]) hoja(x, y, a + s * r.entre(0.45, 0.85), r.entre(20, 28), r.entre(4, 5.5), v * r.entre(0.88, 1.1), r() < 0.28); a += r.entre(-0.15, 0.15) } hoja(x, y, a, 24, 5, v) }
}
