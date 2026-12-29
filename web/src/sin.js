// Para medir y comparar: ?sin=particulas,rebote,camara,sombras,mar,rayos,nubes (o ?sin=todo) apaga cada mejora; paredes,pie,cristales,asfalto,luz,polvo,tonos quitan por partes el aspecto de foto; lejos dibuja lo lejano con el mismo programa que lo cercano; llanas usa los programas de cerca también de noche y en el reflejo del mar. Sin nada escrito, todo encendido.
const L = new Set((new URLSearchParams(globalThis.location ? location.search : '').get('sin') || '').split(',').filter(Boolean))
const FOTO = ['paredes', 'pie', 'cristales', 'asfalto', 'luz', 'lejos', 'polvo', 'tonos'] // ?sin=foto: todas a la vez, los programas de antes del aspecto de foto
export const sin = k => L.has(k) || L.has('todo') || (L.has('foto') && FOTO.includes(k))
