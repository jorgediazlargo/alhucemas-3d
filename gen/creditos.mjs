// CREDITOS.md y la hoja de créditos de la web. Modelos y fotos de materiales: sólo se nombran los que se usan de verdad.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
const F = process.env.FUENTES || path.join(os.homedir(), 'alh/im')
const csv = f => { if (!fs.existsSync(f)) return []; const L = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => { const o = []; let c = ''; let q = false; for (const k of l) { if (k === '"') q = !q; else if (k === ',' && !q) { o.push(c); c = '' } else c += k } o.push(c); return o }); const k = L.shift(); return L.map(l => Object.fromEntries(k.map((n, i) => [n, l[i] || '']))) }
if (fs.existsSync(F)) { // se guarda en datos/licencias.json para poder rehacerlo sin las fuentes delante
  const fotos = JSON.parse(fs.readFileSync('datos/fotos_materiales.json')); const usadas = new Set(Object.values(fotos).flatMap(v => typeof v === 'string' ? [v] : Array.isArray(v) ? v.filter(x => typeof x === 'string') : Object.values(v).filter(x => typeof x === 'string')))
  const tex = csv(F + '/texturas/texturas/licencias.csv').filter(t => [...usadas].some(u => u.includes(t.carpeta))).map(t => ({ n: t.id_original, a: t.autor, s: t.sitio, l: t.licencia, u: t.url }))
  const codigo = ['coches', 'gente', 'flota', 'animales', 'objetos', 'arboles'].flatMap(d => { const p = 'gen/' + d; if (!fs.existsSync(p)) return []; const o = []; const anda = q => { for (const f of fs.readdirSync(q)) { const r = q + '/' + f; if (fs.statSync(r).isDirectory()) anda(r); else if (/\.(mjs|json|py|js)$/.test(f)) o.push(fs.readFileSync(r, 'utf8')) } }; anda(p); return o }).join('\n') + (fs.existsSync('datos/modelos.json') ? fs.readFileSync('datos/modelos.json', 'utf8') : '')
  const mod = [...csv(F + '/coches/coches/licencias.csv'), ...csv(F + '/naturaleza-y-gente/naturaleza-y-gente/licencias.csv')].filter(m => codigo.includes(path.basename(m.archivo)) || codigo.includes(path.basename(m.archivo, '.glb') + "'")).map(m => ({ n: m.titulo_original, a: m.autor, l: m.licencia, u: m.enlace }))
  fs.writeFileSync('datos/licencias.json', JSON.stringify({ tex, mod }, null, 1))
}
const { tex, mod: sueltos } = JSON.parse(fs.readFileSync('datos/licencias.json'))
// cada modelo horneado (gen/modelos) lleva su ficha en datos/creditos_modelos; los sueltos son los que sólo cita el código
const NOM = { autobus: 'Autobús', berlina_30: 'Berlina negra', berlina_americana: 'Coche americano', bici: 'Bicicleta', camion: 'Camión', carro: 'Carro de varas', carro_mano: 'Carro de mano', citroen2cv: 'Citroën 2CV', citroen_ds: 'Citroën DS', escarabajo: 'Escarabajo', gente_europea: 'Cuerpos de las personas', jeep: 'Jeep', juvaquatre: 'Furgoneta Juvaquatre', land_rover: 'Land Rover', moto: 'Moto', peugeot404: 'Peugeot 404', puesto_fruta: 'Puesto de fruta', renault4: 'Renault 4', seat600: 'Seat 600', taxi: 'Taxi', vespa_moto: 'Vespa', vw_t1: 'Furgoneta Volkswagen' }
const fichas = fs.readdirSync('datos/creditos_modelos').sort().map(f => JSON.parse(fs.readFileSync('datos/creditos_modelos/' + f))).map(m => ({ n: m.titulo, es: NOM[m.id], a: m.autor, l: m.licencia, u: m.enlace, c: m.cambios }))
const mod = [...fichas, ...sueltos].filter((m, i, L) => L.findIndex(q => q.u === m.u) === i)
const LIC = { 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/deed.es', 'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/deed.es' }
const sinFicha = fs.readdirSync('gen/modelos').filter(d => fs.existsSync(`herramientas/modelos/${d}.py`) && /carga\(/.test(fs.readFileSync(`herramientas/modelos/${d}.py`, 'utf8')) && !fs.existsSync(`datos/creditos_modelos/${d}.json`)); if (sinFicha.length) throw new Error('modelos ajenos sin ficha de créditos: ' + sinFicha)
 const P = JSON.parse(fs.readFileSync('datos/paseo.json')); const auT = [...new Set(tex.map(t => `${t.a.replace(/ *\(.*?\)/g, '').trim()} (${/haven/i.test(t.a + t.s) ? 'Poly Haven' : /ambient/i.test(t.a + t.s) ? 'ambientCG' : t.s})`))]
const ES = { 'Wooden Boat': 'Barca de madera', 'Rowing Boat': 'Bote de remos', 'Cypress tree': 'Ciprés', Donkey: 'Burro', Seagull: 'Gaviota', Goat: 'Cabra', Dog: 'Perro', 'Cat(Nana)': 'Gato', Cat: 'Gato' }; const es = m => (m.es || ES[m.n]) ? `${m.es || ES[m.n]} («${m.n}»)` : m.n
const DOCU = ['El trazado de las calles del centro: planos de 1943 y de 1950, cuadrados con el mapa actual. De los nombres españoles de las calles, los del ensanche salen del plano de 1950 y unos pocos más, de recuerdos publicados. Son los de antes de 1956: no sabemos cuáles seguían en uso en 1965. Las calles cuyo nombre no nos consta van sin rótulo.', 'El relieve, los acantilados, el puerto, el dique y los islotes: datos de elevación, el plano de 1943 y fotografías de los años cincuenta.', 'La plaza del Rif con el Hotel Florido, el Oriente y la farola; la Plaza de España, la iglesia de San José y el convento; el Hotel Mohamed V; el club y los bungalows del Quemado; el Instituto, Intervenciones, la Junta, Correos, la mezquita, el mercado y el cine: cada uno se levantó mirando fotografías antiguas.', 'Las fechas que se citan en el paseo (1925, 1927, 1930, 1947, 1954, 1956, 1960-1962): constan en estudios y recuerdos publicados.']
const INV = ['La mayoría de las casas: siguen el tipo, la altura y el aire de las de su barrio, pero no son retratos una por una.', 'Los colores: casi todas las fotografías son en blanco y negro.', 'La gente, los coches, los puestos, las barcas y dónde estaba cada uno.', 'Las clases de árboles y dónde estaba cada uno, salvo los que se reconocen en las fotos.', 'Qué tiendas seguían abiertas en 1965 y algunos rótulos. Los nombres de comercios salen de fotos y recuerdos de distintas épocas.', 'El templete del parque: se ve en fotos de los años cincuenta y no sabemos si seguía en 1965.', 'Los sonidos.']
const FUE = [['Colección «Arquitectura y urbanismo en las colonias españolas en África», Universidad de Sevilla (idUS)', 'https://idus.us.es/handle/11441/50320'], ['A. Linage Conde, «Caminos de una ciudad nueva»', 'http://www.hottopos.com/spcol/autores/linage4.htm'], ['J. L. Gómez Barceló, revista Akros 13 (2014), sobre el temporal de 1949', 'https://dialnet.unirioja.es/descarga/articulo/4940355.pdf'], ['A. J. Santana Guzmán, tesis sobre el arquitecto E. Caballero Monrós, Universidad de Málaga', 'https://riuma.uma.es/'], ['Arzobispado de Tánger, memoria de la iglesia de San José', 'https://diocesistanger.org/'], ['Exposición «Nacimiento de Alhucemas», de José Lacalle', 'https://fundea.org/exposicion-nacimiento-de-alhucemas-por-jose-lacalle/']]
const LETRAS = 'Oleo Script, Josefin Sans, Bebas Neue, Lobster, Libre Baskerville, Limelight, Special Elite, Amiri y Noto Kufi Arabic (SIL Open Font License o Apache 2.0)'
const md = `# Alhucemas, 1965: qué es verdad, qué es inventado y de quién es cada cosa

Esto es una recreación, no un documento. Se ha hecho con todo el cuidado posible a partir de planos, estudios y fotografías antiguas, que **sólo se han usado para mirar**: ninguna está copiada en este repositorio ni en la web.

## Documentado
${DOCU.map(d => '- ' + d).join('\n')}

## Recreado o supuesto
${INV.map(d => '- ' + d).join('\n')}

## Parada a parada
${P.map(p => `- **${p.t}.** ${p.doc}`).join('\n')}

## Fuentes consultadas
${FUE.map(([n, u]) => `- ${n}: <${u}>`).join('\n')}

## Datos y materiales con licencia
- Calles y costa actuales: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), licencia ODbL 1.0. Los datos derivados de \`datos/calles.json\` y \`datos/manzanas.json\` se ofrecen con esa misma licencia.
- Relieve: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen y otros; SRTM y ASTER GDEM, de NASA, METI y USGS), muy retocado.
- Fotos de materiales, todas CC0: ${auT.join('; ')}.${tex.length ? '\n' + tex.map(t => `  - [${t.n}](${t.u})`).join('\n') : ''}
- Letras: ${LETRAS}.
- Programas: [three.js](https://threejs.org), [meshoptimizer](https://github.com/zeux/meshoptimizer), [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) y [fflate](https://github.com/101arrowz/fflate), licencia MIT.
${mod.length ? `\n### Modelos de otros autores\nTodos están cambiados: aligerados, repintados y con una sola foto. Los nombres y marcas de los coches son de sus dueños.\n\n| Modelo | Autor | Licencia | Cambios |\n|---|---|---|---|\n${mod.map(m => `| [${es(m)}](${m.u}) | ${m.a} | [${m.l}](${LIC[m.l]}) | ${m.c || 'Simplificado y repintado'} |`).join('\n')}\n` : ''}
Todo lo demás (edificios, árboles, muebles, ropa, sonidos y dibujos) está generado por el código de este repositorio.
`
fs.writeFileSync('CREDITOS.md', md); const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const doc = `<h3>Cómo moverse</h3><ul><li>«Andar» da unos pasos con cada toque; si lo mantiene pulsado, sigue andando. «Girar» sirve para mirar a un lado o a otro. Con teclado, las flechas.</li><li>También puede tocar el suelo donde quiera ir, o arrastrar la imagen para mirar alrededor.</li><li>«Lugares» le lleva de un salto a la plaza, a la playa o al puerto. «Plano» le enseña dónde está.</li><li>Con «Hora» puede ver el pueblo al amanecer, a mediodía o de noche.</li><li>«Paseo» le enseña el pueblo sin tocar nada. Si lo deja a medias, luego puede seguir donde estaba.</li><li>«Ver como foto antigua» pone la imagen en blanco y negro, con su borde. Desde ahí puede guardar la postal.</li><li>«Inicio», arriba a la izquierda, vuelve siempre a la primera página.</li></ul><h3>Qué está documentado</h3><ul>${DOCU.map(d => `<li>${e(d)}</li>`).join('')}</ul><h3>Qué es recreación</h3><ul>${INV.map(d => `<li>${e(d)}</li>`).join('')}</ul><p>Las fotografías antiguas sólo se han usado para mirar. Ninguna está copiada aquí.</p><h3>Fuentes</h3><ul>${FUE.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener noreferrer">${e(n)}</a></li>`).join('')}</ul><h3>Datos y materiales</h3><ul><li>Calles y costa: © colaboradores de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>, ODbL.</li><li>Relieve: Terrain Tiles (Mapzen; SRTM y ASTER GDEM).</li><li>Fotos de materiales, CC0: ${e(auT.join('; '))}.</li><li>Letras: ${LETRAS}.</li><li>Programas: three.js, meshoptimizer, three-mesh-bvh y fflate (MIT).</li></ul>${mod.length ? `<h3>Modelos de otros autores</h3><p>Todos están cambiados: aligerados y repintados. Los nombres y marcas de los coches son de sus dueños.</p><table>${mod.map(m => `<tr><td><a href="${m.u}" target="_blank" rel="noopener noreferrer">${e(es(m))}</a></td><td>${e(m.a)}</td><td>${e(m.l)}</td></tr>`).join('')}</table>` : ''}`
fs.writeFileSync('web/src/creditos.js', '// Lo escribe gen/creditos.mjs\nexport const DOC = ' + JSON.stringify(doc) + '\n'); console.log('créditos:', tex.length, 'materiales,', mod.length, 'modelos')
