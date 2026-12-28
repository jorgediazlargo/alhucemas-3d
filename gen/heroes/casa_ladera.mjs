// Casitas encaladas de la ladera del puerto y del pie del morro: uno o dos cubos bajos escalonados en la cuesta, azotea con pretil, algún tejadillo,
// patio con tapia y ropa tendida (fotos 147 y 153). De las fotos salen el sitio, el tamaño y la forma; las puertas y los colores son inventados.
import { puerta, ventana } from '../piezas.mjs'
import * as P from '../piezas.mjs'
export const id = 'casa_ladera'
export const instancia = true
export const variantes = 3 // 0: un cubo con anejo · 1: larga con tejadillo de teja · 2: dos cubos escalonados y patio
export const huella = [[-5, -5], [5, -5], [5, 2], [-5, 2]]
export const vistas = [{ desde: [7, 3, 11], a: [0, 1.2, -1], fov: 46, hora: 10.5, foto: 147 }, { desde: [-9, 5, 8], a: [0, 1, -1.5], fov: 44, hora: 16 }]
const B = -2.6 // los cimientos bajan para clavarse en la cuesta
export function construye (M, { op = {} } = {}) {
  const v = +op.variante || 0; const CAL = '#f3eee2'; const C = ['#4a7391', '#6b7f5a', '#7d5a41'][v]
  const cubo = (x0, x1, z0, z1, H, hue = [], y = 0) => { // cubo de cal con su azotea; los huecos van en la cara de delante
    if (M.lod) { M.mat('cal', CAL).caja(x0, B, z0, x1, y + H + 0.3, z1, 'ba'); M.mat('azotea', '#c2b6a2').poligono([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y + H + 0.3); M.en(0, y, z1, 0, () => { for (const h of hue) (h.p ? puerta : ventana)(M, h, { color: C }) }); return }
    M.en(0, y, z1, 0, () => { M.mat('cal', CAL).muro(x0, B - y, x1, H, hue, { prof: 0.2, paso: 0.9 }); for (const h of hue) h.p ? puerta(M, h, { color: C, hojas: 1, paneles: 2 }) : ventana(M, h, { tipo: 'postigo', postigo: C, abre: h.a ? 1 : 0, reja: !h.a }) })
    M.mat('cal', CAL); M.en(x1, y, z1, Math.PI / 2, () => M.muro(0, B - y, z1 - z0, H, [], { paso: 0.9 })); M.en(x0, y, z0, -Math.PI / 2, () => M.muro(0, B - y, z1 - z0, H, [], { paso: 0.9 })); M.en(x1, y, z0, Math.PI, () => M.muro(0, B - y, x1 - x0, H, [], { paso: 0.9 }))
    P.pretil(M, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y + H, 0.32, { grueso: 0.18, color: CAL }); M.mat('azotea', '#c2b6a2').poligono([[x0 + 0.1, z0 + 0.1], [x1 - 0.1, z0 + 0.1], [x1 - 0.1, z1 - 0.1], [x0 + 0.1, z1 - 0.1]], y + H + 0.05)
    M.mat('cal', '#9fb0ac').caja(x0 - 0.02, B, z1, x1 + 0.02, y + 0.32, z1 + 0.025, 'bt')
    M.mat('metal', '#9a5a3c').tubo([[x1 - 0.5, y + H + 0.05, z1 - 0.05], [x1 - 0.5, y + H, z1 + 0.28]], 0.05, 6)
  }
  const pt = (x) => ({ x, y: 0, w: 0.86, h: 1.98, p: 1 }); const ve = (x, a) => ({ x, y: 1.05, w: 0.7, h: 0.85, a })
  const poyo = (x, z, w) => { if (M.lod) return; M.mat('cal', CAL).caja(x, B, z, x + w, 0.42, z + 0.4, 'b') }
  if (v === 0) {
    cubo(-3.2, 1.8, -4.2, 0, 2.75, [ve(-2.6), pt(-1.2), ve(0.4, 1)]); cubo(1.8, 4.4, -3.4, -0.5, 2.15, [ve(2.7)]); poyo(-3.1, 0, 1.5)
    M.mat('losa', '#b3a894').caja(-3.3, B, 0, 2, -0.02, 1.9, 'b') // rellano delante de la puerta
  } else if (v === 1) {
    cubo(-4.8, 4.8, -4.4, 0, 2.5, [ve(-4.2), pt(-2.6), ve(-1.1, 1), pt(0.9), ve(2.4), ve(3.7)])
    const y0 = 2.78; const y1 = 3.75; const a = 5; const zf = 0.25; const zt = -4.65; const zm = -2.2; const c = 2.2 // tejado a cuatro aguas
    M.mat('teja', '#b98a6c'); M.cuad([-a, y0, zf], [a, y0, zf], [a - c, y1, zm], [-a + c, y1, zm]); M.cuad([a, y0, zt], [-a, y0, zt], [-a + c, y1, zm], [a - c, y1, zm]); M.cuad([a, y0, zf], [a, y0, zt], [a - c, y1, zm], [a - c, y1, zm]); M.cuad([-a, y0, zt], [-a, y0, zf], [-a + c, y1, zm], [-a + c, y1, zm])
    if (!M.lod) M.mat('cal', CAL).caja(-a + 0.02, y0 - 0.1, zt + 0.02, a - 0.02, y0, zf - 0.02, '')
    M.mat('losa', '#b3a894').caja(-4.9, B, 0, 4.9, -0.02, 1.6, 'b'); poyo(3, 0, 1.6)
  } else {
    cubo(-4, 0.4, -4, 0, 2.6, [pt(-3.2), ve(-1.5, 1)]); cubo(0.4, 4.2, -4.8, -1.2, 2.6, [ve(1), pt(2.4)], 1.1); M.mat('cal', CAL); for (let i = 0; i < 5; i++) M.caja(0.42, B, -1.2, 3.4 - i * 0.02, 1.1 - 0.22 * i, -1.2 + 0.3 * (i + 1), 'b') // peldaños entre los dos cuerpos
    M.caja(-4, B, 0, -3.84, 0.95, 2, 'b'); M.caja(-4, B, 1.84, -1.6, 0.95, 2, 'b'); M.mat('losa', '#b3a894').caja(-3.9, B, 0, 0.4, -0.02, 1.9, 'b')
    if (!M.lod) { M.mat('madera', '#8a7656'); for (const x of [-3.9, 0.2]) M.tubo([[x, 0, 1.4], [x, 2.1, 1.4]], 0.035, 5); M.mat('tela', '#8d8878').tubo([[-3.9, 2.05, 1.4], [-1.9, 1.9, 1.4], [0.2, 2.05, 1.4]], 0.008, 4); const ro = ['#eae4d6', '#8fa3b0', '#d8c9a0', '#b4685a']; for (let i = 0; i < 4; i++) { const x = -3.5 + i * 0.85; M.mat('tela', ro[i]); M.cuad([x, 1.15, 1.41], [x + 0.62, 1.12, 1.41], [x + 0.62, 1.93, 1.4], [x, 1.94, 1.4]); M.cuad([x + 0.62, 1.12, 1.39], [x, 1.15, 1.39], [x, 1.94, 1.4], [x + 0.62, 1.93, 1.4]) } }
  }
}
