export const id = 'prueba'
export const vistas = [{ desde: [7, 1.7, 13], a: [0, 3, 0], fov: 55 }, { desde: [-3, 1.6, 5], a: [0, 1.8, 0], fov: 60, hora: 18.5 }]
export function construye (M, { P }) {
  const h = [{ x: -4, y: 1, w: 1.1, h: 1.6 }, { x: -1.9, y: 0, w: 1.6, h: 2.7, arco: 'herradura' }, { x: 1.5, y: 1, w: 1.1, h: 1.6 }, { x: 3.3, y: 1, w: 1, h: 1.6, arco: 'medio' }, { x: -4, y: 4.4, w: 1.1, h: 1.6 }, { x: 1.4, y: 3.9, w: 1.2, h: 2.2 }]
  M.en(0, 0, 4, 0, () => { M.mat('cal').muro(-5, 0, 5, 7, h); P.ventana(M, h[0], { tipo: 'postigo', reja: true }); P.puerta(M, h[1], { montante: 0.9 }); P.ventana(M, h[2], { tipo: 'persiana', reja: true }); P.ventana(M, h[4], { tipo: 'postigo', abre: 1 }); P.puerta(M, h[5], { cristal: true }); P.balcon(M, 0.9, 3.9, 2.2); P.toldo(M, -4.6, 3.4, 2.4, 1.4, { raya: '#3d6b8f' }); M.rotulo('CAFÉ BAR RIF', 0, 3.3, 3, 0.5, 0.03, { letra: 'cursiva' }); P.cornisa(M, [[-5, 0], [5, 0]], 6.4) })
  M.mat('revoco'); M.caja(-5, 0, -4, 5, 7, 4, 'fab'); M.mat('azotea').poligono([[-5, -4], [5, -4], [5, 4], [-5, 4]], 7); P.pretil(M, [[-5, -4], [5, -4], [5, 4], [-5, 4]], 7)
  M.mat('teja').cuad([6, 3, 3], [9, 3, 3], [9, 4.5, 0], [6, 4.5, 0]); M.mat('piedra').caja(6, 0, 0, 9, 3, 3)
}
