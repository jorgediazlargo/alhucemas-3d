// Taller y concesionario de coches (foto 133, derecha): local de una planta con frontón curvo rotulado entre pilastras rematadas y puerta acristalada con gradas. Los dos nombres se leen en la foto; van en letra corriente, sin logotipos.
import * as C from './comun/comercio.mjs'
import { letras } from '../rotulista/letras.mjs'
import { adorna } from '../rotulista/puerta.mjs'
import { pon } from '../rotulista/chapas.mjs'
import { dado } from './_vivienda.mjs'
export const id = 'volkswagen'; export const tipo = 'comercio'; export const ancho = [4.4, 12]; export const plantas = [1, 1]
export const TEXTOS = { nombre: 'VOLKSWAGEN', arabe: 'إصلاح السيارات', subtitulo: 'MERCEDES-BENZ' }

export function fachada (M, { w, azar, textos }) {
  const adorno = C.hijo(azar)
  const t = { ...TEXTOS, ...textos }; const cal = C.de(azar, C.CAL); const zoc = C.de(azar, ['#9a968c', '#8f9296', '#a39b8c']); const hoja = C.de(azar, ['#8a9391', '#5b7480', '#6d7566'])
  const f = w < 6.6 ? w : Math.min(5, w * 0.5); const p = 0.42; const alto = 4.15; const recto = 4.72; const cresta = 5.28 // f: ancho del cuerpo del frontón, a la izquierda
  const wp = Math.min(1.75, f - 1.9); const pu = { x: f / 2 - wp / 2, y: 0.36, w: wp, h: 2.62, pie: 0.18, sale: 0.46 }; const H = [pu]; const resto = w - f; const portones = []
  if (resto > 0.1) { const n = resto > 5.6 ? 2 : 1; for (let i = 0; i < n; i++) { const a = Math.min(2.9, resto / n - 0.5); const h = { x: f + resto * (i + 0.5) / n - a / 2, y: 0.03, w: a, h: 3.05 }; portones.push(h); H.push(h) } }
  C.pared(M, f, [[-1, 1.2, 'revoco', zoc, 0.02], [1.2, alto, 'cal', cal]], [pu], { prof: 0.3, rel: [[3.42, 3.5]] })
  if (resto > 0.1) { C.pared(M, resto, [[-1, 1.2, 'revoco', zoc, 0.02], [1.2, recto, 'cal', cal]], portones, { prof: 0.3, x0: f, rel: [[alto - 0.06, alto + 0.1]] }); C.peto(M, resto, alto, recto, cal, 0.2, f); C.cornisa(M, f, w, alto - 0.06, { sale: 0.16, alto: 0.14, color: cal }) }
  // frontón: arco rebajado entre pilastras
  const n = M.lod ? 3 : 14; const a0 = p; const a1 = f - p; const arco = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [a1 + (a0 - a1) * u, 4.42 + (cresta - 4.42) * Math.sin(Math.PI * (0.12 + 0.76 * u)) ** 1.0 - (cresta - 4.42) * Math.sin(Math.PI * 0.12)] })
  M.mat('cal', cal).perfil([[0, alto], [f, alto], [f, 4.42], ...arco, [0, 4.42]], -0.22, 0)
  if (!M.lod) { // moldura que sigue la curva y repisa del rótulo
    M.mat('cal', '#fbf7ec'); for (let i = 0; i < n; i++) { const [b, a] = [arco[i], arco[i + 1]]; const F = (q, d, z) => [q[0], q[1] + d, z]; M.cuad(F(a, -0.07, 0.09), F(b, -0.07, 0.09), F(b, 0.05, 0.09), F(a, 0.05, 0.09)); M.cuad(F(a, 0.05, 0.09), F(b, 0.05, 0.09), F(b, 0.05, -0.26), F(a, 0.05, -0.26)); M.cuad(F(b, -0.07, 0.09), F(a, -0.07, 0.09), F(a, -0.07, 0), F(b, -0.07, 0)); M.cuad(F(b, -0.07, -0.26), F(a, -0.07, -0.26), F(a, 0.05, -0.26), F(b, 0.05, -0.26)) }
    C.liston(M, 0, f, 3.42, 3.5, 0.08, cal)
  }
  // pilastras con remate de bola aplastada
  for (const x of [0, f - p]) { if (M.lod) { M.mat('cal', cal).caja(x, 1.2, -0.26, x + p, 4.9, 0.09, 'tb'); continue } M.mat('cal', cal).caja(x, 1.24, 0, x + p, 4.78, 0.09, 'tb'); M.mat('revoco', zoc).caja(x, -1, 0, x + p, 1.24, 0.12, 'tb'); M.mat('cal', cal).caja(x, 4.42, -0.26, x + p, 4.78, 0, 'bf'); M.caja(Math.max(0, x - 0.04), 4.78, -0.3, Math.min(w, x + p + 0.04), 4.87, 0.13, ''); M.en(x + p / 2, 4.87, -0.08, 0, () => M.torno([[0.14, 0], [0.09, 0.06], [0.17, 0.17], [0.12, 0.3], [0, 0.35]], 8)) }
  const L = Math.min(f - 2 * p - 0.15, 4); { const e = { fondo: cal, azar: adorno, tinta: '#23272b' }; const [u, d] = t.nombre.includes('|') ? t.nombre.split('|') : [t.nombre, t.subtitulo]; letras(M, t.arabe, f / 2, 4.77, L * 0.4, 0.2, { ...e, letra: 'ruqa' }); letras(M, u, f / 2, 4.42, L * 0.66, 0.3, { ...e, letra: 'egipcia', aire: 0.16, ancha: 1 }); letras(M, d, f / 2, 3.98, L * 0.84, 0.3, { ...e, letra: 'maciza', aire: 0.03, ancha: 1.3 }); if (!M.lod) M.mat('liso', '#8f887a').cuad([f / 2 - L * 0.36, 4.19, 0.012], [f / 2 + L * 0.36, 4.19, 0.012], [f / 2 + L * 0.36, 4.205, 0.012], [f / 2 - L * 0.36, 4.205, 0.012]) }
  // puerta acristalada con hoja abierta y gradas
  C.tienda(M, Math.max(0.2, pu.x - 0.6), Math.min(f - 0.2, pu.x + pu.w + 0.6), 3.2, { genero: 'taller', azar: adorno, fondo: 1.8, y0: 0.36, color: '#cfc6b2', mostrador: [pu.x + pu.w * 0.45, pu.x + pu.w + 0.4, '#6f7a78'] }); C.oscuro(M, pu, '#3a4041')
  if (!M.lod) {
    const z = -0.16; const q = pu.x + pu.w * 0.5; M.mat('madera', hoja); const li = (a, b, c, d) => M.caja(a, b, z - 0.02, c, d, z + 0.025, 't'); const T = pu.y + pu.h
    li(pu.x, pu.y, pu.x + 0.07, T); li(pu.x + pu.w - 0.07, pu.y, pu.x + pu.w, T); li(pu.x + 0.07, T - 0.07, pu.x + pu.w - 0.07, T); li(q - 0.05, pu.y, q + 0.03, T - 0.07); li(pu.x + 0.07, pu.y, q - 0.05, pu.y + 0.45); li(pu.x + 0.07, pu.y + 1.25, q - 0.05, pu.y + 1.31); li(pu.x + 0.07, T - 0.6, pu.x + pu.w - 0.07, T - 0.55)
    M.mat('vidrio').cuad([pu.x + 0.07, pu.y + 0.45, z], [q - 0.05, pu.y + 0.45, z], [q - 0.05, T - 0.6, z], [pu.x + 0.07, T - 0.6, z]); C.placa(M, (pu.x + q) / 2, pu.y + 1.75, 0.36, 0.26, z + 0.03, 'abierto', (g, W, h) => { C.escribe(g, 'ABIERTO', W * 0.08, h * 0.12, W * 0.84, h * 0.44, 'fina', '#8d2f28'); C.escribe(g, 'مفتوح', W * 0.2, h * 0.52, W * 0.6, h * 0.42, 'naskh', '#26415a') }, { fondo: '#f3eddb' })
    M.mat('revoco', '#b5ada0'); M.caja(pu.x - 0.05, 0.18, -0.3, pu.x + pu.w + 0.05, 0.36, 0.14, 'tb'); M.caja(pu.x - 0.2, -0.3, 0, pu.x + pu.w + 0.2, 0.18, 0.46, 'tb')
    neumaticos(M, f - p - 0.32, adorno)
  }
  // portones de taller: chapa de dos hojas o cierre enrollable a medio subir
  portones.forEach((h, i) => { const ab = i === 0 && azar() < 0.65; if (ab) C.tienda(M, h.x - 0.1, h.x + h.w + 0.1, 3.25, { genero: 'taller', azar: adorno, fondo: 2.4, y0: 0.03, color: '#b8ae9a', suelo: '#6d655b' }); C.cierre(M, h, { color: C.de(azar, ['#6f7d80', '#7b7a6c', '#5f7468']), baja: ab ? 0.14 : 1, z: -0.18 }); if (ab) C.oscuro(M, h); C.escalon(M, h, 0.03, 0.05, 0.3) })
  if (portones.length) { const h = portones[0]; C.letrero(M, h.x + h.w / 2, 3.55, Math.min(h.w + 0.2, 3), 0.5, 0.024, { es: 'ENTRADA DE COCHES', ar: 'مدخل السيارات', fondo: '#2f4f66', tinta: '#f0ead8', letra: 'grotesca', letraAr: 'ruqa', parte: 0.6 }); if (!M.lod) C.placa(M, Math.min(w - 0.24, h.x + h.w + 0.24), 1.75, 0.3, 0.4, 0.022, 'no aparcar', (g, W, H) => { C.escribe(g, 'SE RUEGA', 3, H * 0.1, W - 6, H * 0.22, 'fina', '#8d2f28'); C.escribe(g, 'NO', 3, H * 0.36, W - 6, H * 0.28, 'palo', '#8d2f28'); C.escribe(g, 'APARCAR', 3, H * 0.68, W - 6, H * 0.22, 'fina', '#8d2f28') }, { fondo: '#f1ecdd' }) }
  C.bandera(M, 0.2, 3.35, 0.8, 1, { texto: 'taller aro', fondo: '#eeebe0', sale: 0.2, pinta: aro }); C.bandera(M, 0.2, 2.42, 0.5, 0.42, { texto: 'taller servicio', fondo: '#eeebe0', sale: 0.2, pinta: (g, W, H) => { g.strokeStyle = '#23272b'; g.lineWidth = H * 0.05; g.strokeRect(W * 0.06, H * 0.08, W * 0.88, H * 0.84); pon(g, 'SERVICE', W * 0.14, H * 0.24, W * 0.72, H * 0.52, 'grotesca', '#23272b') } })
  C.farolito(M, f / 2, 3.3, 0.4)
  return { alto, luces: [[f / 2, 3.1, 0.45, 0.8], [f / 2, 2.6, -0.8, 1], ...portones.slice(0, 1).map(h => [h.x + h.w / 2, 2.8, -1, 0.9])] }
}
function aro (g, W, H) { // el rótulo blanco que sale de la pared en la foto: un aro con un pico debajo y unas palabras que no se leen
  pon(g, 'إصلاح السيارات', W * 0.1, H * 0.04, W * 0.8, H * 0.2, 'ruqa', '#23272b'); const x = W * 0.42; const y = H * 0.53; const r = H * 0.19; g.strokeStyle = '#23272b'; g.lineWidth = H * 0.05; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeRect(x - r * 0.4, y - r * 1.62, r * 0.8, r * 0.5); g.beginPath(); g.moveTo(x - r * 0.85, y + r * 1.05); g.lineTo(x, y + r * 1.95); g.lineTo(x + r * 0.85, y + r * 1.05); g.stroke(); pon(g, 'TALLER', W * 0.62, H * 0.78, W * 0.34, H * 0.1, 'grotesca', '#23272b') }
function neumaticos (M, x, azar) { const n = 2 + Math.floor(azar() * 3); M.mat('goma'); for (let i = 0; i < n; i++) M.en(x - 0.02 * (i % 2), 0.17 * i, 0.44, 0, () => M.torno([[0.17, 0.02], [0.27, 0], [0.32, 0.085], [0.27, 0.17], [0.17, 0.15]], 10)) }
export const vistas = [{ desde: [-3.4, 1.7, 9.4], a: [-2.2, 2.6, 0], fov: 48, hora: 13, foto: 133 }, { desde: [4, 1.6, 9], a: [0.6, 2.4, 0], fov: 58, hora: 11 }]
export const { construye, luces } = C.monta(id, fachada, { w: 8.6, plantas: 1 })
