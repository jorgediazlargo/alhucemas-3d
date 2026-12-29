// Que la gente que anda no vaya en fila ni se atraviese: cada uno lleva su sitio en la acera, se aparta de quien viene, adelanta al que va más despacio y, si va pegado detrás de otro al mismo paso, afloja hasta despegarse.
const HUECO = 0.78; const VE = 6.5 // de hombro a hombro al cruzarse, y desde cuántos metros se ve venir a otro
const PRUEBA = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4]
export function carril (t) { // [centro, medio ancho] de por donde se anda en ese tramo, medido desde el eje: la acera o, si no hay, la orilla de la calle
  const c = t.c.c || t.c.w; const w = t.c.w; if (w - c > 1.6) return [c / 2 + (w - c) / 4, Math.max(0.15, (w - c) / 4 - 0.35)]
  const a = Math.max(0.2, w / 2 - 2.2); const b = Math.max(a, w / 2 - 0.65); return [(a + b) / 2, (b - a) / 2] }
export class Esquiva {
  constructor (S) { this.S = S; this.L = []; this.n = 0; this.quietos = [] }

  mete (x, z, y, vx, vz, yo, r = 0) { const o = (this.L[this.n++] ||= {}); o.x = x; o.z = z; o.y = y; o.vx = vx; o.vz = vz; o.yo = yo; o.r = r }
  fijos (co, p) { // los que están parados cerca: se rehace cuando cambia el reparto de copias
    const q = this.quietos; q.length = 0; for (const t of co.t.values()) if (t.d === 'gente') for (let i = 0; i < t.n; i++) { const x = t.P[i * 4]; const z = t.P[i * 4 + 2]; if (Math.abs(x - p.x) < 90 && Math.abs(z - p.z) < 90) q.push(x, z, t.P[i * 4 + 1]) } }

  junta (gente, partidos, p, yo) { this.n = 0; for (const v of gente) if (!v.no && v.xs !== undefined) { const u = v.anda || 0; this.mete(v.xs, v.zs, v.y, Math.sin(v.g) * u, Math.cos(v.g) * u, v) } for (const m of partidos) for (const v of m.n) if (!v.no) this.mete(v.x, v.z, v.y, v.vx || 0, v.vz || 0, null)
    if (yo) this.mete(p.x, p.z, p.y - 1.6, 0, 0, null, yo); const q = this.quietos; for (let i = 0; i < q.length; i += 3) this.mete(q[i], q[i + 1], q[i + 2], 0, 0, null) }

  mira (v, jf, dt) { // decide cuánto se aparta (v.ev, sumado a su sitio) y a qué paso va (v.fr)
    if ((v.te = (v.te || 0) - dt) < 0) { v.te = 0.2; this.piensa(v, jf) } const d = (v.ew || 0) - (v.ev || 0); v.ev = (v.ev || 0) + Math.sign(d) * Math.min(Math.abs(d), 0.75 * dt); v.fr = (v.fr ?? 1) + ((v.fw ?? 1) - (v.fr ?? 1)) * Math.min(1, dt * 4) }

  piensa (v, jf) {
    const { t } = v; const ux = (t.b[0] - t.a[0]) / t.l * v.dir; const uz = (t.b[1] - t.a[1]) / t.l * v.dir; const rx = -uz; const rz = ux; const ev = (v.ev || 0) * v.dir; const vel = v.vel; const C = []; const N = (v.vec ||= []); N.length = 0; let fw = 1
    for (let i = 0; i < this.n; i++) { const o = this.L[i]; const w = o.yo; if (w === v) continue; const dx = o.x - v.xs; const dz = o.z - v.zs; if (dx * dx + dz * dz > VE * VE || Math.abs(o.y - v.y) > 1.2 || w && w.no) continue; if (dx * dx + dz * dz < 6.3) N.push(o)
      if (w && (w === jf || w.jefe === v)) { const l = dx * rx + dz * rz; if (Math.abs(dx * ux + dz * uz) < 0.7) C.push([l, 0.56, 3]); continue }
      const f = dx * ux + dz * uz; if (f < -0.7) continue; const l = dx * rx + dz * rz; const wf = o.vx * ux + o.vz * uz; const wl = o.vx * rx + o.vz * rz; const cie = vel - wf; const g = HUECO + o.r
      if (Math.abs(f) < 0.7) { C.push([l, g, 3]); if (f > 0.15 && Math.abs(l) < 0.5 + o.r) fw = Math.min(fw, wf > 0.3 ? 0.6 : 0.15); continue }
      if (wf > 0.3) { // va en su misma dirección, por delante
        if (f < 3.6 && Math.abs(l) < 1.6 && cie < 0.3) fw = Math.min(fw, 0.7) // mismo paso: se deja ir
        if (f < 1.2 && Math.abs(l) < 0.5) fw = Math.min(fw, 0.55); if (f < 4 && cie > -0.2) C.push([l, g, 1.3]) } else if (cie > 0.05) { const s = f / cie; if (s < 4.5) C.push([l + Math.max(-0.8, Math.min(0.8, wl * s)), g, 3 / (1 + s * 0.35), 1]) } }
    let m = 1e9; let e = 0; const dir = v.dir; const [ce, me] = carril(t); const base = jf ? null : Math.abs(v.o); const S = this.S
    for (const q of PRUEBA) { let k = Math.abs(q) * 0.35 + Math.abs(q - ev) * 0.3; for (const [l, g, p, enfrente] of C) { const h = Math.abs(l - (q - ev)); if (h < g) k += p * (1 - h / g); if (enfrente && q < 0) k += 0.12 } // al cruzarse, cada uno tira a su derecha
      if (base !== null) { const o = Math.abs(v.o + q * dir); k += Math.max(0, Math.abs(o - ce) - me - 0.1) * 1.2 } if (k >= m) continue
      for (const a of [0.1, 0.8, 1.5]) if (!S.pasa(v.xs + ux * a + rx * (q - ev) * Math.min(1, a + 0.3), v.zs + uz * a + rz * (q - ev) * Math.min(1, a + 0.3))) { k += a > 1 ? 1.2 : 2.5; break } if (k < m) { m = k; e = q } }
    v.ew = e * dir; v.fw = fw; if (jf && !jf.no) jf.fw = Math.min(jf.fw ?? 1, fw) }

  separa (v, jf, dt) { // y si aun así se tocan, se apartan de lado
    const N = v.vec; if (!N || !N.length) return; let ax = 0; let az = 0; for (const o of N) { if (o.yo && (o.yo === v || o.yo.no)) continue; const dx = v.xs - o.x; const dz = v.zs - o.z; const r = 0.52 + o.r; const d2 = dx * dx + dz * dz; if (d2 > r * r || Math.abs(o.y - v.y) > 1.2) continue; const d = Math.sqrt(d2) || 0.01; const q = (r - d) / d * (o.yo ? 0.6 : 1); ax += dx * q; az += dz * q; if (d < 0.06) { ax += Math.cos(v.g) * 0.1; az -= Math.sin(v.g) * 0.1 } }
    if (!ax && !az) return; const l = Math.hypot(ax, az); const k = Math.min(1.1 * dt, l * Math.min(1, dt * 12)) / l; const x = v.xs + ax * k; const z = v.zs + az * k; if (this.S.pasa(x, z)) { v.xs = x; v.zs = z } }
}
