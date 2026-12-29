// Rótulos pintados: junta todos los textos en una sola imagen y reescribe las uv de cada letrero.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'
import fs from 'node:fs'
const F = { palo: ['bebas-neue', 'Bebas', 400], cursiva: ['lobster', 'Lobster', 400], fina: ['josefin-sans', 'Josefin', 600], romana: ['libre-baskerville', 'Basker', 700], deco: ['limelight', 'Lime', 400], pluma: ['oleo-script', 'Oleo', 400], arabe: ['noto-kufi-arabic', 'Kufi', 600, 'arabic'], naskh: ['amiri', 'Amiri', 700, 'arabic'], maquina: ['special-elite', 'Elite', 400] }
let listo = false
function fuentes () { if (listo) return; listo = true; for (const [k, [d, n, w, s]] of Object.entries(F)) { const p = `node_modules/@fontsource/${d}/files/${d}-${s || 'latin'}-${w}-normal.woff2`; if (!fs.existsSync(p)) console.warn('falta fuente', p); else GlobalFonts.registerFromPath(p, n) } }
export async function atlas (mallas, salida, lado = 2048) { // devuelve cuántos letreros hay
  fuentes(); const U = new Map()
  for (const M of mallas) for (const r of M.rotulos) { const k = JSON.stringify([r.texto, +(r.w / r.h).toFixed(1), r.estilo]); if (!U.has(k)) U.set(k, { ...r, usos: [] }); const q = U.get(k); q.h = Math.max(q.h, r.h); q.w = Math.max(q.w, r.w); q.usos.push([M, r.v0]) }
  const L = [...U.values()]; let esc = 190 // píxeles por metro; baja hasta que quepan
  let pos; const mide = r => { const n = r.estilo?.nitido || 1; const h = Math.max(Math.min(20, esc / 4), Math.min(128 * n, r.h * esc * n)) | 0; // nitido: más puntos por metro, para lo que se lee a un palmo
    return [Math.min(lado - 8, Math.max(24, Math.round(h * r.w / r.h))), h] }
  for (;; esc *= 0.92) { const S = L.map((r, i) => [i, ...mide(r)]).sort((a, b) => b[2] - a[2]); pos = []; let x = 2; let y = 2; let f = 0; let ok = true; for (const [i, w, h] of S) { if (x + w + 2 > lado) { x = 2; y += f + 3; f = 0 } if (y + h + 2 > lado) { ok = false; break } pos[i] = [x, y, w, h]; x += w + 3; f = Math.max(f, h) } if (ok) break }
  const c = createCanvas(lado, lado); const g = c.getContext('2d'); g.fillStyle = '#bbb'; g.fillRect(0, 0, lado, lado)
  L.forEach((r, i) => {
    const [x, y, w, h] = pos[i]; const e = r.estilo || {}; g.save(); g.beginPath(); g.rect(x - 1, y - 1, w + 2, h + 2); g.clip(); g.fillStyle = e.fondo || '#ece6d8'; g.fillRect(x - 1, y - 1, w + 2, h + 2)
    if (e.pinta) { g.translate(x, y); e.pinta(g, w, h) } else {
      if (e.marco) { g.strokeStyle = e.marco; g.lineWidth = Math.max(1.5, h * 0.05); g.strokeRect(x + h * 0.07, y + h * 0.07, w - h * 0.14, h - h * 0.14) }
      const ls = String(r.texto).split('\n'); const f = F[e.letra] || F.palo; let t = h / ls.length * (e.cuerpo || 0.72); g.textAlign = 'center'; g.textBaseline = 'middle'; const pon = () => { g.font = `${f[2]} ${t}px ${f[1]}` }; pon(); const m = Math.max(...ls.map(l => g.measureText(l).width)); if (m > w * 0.92) { t *= w * 0.92 / m; pon() }
      ls.forEach((l, j) => { const yy = y + h * (j + 0.5) / ls.length + t * 0.04; if (e.sombra) { g.fillStyle = e.sombra; g.fillText(l, x + w / 2 + t * 0.05, yy + t * 0.05) } g.fillStyle = e.tinta || '#1d2a3a'; g.fillText(l, x + w / 2, yy) })
    }
    g.globalAlpha = 0.10; g.fillStyle = '#5b4a35'; for (let k = 0; k < w * h / 260; k++) g.fillRect(x + (Math.sin(k * 12.9 + i) * 43758.5 % 1 + 1) % 1 * w, y + (Math.sin(k * 78.2 + i) * 43758.5 % 1 + 1) % 1 * h, 1.5, 1.5) // desgaste
    g.restore()
    for (const [M, v] of r.usos) { const q = [[x, y + h], [x + w, y + h], [x + w, y], [x, y]]; for (let k = 0; k < 4; k++) { M.uv[(v + k) * 2] = q[k][0] / lado * 128; M.uv[(v + k) * 2 + 1] = (1 - q[k][1] / lado) * 128 } }
  })
  fs.writeFileSync(salida, await c.encode('webp', 88)); console.log('  rótulos a', esc.toFixed(1), 'puntos por metro'); return L.length
}
