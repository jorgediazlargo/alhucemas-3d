// Eucalipto: ramillas que cuelgan desde arriba con hojas largas en hoz; borde inferior deshilachado.
export default (g, r) => {
  const hoja = (x, y, a, l, w, v) => { g.save(); g.translate(x, y); g.rotate(a); const c = r.entre(-0.2, 0.2) * l; g.fillStyle = `rgb(${v * 0.9 | 0},${v | 0},${v * 0.82 | 0})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-w + c, l * 0.42, c * 0.4, l); g.quadraticCurveTo(w + c, l * 0.42, 0, 0); g.fill(); g.restore() }
  for (let capa = 0; capa < 3; capa++) for (let i = 0; i < 9; i++) {
    let x = 128 + (i - 4) * 14 + r.entre(-10, 10); let y = r.entre(4, 34); let a = (x - 128) / 128 * 0.9 + r.entre(-0.25, 0.25); const n = 6 + Math.floor(r() * 9); const v = [118, 168, 214][capa]
    for (let j = 0; j < n; j++) { const x1 = x + Math.sin(a) * 12; const y1 = y + Math.cos(a) * 12; if (y1 > 206 || x1 < 22 || x1 > 234) break; g.strokeStyle = '#a58f74'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); x = x1; y = y1; a *= 0.9; for (const s of [-1, 1]) if (r() < 0.8) hoja(x, y, s * r.entre(0.12, 0.75), r.entre(34, 50), r.entre(4.2, 6.2), v * r.entre(0.86, 1.12)) } hoja(x, y, r.entre(-0.3, 0.3), 42, 5.5, v) }
}
