// Bancos: 0 de obra con respaldo y frente de azulejo (azul, blanco y amarillo, como la fuente del parque), 1 de hierro y listones de madera, 2 de obra encalado y liso. Se sienta uno mirando a +z.
import { variante, azulejos, barra } from './_mueble.mjs'
export const id = 'banco'
export const instancia = true
export const variantes = 3
export const huella = [[-0.95, -0.35], [0.95, -0.35], [0.95, 0.35], [-0.95, 0.35]]
export const vistas = [{ desde: [1.5, 1.55, 2.6], a: [0, 0.4, 0], fov: 48, hora: 16 }, { desde: [-1.6, 1.3, -2], a: [0, 0.4, 0], fov: 50, hora: 11 }]
export function construye (M, { op }) {
  const v = variante(op, 3); const AZ = '#2f5f9e'; const BL = '#f0ede2'; const AM = '#dfb045'
  if (v === 1) {
    const mad = '#5f7a5a'; const L = [[0.43, 0.2], [0.445, 0.09], [0.44, -0.02], [0.43, -0.13]]; const R = [[0.54, -0.2], [0.67, -0.235], [0.8, -0.275]]
    if (M.lod) { M.mat('madera', mad); M.caja(-0.9, 0.42, -0.18, 0.9, 0.45, 0.25, 'id'); M.gira('x', -0.27, () => M.caja(-0.9, 0.1, -0.012, 0.9, 0.4, 0.012, 'idb'), [0, 0.42, -0.19]); M.mat('metal', '#23282a'); for (const s of [-0.7, 0.7]) M.caja(s - 0.02, 0, -0.2, s + 0.02, 0.42, 0.2, 'abft'); return }
    M.mat('madera', mad); for (const [y, z] of L) barra(M, [-0.92, y, z], [0.92, y, z], 0.047, 0.015); for (const [y, z] of R) M.gira('x', -0.27, () => barra(M, [-0.92, 0, 0], [0.92, 0, 0], 0.013, 0.048), [0, y, z])
    M.mat('metal', '#262c2a'); for (const s of [-0.72, 0, 0.72]) { const g = i => 0.016; M.tubo([[s, 0, 0.27], [s, 0.06, 0.235], [s, 0.22, 0.17], [s, 0.36, 0.23], [s, 0.415, 0.2], [s, 0.42, 0.02], [s, 0.405, -0.14], [s, 0.46, -0.2], [s, 0.86, -0.315]], g, 5); M.tubo([[s, 0.41, -0.12], [s, 0.26, -0.13], [s, 0.08, -0.25], [s, 0, -0.33]], g, 5); M.tubo([[s, 0.22, 0.17], [s, 0.25, 0.02], [s, 0.26, -0.13]], 0.01, 4); if (s) M.tubo([[s, 0.42, 0.22], [s, 0.56, 0.25], [s, 0.64, 0.2], [s, 0.64, -0.05], [s, 0.6, -0.235]], 0.013, 5) } return
  }
  const cal = '#f3eee2'
  if (v === 2) { M.mat('cal', cal); for (const s of [-0.72, 0.5]) M.caja(s, -0.2, -0.17, s + 0.22, 0.38, 0.17, 'ba'); M.mat('hormigon', '#d5cdbc').caja(-0.95, 0.38, -0.23, 0.95, 0.46, 0.23, ''); return }
  M.mat('cal', cal)
  if (M.lod) { // mismos colores que de cerca: blanco, remate y brazos azules y dos hileras de rombos
    M.caja(-0.9, 0, -0.3, 0.9, 0.86, -0.17, 'batf'); M.caja(-0.9, 0, -0.17, 0.9, 0.42, 0.24, 'batf'); M.mat('azulejo', '#b5532f').caja(-0.94, 0.42, -0.3, 0.94, 0.455, 0.275, 'bt'); M.mat('azulejo', '#e6e3da').cuad([-0.9, 0.455, -0.17], [0.9, 0.455, -0.17], [0.9, 0.86, -0.17], [-0.9, 0.86, -0.17]); M.cuad([-0.9, 0.02, 0.246], [0.9, 0.02, 0.246], [0.9, 0.42, 0.246], [-0.9, 0.42, 0.246]); M.mat('cal', cal); M.cuad([0.9, 0, -0.3], [-0.9, 0, -0.3], [-0.9, 0.86, -0.3], [0.9, 0.86, -0.3]); M.mat('azulejo', AZ).caja(-0.92, 0.855, -0.32, 0.92, 0.895, -0.15, 'b')
    for (const s of [-1, 1]) { const x = s * 0.9; M.mat('cal', cal).caja(x - 0.08, 0, -0.3, x + 0.08, 0.62, 0.02, 'bat'); M.mat('azulejo', AZ).caja(x - 0.09, 0.62, -0.34, x + 0.09, 0.65, 0.035, 'bt') }
    const R = (x, y, z, w, h, c) => M.mat('liso', c).cuad([x, y - h, z], [x + w, y, z], [x, y + h, z], [x - w, y, z]); for (let i = 0; i < 4; i++) { R(-0.6 + i * 0.4, 0.655, -0.16, 0.13, 0.11, i % 2 ? AZ : AM); R(-0.6 + i * 0.4, 0.23, 0.25, 0.13, 0.1, i % 2 ? AM : AZ) } return
  }
  M.caja(-0.9, -0.2, -0.3, 0.9, 0.05, 0.24, 'bft'); M.caja(-0.9, 0.05, -0.3, 0.9, 0.41, 0.24, 'abft'); M.cuad([0.9, -0.2, -0.3], [-0.9, -0.2, -0.3], [-0.9, 0.9, -0.3], [0.9, 0.9, -0.3]); M.cuad([-0.9, -0.2, 0.24], [0.9, -0.2, 0.24], [0.9, 0.05, 0.24], [-0.9, 0.05, 0.24])
  azulejos(M, -0.9, 0.05, 1.8, 0.36, 10, 2, 0.24, BL, [AZ, AM]) // frente
  M.mat('azulejo', '#b5532f').caja(-0.94, 0.41, -0.3, 0.94, 0.455, 0.275, 't') // asiento de baldosa roja con canto
  M.mat('cal', cal).caja(-0.9, 0.455, -0.3, 0.9, 0.86, -0.17, 'fabt'); azulejos(M, -0.8, 0.455, 1.6, 0.4, 8, 2, -0.17, [BL, '#dfe7ee'], [AZ, AM]); M.mat('azulejo', AZ); for (const s of [-0.9, 0.8]) M.cuad([s, 0.455, -0.17], [s + 0.1, 0.455, -0.17], [s + 0.1, 0.855, -0.17], [s, 0.855, -0.17]); M.caja(-0.92, 0.855, -0.32, 0.92, 0.895, -0.15, '')
  M.mat('cal', cal); for (const s of [-1, 1]) { const x = s * 0.9; M.caja(x - 0.08, -0.2, -0.33, x + 0.08, 0.62, 0.02, 'b'); M.mat('azulejo', AZ).caja(x - 0.09, 0.62, -0.34, x + 0.09, 0.65, 0.035, ''); M.mat('cal', cal) } // brazos
}
