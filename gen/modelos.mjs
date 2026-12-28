// Modelos horneados (coches, animales, barcas, personas): cada uno trae su foto; aquí se reparten en capas de 1024 px y se montan en la web.
import fs from 'node:fs'
import sharp from 'sharp'
export const CAPA0 = 32; const D = 'gen/modelos/'; const LADO = 1024
const datos = new Map(); const sitio = new Map(); let aDemanda = false; let capas = []
export const lee = id => { if (!datos.has(id)) datos.set(id, JSON.parse(fs.readFileSync(`${D}${id}/malla.json`))); return datos.get(id) }
export const huella = id => { const s = fs.statSync(`${D}${id}/malla.json`); return id + s.size + '.' + s.mtimeMs + JSON.stringify(lee(id).rig ? [donde(lee(id).ropa), caras().map(donde)] : [donde(id)]) }
export const soloLosUsados = () => { aDemanda = true } // para las fotos sueltas
const hueco = lado => { const n = LADO / lado; for (let k = 0; k < capas.length; k++) if (capas[k].lado === lado && capas[k].n < n * n) { const i = capas[k].n++; return [k, i % n, Math.floor(i / n), lado] } capas.push({ lado, n: 1 }); return [capas.length - 1, 0, 0, lado] }
function donde (id) { if (sitio.has(id)) return sitio.get(id); if (aDemanda) { sitio.set(id, hueco(lee(id).lado)); return sitio.get(id) }
  for (const f of fs.readdirSync(D).filter(f => fs.existsSync(`${D}${f}/malla.json`)).sort()) { const c = Buffer.alloc(4000); const h = fs.openSync(`${D}${f}/malla.json`); fs.readSync(h, c, 0, 4000); fs.closeSync(h); const l = +/"lado": ?(\d+)/.exec(c.toString())[1]; if (l && !sitio.has(f)) sitio.set(f, hueco(l)) } return sitio.get(id) }
export const caras = () => fs.readdirSync(D).filter(f => /^caras\d$/.test(f)).sort() // cuatro cabezas por lámina, en capas seguidas: gente.glsl.js elige sumando
export function pon (M, id, { giro = 0, x = 0, y = 0, z = 0, e = 1, color = [1, 1, 1] } = {}) { // añade el modelo a una Malla
  const m = lee(id); const q = m.niveles[Math.min(M.lod || 0, m.niveles.length - 1)]; if (m.rig) return persona(M, m, q); const [k, cx, cy, lado] = donde(id); const s = lado / LADO; const b = M.nv; const c = Math.cos(giro); const d = Math.sin(giro)
  const n = q.p.length / 3; for (let i = 0; i < n; i++) { const [a, h, f] = [q.p[i * 3] * e, q.p[i * 3 + 1] * e, q.p[i * 3 + 2] * e]; const [na, nh, nf] = [q.n[i * 3], q.n[i * 3 + 1], q.n[i * 3 + 2]]; M.pos.push(a * c + f * d + x, h + y, -a * d + f * c + z); M.nor.push(na * c + nf * d, nh, -na * d + nf * c); M.col.push(...color); M.uv.push((cx + q.uv[i * 2]) * s * 127.9, (1 - cy * s - s + q.uv[i * 2 + 1] * s) * 127.9); M.capa.push(CAPA0 + k) }
  for (const i of q.i) M.ind.push(b + i); return m
}
function persona (M, m, q) { // la gente: en el color van sus huesos (el cuarto dato, en `w`, lo pone pesoPaso), y cada vértice dice de qué foto es: 0 la ropa, 1 la lámina de caras
  M.rig = true; const [k, cx, cy, lado] = donde(m.ropa); const kc = caras().map(donde)[0][0]; const s = lado / LADO; const b = M.nv; const n = q.p.length / 3
  for (let i = 0; i < n; i++) { const j = i * 3; M.pos.push(q.p[j], q.p[j + 1], q.p[j + 2]); M.nor.push(q.n[j], q.n[j + 1], q.n[j + 2]); M.col.push(q.c[j] / 255, q.c[j + 1] / 255, q.c[j + 2] / 255); const [u, v] = [q.uv[i * 2], q.uv[i * 2 + 1]]; if (q.f[i]) { M.uv.push(u * 63.95, (0.5 + v * 0.5) * 127.9); M.capa.push(CAPA0 + kc) } else { M.uv.push((cx + u) * s * 127.9, (1 - cy * s - s + v * s) * 127.9); M.capa.push(CAPA0 + k) } }
  for (const i of q.i) M.ind.push(b + i); return m
}
export function modelo (id, extra = {}) { // un módulo entero: export const { ... } = modelo('seat600')
  return { id: extra.id || id, instancia: true, huellaModelo: () => huella(id), construye: M => { pon(M, id, extra) }, vistas: extra.vistas || [{ desde: [3.4, 1.6, 4.2], a: [0, 0.6, 0], fov: 45, hora: 10.5 }, { desde: [-3.6, 1.5, -4], a: [0, 0.6, 0], fov: 45, hora: 17.5 }], ...extra }
}
export async function pinta (dir, lados = { modelos: 1024, modelos_m: 512 }) { // tiras de capas: color y código por separado (el lienzo del navegador estropea el color bajo alfa 0)
  if (!capas.length && !aDemanda) { const l = fs.existsSync(D) ? fs.readdirSync(D).filter(f => fs.existsSync(`${D}${f}/malla.json`)) : []; if (l.length) donde(l[0]) } if (!capas.length) return 0
  const cols = Math.ceil(Math.sqrt(capas.length)); const filas = Math.ceil(capas.length / cols)
  for (const [n, L] of Object.entries(lados)) for (const [f, suf, q] of [['foto', '', 86], ['codigo', '_c', 80]]) { const c = []; for (const [id, [k, x, y, l]] of sitio) { const t = Math.round(L * l / LADO); c.push({ input: await sharp(`${D}${id}/${f}.webp`).resize(t, t).removeAlpha().toColourspace('srgb').png({ compressionLevel: 1 }).toBuffer(), left: (k % cols) * L + x * t, top: Math.floor(k / cols) * L + y * t }) } await sharp({ create: { width: cols * L, height: filas * L, channels: 3, background: '#777' } }).composite(c).webp({ quality: L > 600 ? q : q - 1 }).toFile(`${dir}/${n}${suf}.webp`) }
  fs.writeFileSync(`${dir}/modelos.json`, JSON.stringify({ n: capas.length, cols })); return capas.length
}
