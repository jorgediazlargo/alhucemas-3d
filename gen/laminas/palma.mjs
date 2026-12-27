// Fronda de palmera canaria. El hueco de 256 px va en 4 franjas de 64: tres con MEDIA fronda (raquis abajo, folíolos hacia arriba)
// -base, medio y punta, para que de cerca haya 768 px a lo largo- y la cuarta con la fronda entera en pequeño (lejos) y un racimo de dátiles.
export default (g, r) => {
  const foliolo = (x, y, l, a, w, c, s = 1) => { const dx = Math.cos(a); const dy = -Math.sin(a) * s; const nx = -dy; const ny = dx; const cae = 0.10 * l * s; g.fillStyle = c; g.beginPath(); g.moveTo(x - nx * w * 0.35, y - ny * w * 0.35); g.quadraticCurveTo(x + dx * l * 0.45 - nx * w, y + dy * l * 0.45 - ny * w, x + dx * l, y + dy * l + cae); g.quadraticCurveTo(x + dx * l * 0.45 + nx * w, y + dy * l * 0.45 + ny * w, x + nx * w * 0.35, y + ny * w * 0.35); g.fill() }
  const gris = (l, k = 0) => `rgb(${l * (0.86 + k) | 0},${l | 0},${l * 0.68 | 0})`
  const ancho = t => t < 0.09 ? 0.12 + t * 3 : Math.min(1, 0.45 + (t - 0.09) * 4.2) * (t > 0.55 ? 1 - Math.pow((t - 0.55) / 0.45, 1.6) * 0.8 : 1) // perfil de la fronda
  for (let k = 0; k < 3; k++) {
    g.save(); g.beginPath(); g.rect(3, k * 64 + 3, 250, 58); g.clip(); const y = k * 64 + 59
    for (let capa = 0; capa < 2; capa++) for (let x = -50; x < 262; x += capa ? 8.2 : 9.5) {
      const t = (k + x / 256) / 3; if (t < 0.045 || t > 0.955) continue; const l = 78 * ancho(t) * r.entre(0.86, 1.06); const a = r.entre(0.78, 0.98) - t * 0.45 + (capa ? 0 : 0.16)
      foliolo(x, y - 1, l, a, (capa ? 2.4 : 2.1) * (1 - t * 0.3), gris(capa ? r.entre(178, 232) : r.entre(105, 140), r() * 0.06)) }
    const w0 = 5 - k * 1.7; g.fillStyle = k ? '#c3c795' : '#cfcb9b'; g.beginPath(); g.moveTo(0, y + 4); g.lineTo(0, y - w0); g.lineTo(k > 1 ? 226 : 256, y - w0 + 1.7); g.lineTo(k > 1 ? 226 : 256, y + 4); g.fill(); g.restore() }
  g.save(); g.beginPath(); g.rect(3, 195, 172, 58); g.clip() // entera
  for (let x = 6; x < 168; x += 3.4) { const t = x / 170; const l = 34 * ancho(t); for (const s of [1, -1]) foliolo(x, 224, l * r.entre(0.85, 1.05), 0.85 - t * 0.4, 1.7, gris(r.entre(150, 220)), s) }
  g.fillStyle = '#d9d2a2'; g.fillRect(3, 222.5, 160, 3); g.restore()
  g.save(); g.beginPath(); g.rect(182, 195, 71, 58); g.clip() // racimo: ramillas que cuelgan con dátiles
  for (let i = 0; i < 26; i++) { const x1 = 217 + r.entre(-29, 29); const y1 = 252 - Math.abs(x1 - 217) * 0.45 - r() * 12; g.strokeStyle = '#e8d6a0'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(217, 196); g.quadraticCurveTo((217 + x1) / 2 + (x1 - 217) * 0.35, 206, x1, y1); g.stroke(); for (let j = 0; j < 9; j++) { const t = 0.35 + j / 13; const q = 1 - t; const cx = (217 + x1) / 2 + (x1 - 217) * 0.35; const x = q * q * 217 + 2 * q * t * cx + t * t * x1; const y = q * q * 196 + 2 * q * t * 206 + t * t * y1; const l = r.entre(150, 240); g.fillStyle = `rgb(${l | 0},${l * 0.9 | 0},${l * 0.75 | 0})`; g.beginPath(); g.ellipse(x + r.entre(-2, 2), y, 2.3, 3, 0, 0, 6.3); g.fill() } }
  g.restore()
}
