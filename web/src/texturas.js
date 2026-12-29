// Las fotos de los materiales viajan en una tira y se montan en una sola textura por capas.
import * as T from 'three'
import { U, N } from './material.js'; import { sin } from './sin.js'
async function tira (url, lado, trae) { const b = await trae(url); const im = await createImageBitmap(new Blob([b]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); return { im, lado, cols: im.width / lado } }
function capas (hojas, lado, srgb) { // hojas: [color(rgb), alfa(gris)|null]
  const d = new Uint8Array(lado * lado * 4 * N); const c = document.createElement('canvas'); c.width = c.height = lado; const x = c.getContext('2d', { willReadFrequently: true })
  for (let k = 0; k < N; k++) { const o = lado * lado * 4 * k; hojas.forEach((h, i) => { if (!h) return; x.drawImage(h.im, (k % h.cols) * lado, Math.floor(k / h.cols) * lado, lado, lado, 0, 0, lado, lado); const p = x.getImageData(0, 0, lado, lado).data; if (!i) d.set(p, o); else for (let j = 0; j < p.length; j += 4) d[o + j + 3] = p[j] }) }
  const t = new T.DataArrayTexture(d, lado, lado, N); t.format = T.RGBAFormat; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null }; return t
}
async function pisos (trae, movil) { // las capas propias de los suelos (gen/pisos/): 8, en tiras de 4x2; el teléfono las toma a la mitad
  const [c, n] = await Promise.all([tira('piso.webp', 1024, trae), tira('piso_n.webp', 512, trae)]); const M = 8; const hoja = (L, h) => { const e = document.createElement('canvas'); e.width = e.height = L; const x = e.getContext('2d', { willReadFrequently: true }); return k => { x.drawImage(h.im, (k % h.cols) * h.lado, Math.floor(k / h.cols) * h.lado, h.lado, h.lado, 0, 0, L, L); return x.getImageData(0, 0, L, L).data } }
  const una = (L, a, b, srgb) => { const d = new Uint8Array(L * L * 4 * M); const A = hoja(L, a); const B = b && hoja(L, b); for (let k = 0; k < M; k++) { const o = L * L * 4 * k; d.set(A(k), o); if (B) { const q = B(k); for (let j = 0; j < q.length; j += 4) d[o + j + 3] = q[j + 2] } } const t = new T.DataArrayTexture(d, L, L, M); t.format = T.RGBAFormat; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null }; return t }
  const r = [una(movil ? 512 : 1024, c, n, true), una(movil ? 256 : 512, n, null, false)]; c.im.close(); n.im.close(); return r
}
// La lámina de la playa y del mar (gen/playa.py): nueve cuadros grises, tres por capa. Mientras llega, agua y arena lisas
async function playa (trae) { const L = 512; const h = await tira('playa.webp', L, trae); const c = document.createElement('canvas'); c.width = c.height = L; const x = c.getContext('2d', { willReadFrequently: true }); const d = new Uint8Array(L * L * 4 * 3).fill(255); for (let k = 0; k < 9; k++) { x.drawImage(h.im, k % 3 * L, Math.floor(k / 3) * L, L, L, 0, 0, L, L); const p = x.getImageData(0, 0, L, L).data; const o = L * L * 4 * Math.floor(k / 3) + k % 3; for (let j = 0; j < p.length; j += 4) d[o + j] = p[j] } h.im.close()
  const t = new T.DataArrayTexture(d, L, L, 3); t.format = T.RGBAFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null }; return t }
