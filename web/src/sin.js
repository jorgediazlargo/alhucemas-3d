// Para medir y comparar: ?sin=particulas,rebote,camara,sombras,mar,rayos,nubes (o ?sin=todo) apaga cada mejora. Sin nada escrito, todo encendido.
const L = new Set((new URLSearchParams(globalThis.location ? location.search : '').get('sin') || '').split(',').filter(Boolean))
export const sin = k => L.has(k) || L.has('todo')
