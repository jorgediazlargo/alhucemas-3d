// Foto España (J. Lacalle): rótulo de azulejo de 1927-28. La casa es la de la esquina de la foto 157: zócalo de placas, cierres enrollables sobre el zócalo, balcones con machón de obra y paño calado.
import * as C from './comun/comercio.mjs'
import { letras } from '../rotulista/letras.mjs'
import { vertical } from '../rotulista/rotula.mjs'
import { chapa, aviso } from '../rotulista/chapas.mjs'
export const id = 'foto_espana'; export const tipo = 'comercio'; export const ancho = [5.8, 9]; export const plantas = [2, 3]
export const TEXTOS = { nombre: 'FOTO ESPAÑA', arabe: 'تصوير', subtitulo: 'J. LACALLE · FOTÓGRAFO' }

export function fachada (M, { w, plantas = 2, P, azar, textos }) {
  const adorno = C.hijo(azar)
  const t = { ...TEXTOS, ...textos }; const cal = C.de(azar, C.CAL); const zoc = C.de(azar, ['#8f918d', '#8a8c8e', '#979286']); const mad = C.de(azar, ['#5a4030', '#4e4435', '#5d6a58']); const hier = C.de(azar, ['#7a7f7a', '#80796b', '#6f7a80'])
  const y1 = 4.6; const hp = 3.25; const alto = y1 + hp * (plantas - 1) + 0.15; const fin = alto + 0.75; const k = w / 7.6
  // bajo: puerta a la izquierda y dos escaparates sobre el zócalo de placas (tres si es ancha)
  const pu = { x: 0.62 * k, y: 0.16, w: Math.min(1.15, 1.05 * k), h: 2.7 }; const x0 = pu.x + pu.w + 0.42; const n = w > 8.6 ? 3 : 2; const g = 0.2; const a = (w - 0.62 - x0 - g * (n - 1)) / n; const E = Array.from({ length: n }, (_, i) => ({ x: x0 + (a + g) * i, y: 1.2, w: a, h: 1.82 }))
  const ej = C.ejes(0.15, w - 0.15, Math.max(2, Math.round(w / (plantas > 2 ? 3.4 : 3)))); const V = []; for (let f = 1; f < plantas; f++) ej.forEach((x, i) => { const y = y1 + hp * (f - 1) + 0.03; V.push(i === ej.length - 1 && f === 1 ? { x: x - 0.5, y: y + 0.12, w: 1, h: 2.1, cal: 1 } : { x: x - 0.52, y, w: 1.04, h: 2.4, b: 1 }) })
  C.pared(M, w, [[-1, 1.14, 'cal', cal], [1.14, fin, 'cal', cal]], [pu, ...E, ...V], { prof: 0.22, rel: [[3.36, 3.42], [alto - 0.14, alto + 0.02]] }); C.peto(M, w, alto, fin, cal)
  // zócalo de placas con albardilla, partido por juntas
  if (M.lod) M.mat('revoco', zoc).cuad([x0 - 0.15, -1, 0.02], [w, -1, 0.02], [w, 1.14, 0.02], [x0 - 0.15, 1.14, 0.02]); else {
    const m = Math.round((w - x0 + 0.15) / 0.95); const p = (w - x0 + 0.15) / m; for (let i = 0; i < m; i++) M.mat('revoco', C.de(adorno, [zoc, zoc, '#85877f'])).caja(x0 - 0.15 + p * i + 0.006, -1, 0, x0 - 0.15 + p * (i + 1) - 0.006, 1.08, 0.05, 'tb')
    M.mat('revoco', '#b9b7ae').caja(x0 - 0.19, 1.08, 0, w, 1.17, 0.09, 't')
  }
  const cerradas = azar() < 0.3; C.tienda(M, x0 - 0.1, w - 0.2, 3.1, { genero: 'fotos', azar: adorno, fondo: 1.2, y0: 0.9, color: '#c9bb9f' })
  E.forEach((e, i) => { const b = cerradas ? 0.9 : C.de(azar, [0.12, 0.12, 0.3]); C.oscuro(M, e, '#4a463f'); C.cierre(M, e, { color: hier, baja: b, z: -0.1 }); if (M.lod || b > 0.5) return
    M.mat('tela', C.de(adorno, ['#7a2f2c', '#3f5a63', '#b8ab8c'])).cuad([e.x, e.y, -0.18], [e.x + e.w, e.y, -0.18], [e.x + e.w, e.y + 0.14, -0.62], [e.x, e.y + 0.14, -0.62]) // peana inclinada con retratos
    const q = Math.max(3, Math.round(e.w / 0.42)); for (let j = 0; j < q; j++) { const x = e.x + e.w * (j + 0.5) / q; const h = C.entre(adorno, 0.26, 0.42); const v = Math.floor(adorno() * 4); C.placa(M, x, e.y + 0.12 + h / 2, h * 0.76, h, -0.34 - 0.1 * (j % 2), 'retrato' + v, retrato, { v }) } })
  C.puertaMadera(M, pu, { color: mad, prof: 0.18, montante: 0.42, abierta: azar() < 0.6 }); C.escalon(M, pu, 0.16, 0.16)
  // rótulo de azulejo
  const cx = (x0 + w - 0.2) / 2; const L = Math.min(3.7, w - x0 - 0.3); azulejo(M, cx, 3.81, L, 0.72, t); C.liston(M, 0, w, 3.36, 3.42, 0.06, cal)
  C.bandera(M, pu.x - 0.3 * k, 3.05, 0.6, 0.44, { texto: 'fotos carnet', fondo: '#f0e8d2', pinta: (q, W, h) => { C.escribe(q, 'Fotos', W * 0.08, h * 0.06, W * 0.84, h * 0.5, 'pincel', '#1f4b7c'); C.escribe(q, 'CARNET · BODAS', W * 0.08, h * 0.64, W * 0.84, h * 0.2, 'grotesca', '#8f2f2a') } })
  chapa(M, 'carrete', pu.x + pu.w + 0.21, 2.3); aviso(M, 'SE REVELAN|CARRETES', pu.x + pu.w + 0.21, 1.72, 0.014, 0.03); vertical(M, 'LIQUEURS', w - 0.31, 3.05, { alto: 0.17, paso: 0.205, letra: 'grotesca', tinta: '#8f2f2a', fondo: cal, azar: adorno }) // la palabra, en la foto 157
  // planta alta
  const post = C.de(azar, ['#5b7480', '#54705c', '#6a5136']); for (const v of V) { if (v.b) { C.balconera(M, v, { color: post }); balcon(M, v.x + v.w / 2, v.y, Math.min(1.75, w / ej.length - 0.5), cal, V.length > 3 ? 0.3 : 0.15) } else { C.ventanal(M, v, { color: post, prof: 0.18 }); calado(M, v, cal) } }
  if (w > 6.6 && ej.length > 1) placaCalle(M, w - 0.36, y1 + 0.75)
  C.cornisa(M, 0, w, alto - 0.14, { sale: 0.24, alto: 0.14, color: cal }); C.liston(M, 0, w, fin - 0.09, fin, 0.05, cal); C.tuberia(M, 0.12, alto - 0.2)
  return { alto, luces: [[cx, 2.7, -0.3, 1], [cx, 4.1, 0.6, 0.6]] }
}
function azulejo (M, x, y, w, h, t) { // cenefa azul y amarilla, letras azules sobre blanco lechoso
  C.placa(M, x, y, w, h, 0.035, 'azulejo ' + t.nombre + t.subtitulo, (g, W, H) => {
    g.fillStyle = '#f3eedd'; g.fillRect(0, 0, W, H); const c = H / 7; const n = Math.round(W / c); const p = W / n
    for (let i = 0; i < n; i++) for (const j of [0, 6]) dibujo(g, i * p, j * c, p, c, i); for (let j = 1; j < 6; j++) for (const i of [0, n - 1]) dibujo(g, i * p, j * c, p, c, i + j)
    C.escribe(g, t.nombre, p * 1.3, c * 1.1, W - p * 2.6, c * 3.7, 'deco', '#1d4a86', '#d9a83c'); C.escribe(g, t.subtitulo, p * 2, c * 4.85, W - p * 4, c * 0.95, 'fina', '#8d3a24')
    g.strokeStyle = '#7d8a90'; g.globalAlpha = 0.45; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= n; i++) { g.moveTo(i * p, 0); g.lineTo(i * p, H) } for (let j = 0; j <= 7; j++) { g.moveTo(0, j * c); g.lineTo(W, j * c) } g.stroke(); g.globalAlpha = 1
  }); if (!M.lod) M.mat('azulejo', '#2d5c94').caja(x - w / 2 - 0.05, y - h / 2 - 0.05, 0, x + w / 2 + 0.05, y + h / 2 + 0.05, 0.028, 't')
}
function dibujo (g, x, y, p, c, i) { g.fillStyle = i % 2 ? '#2a5d9b' : '#e3b13f'; g.fillRect(x, y, p, c); g.fillStyle = i % 2 ? '#e3b13f' : '#2a5d9b'; g.beginPath(); g.moveTo(x + p / 2, y + c * 0.12); g.lineTo(x + p * 0.88, y + c / 2); g.lineTo(x + p / 2, y + c * 0.88); g.lineTo(x + p * 0.12, y + c / 2); g.fill(); g.fillStyle = '#f3eedd'; g.beginPath(); g.arc(x + p / 2, y + c / 2, c * 0.17, 0, 7); g.fill() }
function retrato (g, w, h) { g.fillStyle = '#efe7d3'; g.fillRect(0, 0, w, h); g.fillStyle = '#9d9382'; g.fillRect(w * 0.1, h * 0.08, w * 0.8, h * 0.84); g.fillStyle = '#3a342f'; g.beginPath(); g.ellipse(w / 2, h * 0.95, w * 0.32, h * 0.34, 0, Math.PI, 0); g.fill(); g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.19, 0, 7); g.fill(); g.fillStyle = '#dccfb8'; g.beginPath(); g.ellipse(w / 2, h * 0.41, w * 0.14, h * 0.14, 0, 0, 7); g.fill() }
function placaCalle (M, x, y) { if (!M.lod) C.placa(M, x, y, 0.42, 0.28, 0.022, 'placa calle foto', (g, W, H) => { g.fillStyle = '#23507f'; g.fillRect(0, 0, W, H); g.strokeStyle = '#eef0ea'; g.lineWidth = 1.5; g.strokeRect(3, 3, W - 6, H - 6); C.escribe(g, 'PLAZA', W * 0.15, H * 0.16, W * 0.7, H * 0.28, 'fina', '#eef0ea'); C.escribe(g, 'DEL RIF', W * 0.12, H * 0.5, W * 0.76, H * 0.32, 'fina', '#eef0ea') }) }
function balcon (M, cx, y, w, cal, cada) { // losa sobre ménsula curva, machón de obra en el centro y hierro a los lados
  const v = 0.62; const [a, b] = [cx - w / 2, cx + w / 2]; M.mat('cal', cal).caja(a, y - 0.1, 0, b, y, v, M.lod ? 'tid' : 't'); if (M.lod) return
  C.barra(M, a + 0.16, b - 0.16, [[0, y - 0.38], [0.16, y - 0.35], [0.36, y - 0.23], [0.5, y - 0.1], [0, y - 0.1]]); M.caja(cx - 0.17, y, v - 0.18, cx + 0.17, y + 0.92, v - 0.02, 'b'); M.caja(cx - 0.21, y + 0.92, v - 0.22, cx + 0.21, y + 1, v + 0.02, ''); M.caja(cx - 0.09, y + 0.18, v - 0.02, cx + 0.09, y + 0.76, v + 0.012, 't')
  M.mat('metal', C.NEGRO); const z = v - 0.08; for (const [p, q] of [[a + 0.03, cx - 0.17], [cx + 0.17, b - 0.03]]) { const n = Math.max(2, Math.round((q - p) / cada)); for (let i = p < cx - 0.2 ? 0 : 1; i <= (p < cx - 0.2 ? n - 1 : n); i++) { const x = p + (q - p) * i / n; M.caja(x - 0.009, y + 0.06, z - 0.009, x + 0.009, y + 0.86, z + 0.009, 'ab') } for (const h of [0.08, 0.86]) M.caja(p, y + h - 0.014, z - 0.016, q, y + h + 0.014, z + 0.016, 'id') }
  for (const x of [a + 0.03, b - 0.03]) { for (const h of [0.08, 0.86]) M.caja(x - 0.014, y + h - 0.014, 0, x + 0.014, y + h + 0.014, z, 'ft'); for (const f of [0.33, 0.66]) M.caja(x - 0.009, y + 0.09, z * f - 0.009, x + 0.009, y + 0.85, z * f + 0.009, 'ab') }
}
function calado (M, { x, y, w }, cal) { // antepecho de piezas caladas delante de la ventana
  const h = 0.82; if (M.lod) return; M.mat('cal', cal); M.caja(x, y, -0.09, x + w, y + 0.09, 0.03, 't'); M.caja(x, y + h - 0.09, -0.09, x + w, y + h, 0.03, ''); const n = 4; for (let i = 0; i < n; i++) { const c = x + w * (i + 0.5) / n; M.perfil([[c - 0.035, y + 0.09], [c + 0.035, y + 0.09], [c + 0.075, y + 0.28], [c + 0.03, y + 0.42], [c + 0.075, y + 0.56], [c + 0.035, y + h - 0.09], [c - 0.035, y + h - 0.09], [c - 0.075, y + 0.56], [c - 0.03, y + 0.42], [c - 0.075, y + 0.28]].map(([p, q]) => [p, q]), -0.07, 0) }
}
export const vistas = [{ desde: [5.4, 1.65, 6.4], a: [-0.2, 2.6, 0], fov: 62, hora: 11, foto: 157 }, { desde: [-4, 1.7, 13], a: [0, 3.9, 0], fov: 46, hora: 12 }]
export const { construye, luces } = C.monta(id, fachada, { w: 7.6, plantas: 2 })
