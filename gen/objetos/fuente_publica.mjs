// Fuente pública de obra y azulejo adosable: frontal con arco, caño de bronce, pilón a los pies y cubo de cinc. A partir de la fuente del parque (foto 158, frontal decorado y pilón), en pequeño. Se usa desde +z.
import { azulejos, disco } from './_mueble.mjs'
export const id = 'fuente_publica'
export const instancia = true
export const huella = [[-0.75, -0.3], [0.75, -0.3], [0.75, 0.75], [-0.75, 0.75]]
export const vistas = [{ desde: [1.6, 1.6, 3], a: [0, 0.75, 0.1], fov: 48, hora: 11, foto: 158 }, { desde: [-0.9, 1.6, 1.5], a: [0, 0.7, 0.1], fov: 55, hora: 16 }]
export function construye (M) {
  const cal = '#f3eee2'; const AZ = '#2f5f9e'; const AM = '#dfb045'; const VE = '#3f7d63'; const BL = '#f0ede2'; const W = 0.6; const lej = M.lod
  if (lej) { M.mat('cal', cal).caja(-W, 0, -0.25, W, 1.35, 0, 'b'); M.mat('azulejo', '#9db4c6').caja(-0.42, 0.55, 0, 0.42, 1.2, 0.02, 'tb'); M.mat('cal', cal).caja(-W, 0, 0, W, 0.48, 0.55, 'bta'); M.mat('vidrio', '#5b7f86').cuad([-W, 0.44, 0.55], [W, 0.44, 0.55], [W, 0.44, 0], [-W, 0.44, 0]); M.caja(-0.2, 1.35, -0.25, 0.2, 1.52, 0, 'b'); return }
  // frontal
  M.mat('cal', cal); for (const s of [-1, 1]) { const x = s * (W + 0.02); M.caja(x - 0.1, -0.2, -0.27, x + 0.1, 1.36, 0.04, 'ba'); M.mat('azulejo', AZ).caja(x - 0.125, 1.36, -0.3, x + 0.125, 1.41, 0.065, ''); M.mat('cal', cal).cilindro(x, 1.41, -0.12, 0.1, 1.52, 0.03, 4) }
  const arco = Array.from({ length: 11 }, (_, i) => { const t = i / 10 * Math.PI; return [Math.cos(t) * (W - 0.08), 1.34 + Math.sin(t) * 0.26] }); M.perfil([[-W + 0.08, 0.4], [W - 0.08, 0.4], ...arco], -0.25, -0.012); M.mat('azulejo', AZ); for (let i = 0; i < 10; i++) { const [a, b] = [arco[i], arco[i + 1]]; const e = 0.035; const A = p => { const l = Math.hypot(p[0], (p[1] - 1.34) * 2) || 1; return [p[0] * (1 + e / 0.52), p[1] + e * (p[1] - 1.34) / 0.26 + 0.004, l] }; const c = A(a); const d = A(b); M.cuad([a[0], a[1], 0.01], [c[0], c[1], 0.01], [d[0], d[1], 0.01], [b[0], b[1], 0.01]); M.cuad([c[0], c[1], 0.01], [c[0], c[1], -0.27], [d[0], d[1], -0.27], [d[0], d[1], 0.01]) }
  azulejos(M, -0.5, 0.52, 1, 0.8, 5, 4, 0.004, [BL, '#dfe7ee'], [AZ, AM, VE], { rombo: 0.62 }); M.mat('azulejo', VE); for (const [a, b, c, d] of [[-0.52, 0.48, 0.52, 0.52], [-0.52, 1.32, 0.52, 1.36]]) M.caja(a, b, -0.01, c, d, 0.02, 't')
  // caño
  M.mat('metal', '#b08a45'); M.gira('x', Math.PI / 2, () => M.torno([[0.07, 0.006], [0.065, 0.02], [0.025, 0.028]], 12), [0, 0.92, 0]); M.tubo([[0, 0.92, 0], [0, 0.925, 0.1], [0, 0.91, 0.15], [0, 0.87, 0.165]], 0.017, 7); M.cilindro(0, 0.935, 0.075, 0.01, 0.985, 0.01, 6); M.tubo([[-0.04, 0.985, 0.075], [0.04, 0.985, 0.075]], 0.009, 5); M.mat('vidrio', '#8fb2b8').cilindro(0, 0.44, 0.167, 0.006, 0.87, 0.009, 5, { tapa: false }) // hilo de agua
  // pilón
  const y = 0.5; const Z = 0.58; M.mat('cal', cal); M.caja(-W, -0.2, 0, W, 0.08, Z, 'bat'); for (const s of [-1, 1]) M.caja(s > 0 ? W - 0.09 : -W, 0.08, 0, s > 0 ? W : -W + 0.09, y, Z - 0.09, 'baft'); M.cuad([-W, 0.08, Z - 0.09], [-W, 0.08, Z], [-W, y, Z], [-W, y, Z - 0.09]); M.cuad([W, 0.08, Z], [W, 0.08, Z - 0.09], [W, y, Z - 0.09], [W, y, Z]); M.cuad([W - 0.09, 0.3, Z - 0.09], [-W + 0.09, 0.3, Z - 0.09], [-W + 0.09, y, Z - 0.09], [W - 0.09, y, Z - 0.09])
  azulejos(M, -W, 0.08, W * 2, y - 0.08, 6, 2, Z, [BL, '#dfe7ee'], [AM, AZ]); M.mat('sillar', '#cfc5b2'); M.caja(-W - 0.03, y, Z - 0.12, W + 0.03, y + 0.045, Z + 0.03, ''); for (const s of [-1, 1]) M.caja(s > 0 ? W - 0.11 : -W - 0.03, y, 0.04, s > 0 ? W + 0.03 : -W + 0.11, y + 0.045, Z - 0.12, 'f')
  M.mat('vidrio', '#4f747b').cuad([-W + 0.09, 0.44, Z - 0.09], [W - 0.09, 0.44, Z - 0.09], [W - 0.09, 0.44, 0], [-W + 0.09, 0.44, 0])
  M.mat('losa', '#b8b0a2').caja(-W - 0.12, -0.2, Z, W + 0.12, 0.03, Z + 0.32, 'bt')
  // cubo de cinc y otro sobre el pretil
  const cubo = (x, yy, z, g) => M.en(x, yy, z, g, () => { M.mat('metal', '#a3aaa8').torno([[0.095, 0], [0.095, 0.012], [0.135, 0.25], [0.142, 0.262], [0.13, 0.26], [0.115, 0.17]], 14); M.mat('vidrio', '#4f747b'); disco(M, 0, 0.17, 0, 0.116, 14); M.mat('metal', '#6f7674').tubo(Array.from({ length: 9 }, (_, i) => { const t = i / 8 * Math.PI; return [Math.cos(t) * 0.14, 0.24 + Math.sin(t) * 0.05, Math.sin(t) * 0.125] }), 0.005, 4) })
  cubo(0.36, 0.03, 0.76, 0.4)
}
