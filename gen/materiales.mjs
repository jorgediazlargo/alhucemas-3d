// Capas de la textura única del pueblo. Un solo programa de dibujo para todo: así carga deprisa.
// color: tinte por defecto (sRGB). m: metros que ocupa una repetición. rug: rugosidad. esp: brillo especular. tipo: 0 normal, 1 vidrio, 2 rótulo, 3 pintura que toma el color de cada ejemplar
const L = [
  ['liso', '#ffffff', 1, 0.8, 0.2, 0], // color plano, sin foto
  ['cal', '#f7f4ec', 2.4, 0.95, 0.05, 0], // revoco encalado liso
  ['cal_vieja', '#f1ebdf', 3, 0.95, 0.05, 0], // encalado con desconchones y suciedad
  ['revoco', '#d9b98a', 2.4, 0.95, 0.05, 0], // revoco pintado (ocres, azules, rosas)
  ['piedra', '#a08e78', 2.2, 0.9, 0.08, 0], // mampostería
  ['sillar', '#b9a88c', 2, 0.9, 0.08, 0], // sillería / zócalo de piedra
  ['ladrillo', '#9c5a40', 1.6, 0.9, 0.06, 0],
  ['teja', '#a86a50', 1.6, 0.85, 0.1, 0], // teja árabe, canales según v
  ['azotea', '#b98a6c', 2, 0.9, 0.06, 0], // baldosín catalán / rasilla de azotea
  ['madera', '#6b4a2f', 1.2, 0.7, 0.15, 0], // madera pintada o barnizada, veta según v
  ['tabla_barca', '#c9c2b2', 1.6, 0.6, 0.2, 0], // tablazón pintada de barca, tablas según u
  ['persiana', '#5b7a5a', 0.8, 0.7, 0.15, 0], // lamas horizontales
  ['metal', '#2c3230', 1, 0.5, 0.35, 0], // hierro pintado, algo oxidado
  ['chapa', '#8d8d86', 1.2, 0.55, 0.35, 0], // chapa ondulada, ondas según u
  ['vidrio', '#1b2529', 1, 0.08, 0.9, 1], // cristal: refleja el cielo
  ['asfalto', '#6f6b66', 3, 0.95, 0.05, 0],
  ['tierra', '#a8947a', 3, 1, 0.02, 0], // tierra apisonada, polvo
  ['grava', '#a2927c', 2, 1, 0.02, 0],
  ['losa', '#b8b0a2', 1.6, 0.85, 0.1, 0], // acera de baldosa hidráulica (panes de 20 cm)
  ['hormigon', '#a9a498', 3, 0.9, 0.08, 0],
  ['adoquin', '#8b857c', 1.6, 0.8, 0.12, 0],
  ['arena', '#cdb996', 2.4, 1, 0.03, 0],
  ['arena_mojada', '#9c8260', 2.4, 0.35, 0.5, 0],
  ['roca', '#9a8872', 6, 0.95, 0.05, 0],
  ['monte', '#a08c62', 6, 1, 0.02, 0], // hierba seca y tierra. Sólo para el terreno: el azul es la fracción de roca y en lo vertical sale peña. Para hierba en un edificio, «tierra» con azul = 0,3 x verde
  ['tela', '#d8d2c0', 1, 0.95, 0.03, 0], // lona, toldos, ropa
  ['azulejo', '#e6e6df', 1, 0.25, 0.5, 0], // azulejo de 20 cm
  ['corteza', '#7d6a56', 1, 1, 0.02, 0],
  ['pintura', '#ffffff', 1, 0.25, 0.7, 3], // chapa de coche: multiplica por el color de cada coche
  ['cromo', '#c9cccd', 1, 0.15, 1, 1], // refleja el cielo
  ['goma', '#1d1c1b', 1, 0.9, 0.05, 0],
  ['rotulo', '#ffffff', 1, 0.7, 0.1, 2] // letras: usa el atlas de rótulos
]
export const CAPAS = Object.fromEntries(L.map(([n, color, m, rug, esp, tipo], i) => [n, { i, color, m, rug, esp, tipo }]))
export const LISTA = L.map(l => l[0])
