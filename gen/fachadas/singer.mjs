// Casa Singer / Narcisa Castaño (foto 39): local de una planta, marquesina con gran peto rotulado, dos escaparates, puerta de tienda y puerta de casa.
import * as C from './comun/comercio.mjs'
import { letras } from '../rotulista/letras.mjs'
import { pon } from '../rotulista/chapas.mjs'
export const id = 'singer'; export const tipo = 'comercio'; export const ancho = [6.8, 9.6]; export const plantas = [1, 1]
export const TEXTOS = { nombre: 'NARCISA CASTAÑO', arabe: 'نرسيسا كاسطانيو', subtitulo: 'SINGER', subarabe: 'سنخر' }

export function fachada (M, { w, azar, textos }) {
  const adorno = C.hijo(azar)
  const t = { ...TEXTOS, ...textos }; const cal = C.de(azar, C.CAL); const zoc = C.de(azar, ['#a29b8e', '#979389', '#a8a192']); const mad = C.de(azar, ['#5a4030', '#4a372a', '#564a35'])
  const k = w / 8.1; const top = 2.78; const alto = 4.12; const fin = 5.12
  const e1 = { x: 0.92 * k, y: 0.72, w: 1.3 * k, h: top - 0.72 }; const p1 = { x: 2.92 * k, y: 0.16, w: 1.16 * k, h: top - 0.16 }; const e2 = { x: 4.78 * k, y: 0.72, w: 1.12 * k, h: top - 0.72 }; const p2 = { x: 6.5 * k, y: 0.14, w: 0.98 * k, h: top - 0.2 }
  const H = [e1, p1, e2, p2]
  C.pared(M, w, [[-1, 1.02, 'revoco', zoc, 0.03], [1.02, fin, 'cal', cal]], H, { prof: 0.24, rel: [[top + 0.06, top + 0.12], [3.9, 4.14], [fin - 0.07, fin]] }); C.peto(M, w, alto, fin, cal)
  C.tienda(M, 0.45 * k, 6.2 * k, 3, { genero: 'maquinas', azar: adorno, fondo: 1.7, mostrador: [2.4 * k, 4.6 * k, '#7a5535'] })
  C.vitrina(M, e1, { color: mad, dintel: 0.36 }); C.vitrina(M, e2, { color: mad, dintel: 0.36 }); C.oscuro(M, p1)
  if (!M.lod) { // género: máquinas de coser en el escaparate y un aparato de radio
    for (const [e, n] of [[e1, 2], [e2, 1]]) { M.mat('madera', '#8a6440').caja(e.x, e.y - 0.02, -0.75, e.x + e.w, e.y + 0.06, -0.18, 'tb'); for (let i = 0; i < n; i++) maquina(M, e.x + e.w * (i + 0.5) / n, e.y + 0.06, -0.42) }
    M.mat('madera', '#7b4d2b').caja(e2.x + 0.1, e2.y + 0.06, -0.68, e2.x + 0.42, e2.y + 0.36, -0.5, 'tb')
  }
  C.hojaAbierta(M, p1, { color: mad, lado: -1, cristal: true }); C.puertaMadera(M, p2, { color: C.de(azar, ['#8b8a76', '#6f7f74', '#7d6a50']), prof: 0.14, abierta: azar() < 0.7 }); C.escalon(M, p1, 0.16, 0.18); C.escalon(M, p2, 0.14, 0.1)
  // repisa fina sobre los huecos, SINGER de bulto y carteles
  C.liston(M, 0, w, top + 0.06, top + 0.12, 0.09, cal)
  const cx = 3.6 * k; letras(M, t.subtitulo, cx, top + 0.36, 2.35 * k, 0.4, { letra: 'bloque', aire: 0.16, tinta: '#6e1f1c', fondo: cal, z: 0.03, bulto: 0.07, azar: adorno, ancha: 1.5, gasta: 0.06 })
  if (t.subarabe) letras(M, t.subarabe, cx, top + 0.76, 1.1, 0.3, { letra: 'ruqa', tinta: '#6e1f1c', fondo: cal, z: 0.03, azar: adorno, ancha: 1.2 })
  for (const x of [1.3 * k, 5.35 * k]) C.placa(M, x, top + 0.52, 0.34, 0.56, 0.022, 'cartel costura', cartel)
  C.toldoRecogido(M, 0.55 * k, 3.72, 5.6 * k, { brazos: 4, largo: 1.75, color: cal })
  C.bandera(M, 0.62 * k, 2.6, 0.56, 0.5, { texto: 'radio', fondo: '#efe7d2', pinta: (g, W, h) => { g.strokeStyle = '#7a2420'; g.lineWidth = h * 0.05; g.beginPath(); g.ellipse(W / 2, h / 2, W * 0.46, h * 0.44, 0, 0, 7); g.stroke(); pon(g, 'Graetz', W * 0.16, h * 0.16, W * 0.68, h * 0.34, 'pincel', '#7a2420'); pon(g, 'RADIO', W * 0.26, h * 0.52, W * 0.48, h * 0.14, 'negra', '#23303c'); pon(g, 'TELEVISIÓN', W * 0.2, h * 0.69, W * 0.6, h * 0.12, 'grotesca', '#23303c') } })
  // marquesina y gran rótulo del peto
  M.mat('cal', cal).caja(0, 3.98, 0, w, 4.14, 0.62, 't'); if (!M.lod) M.caja(0, 3.9, 0, w, 3.98, 0.4, 'ta')
  const tinta = C.de(azar, ['#b59a5e', '#a98c57', '#9c8a66']); const q = t.arabe ? 0.74 : 0.94
  const e = { tinta, fondo: cal, contorno: '#5d4826', z: 0.03, azar: adorno, gasta: 0.2 }; letras(M, t.nombre, 0.2 + (w - 0.4) * q / 2, 4.6, (w - 0.4) * q - 0.12, 0.6, { ...e, letra: 'bloque', ancha: 1.7, aire: 0.14 }); if (t.arabe) for (const [i, s] of (t.arabe.includes(' ') ? [t.arabe.split(' ')[0], t.arabe.split(' ').slice(1).join(' ')] : [t.arabe]).entries()) letras(M, s, w - 0.15 - (w - 0.4) * 0.12 - i * 0.06, 4.79 - i * 0.35, (w - 0.4) * 0.22, 0.34, { ...e, contorno: undefined, letra: 'ruqa', tinta: '#8f7440', ancha: 1.2 })
  C.liston(M, 0, w, fin - 0.07, fin, 0.05, cal)
  return { alto, luces: [[cx, 2.5, -0.8, 1.1], [e1.x + 0.6, 2.4, -0.4, 0.7], [cx, 3.6, 0.5, 0.5]] }
}
function maquina (M, x, y, z) { // máquina de coser negra sobre su tabla
  M.mat('madera', '#8a5a30').caja(x - 0.23, y, z - 0.1, x + 0.23, y + 0.06, z + 0.1, 'tb'); M.mat('metal', '#16181a'); M.caja(x - 0.2, y + 0.06, z - 0.06, x + 0.2, y + 0.09, z + 0.06, 'tb'); M.caja(x + 0.1, y + 0.09, z - 0.04, x + 0.17, y + 0.3, z + 0.04, 'tb'); M.caja(x - 0.19, y + 0.25, z - 0.035, x + 0.1, y + 0.32, z + 0.035, 'td'); M.caja(x - 0.19, y + 0.12, z - 0.03, x - 0.14, y + 0.25, z + 0.03, 'ta')
  M.mat('metal', '#6d6a60').caja(x + 0.17, y + 0.16, z - 0.07, x + 0.2, y + 0.3, z + 0.07, 'i')
}
function cartel (g, w, h) { g.fillStyle = '#7c2320'; g.fillRect(0, 0, w, h); g.fillStyle = '#ead9a8'; g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.33, h * 0.26, 0, 0, 7); g.fill(); g.fillStyle = '#2b2a2c'; g.fillRect(w * 0.3, h * 0.48, w * 0.4, h * 0.05); g.fillRect(w * 0.58, h * 0.33, w * 0.08, h * 0.16); g.fillRect(w * 0.3, h * 0.33, w * 0.34, h * 0.06); g.fillRect(w * 0.31, h * 0.36, w * 0.05, h * 0.09); g.beginPath(); g.arc(w * 0.7, h * 0.36, w * 0.06, 0, 7); g.fill(); C.escribe(g, 'COSER Y BORDAR', w * 0.08, h * 0.76, w * 0.84, h * 0.14, 'palo', '#ead9a8') }
export const vistas = [{ desde: [-4.6, 1.7, 9.5], a: [0.3, 2.35, 0], fov: 50, hora: 11, foto: 39 }, { desde: [2.2, 1.6, 4.2], a: [-0.6, 1.8, 0], fov: 60, hora: 10 }]
export const { construye, luces } = C.monta(id, fachada, { w: 8.1, plantas: 1 })
