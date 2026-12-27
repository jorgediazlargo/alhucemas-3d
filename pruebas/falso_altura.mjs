const s = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export const altura = (x, z) => { const n = s(150, 40, z) * 0; const costa = 640 + Math.sin(z * 0.012) * 40 + s(120, -60, z) * 90 + s(380, 560, z) * 30; const m = s(costa, costa - 95, x); return -6 + m * (40 + Math.sin(x * 0.01) * 2 + n) }
