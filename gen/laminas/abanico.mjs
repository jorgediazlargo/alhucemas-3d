// Hoja en abanico (palmito, washingtonia): peciolo abajo al centro, segmentos plegados que se abren y doblan la punta.
export default (g, r) => {
  const cx = 128; const cy = 158; const n = 44
  g.strokeStyle = '#cfcf9c'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, 254); g.lineTo(cx, cy - 4); g.stroke()
  for (let capa = 0; capa < 2; capa++) for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (i / n - 0.5) * 4.5 + r.entre(-0.02, 0.02); const L = (118 - Math.abs(i / n - 0.5) * 26) * r.entre(0.9, 1.04) - (capa ? 0 : 6); const c = Math.cos(a); const s = Math.sin(a); const w = 7.4
    const cae = Math.abs(c) * 9 + 3; const f = 0.58; const P = (d, q) => [cx + c * d - s * q, cy + s * d + c * q]; const l = capa ? (i % 2 ? 224 : 182) + r.entre(-14, 14) : 120
    g.fillStyle = `rgb(${l * 0.86 | 0},${l | 0},${l * 0.7 | 0})`; g.beginPath(); g.moveTo(cx, cy); g.lineTo(...P(L * f, -w / 2)); const p = P(L, 0); g.quadraticCurveTo(...P(L * 0.82, -w * 0.4), p[0], p[1] + cae); g.quadraticCurveTo(...P(L * 0.82, w * 0.4), ...P(L * f, w / 2)); g.fill() }
}
