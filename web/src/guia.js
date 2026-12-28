// El paseo guiado: la cámara sigue un camino ya comprobado y un rótulo grande va contando dónde estamos.
const $ = s => document.querySelector(s); const espera = ms => new Promise(s => setTimeout(s, ms)); const GR = Math.PI / 180; const corto = a => Math.atan2(Math.sin(a), Math.cos(a))
const CAJON = 'alhucemas-paseo'
export class Guia {
  constructor (J, d, bin) {
    this.J = J; this.d = d; this.t = 0; this.v = 1; this.k = -1; this.off = [0, 0]; this.c = d.k || 5; this.calmo = matchMedia('(prefers-reduced-motion:reduce)').matches; this.listo = bin.then(b => { this.m = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) })
    this.tramos = []; let a = 0; for (const e of [...d.cortes || [], d.n - 1]) { this.tramos.push([a, e]); a = e + 1 } // entre dos tramos hay un fundido
    try { this.apunte = JSON.parse(localStorage.getItem(CAJON)) } catch {}
    $('#rotulo .mandos').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const g = b.dataset.g; if (g === 'pausa') this.pausa(); if (g === 'ant') this.salta(this.t - this.d.paradas[Math.max(0, this.k)].t0 > 5 ? this.k : this.k - 1); if (g === 'sig') this.salta(this.k + 1); if (g === 'libre') { J.quedate(); J.ui.aviso('Para seguir el paseo, pulse <b>Paseo</b>.', 5000) } if (g === 'doc') { const q = $('#rotulo .doc'); q.hidden = !q.hidden; $('#rotulo').classList.toggle('nota', !q.hidden); b.setAttribute('aria-expanded', String(!q.hidden)); if (!q.hidden) { this.pausa(true); q.scrollIntoView({ block: 'nearest' }) } } })
  }

  // --- dónde se quedó: se apunta la parada y los segundos, por si otro día cambia el recorrido ---
  apunta () { const P = this.d.paradas; const t = this.t; if (t < 6 || t > this.d.dur - 4) { this.olvida(); return } let k = P.findIndex(q => t <= q.t1 + 1); if (k < 0) k = P.length - 1; this.apunte = { id: P[k].id, s: Math.max(0, +(t - P[k].t0).toFixed(1)) }; try { localStorage.setItem(CAJON, JSON.stringify(this.apunte)) } catch {} }
  olvida () { this.apunte = null; try { localStorage.removeItem(CAJON) } catch {} }
  pendiente () { const a = this.apunte; const q = a && this.d.paradas.find(p => p.id === a.id); return q ? { q, t: Math.min(q.t1, q.t0 + (+a.s || 0)) + 0.01 } : null }

  empieza (sigue) { const p = sigue && this.pendiente(); this.t = p ? p.t : 0; this.k = -1; this.ve = 1; this.off = [0, 0]; this.acabo = this.saltando = false; if (!p) this.olvida(); this.pausa(false); this.mueve(0) }
  para () { if (this.J.modo === 'paseo') this.apunta(); this.J.andar.zoomPropio = false }
  pausa (v = !this.parado) { this.parado = v; $('#rotulo').classList.toggle('parado', v); const b = $('#rotulo [data-g=pausa]'); b.classList.toggle('no', v); b.querySelector('span').textContent = v ? 'Continuar' : 'Parar'; if (!v) { $('#rotulo .doc').hidden = true; $('#rotulo').classList.remove('nota'); $('#rotulo [data-g=doc]').setAttribute('aria-expanded', 'false') } else if (this.J.modo === 'paseo') this.apunta() }
  async salta (k) { // con un fundido, a la parada k
    const P = this.d.paradas; if (this.saltando) return; if (k >= P.length) return this.fin(); this.saltando = true; k = Math.max(0, k); const q = P[k]; const d = $('#velo'); const { J } = this; if (q.c || Math.abs(q.t0 - this.t) > 1) { await cubre() } if (J.modo !== 'paseo') { this.saltando = false; return }
    this.t = q.t0 + 0.01; this.ve = 1; this.off = [0, 0]; this.pausa(false); J.ponHora(q.h); this.mueve(0); J.te.actualiza(J.cam.position, true); J.aparta(26); const t0 = performance.now(); while (J.te.falta(60) >= 1 && performance.now() - t0 < 9000) await espera(80); await espera(60); if (J.modo === 'paseo') { J.aparta(26); d.classList.remove('si') } this.saltando = false }
  fin () { this.pausa(true); this.olvida(); this.acabo = true; this.J.quedate(); this.J.ui.despedida() }
  pose (t) { const { hz, n } = this.d; const m = this.m; const C = this.c; const u = Math.max(0, Math.min(n - 1.001, t * hz)); let i = u | 0; let f = u - i; const [a0, b0] = this.tramos.find(r => i <= r[1]) || [0, n - 1]; if (i >= b0) { i = b0; f = 0 } const o = []; for (let c = 0; c < C; c++) { const p = k => m[Math.max(a0, Math.min(b0, k)) * C + c]; const a = p(i - 1); const b = p(i); const d = p(i + 1); const e = p(i + 2); o.push(b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a)))) } return C > 5 && innerWidth < innerHeight ? [o[0], o[1], o[2], o[5], o[6]] : o }
  mueve (dt) {
    if (!this.m) return; const { J, d } = this; const A = J.andar; const P = d.paradas; this.ve = (this.ve ?? 1) + ((this.parado || this.frena ? 0 : 1) - (this.ve ?? 1)) * Math.min(1, dt * 2.2); if (this.parado && this.ve < 0.004) this.ve = 0
    if (!A.mira && !this.parado) for (let c = 0; c < 2; c++) { const o = this.off[c]; this.off[c] -= Math.sign(o) * Math.min(Math.abs(o), Math.min(18 * GR, Math.abs(o) * 0.9) * dt) } // si la persona miró a un lado, se vuelve al camino despacio
    this.frena = J.estreno || (!this.saltando && J.te.falta(38) >= 1 && this.t > 1); if (!this.saltando) this.t += dt * this.ve * this.v; if (this.t >= d.dur - 0.1) { this.t = d.dur - 0.1; if (!this.acabo) this.fin(); return }
    const sig = P.findIndex(q => q.t0 > this.t + 0.02); if (sig > 0 && !this.saltando && !this.parado) { const q = P[sig]; const u = P[sig - 1]; if (q.c ? this.t > q.t0 - 0.5 : this.calmo && this.t > u.t1 && this.t < q.t0 - 1.5) this.salta(sig) }
    if (A.dx || A.dy) { this.off[0] += A.dx; this.off[1] += A.dy; A.dx = A.dy = 0 } const [x, y, z, g, i] = this.pose(this.t); J.cam.position.set(x, y, z); J.cam.rotation.set(Math.max(-1.2, Math.min(1.2, i + this.off[1])), g + this.off[0], 0, 'YXZ')
    let k = 0; P.forEach((q, j) => { if (this.t >= q.t0 - (q.c ? 0 : 3.2)) k = j }); const q = P[k]; if (k !== this.k) { this.k = k; const r = $('#rotulo'); r.classList.add('va'); clearTimeout(this.tr); this.tr = setTimeout(() => { r.querySelector('h2').textContent = q.t; r.querySelector('p').textContent = q.txt; r.querySelector('.doc').textContent = q.doc; r.querySelector('.doc').hidden = true; r.classList.remove('va') }, r.querySelector('h2').textContent ? 450 : 0); if (q.id === 'parque') setTimeout(() => J.son.campana(3), 5000) }
    $('.hilo b').style.transform = `scaleX(${(this.t / d.dur).toFixed(4)})`
    const H = d.horas; let h = P[0].h; for (let j = 0; j < H.length; j += 2) { const [a, ha] = H[j]; const [b, hb] = H[j + 1]; if (this.t >= b) h = hb; else if (this.t > a) { const f = (this.t - a) / (b - a); h = ha + (hb - ha) * f * f * (3 - 2 * f); break } } J.ponHora(h)
    J.despeja(9) // ningún coche se echa encima
  }

  lugar () { const P = this.d.paradas; const q = P[Math.max(0, this.k)]; return q ? q.t.replace(/, «el parque»/, '') : '' }
}
export async function cubre () { const v = $('#velo'); v.classList.add('si'); await espera(470); const t = performance.now(); while (+getComputedStyle(v).opacity < 0.99 && performance.now() - t < 1500) await espera(30) } // en un aparato lento el fundido tarda más que el reloj: se espera a que tape de verdad
export { corto, GR }
