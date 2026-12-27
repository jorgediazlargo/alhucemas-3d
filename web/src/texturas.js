// Las fotos de los materiales viajan en una tira y se montan en una sola textura por capas.
import * as T from 'three'
import { U, N } from './material.js'
async function tira (url, lado, trae) { const b = await trae(url); const im = await createImageBitmap(new Blob([b]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); return { im, lado, cols: im.width / lado } }
function capas (hojas, lado, srgb) { // hojas: [color(rgb), alfa(gris)|null]
  const d = new Uint8Array(lado * lado * 4 * N); const c = document.createElement('canvas'); c.width = c.height = lado; const x = c.getContext('2d', { willReadFrequently: true })
  for (let k = 0; k < N; k++) { const o = lado * lado * 4 * k; hojas.forEach((h, i) => { if (!h) return; x.drawImage(h.im, (k % h.cols) * lado, Math.floor(k / h.cols) * lado, lado, lado, 0, 0, lado, lado); const p = x.getImageData(0, 0, lado, lado).data; if (!i) d.set(p, o); else for (let j = 0; j < p.length; j += 4) d[o + j + 3] = p[j] }) }
  const t = new T.DataArrayTexture(d, lado, lado, N); t.format = T.RGBAFormat; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null }; return t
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
  const dos = async (f, srgb, rep, q) => { const im = await createImageBitmap(new Blob([await trae(f)]), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); const t = new T.Texture(im); t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = q || 1; t.needsUpdate = true; return t }
  const [ro, ru, ho] = await Promise.all([dos(movil ? 'rotulos_m.webp' : 'rotulos.webp', false, false, an), dos('ruido.webp', false, true), dos('hojas.webp', true, false, 2)]); U.tRotulo.value = ro; U.tRuido.value = ru; U.tHoja.value = ho; U.tModelo.value = await modelos(trae, mod, movil)
  for (const t of [U.tColor.value, U.tNormal.value, ro, ru, ho, U.tModelo.value]) r.initTexture(t)
}
