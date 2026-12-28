// Placa de calle esmaltada, atornillada a la pared (foto 157: placa oscura con filete y dos o tres renglones, alta, junto a la bajante de la esquina). Va FIJA: el origen es el centro de la placa sobre el muro (y absoluta en datos/fijos/placas.json). op: t = calle, s = semilla, uso
import { azar as semilla } from '../malla.mjs'
import { Lienzo, opera, saltado, mezcla, cabeza, letrero, texto, vejez, plancha, rect } from './_chapa.mjs'
export const id = 'placa_calle'
export const instancia = true
export const sinSuelo = true
export const vistas = [{ desde: [0.35, -0.5, 1.3], a: [0, 0, 0], fov: 36, hora: 14, foto: 157 }]
export const CALLES = { alhucemas: ['شارع الحسيمة', 'CALLE', 'ALHUCEMAS'], marruecos: ['شارع المغرب', 'AVENIDA DE', 'MARRUECOS'], melilla: ['شارع مليلية', 'CALLE', 'MELILLA'], nador: ['شارع الناظور', 'CALLE', 'NADOR'], larache: ['شارع العرائش', 'CALLE', 'LARACHE'], malaga: ['شارع مالقة', 'CALLE', 'MÁLAGA'], granada: ['شارع غرناطة', 'CALLE', 'GRANADA'], sevilla: ['شارع إشبيلية', 'CALLE', 'SEVILLA'], paz: ['شارع السلام', 'CALLE', 'DE LA PAZ'], tetuan: ['شارع تطوان', 'CALLE', 'TETUÁN'], rif: ['ساحة الريف', 'PLAZA', 'DEL RIF'] }
const AZUL = '#27476e'; const BL = '#e8e6da'; const W = 0.25; const H = 0.165; const m = 0.02
const pinta = t => (g, w, h) => { const [ar, a, b] = CALLES[t]; g.fillStyle = AZUL; g.fillRect(0, 0, w, h); g.strokeStyle = BL; g.lineWidth = h * 0.022; g.strokeRect(h * 0.035, h * 0.035, w - h * 0.07, h * 0.93); texto(g, ar, w * 0.12, h * 0.1, w * 0.76, h * 0.3, 'naskh', BL); texto(g, a, w * 0.25, h * 0.47, w * 0.5, h * 0.115, 'fina', BL); texto(g, b, w * 0.09, h * 0.65, w * 0.82, h * 0.21, 'fina', BL); vejez(g, w, h, semilla('placa' + t), { n: 2, sucio: '#3a3226', claro: '#9db0c0' }) }
export function construye (M, { op = {} }) {
  if (M.lod) return; const t = op.t || 'alhucemas'; const az = semilla(op.s || t); const uso = +(op.uso ?? 0.5); const c = 0.012; const b = [[-W + c, -H], [W - c, -H], [W, -H + c], [W, H - c], [W - c, H], [-W + c, H], [-W, H - c], [-W, -H + c]]; const z = 0.02
  M.gira('z', (op.tuerce ?? az.entre(-0.8, 0.8)) * Math.PI / 180, () => {
    const L = new Lienzo([b], AZUL); const k = uso > 0.35 ? 1 : 0; for (let i = 0; i < k; i++) { const x = (az() < 0.5 ? -1 : 1) * W; L.encima(opera('intersection', [Array.from({ length: 6 }, (_, j) => [x + Math.cos(j * 1.05) * (0.012 + az() * 0.014), (az() - 0.5) * 0.004 + (i - 0.3) * H + Math.sin(j * 1.05) * (0.012 + az() * 0.02)])], [b]), '#33241c') } L.quita(rect(-W + m, -H + m, W - m, H - m))
    plancha(M, L, b, z, { canto: 0.02, atras: null, filo: mezcla(AZUL, '#2b211c', 0.45), tono: c => mezcla(c, '#8d9aa5', 0.08) }); letrero(M, [[-W + m, -H + m, z], [W - m, -H + m, z], [W - m, H - m, z], [-W + m, H - m, z]], 'placa ' + t, (W - m) / (H - m), pinta(t), mezcla('#ffffff', '#d8d0c0', az() * 0.5)); for (const x of [-1, 1]) cabeza(M, x * (W - 0.011), H - 0.018, z, 0.0065, '#57432f')
  })
}