const playaLisa = () => { const t = new T.DataArrayTexture(new Uint8Array([128, 128, 128, 255, 128, 128, 128, 255, 51, 128, 128, 255]), 1, 1, 3); t.needsUpdate = true; return t }
// Las capas de los suelos llegan después de la portada; hasta entonces, color liso
function pisosLisos () { const una = (v, n) => { const t = n ? new T.DataArrayTexture(new Uint8Array(n * 4).map((_, i) => v[i % 4]), 1, 1, n) : new T.DataTexture(new Uint8Array(v), 1, 1); t.needsUpdate = true; return t }; U.tPiso.value = una([89, 89, 89, 128], 8); U.tPisoN.value = una([128, 128, 128, 255], 8); U.tBorde.value = una([255, 255, 255, 255]); U.tPlaya.value = playaLisa() }
export async function cargaPisos (r, trae0, base, movil, R = n => n) {
  const trae = u => trae0(base + R(u)); const an = Math.min(movil ? 4 : 8, r.capabilities.getMaxAnisotropy()); const o = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }; const [[c, n], pl, b] = await Promise.all([pisos(trae, movil), playa(trae), trae('bordes.webp').then(b => createImageBitmap(new Blob([b]), movil ? { ...o, resizeWidth: 1024, resizeHeight: 1024, resizeQuality: 'high' } : o))])
  const t = new T.Texture(b); t.flipY = false; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.colorSpace = T.NoColorSpace; t.needsUpdate = true; c.anisotropy = an; n.anisotropy = Math.min(4, an)
  for (const [k, v] of [['tPiso', c], ['tPisoN', n], ['tBorde', t], ['tPlaya', pl]]) { r.initTexture(v); U[k].value.dispose(); U[k].value = v }
}
async function modelos (trae, m, movil) { // fotos de coches, animales y personas: n capas en una tira
  if (!m || !m.n) { const t = new T.DataArrayTexture(new Uint8Array([200, 200, 200, 0]), 1, 1, 1); t.needsUpdate = true; return t }
  const L = movil ? 512 : 1024; const q = movil ? 'modelos_m' : 'modelos'; const im = await Promise.all([q + '.webp', q + '_c.webp'].map(async f => createImageBitmap(new Blob([await trae(f)]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))); const c = document.createElement('canvas'); c.width = c.height = L; const x = c.getContext('2d', { willReadFrequently: true }); const d = new Uint8Array(L * L * 4 * m.n)
  for (let k = 0; k < m.n; k++) im.forEach((b, i) => { x.setTransform(1, 0, 0, -1, 0, L); x.drawImage(b, (k % m.cols) * L, Math.floor(k / m.cols) * L, L, L, 0, 0, L, L); const p = x.getImageData(0, 0, L, L).data; const o = L * L * 4 * k; if (!i) d.set(p, o); else for (let j = 0; j < p.length; j += 4) d[o + j + 3] = p[j] })
  im.forEach(b => b.close()); const t = new T.DataArrayTexture(d, L, L, m.n); t.format = T.RGBAFormat; t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = movil ? 1 : 4; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null }; return t
}
// Las fotos de los modelos pesan y desde la portada no se distinguen: llegan después
export async function cargaModelos (r, trae0, base, movil, R, mod) { const t = await modelos(u => trae0(base + R(u)), mod, movil); const v = U.tModelo.value; r.initTexture(t); U.tModelo.value = t; v?.dispose() }
export async function cargaTexturas (r, trae0, base, movil, R = n => n, mod = null) { const trae = u => trae0(base + R(u))
  const an = Math.min(movil ? 4 : 8, r.capabilities.getMaxAnisotropy())
  const [c, a, n] = await Promise.all([tira('color.webp', 512, trae), tira('rugosidad.webp', 512, trae), tira('normal.webp', 256, trae)])
  U.tColor.value = capas([c, a], 512, true); U.tNormal.value = capas([n, null], 256, false); U.tColor.value.anisotropy = an; U.tNormal.value.anisotropy = Math.min(4, an)
  pisosLisos()
  const dos = async (f, srgb, rep, q) => { const im = await createImageBitmap(new Blob([await trae(f)]), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const t = new T.Texture(im); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = q || 1; t.needsUpdate = true; return t }
  const [mu, mn, ro, ru, ho] = await Promise.all([sin('paredes') ? null : dos('muro.webp', false, true, 2), sin('paredes') ? null : dos('muro_n.webp', false, true, 1), dos(movil ? 'rotulos_m.webp' : 'rotulos.webp', false, false, an), dos('ruido.webp', false, true), dos('hojas.webp', true, false, 2)]); U.tMuro.value = mu; U.tMuroN.value = mn; U.tRotulo.value = ro; U.tRuido.value = ru; U.tHoja.value = ho; U.tModelo.value = await modelos(trae, mod, movil)
  for (const t of [U.tColor.value, U.tNormal.value, mu, mn, ro, ru, ho, U.tModelo.value]) if (t) r.initTexture(t)
}
