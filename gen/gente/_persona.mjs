// Módulo de una persona horneada con herramientas/modelos/gente.py. Los huesos y sus pesos viajan en malla.json; los mueve web/src/gente.glsl.js.
import { modelo, lee } from '../modelos.mjs'
export const COPIAS = [[0, 0, 0, 0, 1, [0.93, 0.92, 0.88, 0]], [-1.1, 0, -0.5, 0, 1, [0.55, 0.48, 0.4, 1.57]], [1.1, 0, -0.5, 0, 1, [0.62, 0.7, 0.78, 4.71]]]
export const VISTAS = [{ desde: [0.35, 1.62, 1.5], a: [0, 1.42, 0], fov: 32, hora: 10.5 }, { desde: [3.6, 1.5, 1.2], a: [0, 0.85, -0.3], fov: 45, hora: 10.5 }, { desde: [1.1, 1.6, 3.2], a: [0, 0.88, 0], fov: 38, hora: 10.5 }, { desde: [-2.2, 1.6, -2.6], a: [0, 0.88, 0], fov: 38, hora: 17 }]
export const SENTADO = [{ desde: [0.3, 1.5, 2.3], a: [0, 0.72, 0.1], fov: 38, hora: 10.5 }, { desde: [2.6, 1.6, 1.4], a: [0, 0.6, 0.1], fov: 42, hora: 10.5 }, { desde: [-1.8, 1.6, 2.4], a: [0, 0.6, 0.1], fov: 42, hora: 17 }, { desde: [-1.6, 1.6, -2.2], a: [0, 0.6, 0], fov: 42, hora: 17 }]
export const DEPIE = [{ desde: [0.3, 1.6, 2.1], a: [0, 1.25, 0], fov: 40, hora: 10.5 }, { desde: [2.6, 1.5, 1.6], a: [0, 0.85, 0], fov: 44, hora: 10.5 }, { desde: [0.4, 1.6, 3], a: [0, 0.85, 0], fov: 38, hora: 11 }, { desde: [-1.6, 1.6, -2.4], a: [0, 0.85, 0], fov: 42, hora: 17 }]
export function persona (id, extra = {}) { // el tercer peso de cada vértice va aquí y los otros dos en el color; lo que se añada después con geometría va rígido con el tronco
  const { rig } = lee(id); return { ...modelo(id, { vistas: VISTAS, copias: COPIAS, ...extra }), rig, pesoPaso: (p, que, i, lod) => (que === 'pieza' && rig && lee(id).niveles[lod].w[i]) || 0 }
}
