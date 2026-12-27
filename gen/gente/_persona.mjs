// Módulo de una persona horneada con herramientas/rifenos.py. El paso (cuánto balancea cada vértice) viaja en malla.json, calculado para la fórmula del motor.
import { modelo, lee } from '../modelos.mjs'
export const COPIAS = [[0, 0, 0, 0, 1, [0.93, 0.92, 0.88, 0]], [-1.1, 0, -0.5, 0, 1, [0.55, 0.48, 0.4, 1.57]], [1.1, 0, -0.5, 0, 1, [0.62, 0.7, 0.78, 4.71]]]
export const VISTAS = [{ desde: [0.35, 1.62, 1.5], a: [0, 1.42, 0], fov: 32, hora: 10.5 }, { desde: [3.6, 1.5, 1.2], a: [0, 0.85, -0.3], fov: 45, hora: 10.5 }, { desde: [1.1, 1.6, 3.2], a: [0, 0.88, 0], fov: 38, hora: 10.5 }, { desde: [-2.2, 1.6, -2.6], a: [0, 0.88, 0], fov: 38, hora: 17 }]
export const SENTADO = [{ desde: [0.3, 1.5, 2.3], a: [0, 0.72, 0.1], fov: 38, hora: 10.5 }, { desde: [2.6, 1.6, 1.4], a: [0, 0.6, 0.1], fov: 42, hora: 10.5 }, { desde: [-1.8, 1.6, 2.4], a: [0, 0.6, 0.1], fov: 42, hora: 17 }, { desde: [-1.6, 1.6, -2.2], a: [0, 0.6, 0], fov: 42, hora: 17 }]
export const DEPIE = [{ desde: [0.3, 1.6, 2.1], a: [0, 1.25, 0], fov: 40, hora: 10.5 }, { desde: [2.6, 1.5, 1.6], a: [0, 0.85, 0], fov: 44, hora: 10.5 }, { desde: [0.4, 1.6, 3], a: [0, 0.85, 0], fov: 38, hora: 11 }, { desde: [-1.6, 1.6, -2.4], a: [0, 0.85, 0], fov: 42, hora: 17 }]
const clave = (x, y, z) => Math.round(x * 1000) + ',' + Math.round(y * 1000) + ',' + Math.round(z * 1000)
export function persona (id, extra = {}) {
  let t; const pesoPaso = p => { if (!t) { t = new Map(); const m = lee(id); (m.paso || []).forEach((w, k) => { const q = m.niveles[k].p; w.forEach((v, i) => t.set(clave(q[i * 3], q[i * 3 + 1], q[i * 3 + 2]), v)) }) } return t.get(clave(...p)) || 0 }
  const m = modelo(id, { vistas: VISTAS, copias: COPIAS, ...extra }); return extra.quieto ? m : { ...m, pesoPaso }
}
