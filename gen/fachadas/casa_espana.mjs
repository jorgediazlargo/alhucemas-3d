// Casa de España (foto 141): dos plantas blancas, imposta entre ellas, ventanas casi cuadradas oscuras, letras cursivas de bulto bajo un rótulo árabe en caja sobre el pretil.
import * as C from './comun/comercio.mjs'
import { letras } from '../rotulista/letras.mjs'
export const id = 'casa_espana'; export const tipo = 'comercio'; export const ancho = [9, 18]; export const plantas = [2, 2]
export const TEXTOS = { nombre: 'Casa de España', arabe: 'دار اسبانيا' }

export function fachada (M, { w, P, azar, textos }) {
  const adorno = C.hijo(azar)
  const t = { ...TEXTOS, ...textos }; const cal = C.de(azar, C.CAL); const zoc = C.de(azar, ['#b3aca0', '#a7a299', '#aeb0ae']); const mad = C.de(azar, ['#4a4a3c', '#54483a', '#3f4d49']); const y1 = 4.15; const alto = 7.55; const fin = 8.3
  const n = Math.max(3, Math.round(w / 2.55)); const X = C.ejes(0.25, w - 0.25, n); const V = X.map(x => ({ x: x - 0.58, y: 5.02, w: 1.16, h: 1.55 })) // planta alta
  // bajo, de izquierda a derecha: puerta, puerta, ventanal con reja, ventana apaisada, portón
  const tipos = ['puerta', 'cancela', 'reja', 'ancha', 'porton', 'reja', 'ancha']; const B = X.map((x, i) => { const q = n < 5 && i === n - 1 ? 'porton' : n === 3 && i === 1 ? 'ancha' : tipos[i % 7]; return { q, ...{ puerta: { x: x - 0.55, y: 0.12, w: 1.1, h: 2.65 }, cancela: { x: x - 0.6, y: 0.12, w: 1.2, h: 2.5 }, reja: { x: x - 0.42, y: 0.75, w: 0.84, h: 2.1 }, ancha: { x: x - 0.68, y: 1.12, w: 1.36, h: 1.15 }, porton: { x: x - 0.85, y: 0.08, w: 1.7, h: 2.55 } }[q] } })
  C.pared(M, w, [[-1, 0.88, 'revoco', zoc, 0.02], [0.88, fin, 'cal', cal]], [...B, ...V], { prof: 0.26, rel: [[y1 - 0.12, y1 + 0.12], [alto - 0.02, alto + 0.1]] }); C.peto(M, w, alto, fin, cal)
  const imp = C.de(azar, ['#b9b3a6', '#aab0b2', cal]); M.mat('cal', imp); C.barra(M, 0, w, M.lod ? [[0, y1 - 0.12], [0.14, y1 + 0.12], [0, y1 + 0.12]] : [[0, y1 - 0.12], [0.07, y1 - 0.1], [0.08, y1 - 0.02], [0.17, y1 + 0.03], [0.17, y1 + 0.1], [0, y1 + 0.12]])
  C.liston(M, 0, w, alto - 0.02, alto + 0.1, 0.07, cal)
  if (!M.lod) M.mat('cal', '#fbf7ec').caja(0, fin, -0.24, w, fin + 0.07, 0.05, '')
  // huecos
  V.forEach(v => { const r = azar(); C.ventanal(M, v, { color: mad, persiana: r < 0.35 ? '#66705f' : null, bajada: C.entre(azar, 0.2, 0.6) }) })
  const portera = B.find(b => b.q === 'porton'); if (portera) C.tienda(M, portera.x - 0.5, portera.x + portera.w + 0.5, 3, { genero: 'botellas', azar: adorno, fondo: 2, y0: 0.08, color: '#d9ceb4', mostrador: [portera.x + 0.5, portera.x + portera.w + 0.3, '#6d4a30'] })
  for (const b of B) {
    if (b.q === 'puerta') { C.puertaMadera(M, b, { color: mad, montante: 0.45 }); C.escalon(M, b, 0.12, 0.14) }
    if (b.q === 'cancela') { C.balconera(M, b, { color: mad, prof: 0.18 }); C.escalon(M, b, 0.12, 0.14); marquesina(M, b, cal) }
    if (b.q === 'reja') { C.ventanal(M, b, { color: mad }); P.rejaPlana(M, b.x - 0.02, b.y, b.w + 0.04, b.h, 0.03, { cada: 0.14 }) } if (b.q === 'ancha') C.ventanal(M, b, { color: mad, hojas: 3, travesano: 0 })
    if (b.q === 'porton') { C.oscuro(M, b); C.hojaAbierta(M, b, { color: mad, lado: -1, ancho: 0.8 }); C.hojaAbierta(M, b, { color: mad, lado: 1, ancho: 0.8 }); C.escalon(M, b, 0.08, 0.1) }
  }
  // letras y rótulo árabe en caja, sobre los huecos de la derecha
  const cx = w * 0.62; const L = Math.min(4.3, w * 0.36); const pie = V.reduce((s, v) => Math.max(s, v.y + v.h), 0)
  letras(M, t.nombre, cx, pie + 0.48, L * 1.1, 0.95, { letra: 'redondilla', tinta: '#37322b', fondo: cal, z: 0.05, bulto: 0.05, gasta: 0.05 })
  M.mat('metal', '#3c3f3e').caja(cx - L * 0.36, fin - 0.42, 0, cx + L * 0.5, fin + 0.26, 0.1, 't'); M.rotulo(t.arabe, cx + L * 0.07, fin - 0.08, L * 0.86 - 0.1, 0.58, 0.122, { letra: 'cartel', fondo: '#efe9da', tinta: '#2c2f30', cuerpo: 0.78 })
  // placa de socios, farol, asta y tubería
  const b0 = B[0]; if (!M.lod) { C.placa(M, b0.x + b0.w / 2, 3.35, 1.15, 0.42, 0.024, 'socios', (g, W, H) => { g.strokeStyle = '#2c2f30'; g.lineWidth = 2; g.strokeRect(3, 3, W - 6, H - 6); C.escribe(g, 'CENTRO CULTURAL', W * 0.08, H * 0.14, W * 0.84, H * 0.36, 'fina', '#2c2f30'); C.escribe(g, 'Y RECREATIVO', W * 0.14, H * 0.52, W * 0.72, H * 0.34, 'fina', '#2c2f30') }, { fondo: '#f0ebdc' }) }
  if (portera) C.farolito(M, portera.x + portera.w / 2, 3.1, 0.4); C.tuberia(M, 0.13, alto)
  return { alto, luces: [...(portera ? [[portera.x + portera.w / 2, 2.8, 0.45, 0.8], [portera.x + portera.w / 2, 2.4, -0.9, 1.1]] : []), [cx, 6.9, 0.8, 0.5]] }
}
function marquesina (M, b, cal) { if (!M.lod) M.mat('cal', cal).caja(b.x - 0.2, b.y + b.h + 0.12, 0, b.x + b.w + 0.2, b.y + b.h + 0.21, 0.45, 't') }
export const vistas = [{ desde: [-1.8, 1.7, 17], a: [1.6, 3.7, 0], fov: 48, hora: 14, foto: 141 }, { desde: [6.5, 1.7, 8], a: [1.5, 3.4, 0], fov: 62, hora: 11 }]
export const { construye, luces } = C.monta(id, fachada, { w: 13, plantas: 2 })
